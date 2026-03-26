import { useState } from 'react';
import { useShop } from '@/hooks/useShop';
import { useGameEngine } from '@/hooks/useGameEngine';
import type { BuildingId } from '@/store/gameStore';
import { GameHeader } from './GameHeader';
import { ResourceBar } from './ResourceBar';
import { ClickZone } from './ClickZone';
import { BuildingCard } from './BuildingCard';
import { UpgradePanel } from './UpgradePanel';
import { PrestigePanel } from './PrestigePanel';
import { AchievementsPanel } from './AchievementsPanel';
import { StatsPanel } from './StatsPanel';
import { ProductionChain } from './ProductionChain';
import { ShopPage } from './ShopPage';

export function GameLayout() {
  const [activeTab, setActiveTab] = useState('production');
  const shopHook = useShop();
  const {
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
  } = useGameEngine();

  // Register the time warp handler from the game engine into the shop hook
  shopHook.registerTimeWarpHandler(applyTimeWarp);

  const renderPanel = () => {
    switch (activeTab) {
      case 'production':
        return (
          <div className="buildings-list">
            {(Object.keys(gameState.buildings) as BuildingId[]).map(id => (
              <BuildingCard
                key={id}
                building={gameState.buildings[id]}
                cost={getBuildingCost(id)}
                resources={gameState.resources}
                onPurchase={purchaseBuilding}
              />
            ))}
          </div>
        );
      case 'upgrades':
        return (
          <UpgradePanel
            upgrades={gameState.upgrades}
            resources={gameState.resources}
            onPurchase={purchaseUpgrade}
          />
        );
      case 'chain':
        return <ProductionChain gameState={gameState} />;
      case 'prestige':
        return (
          <PrestigePanel
            prestigeUpgrades={gameState.prestigeUpgrades}
            tokens={gameState.resources.prestigeTokens.amount}
            totalPrestige={gameState.totalPrestige}
            tokensAvailable={getPrestigeTokensAvailable()}
            onPrestige={prestige}
            onPurchaseUpgrade={purchasePrestigeUpgrade}
            totalCoinsEarned={gameState.totalCoinsEarned}
          />
        );
      case 'achievements':
        return <AchievementsPanel achievements={gameState.achievements} />;
      case 'shop':
        return <ShopPage shopHook={shopHook} />;
      case 'stats':
        return <StatsPanel gameState={gameState} onReset={resetGame} />;
      default:
        return null;
    }
  };

  return (
    <div className="game-root">
      <GameHeader
        gameState={gameState}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <ResourceBar resources={gameState.resources} />

      <div className="game-body">
        <aside className="game-sidebar">
          <ClickZone
            onClick={handleClick}
            clickPower={gameState.clickPower}
            coinsPerSecond={gameState.resources.coins.perSecond}
            totalClicks={gameState.totalClicks}
          />
        </aside>

        <main className="game-main">
          {renderPanel()}
        </main>
      </div>
    </div>
  );
}
