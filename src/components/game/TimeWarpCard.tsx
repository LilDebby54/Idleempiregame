import type { ShopItem } from '@/store/shopStore';
import { GEM_COSTS } from '@/store/shopStore';

interface TimeWarpCardProps {
  item: ShopItem;
  gems: number;
  onSpendGems: () => void;
}

const WARP_GRADIENTS: Record<string, string> = {
  warp_15min: 'from-blue-500/20 to-cyan-500/10',
  warp_1h: 'from-violet-500/20 to-blue-500/10',
  warp_4h: 'from-purple-500/25 to-violet-500/15',
  warp_12h: 'from-fuchsia-500/30 to-purple-600/20',
  warp_24h: 'from-orange-500/30 to-fuchsia-600/25',
};

const WARP_BORDER: Record<string, string> = {
  warp_15min: 'border-blue-500/30',
  warp_1h: 'border-violet-500/40',
  warp_4h: 'border-purple-500/50',
  warp_12h: 'border-fuchsia-500/60',
  warp_24h: 'border-orange-500/70',
};

const WARP_GLOW: Record<string, string> = {
  warp_15min: '',
  warp_1h: '',
  warp_4h: 'shadow-[0_0_20px_rgba(139,92,246,0.25)]',
  warp_12h: 'shadow-[0_0_28px_rgba(217,70,239,0.35)]',
  warp_24h: 'shadow-[0_0_36px_rgba(249,115,22,0.45)]',
};

function formatDuration(seconds: number): string {
  if (seconds < 3600) return `${seconds / 60}m`;
  return `${seconds / 3600}h`;
}

function getSubtitle(seconds: number): string {
  if (seconds <= 900) return 'Quick boost';
  if (seconds <= 3600) return 'Solid skip';
  if (seconds <= 14400) return 'Major leap';
  if (seconds <= 43200) return 'Half a day';
  return 'Full day skip';
}

export function TimeWarpCard({ item, gems, onSpendGems }: TimeWarpCardProps) {
  const cost = GEM_COSTS[item.id] ?? 0;
  const canAfford = gems >= cost;
  const duration = item.effect.value;
  const grad = WARP_GRADIENTS[item.id] ?? 'from-violet-500/20 to-blue-500/10';
  const border = WARP_BORDER[item.id] ?? 'border-violet-500/30';
  const glow = WARP_GLOW[item.id] ?? '';

  return (
    <div className={`time-warp-card bg-gradient-to-br ${grad} border ${border} ${glow} ${item.featured ? 'time-warp-featured' : ''}`}>
      {item.badge && (
        <span className="time-warp-badge">{item.badge}</span>
      )}

      <div className="time-warp-icon-wrap">
        <span className="time-warp-clock-icon">⏩</span>
        <span className="time-warp-duration">{formatDuration(duration)}</span>
      </div>

      <div className="time-warp-info">
        <span className="time-warp-name">{item.name}</span>
        <span className="time-warp-subtitle">{getSubtitle(duration)}</span>
        <p className="time-warp-desc">{item.description}</p>
      </div>

      <div className="time-warp-footer">
        <span className={`time-warp-cost ${canAfford ? 'cost-affordable' : 'cost-unaffordable'}`}>
          💎 {cost.toLocaleString()}
        </span>
        <button
          className={`time-warp-btn ${canAfford ? 'time-warp-btn-active' : 'time-warp-btn-disabled'}`}
          onClick={onSpendGems}
          disabled={!canAfford}
        >
          {canAfford ? '⏩ Warp Now' : '💎 Need More'}
        </button>
      </div>
    </div>
  );
}
