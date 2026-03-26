import type { GameState } from '@/store/gameStore';
import { formatNumber, formatTime } from '@/lib/formatNumber';

interface StatsPanelProps {
  gameState: GameState;
  onReset: () => void;
}

export function StatsPanel({ gameState, onReset }: StatsPanelProps) {
  const sessionTime = (Date.now() - gameState.gameStartTime) / 1000;
  const totalBuildings = Object.values(gameState.buildings).reduce((s, b) => s + b.count, 0);
  const totalCPS = gameState.resources.coins.perSecond;

  return (
    <div className="stats-panel">
      <h2 className="stats-title">📊 Statistics</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-icon">⏱️</span>
          <span className="stat-value">{formatTime(sessionTime)}</span>
          <span className="stat-label">Session Time</span>
        </div>
        <div className="stat-card">
          <span className="stat-icon">🪙</span>
          <span className="stat-value">{formatNumber(gameState.totalCoinsEarned)}</span>
          <span className="stat-label">Total Coins Earned</span>
        </div>
        <div className="stat-card">
          <span className="stat-icon">🖱️</span>
          <span className="stat-value">{gameState.totalClicks.toLocaleString()}</span>
          <span className="stat-label">Total Clicks</span>
        </div>
        <div className="stat-card">
          <span className="stat-icon">🏭</span>
          <span className="stat-value">{totalBuildings}</span>
          <span className="stat-label">Total Buildings</span>
        </div>
        <div className="stat-card">
          <span className="stat-icon">📈</span>
          <span className="stat-value">{formatNumber(totalCPS)}</span>
          <span className="stat-label">Coins Per Second</span>
        </div>
        <div className="stat-card">
          <span className="stat-icon">✨</span>
          <span className="stat-value">{gameState.totalPrestige}</span>
          <span className="stat-label">Prestige Count</span>
        </div>
      </div>

      <div className="stats-buildings">
        <h3 className="stats-subtitle">Building Breakdown</h3>
        {Object.values(gameState.buildings)
          .filter(b => b.count > 0)
          .map(b => (
            <div key={b.id} className="building-stat-row">
              <span>{b.icon} {b.name}</span>
              <span className="building-stat-count">×{b.count}</span>
            </div>
          ))}
      </div>

      <div className="stats-danger">
        <h3 className="stats-subtitle danger-title">⚠️ Danger Zone</h3>
        <button className="reset-button" onClick={onReset}>
          🗑️ Reset Game
        </button>
        <p className="reset-warning">This will permanently delete all progress!</p>
      </div>
    </div>
  );
}
