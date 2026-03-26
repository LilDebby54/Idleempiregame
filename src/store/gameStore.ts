// Core game state and logic for Idle Empire Tycoon

export type ResourceId = 'coins' | 'energy' | 'ore' | 'steel' | 'circuits' | 'nanobots' | 'darkMatter' | 'prestigeTokens';

export interface Resource {
  id: ResourceId;
  name: string;
  icon: string;
  color: string;
  amount: number;
  perSecond: number;
  unlocked: boolean;
}

export type BuildingId =
  | 'coinMine'
  | 'solarPanel'
  | 'oreDrill'
  | 'steelForge'
  | 'circuitLab'
  | 'nanobotFactory'
  | 'darkMatterCollector'
  | 'quantumReactor';

export interface Building {
  id: BuildingId;
  name: string;
  description: string;
  icon: string;
  count: number;
  baseCost: { resource: ResourceId; amount: number }[];
  costMultiplier: number;
  baseProduction: { resource: ResourceId; amount: number }[];
  consumes: { resource: ResourceId; amount: number }[];
  unlockRequirement: { resource: ResourceId; amount: number } | null;
  tier: number;
  unlocked: boolean;
  automationLevel: number;
  maxAutomation: number;
}

export type UpgradeId = string;

export interface Upgrade {
  id: UpgradeId;
  name: string;
  description: string;
  icon: string;
  cost: { resource: ResourceId; amount: number }[];
  effect: { type: 'multiply' | 'add'; target: BuildingId | ResourceId | 'click'; value: number };
  purchased: boolean;
  unlockRequirement: { resource: ResourceId; amount: number } | null;
  tier: number;
}

export interface PrestigeUpgrade {
  id: string;
  name: string;
  description: string;
  icon: string;
  cost: number;
  effect: string;
  purchased: boolean;
  level: number;
  maxLevel: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  condition: string;
}

export interface GameState {
  resources: Record<ResourceId, Resource>;
  buildings: Record<BuildingId, Building>;
  upgrades: Upgrade[];
  prestigeUpgrades: PrestigeUpgrade[];
  achievements: Achievement[];
  totalClicks: number;
  totalCoinsEarned: number;
  totalPrestige: number;
  prestigeMultiplier: number;
  gameStartTime: number;
  lastTickTime: number;
  offlineProgress: boolean;
  autoSaveEnabled: boolean;
  newsItems: string[];
  activeTab: string;
  clickPower: number;
}

export const INITIAL_RESOURCES: Record<ResourceId, Resource> = {
  coins: { id: 'coins', name: 'Coins', icon: '🪙', color: '#f59e0b', amount: 0, perSecond: 0, unlocked: true },
  energy: { id: 'energy', name: 'Energy', icon: '⚡', color: '#3b82f6', amount: 0, perSecond: 0, unlocked: false },
  ore: { id: 'ore', name: 'Ore', icon: '⛏️', color: '#8b5cf6', amount: 0, perSecond: 0, unlocked: false },
  steel: { id: 'steel', name: 'Steel', icon: '🔩', color: '#6b7280', amount: 0, perSecond: 0, unlocked: false },
  circuits: { id: 'circuits', name: 'Circuits', icon: '💡', color: '#10b981', amount: 0, perSecond: 0, unlocked: false },
  nanobots: { id: 'nanobots', name: 'Nanobots', icon: '🤖', color: '#ec4899', amount: 0, perSecond: 0, unlocked: false },
  darkMatter: { id: 'darkMatter', name: 'Dark Matter', icon: '🌌', color: '#7c3aed', amount: 0, perSecond: 0, unlocked: false },
  prestigeTokens: { id: 'prestigeTokens', name: 'Prestige Tokens', icon: '✨', color: '#f97316', amount: 0, perSecond: 0, unlocked: false },
};

