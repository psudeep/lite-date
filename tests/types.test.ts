import litedate, {
  addBusinessDays,
  addDays,
  addMonths,
  clampDate,
  convertTimeZone,
  dateToEpoch,
  diff,
  eachDayOfInterval,
  epochToTimestamp,
  formatDate,
  formatDuration,
  formatInTimeZone,
  fromEpoch,
  getWeekRange,
  isValidDate,
  isValidTimeZone,
  istToUTC,
  litedate as legacyNamespace,
  parseDuration,
  parseInTimeZone,
  relativeTime,
  setTime,
  startOfDay,
  timeOfDay,
  toMilliseconds,
  unix,
  utcToIST,
  type AutoEpochUnit,
  type ConvertTimeZoneOptions,
  type DateInput,
  type DateRange,
  type DateUnit,
  type DayName,
  type DurationParts,
  type EpochFormatOptions,
  type EpochUnit,
  type LiteDateApi,
  type Quarter,
  type TimeParts,
  type WeekStartDay,
} from 'lite-date';

// 1. Default import (`import litedate from 'lite-date'`)
const api: LiteDateApi = litedate;
const formattedDefault: string = api.formatDate('20/02/2023', 'YYYY-MM-DD');
const addedDefault: Date = api.addMonths('2026-01-31', 1);
const dayDefault: DayName = api.day('2026-12-18');
const qDefault: Quarter = api.quarter('2026-12-18');

// 2. Named tree-shakeable imports
const input: DateInput = '2026-12-22';
const unit: DateUnit = 'days';
const weekStart: WeekStartDay = 1;
const epochUnit: EpochUnit = 'seconds';
const autoUnit: AutoEpochUnit = 'auto';
const tzOptions: ConvertTimeZoneOptions = { fromTimeZone: 'IST', format: 'YYYY-MM-DD HH:mm' };
const epochOpts: EpochFormatOptions = { timeZone: 'IST', format: 'YYYY-MM-DD HH:mm:ss' };
const timeParts: TimeParts = { hours: 9, minutes: 30 };

const formattedNamed: string = formatDate(input, 'YYYY-MM-DD [at] hh:mm A');
const tzFormatted: string = formatInTimeZone(input, 'IST', 'YYYY-MM-DD HH:mm');
const convertedTz: string = convertTimeZone('2026-12-22 12:45:00', 'UTC', tzOptions);
const istString: string = utcToIST('2026-12-22T07:15:29Z');
const utcString: string = istToUTC('2026-12-22 12:45:29');
const zonedDate: Date = parseInTimeZone('2026-12-22 12:45:29', 'IST');
const validTz: boolean = isValidTimeZone('IST');

const epochVal: number = dateToEpoch(input, epochUnit);
const dateFromEpoch: Date = fromEpoch(epochVal, autoUnit);
const tsFromEpoch: string = epochToTimestamp(epochVal, epochOpts);

const nextDay: Date = addDays(input, 1);
const nextMonth: Date = addMonths(input, 1);
const nextBizDay: Date = addBusinessDays(input, 2);
const difference: number = diff(nextDay, input, unit);
const rel: string = relativeTime(nextDay, input, 'en');
const start: Date = startOfDay(input);
const epochSec: number = unix(input);
const valid: boolean = isValidDate(input);
const weekStartDate: Date = litedate.startOfWeek(input, weekStart);
const weekRange: DateRange = getWeekRange(input, weekStart);
const intervalDays: Date[] = eachDayOfInterval('2026-12-20', '2026-12-22');
const clamped: Date = clampDate(input, '2026-12-01', '2026-12-31');

const durationMs: number = toMilliseconds({ hours: 2, minutes: 30 });
const durationParts: DurationParts = parseDuration(durationMs);
const durationText: string = formatDuration(durationMs, { style: 'long' });
const clockStr: string = timeOfDay(input, { hour12: true });
const updatedTime: Date = setTime(input, timeParts);

// 3. Legacy namespace import (`import { litedate } from 'lite-date'`)
const legacyNow: string = legacyNamespace.now();

export {
  addedDefault,
  clamped,
  clockStr,
  convertedTz,
  dateFromEpoch,
  dayDefault,
  difference,
  durationParts,
  durationText,
  epochSec,
  formattedDefault,
  formattedNamed,
  intervalDays,
  istString,
  legacyNow,
  nextBizDay,
  nextMonth,
  qDefault,
  rel,
  start,
  tsFromEpoch,
  tzFormatted,
  updatedTime,
  utcString,
  valid,
  validTz,
  weekRange,
  weekStartDate,
  zonedDate,
};
