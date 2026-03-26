import { useState, useRef } from 'react';
import { formatNumber } from '@/lib/formatNumber';

interface ClickZoneProps {
  onClick: () => void;
  clickPower: number;
  coinsPerSecond: number;
  totalClicks: number;
}

interface FloatingNumber {
  id: number;
  x: number;
  y: number;
  value: number;
}

let floatId = 0;

export function ClickZone({ onClick, clickPower, coinsPerSecond, totalClicks }: ClickZoneProps) {
  const [isPressed, setIsPressed] = useState(false);
  const [floaters, setFloaters] = useState<FloatingNumber[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleClick = (e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const newFloat: FloatingNumber = { id: floatId++, x, y, value: clickPower };
      setFloaters(prev => [...prev, newFloat]);
      setTimeout(() => setFloaters(prev => prev.filter(f => f.id !== newFloat.id)), 800);
    }
    setIsPressed(true);
    setTimeout(() => setIsPressed(false), 100);
    onClick();
  };

  return (
    <div className="click-zone" ref={containerRef}>
      <div className="click-zone-inner">
        <div className="click-stats">
          <div className="click-stat">
            <span className="click-stat-value">{formatNumber(coinsPerSecond)}</span>
            <span className="click-stat-label">per second</span>
          </div>
          <div className="click-stat">
            <span className="click-stat-value">{formatNumber(clickPower)}</span>
            <span className="click-stat-label">per click</span>
          </div>
        </div>

        <button
          className={`click-button ${isPressed ? 'pressed' : ''}`}
          onClick={handleClick}
          onMouseDown={() => setIsPressed(true)}
          onMouseUp={() => setIsPressed(false)}
        >
          <div className="coin-glow" />
          <span className="coin-emoji">🪙</span>
          <div className="coin-ring coin-ring-1" />
          <div className="coin-ring coin-ring-2" />
        </button>

        <div className="click-total">
          <span className="click-total-label">Total Clicks</span>
          <span className="click-total-value">{totalClicks.toLocaleString()}</span>
        </div>
      </div>

      {floaters.map(f => (
        <div
          key={f.id}
          className="float-number"
          style={{ left: f.x, top: f.y }}
        >
          +{formatNumber(f.value)} 🪙
        </div>
      ))}
    </div>
  );
}
