export function compareBytesDescending(left: bigint, right: bigint): number {
  return left > right ? -1 : left < right ? 1 : 0;
}

export function remainingBytes(used: bigint, allowance: bigint): bigint {
  if (used < 0n || allowance < 0n) {
    throw new RangeError('byte values must be nonnegative');
  }
  return allowance > used ? allowance - used : 0n;
}

export function getByteShare(
  part: bigint,
  total: bigint,
): { progress: number; label: string } | null {
  if (part < 0n || total < 0n) {
    throw new RangeError('byte values must be nonnegative');
  }
  if (total === 0n) {
    return null;
  }

  const roundedTenths = (part * 1000n * 2n + total) / (total * 2n);
  const progressUnits = (part * 10_000n) / total;
  const boundedProgress = progressUnits > 10_000n ? 10_000n : progressUnits;
  return {
    progress: Number(boundedProgress) / 10_000,
    label: `${roundedTenths / 10n}.${roundedTenths % 10n}%`,
  };
}
