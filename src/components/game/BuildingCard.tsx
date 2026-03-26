import type { Building, BuildingId, GameState } from '@/store/gameStore';
import { formatNumber } from '@/lib/formatNumber';

interface BuildingCardProps {
  building: Building;
  cost: { resource: string; amount: number }[];
  resources: GameState['resources'];
  onPurchase: (id: BuildingId) => void;
}

export function BuildingCard({ building, cost, resources, onPurchase }: BuildingCardProps) {
  const canAfford = cost.every(c => {
    const res = resources[c.resource as keyof typeof resources];
    return res && res.amount >= c.amount;
  });

  if (!building.unlocked) return null;

  const productionSummary = building.baseProduction
    .map(p => `+${formatNumber(p.amount * building.count)}/s ${resources[p.resource as keyof typeof resources]?.icon || ''}`)
    .join(' ');

  return (
    <div
      className={`building-card ${canAfford ? 'affordable' : 'unaffordable'} tier-${building.tier}`}
      onClick={() => canAfford && onPurchase(building.id)}
      role="button"
      tabIndex={0}
    >
      <div className="building-icon-wrap">
        <span className="building-icon">{building.icon}</span>
        {building.count > 0 && (
          <span className="building-count">{building.count}</span>
        )}
      </div>

      <div className="building-info">
        <div className="building-header">
          <span className="building-name">{building.name}</span>
          <span className={`building-tier tier-badge-${building.tier}`}>T{building.tier}</span>
        </div>
        <p className="building-desc">{building.description}</p>

        {building.count > 0 && (
          <div className="building-production">
            {productionSummary}
          </div>
        )}

        <div className="building-cost">
          {cost.map(c => {
            const res = resources[c.resource as keyof typeof resources];
            const hasEnough = res && res.amount >= c.amount;
            return (
              <span key={c.resource} className={`cost-item ${hasEnough ? 'cost-ok' : 'cost-missing'}`}>
                {res?.icon} {formatNumber(c.amount)}
              </span>
            );
          })}
        </div>
      </div>

      {building.consumes.length > 0 && (
        <div className="building-consumes">
          {building.consumes.map(c => (
            <span key={c.resource} className="consume-item">
              -{formatNumber(c.amount * building.count)}/s {resources[c.resource as keyof typeof resources]?.icon}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
