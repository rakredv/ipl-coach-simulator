import React, { useEffect, useState } from 'react';
import { useGame } from '../context/GameContext';

function LiveBall({ event }) {
  const color = event === 'W' ? '#FF3D00' : event === '6' ? '#FFD700' : event === '4' ? '#00C851' : '#aaa';
  return (
    <div style={{
      width: 28, height: 28, borderRadius: '50%', background: color,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 12, fontWeight: 800, color: '#fff',
      boxShadow: `0 0 10px ${color}88`,
      animation: 'scoreReveal 0.3s ease-out',
      flexShrink: 0,
    }}>{event}</div>
  );
}

export default function Scoreboard() {
  const { liveState, wsConnected, overData, selectedMatch } = useGame();
  const [recentBalls, setRecentBalls] = useState([]);

  useEffect(() => {
    if (liveState?.last_ball) {
      setRecentBalls(prev => [...prev.slice(-5), liveState.last_ball]);
    }
  }, [liveState]);

  const match = liveState || (selectedMatch ? { title: selectedMatch.title } : null);

  return (
    <div style={{
      background: 'linear-gradient(135deg, #0f1c2e, #0a1520)',
      border: '1px solid #1a3050',
      borderRadius: 14,
      padding: '14px 16px',
      width: '100%',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <div style={{
            width: 8, height: 8, borderRadius: '50%',
            background: wsConnected ? '#00C851' : '#FF3D00',
            boxShadow: wsConnected ? '0 0 8px #00C851' : 'none',
            animation: wsConnected ? 'pulse 1.5s infinite' : 'none',
          }} />
          <span style={{ fontSize: 11, color: '#6b7a9a', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
            {wsConnected ? 'Live' : 'Demo'}
          </span>
        </div>
        <span style={{ fontSize: 10, color: '#FFD700', fontWeight: 700 }}>📺 SCORECARD</span>
      </div>

      {/* Match title */}
      <div style={{ fontSize: 13, fontWeight: 700, color: '#e8edf5', marginBottom: 8, lineHeight: 1.3 }}>
        {match?.title || 'Select a Match'}
      </div>

      {/* Score */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 6 }}>
        <span style={{
          fontSize: 38, fontWeight: 800, color: '#fff',
          fontFamily: 'Rajdhani, sans-serif', lineHeight: 1,
        }}>
          {liveState?.score || (overData?.over?.score_at_start || '—')}
        </span>
        <div>
          <div style={{ fontSize: 11, color: '#6b7a9a' }}>
            OV {liveState?.overs || overData?.over?.over || '—'}
          </div>
          <div style={{ fontSize: 11, color: '#FF6B00' }}>
            RR: {liveState?.run_rate || '—'}
          </div>
        </div>
      </div>

      {/* Teams */}
      {(liveState || selectedMatch) && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
          <div style={{
            flex: 1, background: '#1565C022', border: '1px solid #1565C044',
            borderRadius: 8, padding: '5px 8px', textAlign: 'center'
          }}>
            <div style={{ fontSize: 10, color: '#6b7a9a' }}>BATTING</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#42A5F5' }}>
              {liveState?.batting_team || selectedMatch?.teams?.batting || '—'}
            </div>
          </div>
          <div style={{
            flex: 1, background: '#FF6B0015', border: '1px solid #FF6B0030',
            borderRadius: 8, padding: '5px 8px', textAlign: 'center'
          }}>
            <div style={{ fontSize: 10, color: '#6b7a9a' }}>FIELDING</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#FF6B00' }}>
              {liveState?.fielding_team || selectedMatch?.teams?.fielding || '—'}
            </div>
          </div>
        </div>
      )}

      {/* Over context */}
      {overData?.over && (
        <div style={{ marginBottom: 10 }}>
          <div style={{ fontSize: 10, color: '#6b7a9a', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>Over {overData.over.over}</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ background: '#1a2235', border: '1px solid #2a3a55', borderRadius: 6, padding: '3px 8px', fontSize: 11, color: '#aaa' }}>
              🎳 {overData.over.bowler}
            </span>
            {overData.over.batsmen?.map(b => (
              <span key={b} style={{ background: '#1a2235', border: '1px solid #2a3a55', borderRadius: 6, padding: '3px 8px', fontSize: 11, color: '#aaa' }}>
                🏏 {b}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Recent balls */}
      {recentBalls.length > 0 && (
        <div>
          <div style={{ fontSize: 10, color: '#6b7a9a', marginBottom: 5, textTransform: 'uppercase', letterSpacing: 1 }}>This Over</div>
          <div style={{ display: 'flex', gap: 5 }}>
            {recentBalls.map((b, i) => <LiveBall key={i} event={b} />)}
          </div>
        </div>
      )}

      {/* Commentary */}
      {liveState?.commentary && (
        <div style={{
          marginTop: 10, padding: '8px 10px',
          background: '#0a1520', borderRadius: 8,
          fontSize: 11, color: '#FFD700', fontStyle: 'italic', lineHeight: 1.4,
          borderLeft: '3px solid #FFD700',
        }}>
          "{liveState.commentary}"
        </div>
      )}
    </div>
  );
}
