from fastapi import APIRouter
import json, os

router = APIRouter()
DATA_PATH = os.path.join(os.path.dirname(__file__), "../data/historical_matches.json")

def load_data():
    with open(DATA_PATH) as f:
        return json.load(f)

@router.get("/")
async def get_matches():
    data = load_data()
    return {"matches": [{"match_id": m["match_id"], "title": m["title"], "teams": m["teams"],
                         "venue": m["venue"], "result": m["result"]} for m in data["matches"]]}

@router.get("/{match_id}")
async def get_match(match_id: str):
    data = load_data()
    for match in data["matches"]:
        if match["match_id"] == match_id:
            return match
    return {"error": "Match not found"}

@router.get("/{match_id}/over/{over_num}")
async def get_over(match_id: str, over_num: int):
    data = load_data()
    for match in data["matches"]:
        if match["match_id"] == match_id:
            for over in match["overs_data"]:
                if over["over"] == over_num:
                    # Return over without revealing captain's actual field
                    safe = dict(over)
                    safe.pop("actual_captain_field", None)
                    return {"over": safe, "field_positions": data["field_positions"]}
    return {"error": "Over not found"}

@router.get("/positions/all")
async def get_positions():
    data = load_data()
    return {"field_positions": data["field_positions"]}