export const INITIAL_BUILDINGS: Record<BuildingId, Building> = {
  coinMine: {
    id: 'coinMine', name: 'Coin Mine', description: 'Digs for raw coins deep underground.', icon: '⛏️',
    count: 0, baseCost: [{ resource: 'coins', amount: 10 }], costMultiplier: 1.15,
    baseProduction: [{ resource: 'coins', amount: 0.5 }], consumes: [],
    unlockRequirement: null, tier: 1, unlocked: true, automationLevel: 0, maxAutomation: 5,
  },
  solarPanel: {
    id: 'solarPanel', name: 'Solar Panel', description: 'Generates clean energy from sunlight.', icon: '☀️',
    count: 0, baseCost: [{ resource: 'coins', amount: 100 }], costMultiplier: 1.18,
    baseProduction: [{ resource: 'energy', amount: 1 }], consumes: [],
    unlockRequirement: { resource: 'coins', amount: 50 }, tier: 1, unlocked: false, automationLevel: 0, maxAutomation: 5,
  },
  oreDrill: {
    id: 'oreDrill', name: 'Ore Drill', description: 'Extracts raw ore from the earth. Requires energy.', icon: '🔧',
    count: 0, baseCost: [{ resource: 'coins', amount: 500 }, { resource: 'energy', amount: 10 }], costMultiplier: 1.2,
    baseProduction: [{ resource: 'ore', amount: 0.8 }], consumes: [{ resource: 'energy', amount: 0.1 }],
    unlockRequirement: { resource: 'energy', amount: 20 }, tier: 2, unlocked: false, automationLevel: 0, maxAutomation: 5,
  },
  steelForge: {
    id: 'steelForge', name: 'Steel Forge', description: 'Converts ore into steel. Energy-intensive.', icon: '🏭',
    count: 0, baseCost: [{ resource: 'coins', amount: 2000 }, { resource: 'ore', amount: 50 }], costMultiplier: 1.22,
    baseProduction: [{ resource: 'steel', amount: 0.3 }], consumes: [{ resource: 'ore', amount: 0.5 }, { resource: 'energy', amount: 0.2 }],
    unlockRequirement: { resource: 'ore', amount: 30 }, tier: 2, unlocked: false, automationLevel: 0, maxAutomation: 5,
  },
  circuitLab: {
    id: 'circuitLab', name: 'Circuit Lab', description: 'Manufactures advanced circuits from steel.', icon: '🔬',
    count: 0, baseCost: [{ resource: 'coins', amount: 10000 }, { resource: 'steel', amount: 20 }], costMultiplier: 1.25,
    baseProduction: [{ resource: 'circuits', amount: 0.15 }], consumes: [{ resource: 'steel', amount: 0.2 }, { resource: 'energy', amount: 0.3 }],
    unlockRequirement: { resource: 'steel', amount: 10 }, tier: 3, unlocked: false, automationLevel: 0, maxAutomation: 5,
  },
  nanobotFactory: {
    id: 'nanobotFactory', name: 'Nanobot Factory', description: 'Assembles nanoscale robots using circuits.', icon: '🤖',
    count: 0, baseCost: [{ resource: 'coins', amount: 100000 }, { resource: 'circuits', amount: 50 }], costMultiplier: 1.3,
    baseProduction: [{ resource: 'nanobots', amount: 0.05 }], consumes: [{ resource: 'circuits', amount: 0.1 }, { resource: 'energy', amount: 0.5 }],
    unlockRequirement: { resource: 'circuits', amount: 10 }, tier: 4, unlocked: false, automationLevel: 0, maxAutomation: 5,
  },
  darkMatterCollector: {
    id: 'darkMatterCollector', name: 'Dark Matter Collector', description: 'Harnesses exotic dark matter from the cosmos.', icon: '🌌',
    count: 0, baseCost: [{ resource: 'coins', amount: 1000000 }, { resource: 'nanobots', amount: 100 }], costMultiplier: 1.35,
    baseProduction: [{ resource: 'darkMatter', amount: 0.01 }], consumes: [{ resource: 'nanobots', amount: 0.05 }, { resource: 'energy', amount: 1 }],
    unlockRequirement: { resource: 'nanobots', amount: 20 }, tier: 5, unlocked: false, automationLevel: 0, maxAutomation: 5,
  },
  quantumReactor: {
    id: 'quantumReactor', name: 'Quantum Reactor', description: 'Bends reality to produce all resources simultaneously.', icon: '⚛️',
    count: 0, baseCost: [{ resource: 'coins', amount: 10000000 }, { resource: 'darkMatter', amount: 10 }], costMultiplier: 1.5,
    baseProduction: [
      { resource: 'coins', amount: 50 }, { resource: 'energy', amount: 10 },
      { resource: 'ore', amount: 5 }, { resource: 'steel', amount: 2 },
    ],
    consumes: [{ resource: 'darkMatter', amount: 0.1 }],
    unlockRequirement: { resource: 'darkMatter', amount: 5 }, tier: 6, unlocked: false, automationLevel: 0, maxAutomation: 5,
  },
};

