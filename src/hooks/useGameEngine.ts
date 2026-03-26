import { useState, useEffect, useRef, useCallback } from 'react';
import type { GameState, BuildingId, ResourceId, UpgradeId } from '@/store/gameStore';
import { createInitialGameState } from '@/store/gameStore';
import { toast } from '@/hooks/use-toast';

const SAVE_KEY = 'idle_empire_save';
const TICK_RATE = 100; // ms

function loadGame(): GameState {
  const saved = localStorage.getItem(SAVE_KEY);
  if (saved) {
    const parsed = JSON.parse(saved) as GameState;
    console.log('[GameEngine] Loaded save from localStorage');
    return parsed;
  }
  console.log('[GameEngine] No save found, starting fresh');
  return createInitialGameState();
}

function saveGame(state: GameState) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  console.log('[GameEngine] Game saved');
}

function computeBuildingCost(state: GameState, buildingId: BuildingId): { resource: ResourceId; amount: number }[] {
  const building = state.buildings[buildingId];
  return building.baseCost.map(c => ({
    resource: c.resource,
    amount: Math.floor(c.amount * Math.pow(building.costMultiplier, building.count)),
  }));
}

function computePrestigeTokens(state: GameState): number {
  const totalCoins = state.totalCoinsEarned;
  const tokens = Math.floor(Math.sqrt(totalCoins / 10000));
  return Math.max(0, tokens - state.resources.prestigeTokens.amount);
}

