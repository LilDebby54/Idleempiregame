import type { GameState } from '@/store/gameStore';
import { formatNumber } from '@/lib/formatNumber';

interface ProductionChainProps {
  gameState: GameState;
}

const CHAIN_NODES = [
  { id: 'coinMine', inputs: [], outputs: ['coins'] },
  { id: 'solarPanel', inputs: [], outputs: ['energy'] },
  { id: 'oreDrill', inputs: ['energy'], outputs: ['ore'] },
  { id: 'steelForge', inputs: ['ore', 'energy'], outputs: ['steel'] },
  { id: 'circuitLab', inputs: ['steel', 'energy'], outputs: ['circuits'] },
  { id: 'nanobotFactory', inputs: ['circuits', 'energy'], outputs: ['nanobots'] },
  { id: 'darkMatterCollector', inputs: ['nanobots', 'energy'], outputs: ['darkMatter'] },
  { id: 'quantumReactor', inputs: ['darkMatter'], outputs: ['coins', 'energy', 'ore', 'steel'] },
];

export function ProductionChain({ gameState }: ProductionChainProps) {
  const { buildings, resources } = gameState;

  return (
    <div className="chain-panel">
      <h2 className="chain-title">⚙️ Production Chain</h2>
      <p className="chain-subtitle">Your automated production pipeline</p>

      <div className="chain-grid">
        {CHAIN_NODES.map(node => {
          const building = buildings[node.id as keyof typeof buildings];
          if (!building) return null;
          const isActive = building.count > 0;

          return (
            <div key={node.id} className={`chain-node ${isActive ? 'chain-active' : 'chain-inactive'}`}>
              <div className="chain-node-header">
                <span className="chain-node-icon">{building.icon}</span>
                <div>
                  <span className="chain-node-name">{building.name}</span>
                  <span className="chain-node-count">×{building.count}</span>
                </div>
              </div>

              {node.inputs.length > 0 && (
                <div className="chain-inputs">
                  <span className="chain-label">Consumes:</span>
                  {building.consumes.map(c => (
                    <span key={c.resource} className="chain-resource chain-consume">
                      {resources[c.resource as keyof typeof resources]?.icon}
                      {formatNumber(c.amount * building.count)}/s
                    </span>
                  ))}
                </div>
              )}

              <div className="chain-outputs">
                <span className="chain-label">Produces:</span>
                {building.baseProduction.map(p => (
                  <span key={p.resource} className="chain-resource chain-produce">
                    {resources[p.resource as keyof typeof resources]?.icon}
                    {formatNumber(p.amount * building.count)}/s
                  </span>
                ))}
              </div>

              {isActive && (
                <div className="chain-efficiency">
                  <div className="efficiency-bar">
                    <div className="efficiency-fill" style={{ width: '100%' }} />
                  </div>
                  <span className="efficiency-label">Active</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
