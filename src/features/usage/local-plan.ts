export const allowanceUnits = ['MB', 'GB'] as const;
export type AllowanceUnit = (typeof allowanceUnits)[number];

export interface LocalPlan {
  version: 1;
  allowance: string;
  unit: AllowanceUnit;
  resetDay: number;
}

export function parseAllowance(value: string, unit: AllowanceUnit): bigint | null {
  const normalized = value.trim().replace(',', '.');
  if (!/^\d{1,9}(?:\.\d{1,9})?$/.test(normalized)) return null;
  const decimalPlaces = unit === 'MB' ? 6 : 9;
  const [whole, fraction = ''] = normalized.split('.');
  if (fraction.length > decimalPlaces) return null;
  const bytes = BigInt(whole) * 10n ** BigInt(decimalPlaces) + BigInt(fraction.padEnd(decimalPlaces, '0'));
  return bytes > 0n ? bytes : null;
}

export function decodeLocalPlan(value: unknown): LocalPlan | null {
  if (typeof value !== 'object' || value === null) return null;
  const { version, allowance, unit, allowanceGb, resetDay } = value as Record<string, unknown>;
  if (version === undefined) return decodeLocalPlan({ version: 1, allowance: allowanceGb, unit: 'GB', resetDay });
  if (
    version !== 1 || (unit !== 'MB' && unit !== 'GB') ||
    typeof allowance !== 'string' || parseAllowance(allowance, unit) === null ||
    typeof resetDay !== 'number' || !Number.isInteger(resetDay) || resetDay < 1 || resetDay > 31
  ) return null;

  return { version, allowance: allowance.trim().replace(',', '.'), unit, resetDay };
}
