import { atom } from 'jotai';
import { useAtomValue, useSetAtom } from 'jotai';
import React from 'react';
import { createGameStateAtom } from './createGameStateAtom';

// Configuration - faster ticks for better engagement
export const TickIntervalAtom = atom(2000); // 2 seconds between ticks

// Session start time - resets every time you load the game
export const SessionStartTimeAtom = atom(Date.now());

// Current time atom - updated by a hook
export const CurrentTimeAtom = atom(Date.now());

// Writable current time atom
export const UpdateCurrentTimeAtom = atom(
  (get) => get(CurrentTimeAtom),
  (get, set, newTime: number) => {
    set(CurrentTimeAtom, newTime);
  }
);

// Derived timing calculations - session-based (resets on reload)
export const TimingInfoAtom = atom((get) => {
  const currentTime = get(CurrentTimeAtom);
  const sessionStartTime = get(SessionStartTimeAtom);
  const tickInterval = get(TickIntervalAtom);
  
  // How long has this session been running?
  const sessionRunTime = currentTime - sessionStartTime;
  
  // How many complete ticks should have happened in this session?
  const expectedTickCount = Math.floor(sessionRunTime / tickInterval);
  
  // When should the next tick happen?
  const nextTickTime = sessionStartTime + (expectedTickCount + 1) * tickInterval;
  
  // How much time until the next tick?
  const timeUntilNextTick = Math.max(0, nextTickTime - currentTime);
  
  // Progress toward next tick (0-1)
  const tickProgress = Math.min(1, 1 - (timeUntilNextTick / tickInterval));
  
  // When did the last tick happen?
  const lastTickTime = sessionStartTime + expectedTickCount * tickInterval;
  
  // How long since the last tick?
  const timeSinceLastTick = currentTime - lastTickTime;
  
  return {
    sessionRunTime,
    expectedTickCount,
    nextTickTime,
    timeUntilNextTick,
    tickProgress, // 0 = just ticked, 1 = about to tick
    lastTickTime,
    timeSinceLastTick,
    tickInterval,
    // Helper for display
    tickProgressPercent: Math.round(tickProgress * 100),
    timeUntilNextTickMs: Math.round(timeUntilNextTick),
  };
});

// Hook to drive the timing system
export const useTimingSystem = () => {
  const setCurrentTime = useSetAtom(UpdateCurrentTimeAtom);
  
  // Update current time atom every 16ms for smooth progress
  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 16);
    
    return () => clearInterval(interval);
  }, [setCurrentTime]);
};