export const INITIAL_UPGRADES: Upgrade[] = [
  { id: 'mine1', name: 'Better Pickaxes', description: 'Coin Mines produce 2x more coins.', icon: '⛏️', cost: [{ resource: 'coins', amount: 200 }], effect: { type: 'multiply', target: 'coinMine', value: 2 }, purchased: false, unlockRequirement: { resource: 'coins', amount: 100 }, tier: 1 },
  { id: 'mine2', name: 'Dynamite Blasting', description: 'Coin Mines produce 3x more coins.', icon: '💥', cost: [{ resource: 'coins', amount: 2000 }], effect: { type: 'multiply', target: 'coinMine', value: 3 }, purchased: false, unlockRequirement: { resource: 'coins', amount: 1000 }, tier: 1 },
  { id: 'mine3', name: 'Laser Mining', description: 'Coin Mines produce 5x more coins.', icon: '🔴', cost: [{ resource: 'coins', amount: 50000 }], effect: { type: 'multiply', target: 'coinMine', value: 5 }, purchased: false, unlockRequirement: { resource: 'coins', amount: 25000 }, tier: 1 },
  { id: 'solar1', name: 'Solar Tracking', description: 'Solar Panels produce 2x more energy.', icon: '☀️', cost: [{ resource: 'coins', amount: 1500 }], effect: { type: 'multiply', target: 'solarPanel', value: 2 }, purchased: false, unlockRequirement: { resource: 'energy', amount: 50 }, tier: 1 },
  { id: 'solar2', name: 'Quantum Cells', description: 'Solar Panels produce 4x more energy.', icon: '🌤️', cost: [{ resource: 'coins', amount: 20000 }], effect: { type: 'multiply', target: 'solarPanel', value: 4 }, purchased: false, unlockRequirement: { resource: 'energy', amount: 500 }, tier: 2 },
  { id: 'drill1', name: 'Reinforced Drill Bits', description: 'Ore Drills produce 2x more ore.', icon: '🔧', cost: [{ resource: 'coins', amount: 5000 }, { resource: 'steel', amount: 5 }], effect: { type: 'multiply', target: 'oreDrill', value: 2 }, purchased: false, unlockRequirement: { resource: 'ore', amount: 100 }, tier: 2 },
  { id: 'forge1', name: 'High-Temp Alloys', description: 'Steel Forges produce 2x more steel.', icon: '🏭', cost: [{ resource: 'coins', amount: 15000 }, { resource: 'ore', amount: 100 }], effect: { type: 'multiply', target: 'steelForge', value: 2 }, purchased: false, unlockRequirement: { resource: 'steel', amount: 50 }, tier: 2 },
  { id: 'circuit1', name: 'Nano-Etching', description: 'Circuit Labs produce 3x more circuits.', icon: '💡', cost: [{ resource: 'coins', amount: 100000 }, { resource: 'steel', amount: 200 }], effect: { type: 'multiply', target: 'circuitLab', value: 3 }, purchased: false, unlockRequirement: { resource: 'circuits', amount: 50 }, tier: 3 },
  { id: 'click1', name: 'Power Fist', description: 'Each click produces 2x more coins.', icon: '👊', cost: [{ resource: 'coins', amount: 500 }], effect: { type: 'multiply', target: 'click', value: 2 }, purchased: false, unlockRequirement: { resource: 'coins', amount: 250 }, tier: 1 },
  { id: 'click2', name: 'Golden Touch', description: 'Each click produces 5x more coins.', icon: '✨', cost: [{ resource: 'coins', amount: 25000 }], effect: { type: 'multiply', target: 'click', value: 5 }, purchased: false, unlockRequirement: { resource: 'coins', amount: 10000 }, tier: 2 },
  { id: 'nanobot1', name: 'Self-Replication Protocol', description: 'Nanobot Factories produce 3x nanobots.', icon: '🤖', cost: [{ resource: 'coins', amount: 500000 }, { resource: 'circuits', amount: 500 }], effect: { type: 'multiply', target: 'nanobotFactory', value: 3 }, purchased: false, unlockRequirement: { resource: 'nanobots', amount: 10 }, tier: 4 },
  { id: 'dark1', name: 'Exotic Matter Lens', description: 'Dark Matter Collectors produce 5x dark matter.', icon: '🌌', cost: [{ resource: 'coins', amount: 5000000 }, { resource: 'nanobots', amount: 1000 }], effect: { type: 'multiply', target: 'darkMatterCollector', value: 5 }, purchased: false, unlockRequirement: { resource: 'darkMatter', amount: 1 }, tier: 5 },
];

