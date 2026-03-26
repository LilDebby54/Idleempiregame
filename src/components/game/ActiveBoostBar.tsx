import { useState, useEffect } from 'react';
import type { ActiveBoost } from '@/store/shopStore';

interface ActiveBoostBarProps {
  boosts: ActiveBoost[];
}

function BoostTimer({ expiresAt }: { expiresAt: number }) {
  const [remaining, setRemaining] = useState(Math.max(0, expiresAt - Date.now()));

  useEffect(() => {
    const interval = setInterval(() => {
      setRemaining(Math.max(0, expiresAt - Date.now()));
    }, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  const totalSecs = Math.floor(remaining / 1000);
  const hours = Math.floor(totalSecs / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  const secs = totalSecs % 60;

  if (totalSecs <= 0) return <span className="boost-timer boost-expired">Expired</span>;

  return (
    <span className="boost-timer">
      {hours > 0 ? `${hours}h ` : ''}{String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
    </span>
  );
}

export function ActiveBoostBar({ boosts }: ActiveBoostBarProps) {
  const now = Date.now();
  const active = boosts.filter(b => b.expiresAt > now);
  if (active.length === 0) return null;

  return (
    <div className="active-boost-bar">
      <span className="boost-bar-label">⚡ Active Boosts</span>
      <div className="boost-list">
        {active.map(boost => (
          <div key={boost.itemId} className="boost-chip">
            <span className="boost-chip-icon">{boost.icon}</span>
            <span className="boost-chip-name">{boost.name}</span>
            <span className="boost-chip-value">×{boost.value}</span>
            <BoostTimer expiresAt={boost.expiresAt} />
          </div>
        ))}
      </div>
    </div>
  );
}
