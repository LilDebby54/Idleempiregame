// In-game Shop Store — simulated real-money purchases

export type ShopCategory = 'gems' | 'boosters' | 'cosmetics' | 'bundles' | 'timewarps';

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: ShopCategory;
  price: number; // USD cents (e.g. 199 = $1.99)
  originalPrice?: number; // for showing discounts
  badge?: string; // e.g. "BEST VALUE", "HOT", "LIMITED"
  effect: ShopItemEffect;
  gemAmount?: number; // gems awarded
  featured?: boolean;
}

export interface ShopItemEffect {
  type: 'gems' | 'boost_production' | 'boost_click' | 'offline_hours' | 'cosmetic' | 'bundle' | 'time_warp';
  value: number;
  duration?: number; // seconds, for timed boosts
  bundleItems?: string[]; // ids for bundle packs
}

export interface PurchasedItem {
  itemId: string;
  purchasedAt: number;
  expiresAt?: number;
}

export interface GemTransaction {
  id: string;
  amount: number; // positive = credit, negative = spend
  reason: string;
  timestamp: number;
}

export interface ShopState {
  gems: number;
  purchasedItems: PurchasedItem[];
  gemHistory: GemTransaction[];
  activeBoosts: ActiveBoost[];
}

export interface ActiveBoost {
  itemId: string;
  name: string;
  icon: string;
  type: string;
  value: number;
  expiresAt: number;
}

