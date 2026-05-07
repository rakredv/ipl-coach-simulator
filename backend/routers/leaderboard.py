from fastapi import APIRouter
from pydantic import BaseModel
from typing import List
import json, os
from datetime import datetime

router = APIRouter()
DATA_FILE = os.path.join(os.path.dirname(__file__), "../data/leaderboard.json")

def load_leaderboard():
    if not os.path.exists(DATA_FILE):
        return {"players": []}
    with open(DATA_FILE) as f:
        return json.load(f)

def save_leaderboard(data):
    with open(DATA_FILE, "w") as f:
        json.dump(data, f, indent=2)

class ScoreEntry(BaseModel):
    player_name: str
    score: float
    match_id: str
    badges: List[dict] = []

@router.get("/")
async def get_leaderboard():
    data = load_leaderboard()
    sorted_players = sorted(data["players"], key=lambda x: x["total_score"], reverse=True)
    return {"leaderboard": sorted_players[:20], "total_players": len(sorted_players)}

@router.post("/submit")
async def submit_score(entry: ScoreEntry):
    data = load_leaderboard()
    player_entry = None
    for p in data["players"]:
        if p["name"] == entry.player_name:
            player_entry = p
            break

    if player_entry:
        player_entry["total_score"] = round(player_entry["total_score"] + entry.score, 1)
        player_entry["matches_played"] += 1
        player_entry["avg_score"] = round(player_entry["total_score"] / player_entry["matches_played"], 1)
        all_badges = player_entry.get("badges", []) + [b["name"] for b in entry.badges]
        player_entry["badges"] = list(set(all_badges))[-5:]
        player_entry["last_played"] = datetime.utcnow().isoformat()
    else:
        data["players"].append({
            "name": entry.player_name,
            "total_score": round(entry.score, 1),
            "matches_played": 1,
            "avg_score": round(entry.score, 1),
            "badges": [b["name"] for b in entry.badges],
            "last_played": datetime.utcnow().isoformat()
        })

    save_leaderboard(data)
    sorted_players = sorted(data["players"], key=lambda x: x["total_score"], reverse=True)
    rank = next((i+1 for i, p in enumerate(sorted_players) if p["name"] == entry.player_name), 0)
    return {"success": True, "rank": rank, "message": f"Score submitted! You're ranked #{rank}"}
