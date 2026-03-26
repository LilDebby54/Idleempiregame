import type { GameState } from '@/store/gameStore';
import { UserMenu } from '@/components/auth/UserMenu';
import { NewsTicker } from './NewsTicker';
import { formatNumber } from '@/lib/formatNumber';

interface GameHeaderProps {
  gameState: GameState;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const TABS = [
  { id: 'production', label: '🏭 Production', desc: 'Build & automate' },
  { id: 'upgrades', label: '⚡ Upgrades', desc: 'Power up' },
  { id: 'chain', label: '⚙️ Chain', desc: 'Production flow' },
  { id: 'prestige', label: '✨ Prestige', desc: 'Reset & ascend' },
  { id: 'achievements', label: '🏆 Achievements', desc: 'Track progress' },
  { id: 'shop', label: '💎 Shop', desc: 'Premium items' },
  { id: 'stats', label: '📊 Stats', desc: 'All statistics' },
];

export function GameHeader({ gameState, activeTab, onTabChange }: GameHeaderProps) {
  return (
    <header className="game-header">
      <div className="game-header-top">
        <div className="game-title-block">
          <h1 className="game-title">⚡ IDLE EMPIRE</h1>
          <span className="game-subtitle">Industrial Tycoon</span>
        </div>
        <div className="header-meta">
          {gameState.totalPrestige > 0 && (
            <div className="prestige-badge">
              ✨ Prestige {gameState.totalPrestige} • {formatNumber(gameState.resources.prestigeTokens.amount)} tokens
            </div>
          )}
          <div className="save-indicator">💾 Auto-save on</div>
          <UserMenu />
        </div>
      </div>

      <NewsTicker items={gameState.newsItems} />

      <nav className="game-tabs">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`game-tab ${activeTab === tab.id ? 'tab-active' : ''}`}
            onClick={() => onTabChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
