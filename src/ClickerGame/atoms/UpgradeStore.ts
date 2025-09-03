import { atom } from 'jotai';
import { createGameStateAtom } from './createGameStateAtom';
import { ParticleCountAtom } from './SimpleAtoms';
import { Decimal, decimal } from '../utils/BigNumber';
import {
  // Core gameplay
  ClicksPerSecondAtom,
  TickIntervalSecondsAtom,
  
  // Benefit parameters
  ClickPowerBaseAtom,
  ClickPowerMultiplierAtom,
  AutoPowerBaseAtom,
  AutoPhase1EndLevelAtom,
  AutoPhase1MultiplierAtom,
  AutoPhase2EndLevelAtom,
  AutoPhase2MultiplierAtom,
  AutoPhase3MultiplierAtom,
  
  // Cost parameters
  ClickCostModeAtom,
  ClickTargetTimesAtom,
  ClickCostBaseAtom,
  ClickCostMultiplierAtom,
  AutoCostModeAtom,
  AutoTargetTimesAtom,
  AutoCostMultiplierAtom,
  AutoCostBaseAtom,
  AutoCostExponentialMultiplierAtom,
  ClickFallbackBaseAtom,
  ClickFallbackMultiplierAtom,
  AutoFallbackBaseAtom,
  AutoFallbackMultiplierAtom,
  
  // Helper functions
  calculateClickPower,
  calculateAutoPower,
  calculateIncomeRate,
  calculateClickCost,
  calculateAutoCost
} from './ProgressionParameters';

// Upgrade level atoms using the factory (keep as regular numbers - levels don't need to be huge)
export const ClickPowerLevelAtom = createGameStateAtom('upgrades.clickPowerLevel', 0);
export const GenerationLevelAtom = createGameStateAtom('upgrades.generationLevel', 0);
export const TotalUpgradesPurchasedAtom = createGameStateAtom('stats.totalUpgradesPurchased', 0);

// Derived atoms for actual values - parameter-driven scaling
export const ClickPowerAtom = atom((get) => {
  const level = get(ClickPowerLevelAtom);
  const base = get(ClickPowerBaseAtom);
  const multiplier = get(ClickPowerMultiplierAtom);
  
  return calculateClickPower(level, base, multiplier);
});

export const GenerationAmountAtom = atom((get) => {
  const level = get(GenerationLevelAtom);
  const base = get(AutoPowerBaseAtom);
  const phase1End = get(AutoPhase1EndLevelAtom);
  const phase1Mult = get(AutoPhase1MultiplierAtom);
  const phase2End = get(AutoPhase2EndLevelAtom);
  const phase2Mult = get(AutoPhase2MultiplierAtom);
  const phase3Mult = get(AutoPhase3MultiplierAtom);
  
  return calculateAutoPower(level, base, phase1End, phase1Mult, phase2End, phase2Mult, phase3Mult);
});

// Cost calculation atoms using parameters
export const ClickPowerCostAtom = atom((get) => {
  const clickLevel = get(ClickPowerLevelAtom);
  const autoLevel = get(GenerationLevelAtom);
  
  // Get all parameters
  const clicksPerSecond = get(ClicksPerSecondAtom);
  const tickInterval = get(TickIntervalSecondsAtom);
  const clickBase = get(ClickPowerBaseAtom);
  const clickMult = get(ClickPowerMultiplierAtom);
  const autoBase = get(AutoPowerBaseAtom);
  const phase1End = get(AutoPhase1EndLevelAtom);
  const phase1Mult = get(AutoPhase1MultiplierAtom);
  const phase2End = get(AutoPhase2EndLevelAtom);
  const phase2Mult = get(AutoPhase2MultiplierAtom);
  const phase3Mult = get(AutoPhase3MultiplierAtom);
  
  const costMode = get(ClickCostModeAtom);
  const targetTimes = get(ClickTargetTimesAtom);
  const costBase = get(ClickCostBaseAtom);
  const costMultiplier = get(ClickCostMultiplierAtom);
  const fallbackBase = get(ClickFallbackBaseAtom);
  const fallbackMult = get(ClickFallbackMultiplierAtom);
  
  // Calculate current income
  const currentIncome = calculateIncomeRate(
    clickLevel, autoLevel, clicksPerSecond, tickInterval,
    clickBase, clickMult, autoBase, phase1End, phase1Mult, phase2End, phase2Mult, phase3Mult
  );
  
  // Calculate cost
  const cost = calculateClickCost(
    clickLevel, costMode, targetTimes, currentIncome,
    costBase, costMultiplier, fallbackBase, fallbackMult
  );
  
  return decimal(cost);
});

export const GenerationCostAtom = atom((get) => {
  const clickLevel = get(ClickPowerLevelAtom);
  const autoLevel = get(GenerationLevelAtom);
  
  // Get all parameters
  const clicksPerSecond = get(ClicksPerSecondAtom);
  const tickInterval = get(TickIntervalSecondsAtom);
  const clickBase = get(ClickPowerBaseAtom);
  const clickMult = get(ClickPowerMultiplierAtom);
  const autoBase = get(AutoPowerBaseAtom);
  const phase1End = get(AutoPhase1EndLevelAtom);
  const phase1Mult = get(AutoPhase1MultiplierAtom);
  const phase2End = get(AutoPhase2EndLevelAtom);
  const phase2Mult = get(AutoPhase2MultiplierAtom);
  const phase3Mult = get(AutoPhase3MultiplierAtom);
  
  const costMode = get(AutoCostModeAtom);
  const targetTimes = get(AutoTargetTimesAtom);
  const costMultiplier = get(AutoCostMultiplierAtom);
  const costBase = get(AutoCostBaseAtom);
  const costExpMult = get(AutoCostExponentialMultiplierAtom);
  const fallbackBase = get(AutoFallbackBaseAtom);
  const fallbackMult = get(AutoFallbackMultiplierAtom);
  
  // Calculate current income
  const currentIncome = calculateIncomeRate(
    clickLevel, autoLevel, clicksPerSecond, tickInterval,
    clickBase, clickMult, autoBase, phase1End, phase1Mult, phase2End, phase2Mult, phase3Mult
  );
  
  // Calculate cost
  const cost = calculateAutoCost(
    autoLevel, costMode, targetTimes, costMultiplier, currentIncome,
    costBase, costExpMult, fallbackBase, fallbackMult
  );
  
  return decimal(cost);
});

