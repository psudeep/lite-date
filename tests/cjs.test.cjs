'use strict';

const assert = require('node:assert/strict');
const { describe, it } = require('node:test');

const pkg = require('lite-date');

describe('lite-date (CommonJS)', () => {
  it('supports legacy namespace access via require("lite-date").litedate', () => {
    const liteDate = pkg.litedate;
    assert.equal(liteDate.formatDate('20/02/2023', 'YYYY-MM-DD'), '2023-02-20');
    assert.equal(
      liteDate.formatDate(liteDate.addDays('2023-02-20', 2), 'YYYY-MM-DD'),
      '2023-02-22',
    );
    assert.equal(
      liteDate.formatDate(liteDate.subtractDays('2023-02-20', 5), 'YYYY-MM-DD'),
      '2023-02-15',
    );
  });

  it('supports direct destructuring, default export, and v1.1.0/v1.2.0 helpers', () => {
    const {
      DateParseError,
      formatDate,
      formatInTimeZone,
      utcToIST,
      istToUTC,
      dateToEpoch,
      epochToTimestamp,
      addBusinessDays,
      formatDuration,
      addMonths,
      diff,
      startOfMonth,
      unix,
      day,
      utc,
      parseDate,
      safeParseDate,
      parseISOStrict,
      getLocaleWeekStart,
    } = pkg;
    assert.equal(formatDate('2026-12-18', 'DD/MM/YYYY'), '18/12/2026');
    assert.equal(formatInTimeZone('2026-12-18T13:13:48Z', 'IST', 'HH:mm'), '18:43');
    assert.equal(utcToIST('2026-12-22 07:15:29'), '2026-12-22T12:45:29.000+05:30');
    assert.equal(istToUTC('2026-12-22 12:45:29'), '2026-12-22T07:15:29.000Z');
    assert.equal(dateToEpoch('2026-12-22T07:15:29Z'), 1797923729);
    assert.equal(
      epochToTimestamp(1797923729, { timeZone: 'IST', format: 'YYYY-MM-DD HH:mm:ss' }),
      '2026-12-22 12:45:29',
    );
    assert.equal(formatDate(addBusinessDays('2026-12-18', 1), 'YYYY-MM-DD'), '2026-12-21');
    assert.equal(formatDuration(93_784_000), '1d 2h 3m 4s');
    assert.equal(formatDate(addMonths('2026-01-31', 1), 'YYYY-MM-DD'), '2026-02-28');
    assert.equal(diff('2026-12-20', '2026-12-18', 'days'), 2);
    assert.equal(formatDate(startOfMonth('2026-12-18'), 'YYYY-MM-DD'), '2026-12-01');
    assert.equal(typeof unix(), 'number');
    assert.equal(day('2026-12-18'), 'Friday');
    assert.equal(utc('2026-12-18T00:00:00.000Z'), '2026-12-18T00:00:00.000Z');
    assert.equal(pkg.default.formatDate, formatDate);

    // v1.2.0 locale round-trip & strict ISO validation
    const formattedTr = formatDate(
      new Date(2026, 11, 23, 12, 0, 0),
      'EEEE, MMMM dd, yyyy hh:mm bbbb',
      {
        locale: 'tr',
      },
    );
    assert.equal(
      parseDate(formattedTr, 'EEEE, MMMM dd, yyyy hh:mm bbbb', { locale: 'tr' }).getHours(),
      12,
    );
    assert.throws(
      () => parseISOStrict('2026-12-23T10:00:00+24:00'),
      (err) => err instanceof DateParseError && err.code === 'INVALID_OFFSET',
    );
    assert.equal(safeParseDate('2025-W53 Monday', 'yyyy-[W]W EEEE').ok, false);
    assert.equal(getLocaleWeekStart('fr-FR'), 1);
  });
});
