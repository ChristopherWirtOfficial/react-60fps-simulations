import { atom } from 'jotai';
import { useSetAtom, useAtomValue } from 'jotai';
import React from 'react';
import { TimingInfoAtom } from './TickTiming';
import { ClickPowerAtom, GenerationAmountAtom } from './UpgradeStore';
import { createGameStateAtom } from './createGameStateAtom';
import { Decimal, decimal } from '../utils/BigNumber';

// Core game state atoms using big numbers
export const ParticleCountAtom = createGameStateAtom(
  'particles', 
  decimal(0),
  {
    serialize: (value: Decimal) => value.toString(),
    deserialize: (value: string | number) => {
      // Handle migration from regular numbers to Decimals
      if (typeof value === 'number') {
        return decimal(value);
      }
      return decimal(value);
    }
  }
);

export const TotalClicksAtom = createGameStateAtom(
  'stats.totalClicks', 
  decimal(0),
  {
    serialize: (value: Decimal) => value.toString(),
    deserialize: (value: string | number) => {
      if (typeof value === 'number') {
        return decimal(value);
      }
      return decimal(value);
    }
  }
);

export const TotalParticlesGeneratedAtom = createGameStateAtom(
  'stats.totalParticlesGenerated', 
  decimal(0),
  {
    serialize: (value: Decimal) => value.toString(),
    deserialize: (value: string | number) => {
      if (typeof value === 'number') {
        return decimal(value);
      }
      return decimal(value);
    }
  }
);

// Click to add particles (uses click power)
export const ClickParticleAtom = atom(null, (get, set) => {
  const current = get(ParticleCountAtom);
  const clickPower = get(ClickPowerAtom);
  const totalGenerated = get(TotalParticlesGeneratedAtom);
  const totalClicks = get(TotalClicksAtom);
  
  const newParticleCount = current.plus(decimal(clickPower));
  
  set(ParticleCountAtom, newParticleCount);
  set(TotalParticlesGeneratedAtom, Decimal.max(totalGenerated, newParticleCount));
  set(TotalClicksAtom, totalClicks.plus(1));
});



// Track last tick we processed (session-based, resets on reload)
export const LastProcessedTickAtom = atom(0);

// Hook to run auto generation based on timing system
export const useAutoGeneration = () => {
  const timingInfo = useAtomValue(TimingInfoAtom);
  const lastProcessedTick = useAtomValue(LastProcessedTickAtom);
  const setLastProcessedTick = useSetAtom(LastProcessedTickAtom);
  const particleCount = useAtomValue(ParticleCountAtom);
  const setParticleCount = useSetAtom(ParticleCountAtom);
  const totalGenerated = useAtomValue(TotalParticlesGeneratedAtom);
  const setTotalParticlesGenerated = useSetAtom(TotalParticlesGeneratedAtom);
  const generationAmount = useAtomValue(GenerationAmountAtom);
  
  // Check if we need to process any new ticks
  React.useEffect(() => {
    const currentExpectedTicks = timingInfo.expectedTickCount;
    
    if (currentExpectedTicks > lastProcessedTick) {
      // We have new ticks to process!
      const newTicks = currentExpectedTicks - lastProcessedTick;
      
      // Add particles for each tick we missed (using Decimal math)
      const ticksGenerated = decimal(newTicks).times(decimal(generationAmount));
      const newParticleCount = particleCount.plus(ticksGenerated);
      
      setParticleCount(newParticleCount);
      setTotalParticlesGenerated(Decimal.max(totalGenerated, newParticleCount));
      
      // Update our processed tick count
      setLastProcessedTick(currentExpectedTicks);
    }
  }, [timingInfo.expectedTickCount, lastProcessedTick, setLastProcessedTick, particleCount, setParticleCount, totalGenerated, setTotalParticlesGenerated, generationAmount]);
};
