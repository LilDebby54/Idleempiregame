import type { ShopItem } from '@/store/shopStore';
import { formatPrice } from '@/store/shopStore';

interface ShopItemCardProps {
  item: ShopItem;
  gems: number;
  gemCost?: number;
  hasPurchased: boolean;
  isProcessing: boolean;
  onBuyWithMoney: () => void;
  onSpendGems: () => void;
}

export function ShopItemCard({
  item,
  gems,
  gemCost,
  hasPurchased,
  isProcessing,
  onBuyWithMoney,
  onSpendGems,
}: ShopItemCardProps) {
  const isGemPack = item.category === 'gems';
  const isBundleOrGemPack = item.category === 'gems' || item.category === 'bundles';
  const canAffordGems = gemCost !== undefined && gems >= gemCost;
  const discount = item.originalPrice
    ? Math.round((1 - item.price / item.originalPrice) * 100)
    : null;

  return (
    <div className={`shop-item-card ${item.featured ? 'shop-item-featured' : ''} ${hasPurchased ? 'shop-item-owned' : ''}`}>
      {/* Badge */}
      {item.badge && (
        <span className="shop-item-badge">{item.badge}</span>
      )}

      {/* Discount Tag */}
      {discount && (
        <span className="shop-discount-tag">-{discount}%</span>
      )}

      {/* Icon */}
      <div className="shop-item-icon-wrap">
        <span className="shop-item-icon">{item.icon}</span>
        {item.category === 'gems' && item.gemAmount && (
          <span className="shop-gem-count">+{item.gemAmount?.toLocaleString()}</span>
        )}
      </div>

      {/* Info */}
      <div className="shop-item-info">
        <span className="shop-item-name">{item.name}</span>
        <p className="shop-item-desc">{item.description}</p>
      </div>

      {/* Effect details */}
      {!isGemPack && (
        <div className="shop-item-effect">
          {item.effect.type === 'boost_production' && (
            <span className="effect-tag effect-production">×{item.effect.value} Production</span>
          )}
          {item.effect.type === 'boost_click' && (
            <span className="effect-tag effect-click">×{item.effect.value} Click Power</span>
          )}
          {item.effect.type === 'offline_hours' && (
            <span className="effect-tag effect-offline">{item.effect.value}h Offline Progress</span>
          )}
          {item.effect.type === 'cosmetic' && (
            <span className="effect-tag effect-cosmetic">Visual Upgrade</span>
          )}
          {item.effect.type === 'bundle' && (
            <span className="effect-tag effect-bundle">+{item.effect.value} 💎 + Extras</span>
          )}
          {item.effect.duration && (
            <span className="effect-duration">{item.effect.duration / 3600}h duration</span>
          )}
        </div>
      )}

      {/* Price + CTA */}
      <div className="shop-item-footer">
        {isBundleOrGemPack ? (
          <div className="shop-price-block">
            {item.originalPrice && (
              <span className="shop-original-price">{formatPrice(item.originalPrice)}</span>
            )}
            <span className="shop-price">{formatPrice(item.price)}</span>
          </div>
        ) : (
          <div className="shop-price-block">
            <span className={`shop-gem-price ${canAffordGems ? 'gem-affordable' : 'gem-costly'}`}>
              💎 {gemCost?.toLocaleString()}
            </span>
          </div>
        )}

        {hasPurchased && item.category !== 'boosters' ? (
          <button className="shop-btn shop-btn-owned" disabled>
            ✓ Owned
          </button>
        ) : isBundleOrGemPack ? (
          <button
            className={`shop-btn shop-btn-buy ${isProcessing ? 'shop-btn-processing' : ''}`}
            onClick={onBuyWithMoney}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <span className="shop-processing-text">Processing...</span>
            ) : (
              <>💳 Buy Now</>
            )}
          </button>
        ) : (
          <button
            className={`shop-btn ${canAffordGems ? 'shop-btn-gem' : 'shop-btn-disabled'}`}
            onClick={onSpendGems}
            disabled={!canAffordGems}
          >
            {canAffordGems ? '💎 Redeem' : '💎 Need More'}
          </button>
        )}
      </div>
    </div>
  );
}
