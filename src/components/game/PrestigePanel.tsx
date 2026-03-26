import type { PrestigeUpgrade } from '@/store/gameStore';
import { formatNumber } from '@/lib/formatNumber';

interface PrestigePanelProps {
  prestigeUpgrades: PrestigeUpgrade[];
  tokens: number;
  totalPrestige: number;
  tokensAvailable: number;
  onPrestige: () => void;
  onPurchaseUpgrade: (id: string) => void;
  totalCoinsEarned: number;
}

export function PrestigePanel({
  prestigeUpgrades,
  tokens,
  totalPrestige,
  tokensAvailable,
  onPrestige,
  onPurchaseUpgrade,
  totalCoinsEarned,
}: PrestigePanelProps) {
  const canPrestige = totalCoinsEarned >= 10000;

  return (
    <div className="prestige-panel">
      <div className="prestige-header">
        <div className="prestige-info">
          <h2 className="prestige-title">✨ Prestige System</h2>
          <p className="prestige-subtitle">Reset your empire for permanent bonuses</p>
        </div>
        <div className="prestige-stats">
          <div className="prestige-stat">
            <span className="prestige-stat-value">{totalPrestige}</span>
            <span className="prestige-stat-label">Total Prestiges</span>
          </div>
          <div className="prestige-stat">
            <span className="prestige-stat-value">{formatNumber(tokens)}</span>
            <span className="prestige-stat-label">Prestige Tokens</span>
          </div>
        </div>
      </div>

      <div className="prestige-reset-zone">
        <div className="prestige-preview">
          <span className="prestige-preview-label">You will earn:</span>
          <span className="prestige-preview-tokens">
            +{tokensAvailable} ✨ Tokens
          </span>
          <span className="prestige-preview-note">
            (Total coins earned: {formatNumber(totalCoinsEarned)})
          </span>
        </div>
        <button
          className={`prestige-button ${canPrestige ? 'prestige-ready' : 'prestige-disabled'}`}
          onClick={onPrestige}
          disabled={!canPrestige}
        >
          <span>♻️</span>
          <span>{canPrestige ? 'Prestige Now' : 'Need 10,000 coins earned'}</span>
        </button>
      </div>

      <div className="prestige-upgrades">
        <h3 className="prestige-upgrades-title">Permanent Upgrades</h3>
        <div className="prestige-upgrade-grid">
          {prestigeUpgrades.map(upg => {
            const nextCost = upg.cost * (upg.level + 1);
            const canAfford = tokens >= nextCost;
            const maxed = upg.level >= upg.maxLevel;

            return (
              <div
                key={upg.id}
                className={`prestige-upgrade-card ${maxed ? 'prestige-maxed' : canAfford ? 'prestige-affordable' : 'prestige-costly'}`}
                onClick={() => !maxed && canAfford && onPurchaseUpgrade(upg.id)}
                role="button"
                tabIndex={0}
              >
                <div className="prestige-upg-header">
                  <span className="prestige-upg-icon">{upg.icon}</span>
                  <div>
                    <span className="prestige-upg-name">{upg.name}</span>
                    <div className="prestige-upg-level">
                      {Array.from({ length: upg.maxLevel }).map((_, i) => (
                        <span key={i} className={`level-pip ${i < upg.level ? 'pip-filled' : 'pip-empty'}`} />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="prestige-upg-desc">{upg.description}</p>
                <div className="prestige-upg-footer">
                  {maxed ? (
                    <span className="prestige-maxed-label">MAXED</span>
                  ) : (
                    <span className={`prestige-cost ${canAfford ? 'cost-ok' : 'cost-missing'}`}>
                      ✨ {nextCost} tokens
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
