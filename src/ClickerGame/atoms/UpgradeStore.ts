import { atom } from 'jotai';
import { createGameStateAtom } from './createGameStateAtom';
import { ParticleCountAtom } from './SimpleAtoms';

// Upgrade level atoms using the factory
export const ClickPowerLevelAtom = createGameStateAtom('upgrades.clickPowerLevel', 0);
export const GenerationLevelAtom = createGameStateAtom('upgrades.generationLevel', 0);
export const TotalUpgradesPurchasedAtom = createGameStateAtom('stats.totalUpgradesPurchased', 0);

// Derived atoms for actual values
export const ClickPowerAtom = atom((get) => {
  const level = get(ClickPowerLevelAtom);
  return 1 + level; // Start at 1, +1 per level
});

export const GenerationAmountAtom = atom((get) => {
  const level = get(GenerationLevelAtom);
  return 5 + level * 3; // Start at 5, +3 per level (generous!)
});

// Upgrade costs (exponential scaling but not too harsh)
export const ClickPowerCostAtom = atom((get) => {
  const level = get(ClickPowerLevelAtom);
  return Math.floor(10 * Math.pow(1.5, level));
});

export const GenerationCostAtom = atom((get) => {
  const level = get(GenerationLevelAtom);
  return Math.floor(25 * Math.pow(1.6, level));
});

// Purchase actions
export const BuyClickPowerAtom = atom(null, (get, set) => {
  const cost = get(ClickPowerCostAtom);
  const particles = get(ParticleCountAtom);
  
  if (particles >= cost) {
    const currentLevel = get(ClickPowerLevelAtom);
    const totalUpgrades = get(TotalUpgradesPurchasedAtom);
    
    set(ParticleCountAtom, particles - cost);
    set(ClickPowerLevelAtom, currentLevel + 1);
    set(TotalUpgradesPurchasedAtom, totalUpgrades + 1);
  }
});

export const BuyGenerationAtom = atom(null, (get, set) => {
  const cost = get(GenerationCostAtom);
  const particles = get(ParticleCountAtom);
  
  if (particles >= cost) {
    const currentLevel = get(GenerationLevelAtom);
    const totalUpgrades = get(TotalUpgradesPurchasedAtom);
    
    set(ParticleCountAtom, particles - cost);
    set(GenerationLevelAtom, currentLevel + 1);
    set(TotalUpgradesPurchasedAtom, totalUpgrades + 1);
  }
});

// Helper function to calculate max affordable upgrades for exponential costs
const calculateMaxAffordable = (particles: number, baseCost: number, multiplier: number, currentLevel: number): number => {
  let maxLevels = 0;
  let totalCost = 0;
  let currentCost = Math.floor(baseCost * Math.pow(multiplier, currentLevel));
  
  while (totalCost + currentCost <= particles && maxLevels < 100) { // Cap at 100 to prevent infinite loops
    totalCost += currentCost;
    maxLevels++;
    currentCost = Math.floor(baseCost * Math.pow(multiplier, currentLevel + maxLevels));
  }
  
  return maxLevels;
};

// Helper function to calculate total cost for buying multiple levels
const calculateTotalCost = (baseCost: number, multiplier: number, currentLevel: number, levels: number): number => {
  let totalCost = 0;
  for (let i = 0; i < levels; i++) {
    totalCost += Math.floor(baseCost * Math.pow(multiplier, currentLevel + i));
  }
  return totalCost;
};

// Can afford checks
export const CanAffordClickPowerAtom = atom((get) => {
  const cost = get(ClickPowerCostAtom);
  const particles = get(ParticleCountAtom);
  return particles >= cost;
});

export const CanAffordGenerationAtom = atom((get) => {
  const cost = get(GenerationCostAtom);
  const particles = get(ParticleCountAtom);
  return particles >= cost;
});

// Max affordable calculations
export const MaxAffordableClickPowerAtom = atom((get) => {
  const particles = get(ParticleCountAtom);
  const currentLevel = get(ClickPowerLevelAtom);
  return calculateMaxAffordable(particles, 10, 1.5, currentLevel);
});

export const MaxAffordableGenerationAtom = atom((get) => {
  const particles = get(ParticleCountAtom);
  const currentLevel = get(GenerationLevelAtom);
  return calculateMaxAffordable(particles, 25, 1.6, currentLevel);
});

// Total cost for max affordable
export const MaxClickPowerCostAtom = atom((get) => {
  const currentLevel = get(ClickPowerLevelAtom);
  const maxLevels = get(MaxAffordableClickPowerAtom);
  if (maxLevels === 0) return 0;
  return calculateTotalCost(10, 1.5, currentLevel, maxLevels);
});

export const MaxGenerationCostAtom = atom((get) => {
  const currentLevel = get(GenerationLevelAtom);
  const maxLevels = get(MaxAffordableGenerationAtom);
  if (maxLevels === 0) return 0;
  return calculateTotalCost(25, 1.6, currentLevel, maxLevels);
});

// Buy Max actions
export const BuyMaxClickPowerAtom = atom(null, (get, set) => {
  const maxLevels = get(MaxAffordableClickPowerAtom);
  const totalCost = get(MaxClickPowerCostAtom);
  const particles = get(ParticleCountAtom);
  
  if (maxLevels > 0 && particles >= totalCost) {
    const currentLevel = get(ClickPowerLevelAtom);
    const totalUpgrades = get(TotalUpgradesPurchasedAtom);
    
    set(ParticleCountAtom, particles - totalCost);
    set(ClickPowerLevelAtom, currentLevel + maxLevels);
    set(TotalUpgradesPurchasedAtom, totalUpgrades + maxLevels);
  }
});

export const BuyMaxGenerationAtom = atom(null, (get, set) => {
  const maxLevels = get(MaxAffordableGenerationAtom);
  const totalCost = get(MaxGenerationCostAtom);
  const particles = get(ParticleCountAtom);
  
  if (maxLevels > 0 && particles >= totalCost) {
    const currentLevel = get(GenerationLevelAtom);
    const totalUpgrades = get(TotalUpgradesPurchasedAtom);
    
    set(ParticleCountAtom, particles - totalCost);
    set(GenerationLevelAtom, currentLevel + maxLevels);
    set(TotalUpgradesPurchasedAtom, totalUpgrades + maxLevels);
  }
});
