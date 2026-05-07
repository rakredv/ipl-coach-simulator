from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from routers import matches, scoring, leaderboard, live

app = FastAPI(
    title="IPL Coach Simulator API",
    description="Real-time IPL tactical decision coaching simulator",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(matches.router, prefix="/api/matches", tags=["Matches"])
app.include_router(scoring.router, prefix="/api/scoring", tags=["Scoring"])
app.include_router(leaderboard.router, prefix="/api/leaderboard", tags=["Leaderboard"])
app.include_router(live.router, prefix="/api/live", tags=["Live"])

@app.get("/")
async def root():
    return {"message": "IPL Coach Simulator API is running!", "status": "ok"}

@app.get("/health")
async def health():
    return {"status": "healthy"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
