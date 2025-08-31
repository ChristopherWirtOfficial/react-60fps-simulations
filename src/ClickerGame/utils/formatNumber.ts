/**
 * Centralized number formatting for the clicker game
 * Shows full precision with commas until 1 million, then uses abbreviated format
 */
export const formatNumber = (num: number): string => {
  if (num < 1000000) return Math.floor(num).toLocaleString();
  if (num < 1000000000) return (num / 1000000).toFixed(1) + 'M';
  if (num < 1000000000000) return (num / 1000000000).toFixed(1) + 'B';
  if (num < 1000000000000000) return (num / 1000000000000).toFixed(1) + 'T';
  if (num < 1000000000000000000) return (num / 1000000000000000).toFixed(1) + 'Q';
  return (num / 1000000000000000000).toFixed(1) + 'Qi';
};

/**
 * For JavaScript number precision, we're limited to about 15-17 significant digits
 * (Number.MAX_SAFE_INTEGER = 9,007,199,254,740,991)
 * 
 * Options for handling larger numbers:
 * 
 * 1. **BigInt** - Native JS, perfect precision, but:
 *    - No decimal operations (whole numbers only)
 *    - Need custom math functions
 *    - JSON serialization requires custom handling
 * 
 * 2. **decimal.js** - Popular library:
 *    - Arbitrary precision decimals
 *    - Full math operations
 *    - Good for financial calculations
 *    - ~24KB bundle size
 * 
 * 3. **big.js** - Lighter alternative:
 *    - Arbitrary precision decimals
 *    - Basic math operations
 *    - ~6KB bundle size
 * 
 * 4. **break_infinity.js** - Specifically for incremental games:
 *    - Designed for very large numbers
 *    - Scientific notation internally
 *    - Operations optimized for idle games
 *    - ~15KB bundle size
 * 
 * 5. **Custom scientific notation** - Store as {mantissa, exponent}:
 *    - Lightweight custom solution
 *    - Good enough for most incrementals
 *    - Requires custom math implementation
 * 
 * Recommendation: Start with break_infinity.js as it's purpose-built for incrementals
 * and handles the exact use case we have. If we need lighter weight, go with big.js.
 */
