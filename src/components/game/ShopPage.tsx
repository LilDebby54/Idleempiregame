import { useState } from 'react';
import type { ShopCategory } from '@/store/shopStore';
import { SHOP_ITEMS, GEM_COSTS } from '@/store/shopStore';
import { useShop } from '@/hooks/useShop';
import { ShopItemCard } from './ShopItemCard';
import { ActiveBoostBar } from './ActiveBoostBar';
import { TimeWarpCard } from './TimeWarpCard';

const CATEGORIES: { id: ShopCategory; label: string; icon: string }[] = [
  { id: 'timewarps', label: 'Time Warps', icon: '⏩' },
  { id: 'bundles', label: 'Bundles', icon: '🎁' },
  { id: 'gems', label: 'Gem Packs', icon: '💎' },
  { id: 'boosters', label: 'Boosters', icon: '⚡' },
  { id: 'cosmetics', label: 'Cosmetics', icon: '🎨' },
];

interface ShopPageProps {
  shopHook: ReturnType<typeof useShop>;
}

export function ShopPage({ shopHook }: ShopPageProps) {
  const [activeCategory, setActiveCategory] = useState<ShopCategory>('timewarps');
  const { shopState, processingId, purchaseWithMoney, spendGems, hasPurchased } = shopHook;

  const filtered = SHOP_ITEMS.filter(item => item.category === activeCategory);

  return (
    <div className="shop-page">
      {/* Header */}
      <div className="shop-header">
        <div className="shop-header-left">
          <h2 className="shop-title">💎 Premium Shop</h2>
          <p className="shop-subtitle">Power up your empire with exclusive items</p>
        </div>
        <div className="shop-gem-balance">
          <span className="gem-balance-icon">💎</span>
          <div className="gem-balance-info">
            <span className="gem-balance-amount">{shopState.gems.toLocaleString()}</span>
            <span className="gem-balance-label">Gems</span>
          </div>
        </div>
      </div>

      {/* Active Boosts */}
      {shopState.activeBoosts.length > 0 && (
        <ActiveBoostBar boosts={shopState.activeBoosts} />
      )}

      {/* Category Tabs */}
      <div className="shop-categories">
        {CATEGORIES.map(cat => (
          <button
            key={cat.id}
            className={`shop-category-tab ${activeCategory === cat.id ? 'shop-cat-active' : ''}`}
            onClick={() => setActiveCategory(cat.id)}
          >
            <span>{cat.icon}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Items Grid */}
      {activeCategory === 'timewarps' ? (
        <div className="time-warp-intro">
          <div className="time-warp-intro-text">
            <span className="time-warp-intro-icon">⏩</span>
            <div>
              <h3 className="time-warp-intro-title">Time Warps</h3>
              <p className="time-warp-intro-desc">Instantly collect hours of production. Your buildings keep working — warps just fast-forward the results.</p>
            </div>
          </div>
          <div className="time-warp-grid">
            {filtered.map(item => (
              <TimeWarpCard
                key={item.id}
                item={item}
                gems={shopState.gems}
                onSpendGems={() => spendGems(item)}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="shop-grid">
          {filtered.map(item => (
            <ShopItemCard
              key={item.id}
              item={item}
              gems={shopState.gems}
              gemCost={GEM_COSTS[item.id]}
              hasPurchased={hasPurchased(item.id)}
              isProcessing={processingId === item.id}
              onBuyWithMoney={() => purchaseWithMoney(item)}
              onSpendGems={() => spendGems(item)}
            />
          ))}
        </div>
      )}

      {/* Trust Footer */}
      <div className="shop-footer">
        <div className="shop-trust-row">
          <span className="trust-item">🔒 Secure Checkout</span>
          <span className="trust-item">↩️ 7-Day Refund</span>
          <span className="trust-item">⚡ Instant Delivery</span>
          <span className="trust-item">🌍 Worldwide</span>
        </div>
        <p className="shop-disclaimer">
          This is a demo shop. No real charges are made. Payments would be processed via Stripe in production.
        </p>
      </div>
    </div>
  );
}
