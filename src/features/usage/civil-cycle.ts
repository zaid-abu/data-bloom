export interface CivilDate {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

/**
 * Calculates cycle boundaries from a civil date already selected in the
 * caller's zone. A future adapter resolves midnight with that zone's rules;
 * this module does not convert civil dates to instants.
 */
export function getCivilCycleBounds(
  date: CivilDate,
  resetDay: number,
): { start: CivilDate; endExclusive: CivilDate } {
  if (!Number.isSafeInteger(date.year) || date.year < 2 || date.year > 9998) {
    throw new RangeError('year must be a safe integer from 2 through 9998');
  }
  if (!Number.isSafeInteger(date.month) || date.month < 1 || date.month > 12) {
    throw new RangeError('month must be an integer from 1 through 12');
  }
  if (
    !Number.isSafeInteger(date.day) ||
    date.day < 1 ||
    date.day > daysInMonth(date.year, date.month)
  ) {
    throw new RangeError('day must be valid for the given month and year');
  }
  if (!Number.isSafeInteger(resetDay) || resetDay < 1 || resetDay > 31) {
    throw new RangeError('resetDay must be an integer from 1 through 31');
  }

  const currentBoundary = boundary(date.year, date.month, resetDay);
  if (date.day < currentBoundary.day) {
    const previous = adjacentMonth(date.year, date.month, -1);
    return {
      start: boundary(previous.year, previous.month, resetDay),
      endExclusive: currentBoundary,
    };
  }

  const next = adjacentMonth(date.year, date.month, 1);
  return {
    start: currentBoundary,
    endExclusive: boundary(next.year, next.month, resetDay),
  };
}

function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function daysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  return month === 4 || month === 6 || month === 9 || month === 11 ? 30 : 31;
}

function boundary(year: number, month: number, resetDay: number): CivilDate {
  return { year, month, day: Math.min(resetDay, daysInMonth(year, month)) };
}

function adjacentMonth(
  year: number,
  month: number,
  offset: -1 | 1,
): { year: number; month: number } {
  if (offset === -1) {
    return month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 };
  }
  return month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 };
}
