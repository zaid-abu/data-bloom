const UNITS = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB'] as const;
const THOUSAND = 1000n;

function roundedQuotient(numerator: bigint, denominator: bigint): bigint {
  return (numerator + denominator / 2n) / denominator;
}

export function formatBytes(bytes: bigint): string {
  if (bytes < 0n) {
    throw new RangeError('bytes must be nonnegative');
  }
  if (bytes === 0n) {
    return '0 B';
  }

  let unitIndex = 0;
  let divisor = 1n;
  while (unitIndex < UNITS.length - 1 && bytes >= divisor * THOUSAND) {
    divisor *= THOUSAND;
    unitIndex += 1;
  }

  if (unitIndex < UNITS.length - 1 && roundedQuotient(bytes, divisor) >= THOUSAND) {
    divisor *= THOUSAND;
    unitIndex += 1;
  }

  const whole = bytes / divisor;
  const precision = unitIndex === 0 || whole >= 100n ? 0 : 1;
  if (precision === 0) {
    return `${roundedQuotient(bytes, divisor)} ${UNITS[unitIndex]}`;
  }

  const tenths = roundedQuotient(bytes * 10n, divisor);
  return `${tenths / 10n}.${tenths % 10n} ${UNITS[unitIndex]}`;
}