export function useGameEngine() {
  const [gameState, setGameState] = useState<GameState>(loadGame);
  const stateRef = useRef<GameState>(gameState);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  stateRef.current = gameState;

  // Core tick: compute per-second production and update resources
  const tick = useCallback(() => {
    setGameState(prev => {
      const now = Date.now();
      const dt = (now - prev.lastTickTime) / 1000; // seconds elapsed
      const newState = { ...prev, lastTickTime: now };
      const resources = { ...newState.resources };

      // Reset perSecond counters
      (Object.keys(resources) as ResourceId[]).forEach(id => {
        resources[id] = { ...resources[id], perSecond: 0 };
      });

      // Compute upgrade multipliers
      const buildingMultipliers: Record<string, number> = {};
      let clickMultiplier = 1;
      newState.upgrades.forEach(upg => {
        if (!upg.purchased) return;
        if (upg.effect.target === 'click') {
          clickMultiplier *= upg.effect.value;
        } else {
          const target = upg.effect.target as BuildingId;
          buildingMultipliers[target] = (buildingMultipliers[target] || 1) * upg.effect.value;
        }
      });

      // Prestige production bonus
      const prestigeProdUpg = newState.prestigeUpgrades.find(p => p.id === 'pres_prod');
      const prestigeBonus = 1 + (prestigeProdUpg?.level || 0) * 0.25;

      // Production from buildings
      const buildings = { ...newState.buildings };
      (Object.keys(buildings) as BuildingId[]).forEach(bId => {
        const building = buildings[bId];
        if (building.count === 0) return;

        const mult = (buildingMultipliers[bId] || 1) * prestigeBonus * newState.prestigeMultiplier;

        // Check if consumes are available
        let canProduce = true;
        building.consumes.forEach(c => {
          if (resources[c.resource].amount < c.amount * building.count * dt) {
            canProduce = false;
          }
        });

        if (canProduce) {
          building.consumes.forEach(c => {
            resources[c.resource] = {
              ...resources[c.resource],
              amount: resources[c.resource].amount - c.amount * building.count * dt,
            };
          });

          building.baseProduction.forEach(p => {
            const produced = p.amount * building.count * mult * dt;
            resources[p.resource] = {
              ...resources[p.resource],
              amount: resources[p.resource].amount + produced,
              perSecond: (resources[p.resource].perSecond || 0) + p.amount * building.count * mult,
            };
            if (p.resource === 'coins') {
              newState.totalCoinsEarned = (newState.totalCoinsEarned || 0) + produced;
            }
          });
        }
      });

      // Update click power
      newState.clickPower = 1 * clickMultiplier;
      const prestigeClickUpg = newState.prestigeUpgrades.find(p => p.id === 'pres_click');
      if (prestigeClickUpg) {
        newState.clickPower *= Math.pow(2, prestigeClickUpg.level);
      }

      // Check unlocks
      (Object.keys(buildings) as BuildingId[]).forEach(bId => {
        const b = buildings[bId];
        if (!b.unlocked && b.unlockRequirement) {
          const req = b.unlockRequirement;
          if (resources[req.resource].amount >= req.amount) {
            buildings[bId] = { ...b, unlocked: true };
            resources[req.resource] = { ...resources[req.resource], unlocked: true };
          }
        }
      });

      const upgrades = newState.upgrades.map(upg => {
        if (upg.unlockRequirement && !upg.purchased) {
          const req = upg.unlockRequirement;
          if (resources[req.resource] && resources[req.resource].amount >= req.amount) {
            return upg;
          }
        }
        return upg;
      });

      // Unlock resources
      if (resources.energy.perSecond > 0) resources.energy = { ...resources.energy, unlocked: true };
      if (resources.ore.amount > 0) resources.ore = { ...resources.ore, unlocked: true };
      if (resources.steel.amount > 0) resources.steel = { ...resources.steel, unlocked: true };
      if (resources.circuits.amount > 0) resources.circuits = { ...resources.circuits, unlocked: true };
      if (resources.nanobots.amount > 0) resources.nanobots = { ...resources.nanobots, unlocked: true };
      if (resources.darkMatter.amount > 0) resources.darkMatter = { ...resources.darkMatter, unlocked: true };
      if (prev.totalPrestige > 0) resources.prestigeTokens = { ...resources.prestigeTokens, unlocked: true };

      // Check achievements
      const achievements = newState.achievements.map(a => {
        if (a.unlocked) return a;
        const [type, val] = a.condition.split(':');
        const target = parseInt(val);
        let met = false;
        if (type === 'clicks' && newState.totalClicks >= target) met = true;
        if (type === 'coins' && resources.coins.amount >= target) met = true;
        if (type === 'prestige' && newState.totalPrestige >= target) met = true;
        if (type === 'darkMatter' && resources.darkMatter.amount >= target) met = true;
        if (type === 'steelTotal') {
          const steelBuilding = buildings.steelForge;
          if (steelBuilding.count > 0) met = resources.steel.amount >= target;
        }
        if (type === 'buildings') {
          const total = Object.values(buildings).reduce((s, b) => s + b.count, 0);
          if (total >= target) met = true;
        }
        if (met) {
          console.log(`[Achievement] Unlocked: ${a.name}`);
          return { ...a, unlocked: true };
        }
        return a;
      });

      return {
        ...newState,
        resources,
        buildings,
        upgrades,
        achievements,
      };
    });
  }, []);

  // Click the main resource
  const handleClick = useCallback(() => {
    setGameState(prev => {
      const mult = prev.clickPower;
      const coins = { ...prev.resources.coins, amount: prev.resources.coins.amount + mult };
      return {
        ...prev,
        totalClicks: prev.totalClicks + 1,
        totalCoinsEarned: prev.totalCoinsEarned + mult,
        resources: { ...prev.resources, coins },
      };
    });
  }, []);

  // Purchase a building
  const purchaseBuilding = useCallback((buildingId: BuildingId) => {
    setGameState(prev => {
      const building = prev.buildings[buildingId];
      const cost = computeBuildingCost(prev, buildingId);

      const canAfford = cost.every(c => prev.resources[c.resource].amount >= c.amount);
      if (!canAfford) {
        toast({ title: 'Not enough resources!', description: `You can't afford ${building.name} yet.`, variant: 'destructive' });
        return prev;
      }

      const resources = { ...prev.resources };
      cost.forEach(c => {
        resources[c.resource] = { ...resources[c.resource], amount: resources[c.resource].amount - c.amount };
      });

      const buildings = {
        ...prev.buildings,
        [buildingId]: { ...building, count: building.count + 1 },
      };

      console.log(`[Purchase] ${building.name} x${building.count + 1}`);
      return { ...prev, resources, buildings };
    });
  }, []);

  // Purchase an upgrade
  const purchaseUpgrade = useCallback((upgradeId: UpgradeId) => {
    setGameState(prev => {
      const upgrade = prev.upgrades.find(u => u.id === upgradeId);
      if (!upgrade || upgrade.purchased) return prev;

      const canAfford = upgrade.cost.every(c => prev.resources[c.resource].amount >= c.amount);
      if (!canAfford) {
        toast({ title: 'Not enough resources!', description: `Can't purchase ${upgrade.name} yet.`, variant: 'destructive' });
        return prev;
      }

      const resources = { ...prev.resources };
      upgrade.cost.forEach(c => {
        resources[c.resource] = { ...resources[c.resource], amount: resources[c.resource].amount - c.amount };
      });

      const upgrades = prev.upgrades.map(u => u.id === upgradeId ? { ...u, purchased: true } : u);
      console.log(`[Upgrade] Purchased: ${upgrade.name}`);
      toast({ title: `Upgrade Unlocked!`, description: upgrade.name });
      return { ...prev, resources, upgrades };
    });
  }, []);

  // Prestige
  const prestige = useCallback(() => {
    setGameState(prev => {
      const tokensEarned = computePrestigeTokens(prev);
      if (tokensEarned <= 0 && prev.totalCoinsEarned < 10000) {
        toast({ title: 'Not ready to prestige', description: 'Earn more coins first!', variant: 'destructive' });
        return prev;
      }

      const headStartUpg = prev.prestigeUpgrades.find(p => p.id === 'pres_start');
      const startCoins = (headStartUpg?.level || 0) * 1000;

      const newState = createInitialGameState();
      newState.totalPrestige = prev.totalPrestige + 1;
      newState.prestigeMultiplier = prev.prestigeMultiplier;
      newState.prestigeUpgrades = prev.prestigeUpgrades;
      newState.resources.coins.amount = startCoins;
      newState.resources.prestigeTokens = {
        ...newState.resources.prestigeTokens,
        amount: prev.resources.prestigeTokens.amount + tokensEarned,
        unlocked: true,
      };

      console.log(`[Prestige] Reset #${newState.totalPrestige}, earned ${tokensEarned} tokens`);
      toast({ title: '✨ Prestige!', description: `Earned ${tokensEarned} Prestige Tokens. Empire reset!` });
      return newState;
    });
  }, []);

  // Purchase prestige upgrade
  const purchasePrestigeUpgrade = useCallback((upgradeId: string) => {
    setGameState(prev => {
      const upg = prev.prestigeUpgrades.find(p => p.id === upgradeId);
      if (!upg || upg.level >= upg.maxLevel) return prev;

      const cost = upg.cost * (upg.level + 1);
      if (prev.resources.prestigeTokens.amount < cost) {
        toast({ title: 'Not enough Prestige Tokens!', variant: 'destructive' });
        return prev;
      }

      const tokens = { ...prev.resources.prestigeTokens, amount: prev.resources.prestigeTokens.amount - cost };
      const prestigeUpgrades = prev.prestigeUpgrades.map(p =>
        p.id === upgradeId ? { ...p, level: p.level + 1, purchased: true } : p
      );

      toast({ title: `Prestige Upgrade!`, description: `${upg.name} upgraded to level ${upg.level + 1}` });
      return { ...prev, resources: { ...prev.resources, prestigeTokens: tokens }, prestigeUpgrades };
    });
  }, []);

  // Apply a time warp — instantly simulate N seconds of production
  const applyTimeWarp = useCallback((seconds: number) => {
    console.log(`[TimeWarp] Applying ${seconds}s of production`);
    // We simulate it in chunks to avoid huge numbers in one tick
    setGameState(prev => {
      const CHUNK = 3600; // max 1 hour per iteration to avoid float issues
      let remaining = seconds;
      let state = { ...prev };

      // Helper: run one tick of dt seconds
      const simulateDt = (s: GameState, dt: number): GameState => {
        const resources = { ...s.resources };
        (Object.keys(resources) as ResourceId[]).forEach(id => {
          resources[id] = { ...resources[id] };
        });

        const buildingMultipliers: Record<string, number> = {};
        let clickMultiplier = 1;
        s.upgrades.forEach(upg => {
          if (!upg.purchased) return;
          if (upg.effect.target === 'click') { clickMultiplier *= upg.effect.value; }
          else { const t = upg.effect.target as BuildingId; buildingMultipliers[t] = (buildingMultipliers[t] || 1) * upg.effect.value; }
        });

        const prestigeProdUpg = s.prestigeUpgrades.find(p => p.id === 'pres_prod');
        const prestigeBonus = 1 + (prestigeProdUpg?.level || 0) * 0.25;

        (Object.keys(s.buildings) as BuildingId[]).forEach(bId => {
          const building = s.buildings[bId];
          if (building.count === 0) return;
          const mult = (buildingMultipliers[bId] || 1) * prestigeBonus * s.prestigeMultiplier;
          let canProduce = true;
          building.consumes.forEach(c => {
            if (resources[c.resource].amount < c.amount * building.count * dt) canProduce = false;
          });
          if (canProduce) {
            building.consumes.forEach(c => {
              resources[c.resource].amount -= c.amount * building.count * dt;
            });
            building.baseProduction.forEach(p => {
              const produced = p.amount * building.count * mult * dt;
              resources[p.resource].amount += produced;
              if (p.resource === 'coins') { s = { ...s, totalCoinsEarned: s.totalCoinsEarned + produced }; }
            });
          }
        });
        return { ...s, resources };
      };

      while (remaining > 0) {
        const dt = Math.min(remaining, CHUNK);
        state = simulateDt(state, dt);
        remaining -= dt;
      }

      return { ...state, lastTickTime: Date.now() };
    });
  }, []);

  // Reset save
  const resetGame = useCallback(() => {
    localStorage.removeItem(SAVE_KEY);
    setGameState(createInitialGameState());
    toast({ title: 'Game Reset', description: 'Starting fresh!' });
  }, []);

  // Start tick loop
  useEffect(() => {
    tickRef.current = setInterval(tick, TICK_RATE);
    saveTimerRef.current = setInterval(() => saveGame(stateRef.current), 10000);
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
      if (saveTimerRef.current) clearInterval(saveTimerRef.current);
      saveGame(stateRef.current);
    };
  }, [tick]);

  const getBuildingCost = useCallback((buildingId: BuildingId) => {
    return computeBuildingCost(stateRef.current, buildingId);
  }, []);

  const getPrestigeTokensAvailable = useCallback(() => {
    return computePrestigeTokens(stateRef.current);
  }, []);

  return {
    gameState,
    handleClick,
    purchaseBuilding,
    purchaseUpgrade,
    prestige,
    purchasePrestigeUpgrade,
    resetGame,
    getBuildingCost,
    getPrestigeTokensAvailable,
    applyTimeWarp,
  };
}
