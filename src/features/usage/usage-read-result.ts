/** Validates and decodes integer-byte results at the Android bridge boundary. */
export interface UsageBucket {
  uid: number | null;
  packageNames: string[];
  label: string | null;
  rxBytes: bigint;
  txBytes: bigint;
  attribution: 'resolved' | 'shared-uid' | 'unknown' | 'aggregate';
}

export type UsageScope = 'mobile-combined' | 'wifi';

export type UsageReadResult =
  | {
      kind: 'available';
      source: 'android-network-stats';
      scope: UsageScope;
      startEpochMs: number;
      endEpochMs: number;
      queriedAtEpochMs: number;
      accuracy: 'approximate' | 'platform-reported';
      bytes: bigint;
      attribution: 'uid' | 'aggregate';
      buckets: UsageBucket[];
    }
  | {
      kind: 'empty';
      scope: UsageScope;
      startEpochMs: number;
      endEpochMs: number;
      queriedAtEpochMs: number;
    }
  | {
      kind: 'denied';
      access: 'usage-access';
      queriedAtEpochMs: number;
    }
  | {
      kind: 'unsupported';
      capability: string;
      apiLevel: number;
    }
  | {
      kind: 'error';
      code: string;
      retryable: boolean;
    };

type DecodeResult =
  | { kind: 'valid'; result: UsageReadResult }
  | { kind: 'invalid' };

const MAX_COUNTER = 9_223_372_036_854_775_807n;
const INVALID: DecodeResult = Object.freeze({ kind: 'invalid' as const });

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonnegativeSafeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isUsageScope(value: unknown): value is UsageScope {
  return value === 'mobile-combined' || value === 'wifi';
}

function parseCounter(value: unknown): bigint | undefined {
  if (
    typeof value !== 'string' ||
    !/^(?:0|[1-9][0-9]{0,18})$/.test(value)
  ) {
    return undefined;
  }
  const parsed = BigInt(value);
  return parsed <= MAX_COUNTER ? parsed : undefined;
}

function parseWindow(
  value: Record<string, unknown>,
): { startEpochMs: number; endEpochMs: number; queriedAtEpochMs: number } | undefined {
  const { startEpochMs, endEpochMs, queriedAtEpochMs } = value;
  if (
    !isNonnegativeSafeInteger(startEpochMs) ||
    !isNonnegativeSafeInteger(endEpochMs) ||
    !isNonnegativeSafeInteger(queriedAtEpochMs) ||
    startEpochMs >= endEpochMs ||
    queriedAtEpochMs < endEpochMs
  ) {
    return undefined;
  }
  return { startEpochMs, endEpochMs, queriedAtEpochMs };
}

function decodeBucket(value: unknown): UsageBucket | undefined {
  if (!isRecord(value)) return undefined;
  const { uid, packageNames, label, rxBytes, txBytes, attribution } = value;
  const rx = parseCounter(rxBytes);
  const tx = parseCounter(txBytes);
  if (
    !(uid === null || (typeof uid === 'number' && Number.isSafeInteger(uid))) ||
    !Array.isArray(packageNames) ||
    !Array.from(packageNames).every((name) => typeof name === 'string') ||
    !(label === null || typeof label === 'string') ||
    rx === undefined ||
    tx === undefined ||
    (attribution !== 'resolved' &&
      attribution !== 'shared-uid' &&
      attribution !== 'unknown' &&
      attribution !== 'aggregate')
  ) {
    return undefined;
  }
  return {
    uid,
    packageNames: [...packageNames],
    label,
    rxBytes: rx,
    txBytes: tx,
    attribution,
  };
}

export function decodeUsageReadResult(value: unknown): DecodeResult {
  if (!isRecord(value)) return INVALID;

  if (value.kind === 'empty') {
    const window = parseWindow(value);
    return window === undefined || !isUsageScope(value.scope)
      ? INVALID
      : {
          kind: 'valid',
          result: { kind: 'empty', scope: value.scope, ...window },
        };
  }

  if (value.kind === 'denied') {
    if (value.access !== 'usage-access' || !isNonnegativeSafeInteger(value.queriedAtEpochMs)) {
      return INVALID;
    }
    return {
      kind: 'valid',
      result: {
        kind: 'denied',
        access: 'usage-access',
        queriedAtEpochMs: value.queriedAtEpochMs,
      },
    };
  }

  if (value.kind === 'unsupported') {
    if (
      typeof value.capability !== 'string' ||
      value.capability.length === 0 ||
      !isNonnegativeSafeInteger(value.apiLevel)
    ) {
      return INVALID;
    }
    return {
      kind: 'valid',
      result: {
        kind: 'unsupported',
        capability: value.capability,
        apiLevel: value.apiLevel,
      },
    };
  }

  if (value.kind === 'error') {
    if (
      typeof value.code !== 'string' ||
      !/^[a-z][a-z0-9-]{0,63}$/.test(value.code) ||
      typeof value.retryable !== 'boolean'
    ) {
      return INVALID;
    }
    return {
      kind: 'valid',
      result: { kind: 'error', code: value.code, retryable: value.retryable },
    };
  }

  if (value.kind !== 'available') return INVALID;

  const window = parseWindow(value);
  const bytes = parseCounter(value.bytes);
  if (
    window === undefined ||
    value.source !== 'android-network-stats' ||
    !isUsageScope(value.scope) ||
    (value.accuracy !== 'approximate' && value.accuracy !== 'platform-reported') ||
    bytes === undefined ||
    (value.attribution !== 'uid' && value.attribution !== 'aggregate') ||
    !Array.isArray(value.buckets) ||
    value.buckets.length === 0
  ) {
    return INVALID;
  }

  const buckets: UsageBucket[] = [];
  for (const candidate of value.buckets) {
    const bucket = decodeBucket(candidate);
    if (bucket === undefined) return INVALID;
    buckets.push(bucket);
  }

  if (value.attribution === 'aggregate') {
    if (
      buckets.length !== 1 ||
      buckets[0].uid !== null ||
      buckets[0].label !== null ||
      buckets[0].packageNames.length !== 0 ||
      buckets[0].attribution !== 'aggregate'
    ) {
      return INVALID;
    }
  } else {
    const seenUids = new Set<number>();
    for (const bucket of buckets) {
      if (bucket.attribution === 'aggregate') return INVALID;
      if (bucket.uid !== null) {
        if (seenUids.has(bucket.uid)) return INVALID;
        seenUids.add(bucket.uid);
      }
    }
  }

  const bucketTotal = buckets.reduce(
    (total, bucket) => total + bucket.rxBytes + bucket.txBytes,
    0n,
  );
  if (bucketTotal !== bytes) return INVALID;

  return {
    kind: 'valid',
    result: {
      kind: 'available',
      source: 'android-network-stats',
      scope: value.scope,
      ...window,
      accuracy: value.accuracy,
      bytes,
      attribution: value.attribution,
      buckets,
    },
  };
}

export function getUsageReadFreshness(
  result: Extract<UsageReadResult, { kind: 'available' | 'empty' }>,
  nowEpochMs: number,
  maxReadAgeMs: number,
): 'current' | 'stale' {
  if (!isNonnegativeSafeInteger(nowEpochMs) || !isNonnegativeSafeInteger(maxReadAgeMs)) {
    throw new RangeError('nowEpochMs and maxReadAgeMs must be nonnegative safe integers');
  }
  if (nowEpochMs < result.queriedAtEpochMs) return 'stale';
  return nowEpochMs - result.queriedAtEpochMs <= maxReadAgeMs ? 'current' : 'stale';
}
