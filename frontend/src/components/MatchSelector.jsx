import React, { useEffect, useState } from 'react';
import { useGame } from '../context/GameContext';
import axios from 'axios';

const TEAM_COLORS = {
  CSK: '#FFD700', MI: '#1565C0', RCB: '#CC0000', KKR: '#4A0080',
  SRH: '#FF6200', DC: '#004C93', PBKS: '#C41E3A', RR: '#E91E8C',
  GT: '#1B4F72', LSG: '#00C0C0',
};

export default function MatchSelector() {
  const { setSelectedMatch, setSelectedOver, loadOver, setPhase, API_BASE } = useGame();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMatchId, setSelectedMatchId] = useState(null);
  const [selectedMatchData, setSelectedMatchData] = useState(null);
  const [overChoice, setOverChoice] = useState(null);
  const [bowlerChoice, setBowlerChoice] = useState('');

  useEffect(() => {
    axios.get(`${API_BASE}/api/matches/`).then(res => {
      setMatches(res.data.matches || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [API_BASE]);

  const handleSelectMatch = async (match) => {
    setSelectedMatchId(match.match_id);
    setSelectedMatchData(null);
    const res = await axios.get(`${API_BASE}/api/matches/${match.match_id}`);
    setSelectedMatchData(res.data);
    setOverChoice(null);
  };

  const handlePlay = () => {
    if (!selectedMatchData || !overChoice) return;
    const match = matches.find(m => m.match_id === selectedMatchId);
    setSelectedMatch(match);
    setSelectedOver(overChoice);
    loadOver(selectedMatchId, overChoice);
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 200 }}>
      <div style={{ textAlign: 'center', color: '#6b7a9a' }}>
        <div style={{ fontSize: 40, marginBottom: 10, animation: 'pulse 1s infinite' }}>🏏</div>
        Loading matches...
      </div>
    </div>
  );

  return (
    <div>
      <h2 style={{ fontFamily: 'Rajdhani', fontSize: 22, color: '#FF6B00', marginBottom: 16, letterSpacing: 2 }}>
        SELECT MATCH
      </h2>

      {/* Match cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
        {matches.map(match => {
          const battingColor = TEAM_COLORS[match.teams?.batting] || '#FF6B00';
          const fieldColor = TEAM_COLORS[match.teams?.fielding] || '#1565C0';
          const isSelected = selectedMatchId === match.match_id;
          return (
            <div key={match.match_id}
              onClick={() => handleSelectMatch(match)}
              style={{
                background: isSelected ? 'linear-gradient(135deg, #1a2235, #162030)' : '#111827',
                border: `1.5px solid ${isSelected ? '#FF6B00' : '#1a2235'}`,
                borderRadius: 12, padding: '14px 16px', cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: isSelected ? '0 0 20px rgba(255,107,0,0.2)' : 'none',
              }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#e8edf5' }}>{match.title}</div>
                {isSelected && <div style={{ fontSize: 11, color: '#FF6B00', fontWeight: 700 }}>✓ SELECTED</div>}
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 11, color: battingColor, background: `${battingColor}15`, border: `1px solid ${battingColor}40`, borderRadius: 6, padding: '2px 8px' }}>
                  🏏 {match.teams?.batting}
                </span>
                <span style={{ fontSize: 11, color: fieldColor, background: `${fieldColor}15`, border: `1px solid ${fieldColor}40`, borderRadius: 6, padding: '2px 8px' }}>
                  🥊 {match.teams?.fielding}
                </span>
                <span style={{ fontSize: 11, color: '#6b7a9a', padding: '2px 8px' }}>📍 {match.venue}</span>
              </div>
              <div style={{ marginTop: 6, fontSize: 11, color: '#00C851' }}>🏁 {match.result}</div>
            </div>
          );
        })}
      </div>

      {/* Over selector */}
      {selectedMatchData && (
        <div style={{ marginBottom: 20 }}>
          <h3 style={{ fontFamily: 'Rajdhani', fontSize: 16, color: '#FFD700', marginBottom: 10, letterSpacing: 1 }}>
            CHOOSE AN OVER TO SIMULATE
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {selectedMatchData.overs_data?.map(over => (
              <button key={over.over}
                onClick={() => { setOverChoice(over.over); setBowlerChoice(over.bowler); }}
                style={{
                  background: overChoice === over.over ? 'linear-gradient(135deg, #FF6B00, #ff8c00)' : '#1a2235',
                  border: `1px solid ${overChoice === over.over ? '#FF6B00' : '#2a3a55'}`,
                  borderRadius: 8, padding: '8px 14px', cursor: 'pointer', color: 'white',
                  transition: 'all 0.2s', fontSize: 13, fontWeight: 600,
                  boxShadow: overChoice === over.over ? '0 4px 14px rgba(255,107,0,0.4)' : 'none',
                }}>
                <div>Over {over.over}</div>
                <div style={{ fontSize: 10, color: overChoice === over.over ? '#FFD700' : '#6b7a9a', marginTop: 2 }}>
                  {over.bowler?.split(' ').pop()}
                </div>
                <div style={{ fontSize: 10, color: overChoice === over.over ? '#ffffffaa' : '#6b7a9a' }}>
                  {over.score_at_start} → {over.score_at_end}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Play button */}
      {overChoice && (
        <button className="btn-primary" style={{ width: '100%', padding: '14px', fontSize: 17 }} onClick={handlePlay}>
          🎮 Start Tactical Simulation
        </button>
      )}
    </div>
  );
}
