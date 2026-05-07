import React, { useEffect, useState } from 'react';
import { useGame } from '../context/GameContext';

function ScoreBar({ score }) {
  const [animated, setAnimated] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setAnimated(score), 300);
    return () => clearTimeout(t);
  }, [score]);

  const color = score >= 80 ? '#00C851' : score >= 60 ? '#FFD700' : score >= 40 ? '#FF6B00' : '#FF3D00';
  return (
    <div style={{ width: '100%', marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 12, color: '#6b7a9a', fontWeight: 600 }}>Tactical Merit Score</span>
        <span style={{ fontSize: 22, fontWeight: 800, color, fontFamily: 'Rajdhani' }}>{score.toFixed(1)}%</span>
      </div>
      <div style={{ width: '100%', height: 10, background: '#1a2235', borderRadius: 5, overflow: 'hidden' }}>
        <div style={{
          width: `${animated}%`, height: '100%', borderRadius: 5,
          background: `linear-gradient(90deg, ${color}88, ${color})`,
          transition: 'width 1.2s cubic-bezier(0.34,1.56,0.64,1)',
          boxShadow: `0 0 10px ${color}66`,
        }} />
      </div>
    </div>
  );
}

function PositionRow({ pos }) {
  const color = pos.score >= 80 ? '#00C851' : pos.score >= 50 ? '#FFD700' : '#FF6B00';
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '6px 10px', borderRadius: 8, marginBottom: 4,
      background: '#0a1520', border: `1px solid ${color}20`,
    }}>
      <div style={{ flex: 1 }}>
        <span style={{ fontSize: 12, color: '#e8edf5' }}>
          {pos.distance < 2 ? '✅' : pos.distance < 8 ? '⚠️' : '❌'} {pos.position}
        </span>
        {pos.captain_actual && pos.captain_actual !== pos.position && (
          <span style={{ fontSize: 10, color: '#6b7a9a', marginLeft: 6 }}>→ Captain: {pos.captain_actual}</span>
        )}
      </div>
      <div style={{ fontSize: 14, fontWeight: 700, color, fontFamily: 'Rajdhani', minWidth: 40, textAlign: 'right' }}>
        {pos.score.toFixed(0)}
      </div>
    </div>
  );
}

export default function ResultPanel() {
  const { scoreResult, phase, setPhase, setSelectedOver, selectedMatch } = useGame();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (phase === 'result' && scoreResult) {
      setTimeout(() => setShow(true), 100);
    } else {
      setShow(false);
    }
  }, [phase, scoreResult]);

  if (phase !== 'result' || !scoreResult) return null;

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, padding: 16,
      opacity: show ? 1 : 0, transition: 'opacity 0.4s',
    }}>
      <div style={{
        background: 'linear-gradient(160deg, #0f1c2e, #0a1520)',
        border: '1px solid #1a3050',
        borderRadius: 18, padding: 28,
        maxWidth: 540, width: '100%',
        maxHeight: '90vh', overflowY: 'auto',
        transform: show ? 'scale(1)' : 'scale(0.85)',
        transition: 'transform 0.5s cubic-bezier(0.34,1.56,0.64,1)',
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div style={{ fontSize: 48, marginBottom: 8, animation: 'scoreReveal 0.6s ease-out' }}>
            {scoreResult.total_score >= 80 ? '🏆' : scoreResult.total_score >= 60 ? '⭐' : scoreResult.total_score >= 40 ? '🎯' : '📚'}
          </div>
          <h2 style={{ fontFamily: 'Rajdhani', fontSize: 26, color: '#FFD700', letterSpacing: 2, marginBottom: 4 }}>
            RESULTS
          </h2>
          {selectedMatch && (
            <div style={{ fontSize: 12, color: '#6b7a9a' }}>{selectedMatch.title}</div>
          )}
        </div>

        {/* Score bar */}
        <ScoreBar score={scoreResult.total_score} />

        {/* Badges */}
        {scoreResult.badges?.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16, justifyContent: 'center' }}>
            {scoreResult.badges.map((b, i) => (
              <div key={i} style={{
                background: `${b.color}20`, border: `1px solid ${b.color}60`,
                borderRadius: 20, padding: '5px 14px',
                fontSize: 13, fontWeight: 700, color: b.color,
                animation: `scoreReveal 0.5s ${i * 0.15}s ease-out both`,
              }}>{b.name}</div>
            ))}
          </div>
        )}

        {/* Bowler match */}
        {scoreResult.bowler_match && (
          <div style={{
            background: '#00C85115', border: '1px solid #00C85140',
            borderRadius: 10, padding: '8px 14px', marginBottom: 16,
            textAlign: 'center', fontSize: 13, color: '#00C851',
          }}>
            🎳 Bowler choice matched the captain! +10 bonus points
          </div>
        )}

        {/* Feedback */}
        <div style={{
          background: '#111827', borderRadius: 10, padding: '12px 14px', marginBottom: 16,
          fontSize: 13, color: '#aaa', lineHeight: 1.6, borderLeft: '3px solid #FF6B00',
        }}>
          {scoreResult.feedback}
        </div>

        {/* Position breakdown */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#6b7a9a', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>
            Position Breakdown
          </div>
          {scoreResult.position_scores?.map((pos, i) => (
            <PositionRow key={i} pos={pos} />
          ))}
        </div>

        {/* Captain's reveal preview */}
        <div style={{
          background: '#FFD70010', border: '1px solid #FFD70030',
          borderRadius: 10, padding: '10px 14px', marginBottom: 20, fontSize: 12, color: '#FFD700'
        }}>
          💡 <strong>Captain's Field</strong>: The gold circles on the ground show where the captain actually placed his fielders. Review and learn!
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn-secondary" style={{ flex: 1 }} onClick={() => {
            setPhase('select');
            setSelectedOver(null);
          }}>
            ← Back to Matches
          </button>
          <button className="btn-primary" style={{ flex: 1 }} onClick={() => setPhase('place')}>
            🔄 Retry Same Over
          </button>
        </div>
      </div>
    </div>
  );
}
