import type { Achievement } from '@/store/gameStore';

interface AchievementsPanelProps {
  achievements: Achievement[];
}

export function AchievementsPanel({ achievements }: AchievementsPanelProps) {
  const unlocked = achievements.filter(a => a.unlocked);
  const locked = achievements.filter(a => !a.unlocked);

  return (
    <div className="achievements-panel">
      <div className="achievements-header">
        <h2 className="achievements-title">🏆 Achievements</h2>
        <span className="achievements-count">{unlocked.length} / {achievements.length} unlocked</span>
      </div>

      <div className="achievements-progress-bar">
        <div
          className="achievements-progress-fill"
          style={{ width: `${(unlocked.length / achievements.length) * 100}%` }}
        />
      </div>

      <div className="achievements-grid">
        {unlocked.map(a => (
          <div key={a.id} className="achievement-card achievement-unlocked">
            <span className="achievement-icon">{a.icon}</span>
            <div className="achievement-info">
              <span className="achievement-name">{a.name}</span>
              <span className="achievement-desc">{a.description}</span>
            </div>
            <span className="achievement-badge">✓</span>
          </div>
        ))}
        {locked.map(a => (
          <div key={a.id} className="achievement-card achievement-locked">
            <span className="achievement-icon">🔒</span>
            <div className="achievement-info">
              <span className="achievement-name">???</span>
              <span className="achievement-desc">Keep playing to unlock</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