// Purchase actions using Decimal math
export const BuyClickPowerAtom = atom(null, (get, set) => {
  const cost = get(ClickPowerCostAtom);
  const particles = get(ParticleCountAtom);
  
  if (particles.gte(cost)) {
    const currentLevel = get(ClickPowerLevelAtom);
    const totalUpgrades = get(TotalUpgradesPurchasedAtom);
    
    set(ParticleCountAtom, particles.minus(cost));
    set(ClickPowerLevelAtom, currentLevel + 1);
    set(TotalUpgradesPurchasedAtom, totalUpgrades + 1);
  }
});

export const BuyGenerationAtom = atom(null, (get, set) => {
  const cost = get(GenerationCostAtom);
  const particles = get(ParticleCountAtom);
  
  if (particles.gte(cost)) {
    const currentLevel = get(GenerationLevelAtom);
    const totalUpgrades = get(TotalUpgradesPurchasedAtom);
    
    set(ParticleCountAtom, particles.minus(cost));
    set(GenerationLevelAtom, currentLevel + 1);
    set(TotalUpgradesPurchasedAtom, totalUpgrades + 1);
  }
});

// Helper function to calculate max affordable upgrades with parameter system
const calculateMaxAffordable = (particles: Decimal, isAutoGen: boolean, currentLevel: number): number => {
  // This is a simplified version - for now just return 0 if can't afford 1
  // TODO: Implement proper max calculation with parameter system
  return 0;
};

// Helper function to calculate total cost for buying multiple levels with parameter system  
const calculateTotalCost = (isAutoGen: boolean, currentLevel: number, levels: number): Decimal => {
  // This is a simplified version - for now just return 0
  // TODO: Implement proper total cost calculation with parameter system
  return decimal(0);
};

// Can afford checks using Decimal comparison
export const CanAffordClickPowerAtom = atom((get) => {
  const cost = get(ClickPowerCostAtom);
  const particles = get(ParticleCountAtom);
  return particles.gte(cost);
});

export const CanAffordGenerationAtom = atom((get) => {
  const cost = get(GenerationCostAtom);
  const particles = get(ParticleCountAtom);
  return particles.gte(cost);
});

// Max affordable calculations using Decimal (simplified for now)
export const MaxAffordableClickPowerAtom = atom((get) => {
  const particles = get(ParticleCountAtom);
  const cost = get(ClickPowerCostAtom);
  return particles.gte(cost) ? 1 : 0; // Simplified: just check if can afford 1
});

export const MaxAffordableGenerationAtom = atom((get) => {
  const particles = get(ParticleCountAtom);
  const cost = get(GenerationCostAtom);
  return particles.gte(cost) ? 1 : 0; // Simplified: just check if can afford 1
});

// Total cost for max affordable (returns Decimal)
export const MaxClickPowerCostAtom = atom((get) => {
  const maxLevels = get(MaxAffordableClickPowerAtom);
  if (maxLevels === 0) return decimal(0);
  return get(ClickPowerCostAtom); // Simplified: just return single upgrade cost
});

export const MaxGenerationCostAtom = atom((get) => {
  const maxLevels = get(MaxAffordableGenerationAtom);
  if (maxLevels === 0) return decimal(0);
  return get(GenerationCostAtom); // Simplified: just return single upgrade cost
});

// Buy Max actions using Decimal math
export const BuyMaxClickPowerAtom = atom(null, (get, set) => {
  const maxLevels = get(MaxAffordableClickPowerAtom);
  const totalCost = get(MaxClickPowerCostAtom);
  const particles = get(ParticleCountAtom);
  
  if (maxLevels > 0 && particles.gte(totalCost)) {
    const currentLevel = get(ClickPowerLevelAtom);
    const totalUpgrades = get(TotalUpgradesPurchasedAtom);
    
    set(ParticleCountAtom, particles.minus(totalCost));
    set(ClickPowerLevelAtom, currentLevel + maxLevels);
    set(TotalUpgradesPurchasedAtom, totalUpgrades + maxLevels);
  }
});

export const BuyMaxGenerationAtom = atom(null, (get, set) => {
  const maxLevels = get(MaxAffordableGenerationAtom);
  const totalCost = get(MaxGenerationCostAtom);
  const particles = get(ParticleCountAtom);
  
  if (maxLevels > 0 && particles.gte(totalCost)) {
    const currentLevel = get(GenerationLevelAtom);
    const totalUpgrades = get(TotalUpgradesPurchasedAtom);
    
    set(ParticleCountAtom, particles.minus(totalCost));
    set(GenerationLevelAtom, currentLevel + maxLevels);
    set(TotalUpgradesPurchasedAtom, totalUpgrades + maxLevels);
  }
});
