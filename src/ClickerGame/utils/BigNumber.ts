import Decimal from 'break_infinity.js';

// Export Decimal class for use throughout the app
export { Decimal };

// Helper function to create Decimal from various inputs
export const decimal = (value: number | string | Decimal): Decimal => {
  return new Decimal(value);
};

// Enhanced formatting function that works with Decimal
export const formatBigNumber = (num: number | Decimal): string => {
  const d = new Decimal(num);
  
  // For very small numbers, show as regular number
  if (d.lt(1000000)) {
    return Math.floor(d.toNumber()).toLocaleString();
  }
  
  // Use break_infinity's built-in formatting for large numbers
  // This handles scientific notation automatically
  if (d.lt(1e9)) return d.dividedBy(1e6).toFixed(1) + 'M';
  if (d.lt(1e12)) return d.dividedBy(1e9).toFixed(1) + 'B';
  if (d.lt(1e15)) return d.dividedBy(1e12).toFixed(1) + 'T';
  if (d.lt(1e18)) return d.dividedBy(1e15).toFixed(1) + 'Q';
  if (d.lt(1e21)) return d.dividedBy(1e18).toFixed(1) + 'Qi';
  if (d.lt(1e24)) return d.dividedBy(1e21).toFixed(1) + 'S';
  if (d.lt(1e27)) return d.dividedBy(1e24).toFixed(1) + 'Sp';
  if (d.lt(1e30)) return d.dividedBy(1e27).toFixed(1) + 'O';
  if (d.lt(1e33)) return d.dividedBy(1e30).toFixed(1) + 'N';
  
  // For truly massive numbers, use scientific notation
  return d.toExponential(2);
};
