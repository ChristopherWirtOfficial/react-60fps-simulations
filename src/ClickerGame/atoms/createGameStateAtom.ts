 import { atom } from 'jotai';

// Type definitions for save/load serialization
export interface SerializationOptions<T> {
  serialize: (value: T) => string;
  deserialize: (value: string | number) => T;
}

// The main save key for localStorage
export const SAVE_KEY = 'particle-clicker-save';

// Global registry of all game state paths and their default values
export const gameStateRegistry: Map<string, { 
  defaultValue: any; 
  currentAtom: any;
  serialize?: (value: any) => string;
  deserialize?: (value: string | number) => any;
}> = new Map();

// Game state management flags
let gameStateResetPending = false;

// Declarative save enablement - can be extended for other conditions
const isSaveEnabled = () => !gameStateResetPending;

// Helper to get current save from localStorage
const getCurrentSave = (): Record<string, any> => {
  try {
    const saved = localStorage.getItem(SAVE_KEY);
    if (!saved) return {};
    return JSON.parse(saved);
  } catch (error) {
    console.warn('Failed to load save:', error);
    return {};
  }
};

// Helper to save to localStorage
const saveToStorage = (saveData: Record<string, any>) => {
  // Respect save enablement conditions
  if (!isSaveEnabled()) {
    return;
  }
  
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      ...saveData,
      lastSaved: Date.now(),
      version: 1,
    }));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
};

// Helper to get nested value from object using dot notation path
const getNestedValue = (obj: any, path: string): any => {
  return path.split('.').reduce((current, key) => current?.[key], obj);
};

// Helper to set nested value in object using dot notation path
const setNestedValue = (obj: any, path: string, value: any): void => {
  const keys = path.split('.');
  const lastKey = keys.pop()!;
  const target = keys.reduce((current, key) => {
    if (!(key in current)) current[key] = {};
    return current[key];
  }, obj);
  target[lastKey] = value;
};

/**
 * Factory function to create a game state atom that automatically saves to localStorage
 * 
 * @param path - Dot notation path in the save object (e.g., 'particles' or 'upgrades.clickPower')
 * @param defaultValue - Default value if nothing is saved
 * @param options - Optional serialization functions for custom types (e.g., Decimal)
 * @returns A Jotai atom that loads from and saves to the specified path
 */
export const createGameStateAtom = <T>(
  path: string, 
  defaultValue: T, 
  options?: SerializationOptions<T>
) => {
  // Get initial value from localStorage or use default
  const currentSave = getCurrentSave();
  const savedValue = getNestedValue(currentSave, path);
  const initialValue = savedValue !== undefined && options?.deserialize 
    ? options.deserialize(savedValue) 
    : savedValue ?? defaultValue;

  // Create the atom with self-reference for proper state updates
  const gameStateAtom = atom(
    initialValue,
    (get, set, newValue: T) => {
      // Update this atom's own state (this triggers re-renders)
      set(gameStateAtom, newValue);
      
      // Read current save, update our property, save back
      const currentSave = getCurrentSave();
      const valueToSave = options?.serialize ? options.serialize(newValue) : newValue;
      setNestedValue(currentSave, path, valueToSave);
      saveToStorage(currentSave);
    }
  );

  // Register this game state path for save management
  gameStateRegistry.set(path, {
    defaultValue,
    currentAtom: gameStateAtom,
    serialize: options?.serialize,
    deserialize: options?.deserialize,
  });

  return gameStateAtom;
};

// Save management utilities
export const getSaveData = () => getCurrentSave();

export const getAllRegisteredPaths = () => Array.from(gameStateRegistry.keys());

export const getRegistryInfo = () => {
  const info: Record<string, { path: string; defaultValue: any; currentValue?: any }> = {};
  gameStateRegistry.forEach((data, path) => {
    info[path] = {
      path,
      defaultValue: data.defaultValue,
      // Note: Getting current value would require Jotai store context
    };
  });
  return info;
};

// Utility to programmatically update a save value and trigger atom updates
export const updateSaveValue = (path: string, value: any) => {
  // Get the registered atom for this path
  const registryEntry = gameStateRegistry.get(path);
  if (!registryEntry) {
    console.warn(`No registered atom found for path: ${path}`);
    return false;
  }

  try {
    // Parse the value based on the default value type
    const defaultValue = registryEntry.defaultValue;
    let parsedValue = value;
    
    if (typeof defaultValue === 'number') {
      parsedValue = Number(value);
      if (isNaN(parsedValue)) {
        console.warn(`Invalid number value for path ${path}: ${value}`);
        return false;
      }
    } else if (typeof defaultValue === 'boolean') {
      parsedValue = value === 'true' || value === true;
    } else if (typeof defaultValue === 'string') {
      parsedValue = String(value);
    }
    
    // Update localStorage directly
    const currentSave = getCurrentSave();
    setNestedValue(currentSave, path, parsedValue);
    saveToStorage(currentSave);
    
    return true;
  } catch (error) {
    console.error(`Failed to update save value for path ${path}:`, error);
    return false;
  }
};

// Utility to clear save data (removes both current and legacy keys)
export const clearSaveData = () => {
  localStorage.removeItem(SAVE_KEY);
  localStorage.removeItem('clickerGameSave'); // Legacy key cleanup
};

// Clean save reset that prevents save conflicts
export const resetGameState = () => {
  // Prevent any saves during reset process
  gameStateResetPending = true;
  
  // Clear localStorage
  clearSaveData();
  
  // Reload page to reinitialize all atoms with default values
  // This is the most reliable way to reset all game state
  window.location.reload();
};
