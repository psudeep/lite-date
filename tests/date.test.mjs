import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import defaultLiteDate, {
  add,
  addBusinessDays,
  addDays,
  addHours,
  addMinutes,
  addMonths,
  addSeconds,
  addWeeks,
  addYears,
  clampDate,
  convertTimeZone,
  dateToEpoch,
  day,
  dayOfYear,
  daysInMonth,
  diff,
  diffBusinessDays,
  eachDayOfInterval,
  endOfDay,
  endOfMonth,
  endOfWeek,
  endOfYear,
  epochToTimestamp,
  formatDate,
  formatDuration,
  formatInTimeZone,
  fromEpoch,
  getTimeZoneOffset,
  getTimeZoneOffsetMinutes,
  getWeekDates,
  getWeekRange,
  isAfter,
  isBefore,
  isBetween,
  isDST,
  isLeapYear,
  isSameDay,
  isSameMonth,
  isSameWeek,
  isSameYear,
  isToday,
  isTomorrow,
  isValidDate,
  isValidTimeZone,
  isWeekday,
  isWeekend,
  isYesterday,
  istToUTC,
  litedate,
  maxDate,
  minDate,
  month,
  nextDayOfWeek,
  now,
  parseDate,
  parseDuration,
  parseInTimeZone,
  previousDayOfWeek,
  quarter,
  relativeTime,
  resolveTimeZone,
  setTime,
  startOfDay,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subtract,
  subtractBusinessDays,
  subtractDays,
  subtractHours,
  subtractMinutes,
  subtractMonths,
  subtractSeconds,
  subtractWeeks,
  subtractYears,
  timeOfDay,
  timestamp,
  timezone,
  toEpochMs,
  toEpochSeconds,
  toISOStringWithOffset,
  toIST,
  toMilliseconds,
  toSeconds,
  toUTC,
  tzoffset,
  unix,
  utc,
  utcToIST,
  weekOfMonth,
  weekOfYear,
  weeksInYear,
} from 'lite-date';

