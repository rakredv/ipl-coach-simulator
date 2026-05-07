import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [playerName, setPlayerName] = useState(localStorage.getItem('ipl_player') || '');
  const [totalPoints, setTotalPoints] = useState(0);
  const [badges, setBadges] = useState([]);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [selectedOver, setSelectedOver] = useState(null);
  const [overData, setOverData] = useState(null);
  const [fanPositions, setFanPositions] = useState([]);
  const [bowlerChoice, setBowlerChoice] = useState('');
  const [scoreResult, setScoreResult] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [liveState, setLiveState] = useState(null);
  const [phase, setPhase] = useState('select'); // select | place | result
  const [loading, setLoading] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);

  // Fetch leaderboard
  const fetchLeaderboard = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/leaderboard/`);
      setLeaderboard(res.data.leaderboard || []);
    } catch {}
  };

  // WebSocket for live match
  useEffect(() => {
    const ws = new WebSocket(`ws://localhost:8000/api/live/ws`);
    ws.onopen = () => setWsConnected(true);
    ws.onmessage = (e) => setLiveState(JSON.parse(e.data));
    ws.onclose = () => setWsConnected(false);
    ws.onerror = () => setWsConnected(false);
    return () => ws.close();
  }, []);

  useEffect(() => { fetchLeaderboard(); }, []);

  const loadOver = async (matchId, overNum) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/api/matches/${matchId}/over/${overNum}`);
      setOverData(res.data);
      // Init fan positions on the bench (unassigned)
      const positions = (res.data.over?.field_placement?.positions || []).map(p => ({
        ...p,
        x: null,
        y: null,
        name: null
      }));
      setFanPositions(positions);
      setBowlerChoice(res.data.over?.bowler || '');
      setPhase('place');
      setScoreResult(null);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const submitDecision = async () => {
    if (!selectedMatch || !selectedOver) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/api/scoring/evaluate`, {
        match_id: selectedMatch.match_id,
        over_num: selectedOver,
        fan_positions: fanPositions,
        bowler_choice: bowlerChoice,
      });
      setScoreResult(res.data);
      setTotalPoints(p => p + res.data.total_score);
      const newBadges = [...badges, ...(res.data.badges || [])];
      setBadges(newBadges.slice(-10));
      setPhase('result');
      // Submit to leaderboard
      if (playerName) {
        await axios.post(`${API_BASE}/api/leaderboard/submit`, {
          player_name: playerName,
          score: res.data.total_score,
          match_id: selectedMatch.match_id,
          badges: res.data.badges || [],
        });
        fetchLeaderboard();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const savePlayerName = (name) => {
    setPlayerName(name);
    localStorage.setItem('ipl_player', name);
  };

  return (
    <GameContext.Provider value={{
      playerName, setPlayerName: savePlayerName,
      totalPoints, badges,
      selectedMatch, setSelectedMatch,
      selectedOver, setSelectedOver,
      overData, fanPositions, setFanPositions,
      bowlerChoice, setBowlerChoice,
      scoreResult, leaderboard,
      liveState, wsConnected,
      phase, setPhase, loading,
      loadOver, submitDecision,
      fetchLeaderboard, API_BASE,
    }}>
      {children}
    </GameContext.Provider>
  );
}

export const useGame = () => useContext(GameContext);
