import litedate, {
  addDays,
  addMonths,
  diff,
  formatDate,
  formatInTimeZone,
  isValidDate,
  litedate as legacyNamespace,
  relativeTime,
  startOfDay,
  unix,
  type DateInput,
  type DateUnit,
  type DayName,
  type LiteDateApi,
  type Quarter,
  type WeekStartDay,
} from 'lite-date';

// 1. Default import (`import litedate from 'lite-date'`)
const api: LiteDateApi = litedate;
const formattedDefault: string = api.formatDate('20/02/2023', 'YYYY-MM-DD');
const addedDefault: Date = api.addMonths('2026-01-31', 1);
const dayDefault: DayName = api.day('2026-12-18');
const qDefault: Quarter = api.quarter('2026-12-18');

// 2. Named tree-shakeable imports
const input: DateInput = '2026-12-18';
const unit: DateUnit = 'days';
const weekStart: WeekStartDay = 1;
const formattedNamed: string = formatDate(input, 'YYYY-MM-DD [at] hh:mm A');
const tzFormatted: string = formatInTimeZone(input, 'UTC', 'YYYY-MM-DD HH:mm');
const nextDay: Date = addDays(input, 1);
const nextMonth: Date = addMonths(input, 1);
const difference: number = diff(nextDay, input, unit);
const rel: string = relativeTime(nextDay, input, 'en');
const start: Date = startOfDay(input);
const epochSec: number = unix(input);
const valid: boolean = isValidDate(input);
const weekStartDate: Date = litedate.startOfWeek(input, weekStart);

// 3. Legacy namespace import (`import { litedate } from 'lite-date'`)
const legacyNow: string = legacyNamespace.now();

// 4. Dynamic import (`const mod = await import('lite-date')`)
async function verifyDynamicImport(): Promise<string> {
  const mod = await import('lite-date');
  return mod.formatDate(mod.default.addDays('2026-12-18', 2), 'YYYY-MM-DD');
}

export {
  addedDefault,
  dayDefault,
  difference,
  epochSec,
  formattedDefault,
  formattedNamed,
  legacyNow,
  nextMonth,
  qDefault,
  rel,
  start,
  tzFormatted,
  valid,
  verifyDynamicImport,
  weekStartDate,
};
