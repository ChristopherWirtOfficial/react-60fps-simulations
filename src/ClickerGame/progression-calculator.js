// Progression Calculator - Run with: node progression-calculator.js

// Current system parameters
const clickPower = (level) => Math.pow(2, level);
const clickCost = (level) => 10 * Math.pow(5, level);
const autoPower = (level) => Math.pow(3, level);
const autoCost = (level) => 100 * Math.pow(10, level);

// Assumptions
const CLICKS_PER_SECOND = 2; // Reasonable active clicking rate
const TICK_INTERVAL = 2; // seconds between auto-generation

console.log("=== CURRENT SYSTEM ANALYSIS ===\n");

console.log("CLICK POWER PROGRESSION:");
console.log("Level | Power | Cost | Time to Afford (seconds)");
console.log("------|-------|------|------------------------");

let totalParticles = 0;
let clickLevel = 0;
let autoLevel = 0;

for (let level = 0; level < 10; level++) {
  const power = clickPower(level);
  const cost = clickCost(level + 1); // Cost of NEXT upgrade
  
  // Current income rate (particles per second)
  const clickIncome = power * CLICKS_PER_SECOND;
  const autoIncome = autoPower(autoLevel) / TICK_INTERVAL;
  const totalIncome = clickIncome + autoIncome;
  
  const timeToAfford = cost / totalIncome;
  
  console.log(`${level.toString().padStart(5)} | ${power.toString().padStart(5)} | ${cost.toString().padStart(4)} | ${timeToAfford.toFixed(1).padStart(22)}`);
  
  // Simulate buying the upgrade
  totalParticles += totalIncome * timeToAfford;
  clickLevel = level + 1;
}

console.log("\nAUTO-GENERATION PROGRESSION:");
console.log("Level | Power | Cost  | Time to Afford (seconds)");
console.log("------|-------|-------|------------------------");

// Reset for auto-gen analysis
totalParticles = 0;
clickLevel = 0;
autoLevel = 0;

for (let level = 0; level < 8; level++) {
  const power = autoPower(level);
  const cost = autoCost(level + 1); // Cost of NEXT upgrade
  
  // Current income rate (particles per second)
  const clickIncome = clickPower(clickLevel) * CLICKS_PER_SECOND;
  const autoIncome = power / TICK_INTERVAL;
  const totalIncome = clickIncome + autoIncome;
  
  const timeToAfford = cost / totalIncome;
  
  console.log(`${level.toString().padStart(5)} | ${power.toString().padStart(5)} | ${cost.toString().padStart(5)} | ${timeToAfford.toFixed(1).padStart(22)}`);
  
  // Simulate buying the upgrade
  totalParticles += totalIncome * timeToAfford;
  autoLevel = level + 1;
}

console.log("\n=== INCOME BALANCE ANALYSIS ===");
console.log("Level | Click Income/sec | Auto Income/sec | Click % | Auto %");
console.log("------|------------------|-----------------|---------|-------");

for (let level = 0; level < 10; level++) {
  const clickIncome = clickPower(level) * CLICKS_PER_SECOND;
  const autoIncome = autoPower(level) / TICK_INTERVAL;
  const total = clickIncome + autoIncome;
  const clickPercent = (clickIncome / total * 100).toFixed(1);
  const autoPercent = (autoIncome / total * 100).toFixed(1);
  
  console.log(`${level.toString().padStart(5)} | ${clickIncome.toFixed(1).padStart(16)} | ${autoIncome.toFixed(1).padStart(15)} | ${clickPercent.padStart(7)}% | ${autoPercent.padStart(6)}%`);
}