describe('lite-date (ESM)', () => {
  describe('exports parity (default, named, legacy namespace, dynamic import)', () => {
    it('exposes identical functions via default export, named exports, and litedate namespace', async () => {
      assert.equal(defaultLiteDate, litedate);
      assert.equal(defaultLiteDate.formatDate, formatDate);
      assert.equal(defaultLiteDate.addMonths, addMonths);
      assert.equal(defaultLiteDate.diff, diff);
      assert.equal(defaultLiteDate.formatInTimeZone, formatInTimeZone);
      assert.equal(defaultLiteDate.relativeTime, relativeTime);
      assert.equal(defaultLiteDate.startOfDay, startOfDay);
      assert.equal(defaultLiteDate.unix, unix);
      assert.equal(defaultLiteDate.utcToIST, utcToIST);
      assert.equal(defaultLiteDate.istToUTC, istToUTC);
      assert.equal(defaultLiteDate.fromEpoch, fromEpoch);
      assert.equal(defaultLiteDate.epochToTimestamp, epochToTimestamp);
      assert.equal(defaultLiteDate.addBusinessDays, addBusinessDays);
      assert.equal(defaultLiteDate.formatDuration, formatDuration);

      // Ensure internal helpers are not leaked
      assert.equal('pad2' in defaultLiteDate, false);
      assert.equal('applyFormatTokens' in defaultLiteDate, false);

      const dynamicImport = await import('lite-date');
      assert.equal(dynamicImport.formatDate, formatDate);
      assert.equal(dynamicImport.default.utcToIST, utcToIST);
      assert.equal(dynamicImport.litedate.fromEpoch, fromEpoch);
    });
  });

  describe('parseDate & isValidDate', () => {
    it('clones Date inputs without mutating the original instance', () => {
      const original = new Date(2023, 1, 20, 10, 20, 30);
      const parsed = parseDate(original);
      assert.notEqual(parsed, original);
      assert.equal(parsed.getTime(), original.getTime());
    });

    it('parses DD/MM/YYYY, YYYY-MM-DD, ISO timestamps, and Unix ms timestamps', () => {
      const dmy = parseDate('20/02/2023');
      assert.equal(dmy.getFullYear(), 2023);
      assert.equal(dmy.getMonth(), 1);
      assert.equal(dmy.getDate(), 20);

      const leapDay = parseDate('29/02/2024');
      assert.equal(leapDay.getDate(), 29);

      const isoLocal = parseDate('2023-02-20');
      assert.equal(isoLocal.getFullYear(), 2023);
      assert.equal(isoLocal.getMonth(), 1);
      assert.equal(isoLocal.getDate(), 20);

      assert.equal(parseDate('2026-12-18T13:13:48.123Z').toISOString(), '2026-12-18T13:13:48.123Z');
      assert.equal(parseDate(0).toISOString(), '1970-01-01T00:00:00.000Z');
    });

    it('rejects calendar rollovers and invalid inputs', () => {
      assert.throws(() => parseDate('31/02/2023'), RangeError);
      assert.throws(() => parseDate('29/02/2023'), RangeError);
      assert.throws(() => parseDate('2023-02-30'), RangeError);
      assert.throws(() => parseDate(''), RangeError);
      assert.throws(() => parseDate('not-a-date'), RangeError);
      assert.throws(() => parseDate(new Date('invalid')), RangeError);
      assert.throws(() => parseDate(Number.NaN), RangeError);
      assert.throws(() => parseDate(Number.POSITIVE_INFINITY), RangeError);
      assert.throws(() => parseDate(null), TypeError);
      assert.throws(() => parseDate(undefined), TypeError);
    });

    it('validates dates safely without throwing via isValidDate', () => {
      assert.equal(isValidDate('20/02/2023'), true);
      assert.equal(isValidDate('2024-02-29'), true);
      assert.equal(isValidDate(new Date()), true);
      assert.equal(isValidDate(0), true);

      assert.equal(isValidDate('31/02/2023'), false);
      assert.equal(isValidDate('not-a-date'), false);
      assert.equal(isValidDate(new Date('invalid')), false);
      assert.equal(isValidDate(Number.NaN), false);
      assert.equal(isValidDate(null), false);
      assert.equal(isValidDate({}), false);
    });
  });

  describe('formatDate, formatInTimeZone, now, utc, relativeTime', () => {
    it('formats DD/MM/YYYY strings and all supported tokens including escaped literals', () => {
      assert.equal(formatDate('20/02/2023', 'YYYY-MM-DD'), '2023-02-20');

      const morning = new Date(2026, 0, 5, 8, 4, 9, 7);
      assert.equal(
        formatDate(morning, 'YYYY-MM-DD HH:mm:ss.SSS (YY/MM/YYYY)'),
        '2026-01-05 08:04:09.007 (26/01/2026)',
      );
      assert.equal(
        formatDate(morning, 'dddd, MMM DD, YYYY [at] hh:mm a'),
        'Monday, Jan 05, 2026 at 08:04 am',
      );

      const evening = new Date(2026, 11, 18, 18, 30, 0);
      assert.equal(
        formatDate(evening, 'ddd, MMMM DD [at] hh:mm A'),
        'Fri, December 18 at 06:30 PM',
      );

      const midnight = new Date(2026, 11, 18, 0, 15, 0);
      assert.equal(formatDate(midnight, 'hh:mm A'), '12:15 AM');

      assert.throws(() => formatDate(new Date(), 123), TypeError);
    });

    it('formats dates in arbitrary IANA timezones and aliases via formatInTimeZone', () => {
      const instant = '2026-12-18T13:13:48.042Z';
      assert.equal(
        formatInTimeZone(instant, 'UTC', 'YYYY-MM-DD HH:mm:ss.SSS'),
        '2026-12-18 13:13:48.042',
      );
      assert.equal(formatInTimeZone(instant, 'IST', 'YYYY-MM-DD HH:mm:ss'), '2026-12-18 18:43:48');
      assert.equal(
        formatInTimeZone(instant, 'Asia/Kolkata', 'YYYY-MM-DD HH:mm:ss'),
        '2026-12-18 18:43:48',
      );
      assert.equal(
        formatInTimeZone(instant, 'America/New_York', 'YYYY-MM-DD hh:mm A (ddd)'),
        '2026-12-18 08:13 AM (Fri)',
      );
      assert.throws(() => formatInTimeZone(instant, '', 'YYYY-MM-DD'), TypeError);
      assert.throws(() => formatInTimeZone(instant, 'Invalid/Zone', 'YYYY-MM-DD'), RangeError);
    });

    it('formats now() and utc()', () => {
      const sample = new Date(2026, 11, 18, 9, 5, 3, 456);
      assert.equal(now(sample), `2026-12-18 09:05:03:${sample.getTime()}`);
      assert.match(now(), /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}:\d+$/);

      const iso = '2026-12-18T13:13:48.000Z';
      assert.equal(utc(iso), iso);
      assert.match(utc(), /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    });

    it('produces human-readable relative time strings', () => {
      const base = new Date('2026-12-18T12:00:00.000Z');
      assert.equal(relativeTime(subtractHours(base, 2), base, 'en'), '2 hours ago');
      assert.equal(relativeTime(addMinutes(base, 5), base, 'en'), 'in 5 minutes');
      assert.equal(relativeTime(subtractDays(base, 1), base, 'en'), 'yesterday');
      assert.equal(relativeTime(addDays(base, 1), base, 'en'), 'tomorrow');
    });
  });

  describe('timezone conversions (IST, UTC, IANA & aliases)', () => {
    it('resolves and validates timezone aliases and IANA identifiers', () => {
      assert.equal(resolveTimeZone('IST'), 'Asia/Kolkata');
      assert.equal(resolveTimeZone('ist'), 'Asia/Kolkata');
      assert.equal(resolveTimeZone('UTC'), 'UTC');
      assert.equal(resolveTimeZone('GMT'), 'UTC');
      assert.equal(resolveTimeZone('EST'), 'America/New_York');
      assert.equal(resolveTimeZone('PST'), 'America/Los_Angeles');
      assert.equal(resolveTimeZone('Asia/Tokyo'), 'Asia/Tokyo');

      assert.equal(isValidTimeZone('IST'), true);
      assert.equal(isValidTimeZone('America/New_York'), true);
      assert.equal(isValidTimeZone('Mars/Olympus'), false);
      assert.equal(isValidTimeZone(''), false);
      assert.equal(isValidTimeZone(null), false);
    });

    it('computes DST-aware timezone offsets and detects DST across hemispheres', () => {
      assert.equal(getTimeZoneOffsetMinutes('IST', '2026-12-22T07:15:29Z'), 330);
      assert.equal(getTimeZoneOffset('IST', '2026-12-22T07:15:29Z'), '+05:30');
      assert.equal(getTimeZoneOffset('UTC', '2026-12-22T07:15:29Z'), '+00:00');
      // New York winter EST (-05:00) vs summer EDT (-04:00)
      assert.equal(getTimeZoneOffset('America/New_York', '2026-01-15T12:00:00Z'), '-05:00');
      assert.equal(getTimeZoneOffset('America/New_York', '2026-07-15T12:00:00Z'), '-04:00');

      // Northern Hemisphere DST (America/New_York)
      assert.equal(isDST('2026-07-15T12:00:00Z', 'America/New_York'), true);
      assert.equal(isDST('2026-01-15T12:00:00Z', 'America/New_York'), false);
      // Southern Hemisphere DST (Australia/Sydney: Jan is summer AEDT, Jul is winter AEST)
      assert.equal(isDST('2026-01-15T12:00:00Z', 'Australia/Sydney'), true);
      assert.equal(isDST('2026-07-15T12:00:00Z', 'Australia/Sydney'), false);
      // Non-DST zones
      assert.equal(isDST('2026-07-15T12:00:00Z', 'IST'), false);
      assert.equal(isDST('2026-07-15T12:00:00Z', 'UTC'), false);

      // Fall-back repeated local hour (2026-11-01 01:30 in America/New_York): deterministically selects first (EDT -04:00) occurrence
      const fallBack = parseInTimeZone('2026-11-01 01:30:00', 'America/New_York');
      assert.equal(
        toISOStringWithOffset(fallBack, 'America/New_York'),
        '2026-11-01T01:30:00.000-04:00',
      );
    });

    it('parses wall-clock strings in a source timezone and converts between IST, UTC, and other zones', () => {
      // IST wall-clock -> UTC Date
      const fromIstWall = parseInTimeZone('2026-12-22 12:45:29', 'IST');
      assert.equal(fromIstWall.toISOString(), '2026-12-22T07:15:29.000Z');

      const fromDmyIst = parseInTimeZone('22/12/2026 12:45:29', 'IST');
      assert.equal(fromDmyIst.toISOString(), '2026-12-22T07:15:29.000Z');

      // IST <-> UTC helpers
      assert.equal(istToUTC('2026-12-22 12:45:29'), '2026-12-22T07:15:29.000Z');
      assert.equal(istToUTC('2026-12-22 12:45:29', 'YYYY-MM-DD HH:mm:ss'), '2026-12-22 07:15:29');
      assert.equal(utcToIST('2026-12-22 07:15:29'), '2026-12-22T12:45:29.000+05:30');
      assert.equal(utcToIST('2026-12-22T07:15:29Z', 'YYYY-MM-DD HH:mm:ss'), '2026-12-22 12:45:29');
      assert.equal(toIST('2026-12-22T07:15:29Z'), '2026-12-22T12:45:29.000+05:30');
      assert.equal(toUTC('2026-12-22T12:45:29+05:30'), '2026-12-22T07:15:29.000Z');
      assert.equal(
        toISOStringWithOffset('2026-12-22T07:15:29.123Z', 'IST'),
        '2026-12-22T12:45:29.123+05:30',
      );

      // Cross-timezone conversion: New York EST -> IST
      assert.equal(
        convertTimeZone('2026-12-22 08:00:00', 'IST', {
          fromTimeZone: 'EST',
          format: 'YYYY-MM-DD HH:mm',
        }),
        '2026-12-22 18:30',
      );

      assert.throws(() => parseInTimeZone('31/02/2026 12:00:00', 'IST'), RangeError);
      assert.throws(() => parseInTimeZone('2026-12-22 25:00:00', 'IST'), RangeError);
      assert.throws(() => parseInTimeZone('', 'IST'), TypeError);
    });
  });

  describe('epoch conversions', () => {
    it('converts dates to epoch seconds and milliseconds', () => {
      const iso = '2026-12-22T07:15:29.456Z';
      const expectedMs = Date.UTC(2026, 11, 22, 7, 15, 29, 456);
      const expectedSec = Math.floor(expectedMs / 1000);

      assert.equal(dateToEpoch(iso), expectedSec);
      assert.equal(dateToEpoch(iso, 'seconds'), expectedSec);
      assert.equal(dateToEpoch(iso, 'milliseconds'), expectedMs);
      assert.equal(toEpochSeconds(iso), expectedSec);
      assert.equal(toEpochMs(iso), expectedMs);
    });

    it('converts epoch seconds and milliseconds (numeric, string, negative) to Date and timestamps', () => {
      const sec = 1797923729;
      const ms = 1797923729000;

      assert.equal(fromEpoch(sec).toISOString(), '2026-12-22T07:15:29.000Z');
      assert.equal(fromEpoch(String(sec)).toISOString(), '2026-12-22T07:15:29.000Z');
      assert.equal(fromEpoch(ms).toISOString(), '2026-12-22T07:15:29.000Z');
      assert.equal(fromEpoch(0).toISOString(), '1970-01-01T00:00:00.000Z');
      assert.equal(fromEpoch(-86400, 'seconds').toISOString(), '1969-12-31T00:00:00.000Z');

      assert.equal(epochToTimestamp(sec), '2026-12-22T07:15:29.000Z');
      assert.equal(epochToTimestamp(sec, { timeZone: 'IST' }), '2026-12-22T12:45:29.000+05:30');
      assert.equal(
        epochToTimestamp(ms, { timeZone: 'IST', format: 'YYYY-MM-DD HH:mm:ss' }),
        '2026-12-22 12:45:29',
      );

      assert.throws(() => fromEpoch(Number.NaN), RangeError);
      assert.throws(() => fromEpoch('not-a-number'), RangeError);
      assert.throws(() => fromEpoch(''), RangeError);
      assert.throws(() => fromEpoch(null), TypeError);
    });
  });

  describe('arithmetic', () => {
    it('adds and subtracts seconds, minutes, hours, days, weeks, months, and years immutably', () => {
      const base = new Date('2026-01-31T10:00:00.000Z');
      const baseTime = base.getTime();

      assert.equal(addSeconds(base, 30).toISOString(), '2026-01-31T10:00:30.000Z');
      assert.equal(subtractSeconds(base, 30).toISOString(), '2026-01-31T09:59:30.000Z');
      assert.equal(addMinutes(base, 15).toISOString(), '2026-01-31T10:15:00.000Z');
      assert.equal(subtractMinutes(base, 15).toISOString(), '2026-01-31T09:45:00.000Z');
      assert.equal(addHours(base, 3).toISOString(), '2026-01-31T13:00:00.000Z');
      assert.equal(subtractHours(base, 3).toISOString(), '2026-01-31T07:00:00.000Z');

      assert.equal(formatDate(addDays('2023-02-20', 2), 'YYYY-MM-DD'), '2023-02-22');
      assert.equal(formatDate(subtractDays('2023-02-20', 5), 'YYYY-MM-DD'), '2023-02-15');
      assert.equal(formatDate(addWeeks('2023-02-20', 2), 'YYYY-MM-DD'), '2023-03-06');
      assert.equal(formatDate(subtractWeeks('2023-02-20', 1), 'YYYY-MM-DD'), '2023-02-13');

      // End-of-month clamping
      assert.equal(formatDate(addMonths('2026-01-31', 1), 'YYYY-MM-DD'), '2026-02-28');
      assert.equal(formatDate(addMonths('2024-01-31', 1), 'YYYY-MM-DD'), '2024-02-29');
      assert.equal(formatDate(subtractMonths('2026-03-31', 1), 'YYYY-MM-DD'), '2026-02-28');

      // Leap-day clamping
      assert.equal(formatDate(addYears('2024-02-29', 1), 'YYYY-MM-DD'), '2025-02-28');
      assert.equal(formatDate(subtractYears('2024-02-29', 1), 'YYYY-MM-DD'), '2023-02-28');

      // Generic add / subtract
      assert.equal(formatDate(add('2026-01-10', 2, 'months'), 'YYYY-MM-DD'), '2026-03-10');
      assert.equal(formatDate(subtract('2026-01-10', 1, 'years'), 'YYYY-MM-DD'), '2025-01-10');

      assert.equal(base.getTime(), baseTime);
    });

    it('rejects non-finite numeric amounts', () => {
      assert.throws(() => addDays('2023-02-20', Number.NaN), TypeError);
      assert.throws(() => subtractDays('2023-02-20', Number.POSITIVE_INFINITY), TypeError);
      assert.throws(() => add('2023-02-20', 1, 'centuries'), TypeError);
    });
  });

  describe('comparisons & predicates', () => {
    it('computes signed differences across all supported units including clamped month-ends', () => {
      assert.equal(diff('2026-01-10T12:00:00Z', '2026-01-10T10:00:00Z', 'hours'), 2);
      assert.equal(diff('2026-01-10T10:00:00Z', '2026-01-10T12:00:00Z', 'minutes'), -120);
      assert.equal(diff('2026-01-20', '2026-01-10', 'days'), 10);
      assert.equal(diff('2026-01-24', '2026-01-10', 'weeks'), 2);
      assert.equal(diff('2026-04-15', '2026-01-15', 'months'), 3);
      assert.equal(diff('2026-04-14', '2026-01-15', 'months'), 2);
      assert.equal(diff(addMonths('2026-01-31', 1), '2026-01-31', 'months'), 1);
      assert.equal(diff('2028-06-01', '2026-06-01', 'years'), 2);
    });

    it('evaluates comparisons, same-month/year, clamping, relative days, weekend, leap year, min/max', () => {
      assert.equal(isBefore('2026-01-01', '2026-01-02'), true);
      assert.equal(isAfter('2026-01-02', '2026-01-01'), true);
      assert.equal(isSameDay(new Date(2026, 5, 10, 1, 0), new Date(2026, 5, 10, 23, 59)), true);
      assert.equal(isSameDay('2026-06-10', '2026-06-11'), false);
      assert.equal(isSameMonth('2026-06-01', '2026-06-30'), true);
      assert.equal(isSameMonth('2026-06-01', '2025-06-01'), false);
      assert.equal(isSameYear('2026-01-01', '2026-12-31'), true);
      assert.equal(isSameYear('2026-01-01', '2027-01-01'), false);

      assert.equal(
        formatDate(clampDate('2026-01-01', '2026-02-01', '2026-03-01'), 'YYYY-MM-DD'),
        '2026-02-01',
      );
      assert.equal(
        formatDate(clampDate('2026-04-01', '2026-02-01', '2026-03-01'), 'YYYY-MM-DD'),
        '2026-03-01',
      );
      assert.equal(
        formatDate(clampDate('2026-02-15', '2026-02-01', '2026-03-01'), 'YYYY-MM-DD'),
        '2026-02-15',
      );
      assert.throws(() => clampDate('2026-02-15', '2026-03-01', '2026-02-01'), RangeError);

      assert.equal(isBetween('2026-06-10', '2026-06-01', '2026-06-20'), true);
      assert.equal(isBetween('2026-06-01', '2026-06-01', '2026-06-20', true), true);
      assert.equal(isBetween('2026-06-01', '2026-06-01', '2026-06-20', false), false);

      const ref = '2026-12-18';
      assert.equal(isToday('2026-12-18', ref), true);
      assert.equal(isYesterday('2026-12-17', ref), true);
      assert.equal(isTomorrow('2026-12-19', ref), true);

      assert.equal(isWeekend('2026-12-19'), true);
      assert.equal(isWeekend('2026-12-20'), true);
      assert.equal(isWeekend('2026-12-18'), false);

      assert.equal(isLeapYear(2024), true);
      assert.equal(isLeapYear(2000), true);
      assert.equal(isLeapYear(1900), false);
      assert.equal(isLeapYear('2026-05-01'), false);

      assert.equal(
        formatDate(minDate('2026-05-10', '2026-01-02', '2026-09-01'), 'YYYY-MM-DD'),
        '2026-01-02',
      );
      assert.equal(
        formatDate(maxDate('2026-05-10', '2026-01-02', '2026-09-01'), 'YYYY-MM-DD'),
        '2026-09-01',
      );
      assert.throws(() => minDate(), RangeError);
      assert.throws(() => maxDate(), RangeError);
    });
  });

  describe('calendar boundaries & intervals', () => {
    it('computes start/end of day, week, month, year, and eachDayOfInterval', () => {
      const sample = new Date(2026, 1, 18, 15, 22, 10, 500);
      assert.equal(
        formatDate(startOfDay(sample), 'YYYY-MM-DD HH:mm:ss.SSS'),
        '2026-02-18 00:00:00.000',
      );
      assert.equal(
        formatDate(endOfDay(sample), 'YYYY-MM-DD HH:mm:ss.SSS'),
        '2026-02-18 23:59:59.999',
      );

      assert.equal(formatDate(startOfWeek(sample, 0), 'YYYY-MM-DD'), '2026-02-15');
      assert.equal(
        formatDate(endOfWeek(sample, 0), 'YYYY-MM-DD HH:mm:ss.SSS'),
        '2026-02-21 23:59:59.999',
      );
      assert.equal(formatDate(startOfWeek(sample, 1), 'YYYY-MM-DD'), '2026-02-16');
      assert.equal(formatDate(endOfWeek(sample, 1), 'YYYY-MM-DD'), '2026-02-22');

      assert.equal(
        formatDate(startOfMonth(sample), 'YYYY-MM-DD HH:mm:ss.SSS'),
        '2026-02-01 00:00:00.000',
      );
      assert.equal(
        formatDate(endOfMonth(sample), 'YYYY-MM-DD HH:mm:ss.SSS'),
        '2026-02-28 23:59:59.999',
      );
      assert.equal(formatDate(endOfMonth('2024-02-10'), 'YYYY-MM-DD'), '2024-02-29');

      assert.equal(
        formatDate(startOfYear(sample), 'YYYY-MM-DD HH:mm:ss.SSS'),
        '2026-01-01 00:00:00.000',
      );
      assert.equal(
        formatDate(endOfYear(sample), 'YYYY-MM-DD HH:mm:ss.SSS'),
        '2026-12-31 23:59:59.999',
      );

      const days = eachDayOfInterval('2026-12-20', '2026-12-22');
      assert.deepEqual(
        days.map((d) => formatDate(d, 'YYYY-MM-DD')),
        ['2026-12-20', '2026-12-21', '2026-12-22'],
      );
      assert.throws(() => eachDayOfInterval('2026-12-25', '2026-12-20'), RangeError);
    });
  });

  describe('week & business-day utilities', () => {
    it('evaluates weekdays, same week, week dates/range, weekOfMonth, weeksInYear, business days, and next/previous weekday', () => {
      // 2026-12-22 is Tuesday
      assert.equal(isWeekday('2026-12-22'), true);
      assert.equal(isWeekday('2026-12-20'), false);

      assert.equal(isSameWeek('2026-12-21', '2026-12-25', 1), true);
      assert.equal(isSameWeek('2026-12-20', '2026-12-21', 1), false);
      assert.equal(isSameWeek('2026-12-20', '2026-12-21', 0), true);

      const weekDates = getWeekDates('2026-12-22', 1);
      assert.equal(weekDates.length, 7);
      assert.equal(formatDate(weekDates[0], 'YYYY-MM-DD'), '2026-12-21');
      assert.equal(formatDate(weekDates[6], 'YYYY-MM-DD'), '2026-12-27');

      const range = getWeekRange('2026-12-22', 1);
      assert.equal(formatDate(range.start, 'YYYY-MM-DD'), '2026-12-21');
      assert.equal(formatDate(range.end, 'YYYY-MM-DD HH:mm:ss.SSS'), '2026-12-27 23:59:59.999');

      assert.equal(weekOfMonth('2026-12-01', 0), 1);
      assert.equal(weekOfMonth('2026-12-22', 0), 4);

      assert.equal(weeksInYear(2026), 53); // 2026 starts on Thursday -> 53 ISO weeks
      assert.equal(weeksInYear(2025), 52);

      // Friday 2026-12-18 + 1 business day -> Monday 2026-12-21
      assert.equal(formatDate(addBusinessDays('2026-12-18', 1), 'YYYY-MM-DD'), '2026-12-21');
      assert.equal(formatDate(subtractBusinessDays('2026-12-21', 1), 'YYYY-MM-DD'), '2026-12-18');
      assert.equal(diffBusinessDays('2026-12-21', '2026-12-18'), 1);
      assert.equal(diffBusinessDays('2026-12-25', '2026-12-21'), 4);
      assert.equal(diffBusinessDays('2026-12-21', '2026-12-25'), -4);

      // From Tuesday 2026-12-22: next Tuesday is 2026-12-29; next Friday is 2026-12-25; previous Friday is 2026-12-18
      assert.equal(formatDate(nextDayOfWeek('2026-12-22', 2), 'YYYY-MM-DD'), '2026-12-29');
      assert.equal(formatDate(nextDayOfWeek('2026-12-22', 5), 'YYYY-MM-DD'), '2026-12-25');
      assert.equal(formatDate(previousDayOfWeek('2026-12-22', 5), 'YYYY-MM-DD'), '2026-12-18');
    });
  });

  describe('duration & time utilities', () => {
    it('parses, formats, and converts durations', () => {
      const ms = toMilliseconds({ days: 1, hours: 2, minutes: 3, seconds: 4 });
      assert.equal(ms, 93_784_000);
      assert.equal(toSeconds({ days: 7 }), 604_800);

      assert.deepEqual(parseDuration(ms + 500), {
        days: 1,
        hours: 2,
        minutes: 3,
        seconds: 4,
        milliseconds: 500,
      });

      assert.equal(formatDuration(ms), '1d 2h 3m 4s');
      assert.equal(formatDuration(ms, { style: 'long' }), '1 day, 2 hours, 3 minutes, 4 seconds');
      assert.equal(formatDuration(ms, { style: 'clock' }), '26:03:04');
      assert.equal(formatDuration(0), '0s');
      assert.equal(formatDuration(250), '250ms');
      assert.equal(formatDuration(-3_661_000, { style: 'clock' }), '-01:01:01');
    });

    it('formats timeOfDay and updates time immutably via setTime', () => {
      const sample = new Date(2026, 11, 22, 18, 5, 9, 123);
      assert.equal(timeOfDay(sample), '18:05:09');
      assert.equal(timeOfDay(sample, { includeSeconds: false }), '18:05');
      assert.equal(timeOfDay(sample, { hour12: true }), '06:05 PM');
      assert.equal(timeOfDay(sample, { hour12: true, includeSeconds: true }), '06:05:09 PM');

      const updated = setTime(sample, { hours: 9, minutes: 30, seconds: 0, milliseconds: 0 });
      assert.equal(formatDate(updated, 'YYYY-MM-DD HH:mm:ss.SSS'), '2026-12-22 09:30:00.000');
      assert.equal(sample.getHours(), 18); // immutable
      assert.throws(() => setTime(sample, { hours: 25 }), RangeError);
    });
  });

  describe('info utilities', () => {
    it('returns timestamp, unix, day, month, timezone, tzoffset, daysInMonth, quarter, dayOfYear, weekOfYear', () => {
      assert.equal(timestamp('2026-12-18T00:00:00.500Z'), Date.UTC(2026, 11, 18, 0, 0, 0, 500));
      assert.equal(unix('2026-12-18T00:00:00.500Z'), Math.floor(Date.UTC(2026, 11, 18) / 1000));

      assert.equal(day('2023-02-19'), 'Sunday');
      assert.equal(day('2023-02-20'), 'Monday');
      assert.equal(day('2023-02-25'), 'Saturday');

      assert.equal(month('2023-02-20', 'en-US'), 'February');
      assert.equal(month('2026-12-18', 'en-US'), 'December');

      assert.equal(timezone(), Intl.DateTimeFormat().resolvedOptions().timeZone);

      const sample = new Date(2026, 5, 15);
      const offsetMinutes = sample.getTimezoneOffset();
      const expectedSign = offsetMinutes <= 0 ? '+' : '-';
      const expectedHours = Math.abs(offsetMinutes / 60);
      assert.equal(tzoffset(sample), `${expectedSign} ${expectedHours}`);

      assert.equal(daysInMonth('2024-02-10'), 29);
      assert.equal(daysInMonth('2026-02-10'), 28);
      assert.equal(daysInMonth('2026-04-10'), 30);
      assert.equal(daysInMonth('2026-12-10'), 31);

      assert.equal(quarter('2026-01-15'), 1);
      assert.equal(quarter('2026-04-15'), 2);
      assert.equal(quarter('2026-08-15'), 3);
      assert.equal(quarter('2026-12-15'), 4);

      assert.equal(dayOfYear('2026-01-01'), 1);
      assert.equal(dayOfYear('2026-12-31'), 365);
      assert.equal(dayOfYear('2024-12-31'), 366);

      assert.equal(weekOfYear('2026-01-01'), 1);
      assert.equal(weekOfYear('2026-12-18'), 51);
    });
  });
});
