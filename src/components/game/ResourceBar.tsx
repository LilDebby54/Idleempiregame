import type { GameState, ResourceId } from '@/store/gameStore';
import { formatNumber } from '@/lib/formatNumber';

interface ResourceBarProps {
  resources: GameState['resources'];
}

const RESOURCE_ORDER: ResourceId[] = ['coins', 'energy', 'ore', 'steel', 'circuits', 'nanobots', 'darkMatter', 'prestigeTokens'];

export function ResourceBar({ resources }: ResourceBarProps) {
  const unlocked = RESOURCE_ORDER.filter(id => resources[id].unlocked);

  return (
    <div className="resource-bar">
      {unlocked.map(id => {
        const r = resources[id];
        return (
          <div key={id} className="resource-item" style={{ '--resource-color': r.color } as React.CSSProperties}>
            <span className="resource-icon">{r.icon}</span>
            <div className="resource-info">
              <span className="resource-amount">{formatNumber(r.amount)}</span>
              {r.perSecond > 0 && (
                <span className="resource-rate">+{formatNumber(r.perSecond)}/s</span>
              )}
            </div>
            <span className="resource-name">{r.name}</span>
          </div>
        );
      })}
    </div>
  );
}
