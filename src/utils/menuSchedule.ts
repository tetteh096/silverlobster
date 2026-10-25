import { SmartSaleProduct } from '@/types/smartsale';

type Schedule = SmartSaleProduct['schedule'];

// Restaurant is in Ghana; evaluate "today" in local time regardless of server TZ
const STORE_TIME_ZONE = 'Africa/Accra';

// Day tokens used by SmartSale ("Tues", "Thurs") plus common short forms. Monday = 0.
const DAY_INDEX: Record<string, number> = {
  mon: 0, monday: 0,
  tue: 1, tues: 1, tuesday: 1,
  wed: 2, weds: 2, wednesday: 2,
  thu: 3, thur: 3, thurs: 3, thursday: 3,
  fri: 4, friday: 4,
  sat: 5, saturday: 5,
  sun: 6, sunday: 6,
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Today's calendar date in the store's time zone, as a UTC-midnight Date */
export function getStoreToday(now: Date = new Date()): Date {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: STORE_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now); // YYYY-MM-DD
  const [y, m, d] = parts.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** Parse SmartSale "DD/MM/YYYY" into a UTC-midnight Date */
function parseStartDate(value?: string): Date | null {
  const match = value?.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return null;
  const [, d, m, y] = match.map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** Monday-based day of week (Mon = 0 ... Sun = 6) */
function dayOfWeek(date: Date): number {
  return (date.getUTCDay() + 6) % 7;
}

function startOfWeek(date: Date): Date {
  return new Date(date.getTime() - dayOfWeek(date) * MS_PER_DAY);
}

/**
 * Whether a product is on the menu for the given date, based on its schedule.
 *
 * - No schedule / no days listed: available every day
 * - days: only available on those weekdays
 * - startDate: schedule applies from the beginning of that week (inclusive); hidden before it
 * - "Repeats Bi-Weekly": only every other week, counting from the start week
 * - "Repeats Weekly", "None", "": weekdays only, every week
 */
export function isScheduledForDate(schedule: Schedule, date: Date): boolean {
  const days = (schedule?.days || '')
    .split(',')
    .map(d => DAY_INDEX[d.trim().toLowerCase()])
    .filter((d): d is number => d !== undefined);

  if (days.length === 0) return true;
  if (!days.includes(dayOfWeek(date))) return false;

  const start = parseStartDate(schedule?.startDate);
  if (!start) return true;

  const weeksSinceStart = Math.round(
    (startOfWeek(date).getTime() - startOfWeek(start).getTime()) / (7 * MS_PER_DAY)
  );
  if (weeksSinceStart < 0) return false;

  const cycle = (schedule?.cycle || '').trim().toLowerCase();
  if (cycle === 'repeats bi-weekly') return weeksSinceStart % 2 === 0;

  return true;
}
