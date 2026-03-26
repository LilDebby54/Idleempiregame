import { useState, useCallback, useRef } from 'react';
import type { ShopState, ShopItem } from '@/store/shopStore';
import {
  loadShopState,
  saveShopState,
  GEM_COSTS,
  SHOP_ITEMS,
} from '@/store/shopStore';
import { toast } from '@/hooks/use-toast';

export function useShop() {
  const [shopState, setShopState] = useState<ShopState>(loadShopState);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const onTimeWarpRef = useRef<((seconds: number) => void) | null>(null);

  const registerTimeWarpHandler = useCallback((handler: (seconds: number) => void) => {
    onTimeWarpRef.current = handler;
  }, []);

  const updateState = useCallback((updater: (prev: ShopState) => ShopState) => {
    setShopState(prev => {
      const next = updater(prev);
      saveShopState(next);
      return next;
    });
  }, []);

  /** Simulates a real-money purchase — awards gems or bundle items */
  const purchaseWithMoney = useCallback(async (item: ShopItem) => {
    console.log('[Shop] Initiating purchase:', item.id, 'Price:', item.price);
    setProcessingId(item.id);

    // Simulate payment processing delay
    await new Promise(r => setTimeout(r, 1500));

    updateState(prev => {
      const gemGain = item.effect.value; // gems or bundle gem amount
      const newHistory = [
        ...prev.gemHistory,
        {
          id: `txn_${Date.now()}`,
          amount: gemGain,
          reason: `Purchased: ${item.name}`,
          timestamp: Date.now(),
        },
      ];

      const newPurchased = [
        ...prev.purchasedItems,
        { itemId: item.id, purchasedAt: Date.now() },
      ];

      // For bundles: also apply bundled items
      let bonusBoosts = [...prev.activeBoosts];
      if (item.effect.bundleItems) {
        item.effect.bundleItems.forEach(bundleId => {
          const bundleItem = SHOP_ITEMS.find(s => s.id === bundleId);
          if (!bundleItem) return;
          if (bundleItem.effect.type === 'boost_production' || bundleItem.effect.type === 'boost_click') {
            bonusBoosts.push({
              itemId: bundleId,
              name: bundleItem.name,
              icon: bundleItem.icon,
              type: bundleItem.effect.type,
              value: bundleItem.effect.value,
              expiresAt: Date.now() + (bundleItem.effect.duration ?? 3600) * 1000,
            });
          }
        });
      }

      return {
        ...prev,
        gems: prev.gems + gemGain,
        purchasedItems: newPurchased,
        gemHistory: newHistory,
        activeBoosts: bonusBoosts,
      };
    });

    toast({
      title: '✅ Purchase Successful!',
      description: `${item.name} has been added to your account.`,
    });

    setProcessingId(null);
  }, [updateState]);

  /** Apply a time warp — fast-forwards production by N seconds */
  const applyTimeWarp = useCallback((seconds: number) => {
    if (onTimeWarpRef.current) {
      onTimeWarpRef.current(seconds);
    }
  }, []);

  /** Spend gems to buy a booster or cosmetic */
  const spendGems = useCallback((item: ShopItem) => {
    const cost = GEM_COSTS[item.id] ?? 0;
    console.log('[Shop] Spending gems:', cost, 'for', item.id);

    if (shopState.gems < cost) {
      toast({ title: '💎 Not enough gems!', description: 'Buy a gem pack to continue.' });
      return false;
    }

    updateState(prev => {
      const newBoosts = [...prev.activeBoosts];

      if (item.effect.type === 'time_warp') {
        // Apply time warp immediately
        setTimeout(() => applyTimeWarp(item.effect.value), 50);
      }

      if (item.effect.type === 'boost_production' || item.effect.type === 'boost_click') {
        newBoosts.push({
          itemId: item.id,
          name: item.name,
          icon: item.icon,
          type: item.effect.type,
          value: item.effect.value,
          expiresAt: Date.now() + (item.effect.duration ?? 3600) * 1000,
        });
      }

      return {
        ...prev,
        gems: prev.gems - cost,
        purchasedItems: [...prev.purchasedItems, { itemId: item.id, purchasedAt: Date.now() }],
        gemHistory: [
          ...prev.gemHistory,
          {
            id: `spend_${Date.now()}`,
            amount: -cost,
            reason: `Redeemed: ${item.name}`,
            timestamp: Date.now(),
          },
        ],
        activeBoosts: newBoosts,
      };
    });

    if (item.effect.type === 'time_warp') {
      const hrs = item.effect.value / 3600;
      toast({
        title: `⏩ Time Warp Activated!`,
        description: `Skipped ${hrs >= 1 ? `${hrs}h` : `${item.effect.value / 60}m`} of production!`,
      });
    } else {
      toast({ title: `${item.icon} Activated!`, description: `${item.name} is now active.` });
    }
    return true;
  }, [shopState.gems, updateState, applyTimeWarp]);

  const hasPurchased = useCallback((itemId: string) => {
    return shopState.purchasedItems.some(p => p.itemId === itemId);
  }, [shopState.purchasedItems]);

  const getActiveProductionBoost = useCallback((): number => {
    const now = Date.now();
    const active = shopState.activeBoosts.filter(
      b => b.type === 'boost_production' && b.expiresAt > now
    );
    if (active.length === 0) return 1;
    return active.reduce((acc, b) => acc * b.value, 1);
  }, [shopState.activeBoosts]);

  const getActiveClickBoost = useCallback((): number => {
    const now = Date.now();
    const active = shopState.activeBoosts.filter(
      b => b.type === 'boost_click' && b.expiresAt > now
    );
    if (active.length === 0) return 1;
    return active.reduce((acc, b) => acc * b.value, 1);
  }, [shopState.activeBoosts]);

  return {
    shopState,
    processingId,
    purchaseWithMoney,
    spendGems,
    hasPurchased,
    getActiveProductionBoost,
    getActiveClickBoost,
    registerTimeWarpHandler,
  };
}
