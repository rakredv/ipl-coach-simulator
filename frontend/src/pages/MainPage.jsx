import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import CricketGround from '../components/CricketGround';
import Scoreboard from '../components/Scoreboard';
import Leaderboard from '../components/Leaderboard';
import MatchSelector from '../components/MatchSelector';
import ResultPanel from '../components/ResultPanel';

function NameModal({ onConfirm }) {
  const [name, setName] = useState('');
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.92)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000,
    }}>
      <div style={{
        background: 'linear-gradient(160deg, #0f1c2e, #0a1520)',
        border: '1px solid #FF6B0040', borderRadius: 18, padding: 36,
        maxWidth: 400, width: '90%', textAlign: 'center',
        boxShadow: '0 0 60px rgba(255,107,0,0.2)',
      }}>
        <div style={{ fontSize: 60, marginBottom: 12 }}>🏏</div>
        <h1 style={{ fontFamily: 'Rajdhani', fontSize: 28, color: '#FFD700', letterSpacing: 2, marginBottom: 6 }}>
          IPL COACH SIMULATOR
        </h1>
        <p style={{ color: '#6b7a9a', fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>
          Think like an IPL captain. Place your fielders, pick your bowler — and see how your tactical mind stacks up against the real captain!
        </p>
        <input
          type="text"
          placeholder="Enter your name..."
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && name.trim() && onConfirm(name.trim())}
          style={{
            width: '100%', padding: '12px 16px', borderRadius: 10,
            background: '#111827', border: '1.5px solid #2a3a55',
            color: '#e8edf5', fontSize: 15, outline: 'none', marginBottom: 16,
            fontFamily: 'Exo 2, sans-serif',
          }}
          autoFocus
        />
        <button className="btn-primary" style={{ width: '100%', padding: 14, fontSize: 16 }}
          disabled={!name.trim()}
          onClick={() => onConfirm(name.trim())}>
          Enter the Field →
        </button>
      </div>
    </div>
  );
}

function BowlerSelector() {
  const { overData, bowlerChoice, setBowlerChoice, phase } = useGame();
  if (!overData || phase !== 'place') return null;
  const allBowlers = ['Deepak Chahar', 'Matheesha Pathirana', 'Ravindra Jadeja', 'Mitchell Starc', 'Sunil Narine', 'Hardik Pandya', 'Rashid Khan'];

  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontSize: 12, color: '#6b7a9a', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1, fontWeight: 600 }}>
        🎳 Choose Your Bowler
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {allBowlers.map(b => (
          <button key={b}
            onClick={() => setBowlerChoice(b)}
            style={{
              background: bowlerChoice === b ? 'rgba(255,107,0,0.2)' : '#0a1520',
              border: `1px solid ${bowlerChoice === b ? '#FF6B00' : '#2a3a55'}`,
              borderRadius: 20, padding: '5px 12px', cursor: 'pointer',
              color: bowlerChoice === b ? '#FF6B00' : '#6b7a9a',
              fontSize: 12, fontWeight: 600, transition: 'all 0.15s',
            }}>
            {b}
          </button>
        ))}
      </div>
    </div>
  );
}