export const INITIAL_PRESTIGE_UPGRADES: PrestigeUpgrade[] = [
  { id: 'pres_prod', name: 'Industrial Legacy', description: 'All production +25% per level.', icon: '🏆', cost: 1, effect: '+25% global production', purchased: false, level: 0, maxLevel: 10 },
  { id: 'pres_click', name: 'Titan\'s Grip', description: 'Click power ×2 per level.', icon: '💪', cost: 2, effect: '×2 click power', purchased: false, level: 0, maxLevel: 5 },
  { id: 'pres_start', name: 'Head Start', description: 'Start with 1000 coins after prestige.', icon: '🚀', cost: 1, effect: 'Start with 1000 coins', purchased: false, level: 0, maxLevel: 5 },
  { id: 'pres_offline', name: 'Offline Mastery', description: 'Earn 2x resources while offline per level.', icon: '⏰', cost: 3, effect: '×2 offline progress', purchased: false, level: 0, maxLevel: 5 },
  { id: 'pres_unlock', name: 'Fast Expansion', description: 'Buildings unlock 25% cheaper per level.', icon: '🔓', cost: 2, effect: '-25% unlock cost', purchased: false, level: 0, maxLevel: 4 },
];

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: 'ach_click1', name: 'First Click', description: 'Click for the first time.', icon: '👆', unlocked: false, condition: 'clicks:1' },
  { id: 'ach_click100', name: 'Click Addict', description: 'Click 100 times.', icon: '🖱️', unlocked: false, condition: 'clicks:100' },
  { id: 'ach_coins100', name: 'Penny Hoarder', description: 'Accumulate 100 coins.', icon: '🪙', unlocked: false, condition: 'coins:100' },
  { id: 'ach_coins10k', name: 'Millionaire Dreams', description: 'Accumulate 10,000 coins.', icon: '💰', unlocked: false, condition: 'coins:10000' },
  { id: 'ach_coins1m', name: 'Coin Baron', description: 'Accumulate 1,000,000 coins.', icon: '🏦', unlocked: false, condition: 'coins:1000000' },
  { id: 'ach_building1', name: 'First Building', description: 'Purchase your first building.', icon: '🏗️', unlocked: false, condition: 'buildings:1' },
  { id: 'ach_building10', name: 'Industrial Park', description: 'Own 10 buildings total.', icon: '🏢', unlocked: false, condition: 'buildings:10' },
  { id: 'ach_prestige1', name: 'Rebirth', description: 'Prestige for the first time.', icon: '♻️', unlocked: false, condition: 'prestige:1' },
  { id: 'ach_steel', name: 'Steel Tycoon', description: 'Produce 1000 steel.', icon: '🔩', unlocked: false, condition: 'steelTotal:1000' },
  { id: 'ach_dark', name: 'Beyond Comprehension', description: 'Collect your first Dark Matter.', icon: '🌌', unlocked: false, condition: 'darkMatter:1' },
];

export const NEWS_FEED = [
  '📈 Market analysts predict record coin production this quarter!',
  '🤖 Nanobot technology breakthrough increases efficiency by 300%.',
  '⚡ Energy crisis averted thanks to solar panel expansion.',
  '🏭 Local steel forges operating at maximum capacity.',
  '🌌 Scientists baffled by dark matter accumulation patterns.',
  '💡 Circuit manufacturing hits new milestone — 1 trillion units shipped.',
  '♻️ Prestige records broken as empires continue to expand.',
  '🔬 R&D division reports quantum reactor stability improvements.',
  '💰 Investors flock to automated production facilities.',
  '🚀 Space mining operations proposed for next expansion phase.',
];

export function createInitialGameState(): GameState {
  return {
    resources: { ...INITIAL_RESOURCES },
    buildings: JSON.parse(JSON.stringify(INITIAL_BUILDINGS)),
    upgrades: JSON.parse(JSON.stringify(INITIAL_UPGRADES)),
    prestigeUpgrades: JSON.parse(JSON.stringify(INITIAL_PRESTIGE_UPGRADES)),
    achievements: JSON.parse(JSON.stringify(INITIAL_ACHIEVEMENTS)),
    totalClicks: 0,
    totalCoinsEarned: 0,
    totalPrestige: 0,
    prestigeMultiplier: 1,
    gameStartTime: Date.now(),
    lastTickTime: Date.now(),
    offlineProgress: true,
    autoSaveEnabled: true,
    newsItems: [...NEWS_FEED],
    activeTab: 'production',
    clickPower: 1,
  };
}
