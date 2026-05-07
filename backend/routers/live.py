from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import List
import json, asyncio, random
from datetime import datetime

router = APIRouter()

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except:
                pass

manager = ConnectionManager()

LIVE_MATCH_STATE = {
    "match_id": "LIVE_IPL",
    "title": "CSK vs MI - Live",
    "innings": 1,
    "batting_team": "MI",
    "fielding_team": "CSK",
    "score": "0/0",
    "overs": "0.0",
    "current_batsmen": ["Rohit Sharma", "Ishan Kishan"],
    "current_bowler": "Deepak Chahar",
    "status": "live",
    "last_ball": "",
    "run_rate": 0.0,
}

BALL_EVENTS = ["1", "2", "4", "6", "W", "0", "1", "2", "0", "1", "4", "1", "W", "2", "0", "6"]

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        ball_idx = 0
        runs = 0
        wickets = 0
        balls = 0

        while True:
            await asyncio.sleep(30)
            event = BALL_EVENTS[ball_idx % len(BALL_EVENTS)]
            ball_idx += 1
            balls += 1

            if event == "W":
                wickets += 1
                wickets = min(wickets, 10)
                commentary = f"WICKET! {random.choice(['Clean bowled!', 'Caught behind!', 'LBW!', 'Caught at slip!'])}"
            elif event == "4":
                runs += 4
                commentary = "FOUR! Beautiful shot through the covers!"
            elif event == "6":
                runs += 6
                commentary = "SIX! Massive hit over long-on!"
            else:
                r = int(event)
                runs += r
                commentary = f"{r} run{'s' if r != 1 else ''} taken"

            overs_completed = balls // 6
            balls_in_over = balls % 6
            LIVE_MATCH_STATE["score"] = f"{runs}/{wickets}"
            LIVE_MATCH_STATE["overs"] = f"{overs_completed}.{balls_in_over}"
            LIVE_MATCH_STATE["run_rate"] = round(runs / (balls / 6) if balls > 0 else 0, 2)
            LIVE_MATCH_STATE["last_ball"] = event
            LIVE_MATCH_STATE["commentary"] = commentary
            LIVE_MATCH_STATE["timestamp"] = datetime.utcnow().isoformat()

            await manager.broadcast(json.dumps(LIVE_MATCH_STATE))
    except WebSocketDisconnect:
        manager.disconnect(websocket)

@router.get("/state")
async def get_live_state():
    return LIVE_MATCH_STATE