function PlayerBench() {
  const { fanPositions, setFanPositions, phase } = useGame();
  
  if (phase !== 'place') return null;

  const benchedPlayers = fanPositions.filter(p => p.x === null);

  return (
    <div 
      style={{ marginBottom: 14 }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const playerId = e.dataTransfer.getData('playerId');
        if (playerId) {
          setFanPositions(prev => prev.map(p => 
            p.id === playerId ? { ...p, x: null, y: null, name: null } : p
          ));
        }
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <div style={{ fontSize: 12, color: '#6b7a9a', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 600 }}>
          🪑 Player Bench (Drag to Field)
        </div>
        <div style={{ fontSize: 11, color: '#FF6B00' }}>{benchedPlayers.length} unassigned</div>
      </div>
      <div style={{ 
        display: 'flex', flexWrap: 'wrap', gap: 6, 
        minHeight: 40, padding: '8px', 
        background: '#0a1520', borderRadius: 8,
        border: '1px dashed #2a3a55'
      }}>
        {benchedPlayers.length === 0 && (
          <div style={{ fontSize: 12, color: '#6b7a9a', width: '100%', textAlign: 'center', padding: '4px 0' }}>
            All players assigned
          </div>
        )}
        {benchedPlayers.map(p => (
          <div 
            key={p.id}
            draggable
            onDragStart={(e) => e.dataTransfer.setData('playerId', p.id)}
            style={{
              background: '#1565C0', color: 'white',
              padding: '4px 10px', borderRadius: 20,
              fontSize: 12, fontWeight: 600, cursor: 'grab',
              userSelect: 'none',
              boxShadow: '0 2px 5px rgba(0,0,0,0.3)',
              border: '1px solid #42A5F5'
            }}
          >
            {p.player}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MainPage() {
  const {
    playerName, setPlayerName,
    phase, setPhase,
    scoreResult, loading, submitDecision,
    overData, selectedMatch,
  } = useGame();

  if (!playerName) return <NameModal onConfirm={setPlayerName} />;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--ipl-darker)', display: 'flex', flexDirection: 'column' }}>
      {/* Top nav */}
      <nav style={{
        background: 'linear-gradient(90deg, #060910, #0a0e1a)',
        borderBottom: '1px solid #1a2235',
        padding: '0 20px', height: 56,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        position: 'sticky', top: 0, zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 22 }}>🏏</span>
          <span style={{ fontFamily: 'Rajdhani', fontSize: 20, fontWeight: 800, color: '#FFD700', letterSpacing: 2 }}>
            IPL COACH
          </span>
          <span style={{
            background: 'linear-gradient(135deg, #FF6B00, #ff4500)',
            color: 'white', fontSize: 10, fontWeight: 800,
            padding: '2px 8px', borderRadius: 4, letterSpacing: 1,
          }}>SIMULATOR</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ fontSize: 13, color: '#6b7a9a' }}>
            👤 <span style={{ color: '#FF6B00', fontWeight: 700 }}>{playerName}</span>
          </div>
          {phase !== 'select' && (
            <button className="btn-secondary" style={{ padding: '5px 14px', fontSize: 12 }}
              onClick={() => setPhase('select')}>
              ← Matches
            </button>
          )}
        </div>
      </nav>

      {/* Main layout */}
      <div style={{ flex: 1, display: 'flex', gap: 0, maxWidth: 1400, margin: '0 auto', width: '100%', padding: '16px 12px' }}>

        {/* LEFT: Scoreboard */}
        <div style={{ width: 240, flexShrink: 0, paddingRight: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Scoreboard />
          {phase === 'place' && (
            <div style={{
              background: 'linear-gradient(135deg, #0f1c2e, #0a1520)',
              border: '1px solid #1a3050', borderRadius: 14, padding: 14,
            }}>
              <div style={{ fontSize: 11, color: '#6b7a9a', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>How to Play</div>
              <div style={{ fontSize: 12, color: '#aaa', lineHeight: 1.7 }}>
                <div>1. 🖱 Drag fielders on the pitch</div>
                <div>2. 🎳 Pick your bowler below</div>
                <div>3. 🚀 Submit & compare with captain</div>
                <div>4. 📊 Earn points + badges!</div>
              </div>
            </div>
          )}
        </div>

        {/* CENTER: Ground / Match Selector */}
        <div style={{ flex: 1, minWidth: 0, paddingRight: 12 }}>
          {phase === 'select' ? (
            <div style={{
              background: 'linear-gradient(160deg, #0f1c2e, #0a1520)',
              border: '1px solid #1a3050', borderRadius: 14, padding: 20,
            }}>
              <MatchSelector />
            </div>
          ) : (
            <div style={{
              background: 'linear-gradient(160deg, #0f1c2e, #0a1520)',
              border: '1px solid #1a3050', borderRadius: 14, padding: 16,
            }}>
              {/* Phase header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div>
                  <h2 style={{ fontFamily: 'Rajdhani', fontSize: 20, color: '#FF6B00', letterSpacing: 2 }}>
                    {phase === 'place' ? '🎯 SET YOUR FIELD' : '✅ FIELD SET'}
                  </h2>
                  {overData?.over && (
                    <div style={{ fontSize: 12, color: '#6b7a9a' }}>
                      Over {overData.over.over} · {overData.over.bowler} bowling · {overData.over.batsmen?.join(' & ')}
                    </div>
                  )}
                </div>
                {phase === 'place' && (
                  <div style={{
                    background: '#FF6B0015', border: '1px solid #FF6B0030',
                    borderRadius: 8, padding: '5px 12px', fontSize: 12, color: '#FF6B00'
                  }}>
                    {overData?.over?.score_at_start || '—'}
                  </div>
                )}
              </div>

              {/* Player Bench for Dragging */}
              <PlayerBench />

              {/* Cricket Ground */}
              <CricketGround
                showCaptain={phase === 'result'}
                captainPositions={scoreResult?.captain_positions || []}
              />

              {/* Bowler selector */}
              {phase === 'place' && <BowlerSelector />}

              {/* Submit button */}
              {phase === 'place' && (
                <button
                  className="btn-primary"
                  style={{ width: '100%', padding: 14, fontSize: 16, marginTop: 8 }}
                  onClick={submitDecision}
                  disabled={loading}
                >
                  {loading ? '⏳ Analysing...' : '🚀 Submit & Compare with Captain'}
                </button>
              )}
            </div>
          )}
        </div>

        {/* RIGHT: Leaderboard + Points */}
        <div style={{ width: 260, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Leaderboard />
        </div>
      </div>

      {/* Result overlay */}
      <ResultPanel />
    </div>
  );
}
