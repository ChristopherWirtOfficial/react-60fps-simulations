// Balanced Progression Calculator - Design from target times

// TARGET UPGRADE TIMES (seconds)
const TARGET_TIMES = [
  // Early game - immediate gratification
  10, 15, 20, 30, 45,           // Levels 1-5: 10s to 45s
  // Mid game - short goals  
  60, 90, 120, 180, 300,        // Levels 6-10: 1min to 5min
  // Late game - longer goals
  450, 600, 900, 1200, 1800,    // Levels 11-15: 7.5min to 30min
  // End game - very long goals
  2700, 3600, 5400, 7200, 10800 // Levels 16-20: 45min to 3hr
];

// DESIGN PARAMETERS
const CLICKS_PER_SECOND = 2;
const TICK_INTERVAL = 2; // seconds
const CLICK_DOMINANCE_LEVELS = 8; // Clicking should dominate for first 8 levels
const AUTO_DOMINANCE_START = 12; // Auto should dominate after level 12

console.log("=== BALANCED PROGRESSION DESIGN ===\n");

// Calculate what the power and costs should be
function designProgression() {
  console.log("TARGET DESIGN:");
  console.log("Level | Target Time | Click Power | Auto Power | Click Cost | Auto Cost");
  console.log("------|-------------|-------------|------------|------------|----------");
  
  let clickPowers = [1]; // Start with 1 click power
  let autoPowers = [0.5]; // Start with 0.5 auto power (weaker than clicking)
  let clickCosts = [];
  let autoCosts = [];
  
  for (let level = 0; level < TARGET_TIMES.length; level++) {
    const targetTime = TARGET_TIMES[level];
    
    // Current income sources
    const clickIncome = clickPowers[level] * CLICKS_PER_SECOND;
    const autoIncome = autoPowers[level] / TICK_INTERVAL;
    const totalIncome = clickIncome + autoIncome;
    
    // Cost should be: totalIncome * targetTime
    const nextClickCost = Math.ceil(totalIncome * targetTime);
    const nextAutoCost = Math.ceil(totalIncome * targetTime * 1.5); // Auto costs 50% more
    
    clickCosts.push(nextClickCost);
    autoCosts.push(nextAutoCost);
    
    // Calculate next level powers
    // Click power grows moderately (1.5x each level)
    const nextClickPower = Math.ceil(clickPowers[level] * 1.5);
    
    // Auto power grows based on desired balance
    let nextAutoPower;
    if (level < CLICK_DOMINANCE_LEVELS) {
      // Keep auto weak during click-dominant phase
      nextAutoPower = autoPowers[level] * 1.3;
    } else if (level < AUTO_DOMINANCE_START) {
      // Transition phase - auto catches up
      nextAutoPower = autoPowers[level] * 1.8;
    } else {
      // Auto-dominant phase - auto grows faster
      nextAutoPower = autoPowers[level] * 2.2;
    }
    
    clickPowers.push(nextClickPower);
    autoPowers.push(nextAutoPower);
    
    // Display
    const timeStr = targetTime < 60 ? `${targetTime}s` : `${(targetTime/60).toFixed(1)}m`;
    console.log(`${(level+1).toString().padStart(5)} | ${timeStr.padStart(11)} | ${clickPowers[level].toString().padStart(11)} | ${autoPowers[level].toFixed(1).padStart(10)} | ${nextClickCost.toString().padStart(10)} | ${nextAutoCost.toString().padStart(9)}`);
  }
  
  return { clickPowers, autoPowers, clickCosts, autoCosts };
}

const result = designProgression();

console.log("\n=== INCOME BALANCE CHECK ===");
console.log("Level | Click Income/sec | Auto Income/sec | Click % | Auto %");
console.log("------|------------------|-----------------|---------|-------");

for (let level = 0; level < 15; level++) {
  const clickIncome = result.clickPowers[level] * CLICKS_PER_SECOND;
  const autoIncome = result.autoPowers[level] / TICK_INTERVAL;
  const total = clickIncome + autoIncome;
  const clickPercent = (clickIncome / total * 100).toFixed(1);
  const autoPercent = (autoIncome / total * 100).toFixed(1);
  
  console.log(`${level.toString().padStart(5)} | ${clickIncome.toFixed(1).padStart(16)} | ${autoIncome.toFixed(1).padStart(15)} | ${clickPercent.padStart(7)}% | ${autoPercent.padStart(6)}%`);
}

console.log("\n=== MATHEMATICAL FORMULAS ===");
console.log("Based on this analysis, we should use:");
console.log("Click Power: 1 * 1.5^level");
console.log("Auto Power: 0.5 * (variable multiplier based on phase)");
console.log("Costs: Derived from target times and current income");
