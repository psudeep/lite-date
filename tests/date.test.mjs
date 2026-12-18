import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import defaultLiteDate, {
  add,
  addDays,
  addHours,
  addMinutes,
  addMonths,
  addSeconds,
  addWeeks,
  addYears,
  day,
  dayOfYear,
  daysInMonth,
  diff,
  endOfDay,
  endOfMonth,
  endOfWeek,
  endOfYear,
  formatDate,
  formatInTimeZone,
  isAfter,
  isBefore,
  isBetween,
  isLeapYear,
  isSameDay,
  isToday,
  isTomorrow,
  isValidDate,
  isWeekend,
  isYesterday,
  litedate,
  maxDate,
  minDate,
  month,
  now,
  parseDate,
  quarter,
  relativeTime,
  startOfDay,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subtract,
  subtractDays,
  subtractHours,
  subtractMinutes,
  subtractMonths,
  subtractSeconds,
  subtractWeeks,
  subtractYears,
  timestamp,
  timezone,
  tzoffset,
  unix,
  utc,
  weekOfYear,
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

      const dynamicImport = await import('lite-date');
      assert.equal(dynamicImport.formatDate, formatDate);
      assert.equal(dynamicImport.default.formatDate, formatDate);
      assert.equal(dynamicImport.litedate.formatDate, formatDate);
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

    it('formats dates in arbitrary IANA timezones via formatInTimeZone', () => {
      const instant = '2026-12-18T13:13:48.042Z';
      assert.equal(
        formatInTimeZone(instant, 'UTC', 'YYYY-MM-DD HH:mm:ss.SSS'),
        '2026-12-18 13:13:48.042',
      );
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
    it('computes signed differences across all supported units', () => {
      assert.equal(diff('2026-01-10T12:00:00Z', '2026-01-10T10:00:00Z', 'hours'), 2);
      assert.equal(diff('2026-01-10T10:00:00Z', '2026-01-10T12:00:00Z', 'minutes'), -120);
      assert.equal(diff('2026-01-20', '2026-01-10', 'days'), 10);
      assert.equal(diff('2026-01-24', '2026-01-10', 'weeks'), 2);
      assert.equal(diff('2026-04-15', '2026-01-15', 'months'), 3);
      assert.equal(diff('2026-04-14', '2026-01-15', 'months'), 2);
      assert.equal(diff('2028-06-01', '2026-06-01', 'years'), 2);
    });

    it('evaluates isBefore, isAfter, isSameDay, isBetween, relative day checks, weekend, leap year, min/max', () => {
      assert.equal(isBefore('2026-01-01', '2026-01-02'), true);
      assert.equal(isAfter('2026-01-02', '2026-01-01'), true);
      assert.equal(isSameDay(new Date(2026, 5, 10, 1, 0), new Date(2026, 5, 10, 23, 59)), true);
      assert.equal(isSameDay('2026-06-10', '2026-06-11'), false);

      assert.equal(isBetween('2026-06-10', '2026-06-01', '2026-06-20'), true);
      assert.equal(isBetween('2026-06-01', '2026-06-01', '2026-06-20', true), true);
      assert.equal(isBetween('2026-06-01', '2026-06-01', '2026-06-20', false), false);

      const ref = '2026-12-18';
      assert.equal(isToday('2026-12-18', ref), true);
      assert.equal(isYesterday('2026-12-17', ref), true);
      assert.equal(isTomorrow('2026-12-19', ref), true);

      assert.equal(isWeekend('2026-12-19'), true); // Saturday
      assert.equal(isWeekend('2026-12-20'), true); // Sunday
      assert.equal(isWeekend('2026-12-18'), false); // Friday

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

  describe('calendar boundaries', () => {
    it('computes start/end of day, week, month, and year', () => {
      const sample = new Date(2026, 1, 18, 15, 22, 10, 500); // Wed, Feb 18, 2026
      assert.equal(
        formatDate(startOfDay(sample), 'YYYY-MM-DD HH:mm:ss.SSS'),
        '2026-02-18 00:00:00.000',
      );
      assert.equal(
        formatDate(endOfDay(sample), 'YYYY-MM-DD HH:mm:ss.SSS'),
        '2026-02-18 23:59:59.999',
      );

      // Sunday-start week: Feb 15 -> Feb 21
      assert.equal(formatDate(startOfWeek(sample, 0), 'YYYY-MM-DD'), '2026-02-15');
      assert.equal(
        formatDate(endOfWeek(sample, 0), 'YYYY-MM-DD HH:mm:ss.SSS'),
        '2026-02-21 23:59:59.999',
      );

      // Monday-start week: Feb 16 -> Feb 22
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
