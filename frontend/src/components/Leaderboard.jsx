import React, { useEffect } from 'react';
import { useGame } from '../context/GameContext';

const RANK_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32'];
const RANK_ICONS = ['🥇', '🥈', '🥉'];

export default function Leaderboard() {
  const { leaderboard, fetchLeaderboard, playerName, totalPoints } = useGame();

  useEffect(() => {
    fetchLeaderboard();
    const interval = setInterval(fetchLeaderboard, 15000);
    return () => clearInterval(interval);
  }, []);

  const myRank = leaderboard.findIndex(p => p.name === playerName) + 1;

  return (
    <div style={{
      background: 'linear-gradient(160deg, #0f1c2e, #0a1520)',
      border: '1px solid #1a3050',
      borderRadius: 14,
      padding: '14px 16px',
      width: '100%',
      maxHeight: 400,
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <span style={{ fontSize: 16 }}>🏆</span>
          <span style={{ fontFamily: 'Rajdhani', fontSize: 15, fontWeight: 700, color: '#FFD700', letterSpacing: 1 }}>
            LEADERBOARD
          </span>
        </div>
        {myRank > 0 && (
          <div style={{
            background: '#FF6B0020', border: '1px solid #FF6B0044',
            borderRadius: 20, padding: '2px 10px',
            fontSize: 11, color: '#FF6B00', fontWeight: 700,
          }}>
            You: #{myRank}
          </div>
        )}
      </div>

      {/* My score summary */}
      {playerName && (
        <div style={{
          background: 'linear-gradient(135deg, #FF6B0015, #FFD70010)',
          border: '1px solid #FF6B0030',
          borderRadius: 10, padding: '8px 12px', marginBottom: 12,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <div style={{ fontSize: 11, color: '#6b7a9a' }}>Your Total Points</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#FFD700', fontFamily: 'Rajdhani', lineHeight: 1.1 }}>
              {Math.round(totalPoints)}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11, color: '#6b7a9a' }}>{playerName}</div>
            <div style={{ fontSize: 11, color: '#FF6B00', marginTop: 2 }}>
              {myRank > 0 ? `Rank #${myRank}` : 'Unranked'}
            </div>
          </div>
        </div>
      )}

      {/* Board */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {leaderboard.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#6b7a9a', fontSize: 12, marginTop: 20 }}>
            <div style={{ fontSize: 30, marginBottom: 8 }}>🏏</div>
            Be the first to play and top the board!
          </div>
        ) : (
          leaderboard.map((player, i) => {
            const isMe = player.name === playerName;
            return (
              <div key={player.name} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '8px 10px', borderRadius: 9, marginBottom: 4,
                background: isMe ? 'rgba(255,107,0,0.12)' : i % 2 === 0 ? '#ffffff05' : 'transparent',
                border: isMe ? '1px solid rgba(255,107,0,0.3)' : '1px solid transparent',
                transition: 'background 0.2s',
              }}>
                <div style={{
                  width: 24, height: 24, borderRadius: '50%',
                  background: i < 3 ? `${RANK_COLORS[i]}22` : '#1a2235',
                  border: `1px solid ${i < 3 ? RANK_COLORS[i] : '#2a3a55'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: i < 3 ? 13 : 10, fontWeight: 700,
                  color: i < 3 ? RANK_COLORS[i] : '#6b7a9a', flexShrink: 0,
                }}>
                  {i < 3 ? RANK_ICONS[i] : `#${i + 1}`}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: isMe ? '#FF6B00' : '#e8edf5', truncate: true }}>
                    {player.name} {isMe && '(You)'}
                  </div>
                  <div style={{ fontSize: 10, color: '#6b7a9a' }}>
                    {player.matches_played} match{player.matches_played !== 1 ? 'es' : ''} · Avg: {player.avg_score}
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{
                    fontSize: 16, fontWeight: 800, fontFamily: 'Rajdhani',
                    color: i < 3 ? RANK_COLORS[i] : '#e8edf5'
                  }}>
                    {Math.round(player.total_score)}
                  </div>
                  <div style={{ fontSize: 9, color: '#6b7a9a' }}>PTS</div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
