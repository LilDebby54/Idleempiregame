import type { Upgrade, GameState } from '@/store/gameStore';
import { formatNumber } from '@/lib/formatNumber';

interface UpgradePanelProps {
  upgrades: Upgrade[];
  resources: GameState['resources'];
  onPurchase: (id: string) => void;
}

export function UpgradePanel({ upgrades, resources, onPurchase }: UpgradePanelProps) {
  const available = upgrades.filter(u => {
    if (u.purchased) return false;
    if (!u.unlockRequirement) return true;
    const req = u.unlockRequirement;
    const res = resources[req.resource];
    return res && res.amount >= req.amount;
  });

  const purchased = upgrades.filter(u => u.purchased);

  if (available.length === 0 && purchased.length === 0) {
    return (
      <div className="upgrade-empty">
        <span>🔒</span>
        <p>Upgrades unlock as you progress</p>
      </div>
    );
  }

  return (
    <div className="upgrade-panel">
      {available.length > 0 && (
        <div className="upgrade-section">
          <h3 className="upgrade-section-title">Available Upgrades</h3>
          <div className="upgrade-grid">
            {available.map(upg => {
              const canAfford = upg.cost.every(c => resources[c.resource]?.amount >= c.amount);
              return (
                <div
                  key={upg.id}
                  className={`upgrade-card ${canAfford ? 'upgrade-affordable' : 'upgrade-locked'} tier-upgrade-${upg.tier}`}
                  onClick={() => canAfford && onPurchase(upg.id)}
                  role="button"
                  tabIndex={0}
                  title={upg.description}
                >
                  <span className="upgrade-icon">{upg.icon}</span>
                  <div className="upgrade-details">
                    <span className="upgrade-name">{upg.name}</span>
                    <span className="upgrade-desc">{upg.description}</span>
                    <div className="upgrade-cost">
                      {upg.cost.map(c => (
                        <span key={c.resource} className={`cost-item ${resources[c.resource]?.amount >= c.amount ? 'cost-ok' : 'cost-missing'}`}>
                          {resources[c.resource]?.icon} {formatNumber(c.amount)}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {purchased.length > 0 && (
        <div className="upgrade-section">
          <h3 className="upgrade-section-title">Owned ({purchased.length})</h3>
          <div className="upgrade-grid">
            {purchased.map(upg => (
              <div key={upg.id} className="upgrade-card upgrade-purchased" title={upg.description}>
                <span className="upgrade-icon">{upg.icon}</span>
                <div className="upgrade-details">
                  <span className="upgrade-name">{upg.name}</span>
                  <span className="upgrade-desc">{upg.description}</span>
                </div>
                <span className="upgrade-check">✓</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
