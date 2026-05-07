import React, { useRef, useState, useCallback, useEffect } from 'react';
import { useGame } from '../context/GameContext';

// Field positions reference labels
const POSITION_LABELS = [
  { name: 'Wicket Keeper', x: 50, y: 72 },
  { name: 'Bowler', x: 50, y: 28 },
  { name: 'First Slip', x: 58, y: 68 },
  { name: 'Second Slip', x: 62, y: 67 },
  { name: 'Third Slip', x: 66, y: 66 },
  { name: 'Gully', x: 72, y: 64 },
  { name: 'Point', x: 82, y: 60 },
  { name: 'Backward Point', x: 80, y: 65 },
  { name: 'Cover', x: 75, y: 45 },
  { name: 'Extra Cover', x: 65, y: 40 },
  { name: 'Mid-off', x: 58, y: 38 },
  { name: 'Mid-on', x: 42, y: 38 },
  { name: 'Midwicket', x: 30, y: 45 },
  { name: 'Square Leg', x: 18, y: 60 },
  { name: 'Backward Square Leg', x: 22, y: 65 },
  { name: 'Leg Slip', x: 42, y: 68 },
  { name: 'Short Leg', x: 45, y: 55 },
  { name: 'Silly Point', x: 55, y: 55 },
  { name: 'Silly Mid-off', x: 55, y: 45 },
  { name: 'Silly Mid-on', x: 45, y: 45 },
  { name: 'Deep Point', x: 92, y: 60 },
  { name: 'Deep Backward Point', x: 90, y: 70 },
  { name: 'Deep Cover', x: 85, y: 25 },
  { name: 'Deep Extra Cover', x: 75, y: 15 },
  { name: 'Long-off', x: 55, y: 8 },
  { name: 'Long-on', x: 45, y: 8 },
  { name: 'Deep Mid-wicket', x: 15, y: 25 },
  { name: 'Deep Square Leg', x: 10, y: 40 },
  { name: 'Fine Leg', x: 25, y: 85 },
  { name: 'Third Man', x: 75, y: 85 },
  { name: 'Long Leg', x: 15, y: 92 },
];

