import { createGameStateAtom } from './createGameStateAtom';

// === CORE GAMEPLAY PARAMETERS ===

// Player behavior assumptions
export const ClicksPerSecondAtom = createGameStateAtom('params.clicksPerSecond', 2);
export const TickIntervalSecondsAtom = createGameStateAtom('params.tickIntervalSeconds', 2);

// === CLICK POWER BENEFIT SCALING ===

// Click power formula: basePower * (multiplier ^ level)
export const ClickPowerBaseAtom = createGameStateAtom('params.clickPower.base', 1);
export const ClickPowerMultiplierAtom = createGameStateAtom('params.clickPower.multiplier', 1.5);

// === AUTO-GENERATION BENEFIT SCALING ===

// Auto power has different phases with different multipliers
export const AutoPowerBaseAtom = createGameStateAtom('params.autoPower.base', 0.5);

// Phase 1: Click-dominant (levels 1-8)
export const AutoPhase1EndLevelAtom = createGameStateAtom('params.autoPower.phase1EndLevel', 8);
export const AutoPhase1MultiplierAtom = createGameStateAtom('params.autoPower.phase1Multiplier', 1.3);

// Phase 2: Transition (levels 9-12)
export const AutoPhase2EndLevelAtom = createGameStateAtom('params.autoPower.phase2EndLevel', 12);
export const AutoPhase2MultiplierAtom = createGameStateAtom('params.autoPower.phase2Multiplier', 1.8);

// Phase 3: Auto-dominant (levels 13+)
export const AutoPhase3MultiplierAtom = createGameStateAtom('params.autoPower.phase3Multiplier', 2.2);

// === CLICK POWER COST SCALING ===

// Two approaches: time-based or exponential
export const ClickCostModeAtom = createGameStateAtom('params.clickCost.mode', 'time-based'); // 'time-based' | 'exponential'

// Time-based: Cost = currentIncome * targetTime
export const ClickTargetTimesAtom = createGameStateAtom('params.clickCost.targetTimes', [
  10, 15, 20, 30, 45,           // Levels 1-5: 10s to 45s
  60, 90, 120, 180, 300,        // Levels 6-10: 1min to 5min
  450, 600, 900, 1200, 1800,    // Levels 11-15: 7.5min to 30min
  2700, 3600, 5400, 7200, 10800 // Levels 16-20: 45min to 3hr
]);

// Exponential: Cost = base * (multiplier ^ level)
export const ClickCostBaseAtom = createGameStateAtom('params.clickCost.base', 10);
export const ClickCostMultiplierAtom = createGameStateAtom('params.clickCost.multiplier', 2.0);

// === AUTO-GENERATION COST SCALING ===

export const AutoCostModeAtom = createGameStateAtom('params.autoCost.mode', 'time-based'); // 'time-based' | 'exponential'

// Time-based: Cost = currentIncome * targetTime * costMultiplier
export const AutoTargetTimesAtom = createGameStateAtom('params.autoCost.targetTimes', [
  15, 22, 30, 45, 67,           // Levels 1-5: 50% longer than click
  90, 135, 180, 270, 450,       // Levels 6-10: 50% longer than click
  675, 900, 1350, 1800, 2700,   // Levels 11-15: 50% longer than click
  4050, 5400, 8100, 10800, 16200 // Levels 16-20: 50% longer than click
]);
export const AutoCostMultiplierAtom = createGameStateAtom('params.autoCost.multiplier', 1.5);

// Exponential: Cost = base * (multiplier ^ level)
export const AutoCostBaseAtom = createGameStateAtom('params.autoCost.base', 100);
export const AutoCostExponentialMultiplierAtom = createGameStateAtom('params.autoCost.exponentialMultiplier', 3.0);

// === FALLBACK SCALING (beyond designed levels) ===

export const ClickFallbackBaseAtom = createGameStateAtom('params.fallback.clickBase', 10);
export const ClickFallbackMultiplierAtom = createGameStateAtom('params.fallback.clickMultiplier', 3);
export const AutoFallbackBaseAtom = createGameStateAtom('params.fallback.autoBase', 100);
export const AutoFallbackMultiplierAtom = createGameStateAtom('params.fallback.autoMultiplier', 5);

// === HELPER FUNCTIONS ===

// Calculate click power for a given level
export const calculateClickPower = (level: number, base: number, multiplier: number): number => {
  return Math.ceil(Math.pow(multiplier, level) * base);
};

// Calculate auto power for a given level  
export const calculateAutoPower = (
  level: number, 
  base: number,
  phase1End: number, 
  phase1Mult: number,
  phase2End: number, 
  phase2Mult: number,
  phase3Mult: number
): number => {
  if (level === 0) return base;
  
  let power = base;
  for (let i = 1; i <= level; i++) {
    if (i <= phase1End) {
      power *= phase1Mult;
    } else if (i <= phase2End) {
      power *= phase2Mult;
    } else {
      power *= phase3Mult;
    }
  }
  return Math.ceil(power * 10) / 10; // Round to 1 decimal
};

// Calculate income rate for given levels
export const calculateIncomeRate = (
  clickLevel: number,
  autoLevel: number,
  clicksPerSecond: number,
  tickInterval: number,
  // Click power params
  clickBase: number,
  clickMultiplier: number,
  // Auto power params  
  autoBase: number,
  autoPhase1End: number,
  autoPhase1Mult: number,
  autoPhase2End: number,
  autoPhase2Mult: number,
  autoPhase3Mult: number
): number => {
  const clickPower = calculateClickPower(clickLevel, clickBase, clickMultiplier);
  const autoPower = calculateAutoPower(autoLevel, autoBase, autoPhase1End, autoPhase1Mult, autoPhase2End, autoPhase2Mult, autoPhase3Mult);
  
  const clickIncome = clickPower * clicksPerSecond;
  const autoIncome = autoPower / tickInterval;
  
  return clickIncome + autoIncome;
};

// Calculate cost for click power upgrade
export const calculateClickCost = (
  level: number,
  mode: string,
  // Time-based params
  targetTimes: number[],
  currentIncome: number,
  // Exponential params
  base: number,
  multiplier: number,
  // Fallback params
  fallbackBase: number,
  fallbackMultiplier: number
): number => {
  if (mode === 'time-based') {
    if (level < targetTimes.length) {
      return Math.ceil(currentIncome * targetTimes[level]);
    } else {
      // Beyond designed levels - use fallback
      return Math.ceil(fallbackBase * Math.pow(fallbackMultiplier, level));
    }
  } else {
    // Exponential mode
    return Math.ceil(base * Math.pow(multiplier, level));
  }
};

// Calculate cost for auto-generation upgrade
export const calculateAutoCost = (
  level: number,
  mode: string,
  // Time-based params
  targetTimes: number[],
  costMultiplier: number,
  currentIncome: number,
  // Exponential params
  base: number,
  multiplier: number,
  // Fallback params
  fallbackBase: number,
  fallbackMultiplier: number
): number => {
  if (mode === 'time-based') {
    if (level < targetTimes.length) {
      return Math.ceil(currentIncome * targetTimes[level] * costMultiplier);
    } else {
      // Beyond designed levels - use fallback
      return Math.ceil(fallbackBase * Math.pow(fallbackMultiplier, level));
    }
  } else {
    // Exponential mode
    return Math.ceil(base * Math.pow(multiplier, level));
  }
};
