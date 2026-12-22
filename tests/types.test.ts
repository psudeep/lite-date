import litedate, {
  DateParseError,
  addBusinessDays,
  addDays,
  addMonths,
  assertNoCalendarRollover,
  assertValidISOWeek,
  assertValidOffset,
  assertValidTimeZone,
  clampDate,
  convertTimeZone,
  dateToEpoch,
  day,
  diff,
  eachDayOfInterval,
  epochToTimestamp,
  formatDate,
  formatDuration,
  formatInTimeZone,
  formatLocaleDate,
  fromEpoch,
  getISOWeeksInYear,
  getLocaleWeekStart,
  getMonthNames,
  getWeekRange,
  getWeekdayNames,
  isDST,
  isValidDate,
  isValidLocale,
  isValidTimeZone,
  istToUTC,
  litedate as legacyNamespace,
  parseDate,
  parseDuration,
  parseISOStrict,
  parseInTimeZone,
  relativeTime,
  safeParseDate,
  setTime,
  startOfDay,
  timeOfDay,
  toMilliseconds,
  unix,
  utcToIST,
  type AutoEpochUnit,
  type ConvertTimeZoneOptions,
  type DateInput,
  type DateParseErrorCode,
  type DateRange,
  type DateUnit,
  type DayName,
  type DurationParts,
  type EpochFormatOptions,
  type EpochUnit,
  type FormatDateOptions,
  type LiteDateApi,
  type LocaleDateFormatOptions,
  type ParseDateOptions,
  type Quarter,
  type SafeParseResult,
  type TimeParts,
  type WeekStartDay,
} from 'lite-date';

// 1. Default import (`import litedate from 'lite-date'`)
const api: LiteDateApi = litedate;
const formattedDefault: string = api.formatDate('20/02/2023', 'YYYY-MM-DD');
const addedDefault: Date = api.addMonths('2026-01-31', 1);
const dayDefault: DayName = api.day('2026-12-18');
const dayLocalized: string = day('2026-12-23', 'fr-FR');
const qDefault: Quarter = api.quarter('2026-12-18');

// 2. Named tree-shakeable imports
const input: DateInput = '2026-12-22';
const unit: DateUnit = 'days';
const weekStart: WeekStartDay = 1;
const epochUnit: EpochUnit = 'seconds';
const autoUnit: AutoEpochUnit = 'auto';
const tzOptions: ConvertTimeZoneOptions = { fromTimeZone: 'IST', format: 'YYYY-MM-DD HH:mm' };
const epochOpts: EpochFormatOptions = { timeZone: 'IST', format: 'YYYY-MM-DD HH:mm:ss' };
const formatOpts: FormatDateOptions = { locale: 'hi-IN', timeZone: 'IST' };
const parseOpts: ParseDateOptions = { locale: 'hi-IN', timeZone: 'IST' };
const localeOpts: LocaleDateFormatOptions = { dateStyle: 'long', timeZone: 'UTC' };
const timeParts: TimeParts = { hours: 9, minutes: 30 };

const formattedNamed: string = formatDate(input, 'YYYY-MM-DD [at] hh:mm A', formatOpts);
const parsedRoundTrip: Date = parseDate(formattedNamed, 'YYYY-MM-DD [at] hh:mm A', parseOpts);
const safeResult: SafeParseResult = safeParseDate('2026-12-23', 'yyyy-MM-dd', { locale: 'en-US' });
const strictIso: Date = parseISOStrict('2026-12-23T10:00:00+05:30');
const errCode: DateParseErrorCode = new DateParseError('INVALID_OFFSET', 'bad offset').code;

const tzFormatted: string = formatInTimeZone(input, 'IST', 'YYYY-MM-DD HH:mm', { locale: 'tr' });
const convertedTz: string = convertTimeZone('2026-12-22 12:45:00', 'UTC', tzOptions);
const istString: string = utcToIST('2026-12-22T07:15:29Z');
const utcString: string = istToUTC('2026-12-22 12:45:29');
const zonedDate: Date = parseInTimeZone('2026-12-22 12:45:29', 'IST');
const validTz: boolean = isValidTimeZone('IST');
const dstActive: boolean = isDST('2026-07-15T12:00:00Z', 'America/New_York');
const validLocale: boolean = isValidLocale('en-US');

const validatedTz: string = assertValidTimeZone('IST');
const validatedOffset: number = assertValidOffset('+05:30');
const isoWeeks: 52 | 53 = getISOWeeksInYear(2026);
assertValidISOWeek(2026, 53);
assertNoCalendarRollover(2026, 12, 23);

const localeDateStr: string = formatLocaleDate(input, 'en-US', localeOpts);
const monthsList: readonly string[] = getMonthNames('hi-IN', 'long');
const weekdaysList: readonly string[] = getWeekdayNames('es', 'short');
const localeWeekStart: WeekStartDay = getLocaleWeekStart('fr-FR');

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
const durationText: string = formatDuration(durationMs, { style: 'long', locale: 'fr-FR' });
const clockStr: string = timeOfDay(input, { hour12: true, locale: 'hi-IN' });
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
  dayLocalized,
  difference,
  dstActive,
  durationParts,
  durationText,
  epochSec,
  errCode,
  formattedDefault,
  formattedNamed,
  intervalDays,
  isoWeeks,
  istString,
  legacyNow,
  localeDateStr,
  localeWeekStart,
  monthsList,
  nextBizDay,
  nextMonth,
  parsedRoundTrip,
  qDefault,
  rel,
  safeResult,
  start,
  strictIso,
  tsFromEpoch,
  tzFormatted,
  updatedTime,
  utcString,
  valid,
  validLocale,
  validTz,
  validatedOffset,
  validatedTz,
  weekRange,
  weekStartDate,
  weekdaysList,
  zonedDate,
};
