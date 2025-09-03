import { Decimal } from './BigNumber';

/**
 * Centralized number formatting for the clicker game
 * Shows full precision with commas until 1 million, then uses abbreviated format
 * Supports both regular numbers and break_infinity Decimal objects
 */
export const formatNumber = (num: number | Decimal): string => {
  // Handle Decimal objects
  if (num instanceof Decimal) {
    return formatBigNumber(num);
  }
  
  // Handle regular numbers (existing behavior)
  if (num < 1000000) return Math.floor(num).toLocaleString();
  if (num < 1000000000) return (num / 1000000).toFixed(1) + 'M';
  if (num < 1000000000000) return (num / 1000000000).toFixed(1) + 'B';
  if (num < 1000000000000000) return (num / 1000000000000).toFixed(1) + 'T';
  if (num < 1000000000000000000) return (num / 1000000000000000).toFixed(1) + 'Q';
  return (num / 1000000000000000000).toFixed(1) + 'Qi';
};

/**
 * Big number formatting using break_infinity
 * Handles very large numbers with scientific notation
 */
export const formatBigNumber = (num: number | Decimal): string => {
  const d = new Decimal(num);
  
  // For small numbers, show full precision with commas
  if (d.lt(1000000)) {
    return Math.floor(d.toNumber()).toLocaleString();
  }
  
  // Standard incremental game notation
  if (d.lt(1e9)) return d.dividedBy(1e6).toFixed(1) + 'M';
  if (d.lt(1e12)) return d.dividedBy(1e9).toFixed(1) + 'B';
  if (d.lt(1e15)) return d.dividedBy(1e12).toFixed(1) + 'T';
  if (d.lt(1e18)) return d.dividedBy(1e15).toFixed(1) + 'Q';
  if (d.lt(1e21)) return d.dividedBy(1e18).toFixed(1) + 'Qi';
  if (d.lt(1e24)) return d.dividedBy(1e21).toFixed(1) + 'S';
  if (d.lt(1e27)) return d.dividedBy(1e24).toFixed(1) + 'Sp';
  if (d.lt(1e30)) return d.dividedBy(1e27).toFixed(1) + 'O';
  if (d.lt(1e33)) return d.dividedBy(1e30).toFixed(1) + 'N';
  if (d.lt(1e36)) return d.dividedBy(1e33).toFixed(1) + 'D';
  
  // For truly massive numbers, use scientific notation
  return d.toExponential(2);
};

/**
 * Uses break_infinity.js for handling very large numbers in incremental games.
 * JavaScript numbers are limited to ~9 quadrillion, but Decimals can handle
 * numbers like 1e308 and beyond with perfect precision.
 */