export const SHOP_ITEMS: ShopItem[] = [
  // === GEM PACKS ===
  {
    id: 'gems_small',
    name: 'Pouch of Gems',
    description: 'A small pouch of sparkling gems to spend in-game.',
    icon: '💎',
    category: 'gems',
    price: 99,
    gemAmount: 100,
    effect: { type: 'gems', value: 100 },
  },
  {
    id: 'gems_medium',
    name: 'Bag of Gems',
    description: 'A generous bag of gems for serious industrialists.',
    icon: '💎',
    category: 'gems',
    price: 499,
    gemAmount: 550,
    badge: 'POPULAR',
    effect: { type: 'gems', value: 550 },
  },
  {
    id: 'gems_large',
    name: 'Chest of Gems',
    description: 'A treasure chest overflowing with gems. Best deal!',
    icon: '💎',
    category: 'gems',
    price: 999,
    originalPrice: 1299,
    gemAmount: 1200,
    badge: 'BEST VALUE',
    featured: true,
    effect: { type: 'gems', value: 1200 },
  },
  {
    id: 'gems_vault',
    name: 'Vault of Gems',
    description: 'The ultimate gem collection for empire builders.',
    icon: '💎',
    category: 'gems',
    price: 2499,
    originalPrice: 3999,
    gemAmount: 3500,
    badge: 'LIMITED',
    effect: { type: 'gems', value: 3500 },
  },

  // === BOOSTERS ===
  {
    id: 'boost_prod_1h',
    name: 'Production Surge',
    description: 'All production ×2 for 1 hour.',
    icon: '⚡',
    category: 'boosters',
    price: 0,
    gemAmount: 0,
    badge: '50 💎',
    effect: { type: 'boost_production', value: 2, duration: 3600 },
  },
  {
    id: 'boost_prod_8h',
    name: 'Factory Overdrive',
    description: 'All production ×3 for 8 hours.',
    icon: '🏭',
    category: 'boosters',
    price: 0,
    gemAmount: 0,
    badge: '150 💎',
    featured: true,
    effect: { type: 'boost_production', value: 3, duration: 28800 },
  },
  {
    id: 'boost_click_1h',
    name: 'Golden Fingers',
    description: 'Click power ×5 for 1 hour.',
    icon: '✨',
    category: 'boosters',
    price: 0,
    gemAmount: 0,
    badge: '75 💎',
    effect: { type: 'boost_click', value: 5, duration: 3600 },
  },
  {
    id: 'boost_offline_24h',
    name: 'Offline Vault',
    description: 'Earn 24 hours of offline production right now.',
    icon: '⏰',
    category: 'boosters',
    price: 0,
    gemAmount: 0,
    badge: '200 💎',
    effect: { type: 'offline_hours', value: 24 },
  },

  // === COSMETICS ===
  {
    id: 'skin_golden_coin',
    name: 'Golden Coin Skin',
    description: 'Your click button transforms into a radiant golden coin.',
    icon: '🏅',
    category: 'cosmetics',
    price: 0,
    gemAmount: 0,
    badge: '80 💎',
    effect: { type: 'cosmetic', value: 1 },
  },
  {
    id: 'skin_diamond_coin',
    name: 'Diamond Coin Skin',
    description: 'A crystalline diamond coin shines with every click.',
    icon: '💠',
    category: 'cosmetics',
    price: 0,
    gemAmount: 0,
    badge: '150 💎',
    effect: { type: 'cosmetic', value: 2 },
  },
  {
    id: 'skin_neon_coin',
    name: 'Neon Pulse Skin',
    description: 'A neon-glowing futuristic coin with pulsating effects.',
    icon: '🔮',
    category: 'cosmetics',
    price: 0,
    gemAmount: 0,
    badge: '250 💎',
    featured: true,
    effect: { type: 'cosmetic', value: 3 },
  },

  // === TIME WARPS ===
  {
    id: 'warp_15min',
    name: '15-Minute Warp',
    description: 'Skip ahead 15 minutes of production instantly.',
    icon: '⏩',
    category: 'timewarps',
    price: 0,
    gemAmount: 0,
    effect: { type: 'time_warp', value: 15 * 60 },
  },
  {
    id: 'warp_1h',
    name: '1-Hour Warp',
    description: 'Instantly gain 1 full hour of production output.',
    icon: '⏩',
    category: 'timewarps',
    price: 0,
    gemAmount: 0,
    badge: 'POPULAR',
    effect: { type: 'time_warp', value: 3600 },
  },
  {
    id: 'warp_4h',
    name: '4-Hour Warp',
    description: 'Warp 4 hours of production in a blink.',
    icon: '⏩',
    category: 'timewarps',
    price: 0,
    gemAmount: 0,
    badge: 'GREAT VALUE',
    featured: true,
    effect: { type: 'time_warp', value: 4 * 3600 },
  },
  {
    id: 'warp_12h',
    name: '12-Hour Warp',
    description: 'Half a day of production, right now.',
    icon: '⏩',
    category: 'timewarps',
    price: 0,
    gemAmount: 0,
    badge: 'BEST VALUE',
    featured: true,
    effect: { type: 'time_warp', value: 12 * 3600 },
  },
  {
    id: 'warp_24h',
    name: '24-Hour Warp',
    description: 'A full day of production delivered instantly. The ultimate time skip.',
    icon: '⏩',
    category: 'timewarps',
    price: 0,
    gemAmount: 0,
    badge: 'ULTIMATE',
    featured: true,
    effect: { type: 'time_warp', value: 24 * 3600 },
  },

  // === BUNDLES ===
  {
    id: 'bundle_starter',
    name: 'Starter Pack',
    description: '500 gems + 2h Production Surge + Golden Coin Skin. One-time offer!',
    icon: '🎁',
    category: 'bundles',
    price: 299,
    originalPrice: 799,
    badge: 'ONE TIME',
    featured: true,
    effect: { type: 'bundle', value: 500, bundleItems: ['boost_prod_1h', 'skin_golden_coin'] },
  },
  {
    id: 'bundle_tycoon',
    name: 'Tycoon Bundle',
    description: '2000 gems + 24h Offline Vault + Factory Overdrive + Diamond Skin.',
    icon: '👑',
    category: 'bundles',
    price: 1499,
    originalPrice: 2999,
    badge: 'BEST DEAL',
    featured: true,
    effect: { type: 'bundle', value: 2000, bundleItems: ['boost_offline_24h', 'boost_prod_8h', 'skin_diamond_coin'] },
  },
];

export const GEM_COSTS: Record<string, number> = {
  boost_prod_1h: 50,
  boost_prod_8h: 150,
  boost_click_1h: 75,
  boost_offline_24h: 200,
  skin_golden_coin: 80,
  skin_diamond_coin: 150,
  skin_neon_coin: 250,
  warp_15min: 25,
  warp_1h: 80,
  warp_4h: 250,
  warp_12h: 600,
  warp_24h: 1000,
};

const SHOP_SAVE_KEY = 'idle_empire_shop';

export function loadShopState(): ShopState {
  const saved = localStorage.getItem(SHOP_SAVE_KEY);
  if (saved) {
    const parsed = JSON.parse(saved) as ShopState;
    // Filter expired boosts
    parsed.activeBoosts = (parsed.activeBoosts || []).filter(b => b.expiresAt > Date.now());
    return parsed;
  }
  return {
    gems: 0,
    purchasedItems: [],
    gemHistory: [],
    activeBoosts: [],
  };
}

export function saveShopState(state: ShopState): void {
  localStorage.setItem(SHOP_SAVE_KEY, JSON.stringify(state));
}

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
