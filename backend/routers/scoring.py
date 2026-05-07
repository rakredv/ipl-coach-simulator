from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Dict
import json, os, math

router = APIRouter()
DATA_PATH = os.path.join(os.path.dirname(__file__), "../data/historical_matches.json")

def load_data():
    with open(DATA_PATH) as f:
        return json.load(f)

class PlayerPosition(BaseModel):
    id: str
    name: str
    x: float
    y: float
    player: str

class ScoreRequest(BaseModel):
    match_id: str
    over_num: int
    fan_positions: List[PlayerPosition]
    bowler_choice: str = ""

def distance(p1, p2):
    return math.sqrt((p1["x"] - p2["x"])**2 + (p1["y"] - p2["y"])**2)

def calculate_tactical_score(fan_positions: List[dict], captain_positions: List[dict]) -> dict:
    """Score the fan's field placement vs captain's actual placement."""
    total_score = 0
    position_scores = []
    max_distance = 30  # field units

    for fan_pos in fan_positions:
        # Find closest captain position by field name
        best_match = None
        best_dist = float('inf')
        for cap_pos in captain_positions:
            if cap_pos["name"].lower() == fan_pos["name"].lower():
                best_match = cap_pos
                best_dist = distance(fan_pos, cap_pos)
                break
        if best_match is None:
            # Find spatially closest
            for cap_pos in captain_positions:
                d = distance(fan_pos, cap_pos)
                if d < best_dist:
                    best_dist = d
                    best_match = cap_pos

        # Score: 100 if exact, decreasing with distance
        pos_score = max(0, 100 - (best_dist / max_distance) * 100)
        total_score += pos_score
        position_scores.append({
            "position": fan_pos["name"],
            "fan_player": fan_pos.get("player", ""),
            "captain_actual": best_match["name"] if best_match else "",
            "score": round(pos_score, 1),
            "distance": round(best_dist, 2)
        })

    avg_score = total_score / len(fan_positions) if fan_positions else 0

    # Tactical badges
    badges = []
    if avg_score >= 90:
        badges.append({"name": "🏆 Captain's Mind", "color": "#FFD700"})
    elif avg_score >= 75:
        badges.append({"name": "⭐ Tactical Genius", "color": "#C0C0C0"})
    elif avg_score >= 60:
        badges.append({"name": "🎯 Sharp Eye", "color": "#CD7F32"})
    elif avg_score >= 40:
        badges.append({"name": "📚 Cricket Student", "color": "#4488FF"})
    else:
        badges.append({"name": "🌱 Budding Fan", "color": "#44BB44"})

    return {
        "total_score": round(avg_score, 1),
        "position_scores": position_scores,
        "badges": badges,
        "feedback": get_feedback(avg_score)
    }

def get_feedback(score: float) -> str:
    if score >= 90:
        return "Outstanding! Your field placement matches the captain's thinking almost perfectly. You truly think like a cricket captain!"
    elif score >= 75:
        return "Excellent tactical awareness! Your placement shows deep cricket knowledge with minor differences from the actual captain's call."
    elif score >= 60:
        return "Good tactical thinking! Some placements differ from the captain's, but overall you show solid cricket understanding."
    elif score >= 40:
        return "Decent effort! There's room to sharpen your tactical knowledge. Study the captain's actual placement to understand the reasoning."
    else:
        return "Keep learning! The captain's field is quite different from yours. Review historical match data to improve your tactical understanding."

@router.post("/evaluate")
async def evaluate_decision(req: ScoreRequest):
    data = load_data()
    captain_positions = []
    over_context = {}

    for match in data["matches"]:
        if match["match_id"] == req.match_id:
            for over in match["overs_data"]:
                if over["over"] == req.over_num:
                    captain_positions = over["actual_captain_field"]["positions"]
                    over_context = {
                        "bowler": over["bowler"],
                        "batsmen": over["batsmen"],
                        "score": over["score_at_start"],
                        "runs_scored": over["runs"],
                        "wickets": over["wickets"]
                    }
                    break

    if not captain_positions:
        return {"error": "Match/over data not found"}

    fan_dicts = [p.dict() for p in req.fan_positions]
    result = calculate_tactical_score(fan_dicts, captain_positions)
    result["captain_positions"] = captain_positions
    result["over_context"] = over_context
    result["bowler_match"] = req.bowler_choice == over_context.get("bowler", "")
    if result["bowler_match"]:
        result["total_score"] = min(100, result["total_score"] + 10)
        result["badges"].insert(0, {"name": "🎳 Bowler's Pick", "color": "#FF6600"})

    return result
