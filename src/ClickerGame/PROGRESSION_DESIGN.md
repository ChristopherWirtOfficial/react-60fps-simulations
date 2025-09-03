# Clicker Game Progression Design

## Design Philosophy

### Target Upgrade Times (Player Experience)
- **First 5 upgrades**: 10-30 seconds each (immediate gratification)
- **Next 5 upgrades**: 1-5 minutes each (short-term goals)
- **Next 5 upgrades**: 5-30 minutes each (medium-term goals)
- **Beyond that**: Exponentially longer (long-term progression)

### Income Sources Balance
- **Early Game (0-5 upgrades)**: Clicking should dominate (active play)
- **Mid Game (5-15 upgrades)**: Auto-gen becomes significant (idle transition)
- **Late Game (15+ upgrades)**: Auto-gen dominates (idle play)

## Mathematical Framework

### Key Variables
- `C` = Current particles
- `R_click` = Particles per click
- `R_auto` = Particles per second from auto-generation
- `T_target` = Target time to afford next upgrade
- `Cost_n` = Cost of upgrade level n

### Fundamental Equation
For an upgrade to take `T_target` seconds:
```
Cost_n = (R_click * clicks_per_second + R_auto) * T_target
```

### Scaling Relationships
1. **Power Growth**: Each upgrade should provide meaningful improvement
2. **Cost Growth**: Must outpace power growth to maintain challenge
3. **Time Growth**: Upgrade times should increase predictably

## Current Analysis

### Click Power System
- Power: 2^level (1, 2, 4, 8, 16...)
- Cost: 10 * 5^level (10, 50, 250, 1250...)
- Time to afford level n+1 = Cost / (Current_Power * click_rate + auto_rate)

### Auto-Generation System  
- Power: 3^level (1, 3, 9, 27, 81...)
- Cost: 100 * 10^level (100, 1K, 10K, 100K...)
- Generates every 2 seconds

## Problems with Current System
1. **No click rate assumption**: How often do players click?
2. **Unbalanced growth rates**: 2^n vs 5^n cost means upgrades get harder exponentially
3. **No income balancing**: Click vs auto-gen not coordinated
4. **No target times**: Just guessing at what feels good

## Proposed Solution
1. Define target upgrade times for each level
2. Assume reasonable click rates (1-3 clicks/second)
3. Balance click power vs auto-gen contribution
4. Derive costs mathematically from target times