function CricketGround({ showCaptain = false, captainPositions = [] }) {
  const { fanPositions, setFanPositions, phase } = useGame();
  const svgRef = useRef(null);
  const [dragging, setDragging] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [floats, setFloats] = useState([]);
  const [isZoomed, setIsZoomed] = useState(false);

  const getRelativePos = (e) => {
    const svg = svgRef.current;
    const rect = svg.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    let relX = ((clientX - rect.left) / rect.width) * 100;
    let relY = ((clientY - rect.top) / rect.height) * 100;

    if (isZoomed) {
      // viewBox is 20 20 60 60
      return {
        x: 20 + (relX / 100) * 60,
        y: 20 + (relY / 100) * 60,
      };
    }
    return { x: relX, y: relY };
  };

  const onMouseDown = (e, id) => {
    if (phase !== 'place') return;
    e.preventDefault();
    setDragging(id);
  };

  const onMouseMove = useCallback((e) => {
    if (!dragging) return;
    const pos = getRelativePos(e);
    setFanPositions(prev =>
      prev.map(p => p.id === dragging ? { ...p, x: Math.min(95, Math.max(5, pos.x)), y: Math.min(95, Math.max(5, pos.y)) } : p)
    );
  }, [dragging, setFanPositions]);

  const onMouseUp = useCallback((e) => {
    if (dragging) {
      const pos = getRelativePos(e);
      // Snap to nearest position label
      let nearest = null, minD = 8;
      POSITION_LABELS.forEach(lbl => {
        const d = Math.hypot(lbl.x - pos.x, lbl.y - pos.y);
        if (d < minD) { minD = d; nearest = lbl; }
      });
      if (nearest) {
        setFanPositions(prev =>
          prev.map(p => p.id === dragging
            ? { ...p, x: nearest.x, y: nearest.y, name: nearest.name }
            : p)
        );
        // Float label
        setFloats(f => [...f, { id: Date.now(), label: nearest.name, x: nearest.x, y: nearest.y }]);
        setTimeout(() => setFloats(f => f.slice(1)), 1000);
      }
    }
    setDragging(null);
  }, [dragging, setFanPositions]);

  useEffect(() => {
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('touchmove', onMouseMove, { passive: false });
    window.addEventListener('touchend', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('touchmove', onMouseMove);
      window.removeEventListener('touchend', onMouseUp);
    };
  }, [onMouseMove, onMouseUp]);

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: 480, margin: '0 auto', aspectRatio: '1', userSelect: 'none' }}>
      <svg
        ref={svgRef}
        viewBox={isZoomed ? "20 20 60 60" : "0 0 100 100"}
        style={{ width: '100%', height: '100%', display: 'block', cursor: dragging ? 'grabbing' : 'default', transition: 'viewBox 0.5s ease-in-out' }}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onTouchMove={onMouseMove}
        onTouchEnd={onMouseUp}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const playerId = e.dataTransfer.getData('playerId');
          if (playerId) {
            const pos = getRelativePos(e);
            let nearest = null, minD = 8;
            POSITION_LABELS.forEach(lbl => {
              const d = Math.hypot(lbl.x - pos.x, lbl.y - pos.y);
              if (d < minD) { minD = d; nearest = lbl; }
            });
            if (nearest) {
              setFanPositions(prev => prev.map(p => {
                if (p.id === playerId) {
                  return { ...p, x: nearest.x, y: nearest.y, name: nearest.name };
                }
                // Swap if position already occupied
                if (p.name === nearest.name) {
                  return { ...p, x: null, y: null, name: null };
                }
                return p;
              }));
            }
          }
        }}
      >
        <defs>
          <radialGradient id="grassGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#2e7d32" />
            <stop offset="70%" stopColor="#1b5e20" />
            <stop offset="100%" stopColor="#0d3310" />
          </radialGradient>
          <radialGradient id="pitchGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#d7ccc8" />
            <stop offset="100%" stopColor="#8d6e63" />
          </radialGradient>
        </defs>

        {/* Stadium Background / Outfield */}
        <circle cx="50" cy="50" r="49" fill="#0a1520" />
        <ellipse cx="50" cy="50" rx="48" ry="48" fill="url(#grassGrad)" stroke="#1a2235" strokeWidth="0.5" />
        
        {/* Mowing pattern (subtle concentric rings) */}
        <ellipse cx="50" cy="50" rx="42" ry="42" fill="none" stroke="#ffffff" strokeWidth="3" strokeOpacity="0.03" />
        <ellipse cx="50" cy="50" rx="36" ry="36" fill="none" stroke="#000000" strokeWidth="3" strokeOpacity="0.03" />
        <ellipse cx="50" cy="50" rx="30" ry="30" fill="none" stroke="#ffffff" strokeWidth="3" strokeOpacity="0.03" />
        <ellipse cx="50" cy="50" rx="24" ry="24" fill="none" stroke="#000000" strokeWidth="3" strokeOpacity="0.03" />

        {/* Boundary Rope with outer shadow effect */}
        <ellipse cx="50" cy="50" rx="47" ry="47" fill="none" stroke="#ffffff" strokeWidth="0.6" strokeDasharray="1.5,0.8" opacity="0.8" />
        <ellipse cx="50" cy="50" rx="47.3" ry="47.3" fill="none" stroke="#000000" strokeWidth="0.3" opacity="0.5" />

        {/* Infield circle (30-yard) */}
        <ellipse cx="50" cy="50" rx="28" ry="28" fill="#4caf50" fillOpacity="0.1" stroke="#ffffff66" strokeWidth="0.3" strokeDasharray="0.8,1" />
        
        {/* Pitch with gradient */}
        <rect x="47" y="34" width="6" height="32" rx="0.5" fill="url(#pitchGrad)" />
        {/* Crease lines */}
        <line x1="45" y1="38" x2="55" y2="38" stroke="white" strokeWidth="0.4" opacity="0.8" />
        <line x1="45" y1="62" x2="55" y2="62" stroke="white" strokeWidth="0.4" opacity="0.8" />
        {/* Stumps - batting end */}
        <line x1="49.2" y1="62" x2="49.2" y2="65" stroke="#e0c070" strokeWidth="0.5" />
        <line x1="50" y1="62" x2="50" y2="65" stroke="#e0c070" strokeWidth="0.5" />
        <line x1="50.8" y1="62" x2="50.8" y2="65" stroke="#e0c070" strokeWidth="0.5" />
        {/* Stumps - bowling end */}
        <line x1="49.2" y1="35" x2="49.2" y2="38" stroke="#e0c070" strokeWidth="0.5" />
        <line x1="50" y1="35" x2="50" y2="38" stroke="#e0c070" strokeWidth="0.5" />
        <line x1="50.8" y1="35" x2="50.8" y2="38" stroke="#e0c070" strokeWidth="0.5" />
        {/* Field lines */}
        <line x1="50" y1="2" x2="50" y2="98" stroke="#ffffff15" strokeWidth="0.3" />
        <line x1="2" y1="50" x2="98" y2="50" stroke="#ffffff15" strokeWidth="0.3" />

        {/* Fixed position drop zones */}
        {POSITION_LABELS.map((lbl, i) => {
          const isOccupied = fanPositions.some(p => p.name === lbl.name);
          return (
            <g key={`zone-${i}`}>
              <circle cx={lbl.x} cy={lbl.y} r="2.5" fill="transparent" stroke={isOccupied ? "rgba(255, 107, 0, 0.5)" : "rgba(255, 255, 255, 0.2)"} strokeWidth="0.8" strokeDasharray={isOccupied ? "none" : "1,1"} />
              <text x={lbl.x} y={lbl.y + 0.6} textAnchor="middle" fontSize="1.2"
                fill={isOccupied ? "rgba(255, 107, 0, 0.4)" : "rgba(255, 255, 255, 0.25)"} style={{ pointerEvents: 'none', fontFamily: 'sans-serif' }}>
                {lbl.name}
              </text>
            </g>
          );
        })}

        {/* Captain's actual positions (revealed after submit) */}
        {showCaptain && captainPositions.map((pos, i) => (
          <g key={`cap-${i}`}>
            <circle cx={pos.x} cy={pos.y} r="3.5" fill="#FFD70033" stroke="#FFD700" strokeWidth="0.6" strokeDasharray="1.5,0.8" />
            <text x={pos.x} y={pos.y + 0.7} textAnchor="middle" fontSize="2.2" fill="#FFD700" fontWeight="bold"
              style={{ pointerEvents: 'none', fontFamily: 'sans-serif' }}>C</text>
          </g>
        ))}

        {/* Fan fielders - draggable */}
        {fanPositions.filter(p => p.x !== null).map((pos, i) => {
          const isBeingDragged = dragging === pos.id;
          const isHov = hovered === pos.id;
          return (
            <g key={pos.id}
              onMouseDown={(e) => onMouseDown(e, pos.id)}
              onTouchStart={(e) => onMouseDown(e, pos.id)}
              onMouseEnter={() => setHovered(pos.id)}
              onMouseLeave={() => setHovered(null)}
              style={{ cursor: phase === 'place' ? 'grab' : 'default' }}
            >
              {/* Glow ring when dragging */}
              {isBeingDragged && (
                <circle cx={pos.x} cy={pos.y} r="5.5" fill="none" stroke="#FF6B00" strokeWidth="0.8" opacity="0.6">
                  <animate attributeName="r" values="5.5;7;5.5" dur="0.8s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.6;0.2;0.6" dur="0.8s" repeatCount="indefinite" />
                </circle>
              )}
              {/* Shadow */}
              <ellipse cx={pos.x} cy={pos.y + 2.5} rx="1.5" ry="0.5" fill="#00000066" />
              {/* Body */}
              <circle cx={pos.x} cy={pos.y} r={isBeingDragged ? 2.8 : isHov ? 2.5 : 2.2}
                fill={isBeingDragged ? '#FF6B00' : '#1565C0'}
                stroke={isBeingDragged ? '#FFD700' : '#ffffff'}
                strokeWidth={isBeingDragged ? 1.2 : 0.8}
                style={{ transition: 'r 0.15s' }}
              />
              {/* Jersey number */}
              <text x={pos.x} y={pos.y + 0.8} textAnchor="middle" fontSize="2.5"
                fill="white" fontWeight="bold" style={{ pointerEvents: 'none', fontFamily: 'sans-serif' }}>
                {i + 1}
              </text>
              {/* Tooltip */}
              {isHov && !isBeingDragged && (
                <g>
                  <rect x={pos.x - 9} y={pos.y - 9} width="18" height="5.5" rx="1.5" fill="#0a0e1a" opacity="0.9" />
                  <text x={pos.x} y={pos.y - 5.5} textAnchor="middle" fontSize="2.2"
                    fill="#FF6B00" style={{ pointerEvents: 'none', fontFamily: 'sans-serif' }}>
                    {pos.name}
                  </text>
                  <text x={pos.x} y={pos.y - 3} textAnchor="middle" fontSize="1.8"
                    fill="#aaa" style={{ pointerEvents: 'none', fontFamily: 'sans-serif' }}>
                    {pos.player}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Fixed: Batsman */}
        <g>
          <circle cx="50" cy="57" r="2" fill="#00C851" stroke="white" strokeWidth="0.8" />
          <text x="50" y="57.8" textAnchor="middle" fontSize="1.5" fill="white" fontWeight="bold"
            style={{ pointerEvents: 'none', fontFamily: 'sans-serif' }}>B</text>
        </g>

        {/* Floating position labels */}
        {floats.map(f => (
          <text key={f.id} x={f.x} y={f.y - 4} textAnchor="middle" fontSize="3" fill="#FFD700" fontWeight="bold"
            style={{ pointerEvents: 'none', fontFamily: 'sans-serif', animation: 'none' }}
            opacity="0.9">
            {f.label}
          </text>
        ))}
      </svg>

      {/* Zoom Toggle */}
      <button 
        onClick={() => setIsZoomed(!isZoomed)}
        style={{
          position: 'absolute', top: 10, right: 10,
          background: 'rgba(255,107,0,0.8)', color: 'white',
          border: 'none', borderRadius: '50%', width: 36, height: 36,
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18, boxShadow: '0 2px 10px rgba(0,0,0,0.5)', zIndex: 10
        }}
        title={isZoomed ? "Zoom Out" : "Zoom In"}
      >
        {isZoomed ? "🔍-" : "🔍+"}
      </button>

      {/* Drag hint */}
      {phase === 'place' && (
        <div style={{
          position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(0,0,0,0.7)', borderRadius: 20, padding: '4px 12px',
          fontSize: 11, color: '#aaa', pointerEvents: 'none', whiteSpace: 'nowrap'
        }}>
          🖱 Drag fielders to set your field
        </div>
      )}
    </div>
  );
}

export default CricketGround;
