import { atom } from 'jotai';
import { useSetAtom, useAtomValue } from 'jotai';
import React from 'react';
import { TimingInfoAtom } from './TickTiming';
import { ClickPowerAtom, GenerationAmountAtom } from './UpgradeStore';
import { createGameStateAtom } from './createGameStateAtom';

// Core game state atoms using the factory
export const ParticleCountAtom = createGameStateAtom('particles', 0);
export const TotalClicksAtom = createGameStateAtom('stats.totalClicks', 0);
export const TotalParticlesGeneratedAtom = createGameStateAtom('stats.totalParticlesGenerated', 0);

// Click to add particles (uses click power)
export const ClickParticleAtom = atom(null, (get, set) => {
  const current = get(ParticleCountAtom);
  const clickPower = get(ClickPowerAtom);
  const totalGenerated = get(TotalParticlesGeneratedAtom);
  const totalClicks = get(TotalClicksAtom);
  
  const newParticleCount = current + clickPower;
  
  set(ParticleCountAtom, newParticleCount);
  set(TotalParticlesGeneratedAtom, Math.max(totalGenerated, newParticleCount));
  set(TotalClicksAtom, totalClicks + 1);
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
      
      // Add particles for each tick we missed
      const newParticleCount = particleCount + newTicks * generationAmount;
      
      setParticleCount(newParticleCount);
      setTotalParticlesGenerated(Math.max(totalGenerated, newParticleCount));
      
      // Update our processed tick count
      setLastProcessedTick(currentExpectedTicks);
    }
  }, [timingInfo.expectedTickCount, lastProcessedTick, setLastProcessedTick, particleCount, setParticleCount, totalGenerated, setTotalParticlesGenerated, generationAmount]);
};
