import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  DateParseError,
  assertNoCalendarRollover,
  assertValidISOWeek,
  assertValidOffset,
  assertValidTimeZone,
  day,
  formatDate,
  formatDuration,
  formatInTimeZone,
  formatLocaleDate,
  getISOWeeksInYear,
  getLocaleWeekStart,
  getMonthNames,
  getWeekdayNames,
  isValidLocale,
  normalizeLocaleDigits,
  normalizeLocaleText,
  parseDate,
  parseISOStrict,
  safeParseDate,
  timeOfDay,
} from 'lite-date';

const LOCALE_MATRIX = [
  'en-US',
  'en-NL',
  'gu',
  'hi',
  'or',
  'tr',
  'zh-CN',
  'es',
  'pt-BR',
  'fr-CA',
  'ar-SA',
  'he',
  'bg',
  'vi',
  'ckb',
];

describe('lite-date v1.2.0 — 15-locale round-trip & strict validation', () => {
  describe('automated 15-locale formatDate -> parseDate round-trip matrix', () => {
    for (const locale of LOCALE_MATRIX) {
      it(`round-trips full date, short month + meridiem, dayPeriod (b/bbbb), and ISO week + offset in "${locale}"`, () => {
        // 1. Wide weekday + wide month + 24h time
        const d1 = new Date(2026, 11, 23, 14, 35, 42);
        const p1 = 'EEEE, MMMM dd, yyyy HH:mm:ss';
        const f1 = formatDate(d1, p1, { locale });
        const r1 = parseDate(f1, p1, { locale });
        assert.equal(
          r1.getTime(),
          d1.getTime(),
          `[${locale}] failed wide date round-trip: "${f1}"`,
        );

        // 2. Short month + 12h + AM/PM meridiem (both AM and PM)
        const p2 = 'yyyy MMM dd hh:mm a';
        for (const sample of [new Date(2026, 2, 14, 8, 15, 0), new Date(2026, 8, 26, 19, 45, 0)]) {
          const f2 = formatDate(sample, p2, { locale });
          const r2 = parseDate(f2, p2, { locale });
          assert.equal(
            r2.getTime(),
            sample.getTime(),
            `[${locale}] failed AM/PM round-trip: "${f2}"`,
          );
        }

        // 3. 12h + dayPeriod (b and bbbb) across midnight, morning, noon, evening
        for (const dpPattern of ['yyyy-MM-dd hh:mm b', 'yyyy-MM-dd hh:mm bbbb']) {
          for (const sample of [
            new Date(2026, 5, 15, 0, 0, 0), // midnight
            new Date(2026, 5, 15, 8, 30, 0), // morning
            new Date(2026, 5, 15, 12, 0, 0), // noon
            new Date(2026, 5, 15, 19, 45, 0), // evening
          ]) {
            const formatted = formatDate(sample, dpPattern, { locale });
            const parsed = parseDate(formatted, dpPattern, { locale });
            assert.equal(
              parsed.getTime(),
              sample.getTime(),
              `[${locale}] failed dayPeriod (${dpPattern}) round-trip for hour=${sample.getHours()}: "${formatted}"`,
            );
          }
        }

        // 4. ISO week + weekday + explicit offset (UTC)
        const d4 = new Date('2026-12-31T09:20:00.000Z'); // ISO week 53, Thursday
        const p4 = 'yyyy-[W]W EEEE HH:mm XXX';
        const f4 = formatDate(d4, p4, { locale, timeZone: 'UTC' });
        const r4 = parseDate(f4, p4, { locale });
        assert.equal(r4.getTime(), d4.getTime(), `[${locale}] failed ISO week+offset: "${f4}"`);

        // 5. BC/AD era round-trip across narrow (GGGGG), short (G), and wide (GGGG)
        const bcDate = new Date(0);
        bcDate.setFullYear(-43, 0, 15);
        bcDate.setHours(0, 0, 0, 0);
        const adDate = new Date(2026, 0, 15, 0, 0, 0, 0);
        for (const eraToken of ['G', 'GGGG', 'GGGGG']) {
          const eraPattern = `yyyy-MM-dd ${eraToken}`;
          for (const sample of [bcDate, adDate]) {
            const formatted = formatDate(sample, eraPattern, { locale });
            const parsed = parseDate(formatted, eraPattern, { locale });
            assert.equal(
              parsed.getTime(),
              sample.getTime(),
              `[${locale}] failed era (${eraToken}) round-trip: "${formatted}"`,
            );
          }
        }
      });
    }
  });

  describe('explicit locale edge cases', () => {
    it('handles Turkish (tr) dotted/dotless i case-folding and noon formatting/parsing', () => {
      const noon = new Date(2026, 5, 15, 12, 0, 0); // June (Haziran) / Monday (Pazartesi)
      const pattern = 'EEEE, MMMM dd, yyyy hh:mm bbbb';
      const formatted = formatDate(noon, pattern, { locale: 'tr' });

      // Uppercase using Turkish locale rules (i -> İ, ı -> I) and verify strict round-trip
      const upperTurkish = formatted.toLocaleUpperCase('tr');
      const parsed = parseDate(upperTurkish, pattern, { locale: 'tr' });
      assert.equal(parsed.getTime(), noon.getTime());

      // Verify normalizeLocaleText preserves Turkish dotted/dotless i semantics
      assert.equal(normalizeLocaleText('İSTANBUL', 'tr'), 'istanbul');
      assert.equal(normalizeLocaleText('ISPARTA', 'tr'), 'ısparta');
    });

    it('handles Gujarati (gu) and Hindi (hi) AM/PM, localized digits, and dayPeriod noon/midnight', () => {
      for (const locale of ['gu', 'hi']) {
        const midnight = new Date(2026, 11, 23, 0, 0, 0);
        const noon = new Date(2026, 11, 23, 12, 0, 0);
        const evening = new Date(2026, 11, 23, 18, 30, 0);

        for (const dpPattern of ['yyyy-MM-dd hh:mm b', 'yyyy-MM-dd hh:mm bbbb']) {
          for (const sample of [midnight, noon, evening]) {
            const f = formatDate(sample, dpPattern, { locale });
            assert.equal(parseDate(f, dpPattern, { locale }).getTime(), sample.getTime());
          }
        }

        const amPmPattern = 'yyyy-MM-dd hh:mm a';
        const formattedEvening = formatDate(evening, amPmPattern, { locale });
        assert.equal(
          parseDate(formattedEvening, amPmPattern, { locale }).getTime(),
          evening.getTime(),
        );
      }

      // Gujarati & Devanagari native digits normalize to ASCII and parse cleanly
      assert.equal(normalizeLocaleDigits('૨૦૨૬-૧૨-૨૩', 'gu'), '2026-12-23');
      assert.equal(normalizeLocaleDigits('२०२६-१२-२३', 'hi'), '2026-12-23');

      const parsedGuDigits = parseDate('૨૦૨૬-૧૨-૨૩ ૧૪:૩૦', 'yyyy-MM-dd HH:mm', { locale: 'gu' });
      assert.equal(formatDate(parsedGuDigits, 'YYYY-MM-DD HH:mm'), '2026-12-23 14:30');

      const parsedHiDigits = parseDate('२०२६-१२-२३ १४:३०', 'yyyy-MM-dd HH:mm', { locale: 'hi' });
      assert.equal(formatDate(parsedHiDigits, 'YYYY-MM-DD HH:mm'), '2026-12-23 14:30');
    });

    it('handles Spanish (es) accented weekdays (sábado, sáb)', () => {
      const saturday = new Date(2026, 11, 26, 10, 15, 0); // Saturday
      const wide = formatDate(saturday, 'EEEE, dd MMMM yyyy HH:mm', { locale: 'es' });
      assert.ok(normalizeLocaleText(wide, 'es').includes('sábado'));
      assert.equal(
        parseDate(wide, 'EEEE, dd MMMM yyyy HH:mm', { locale: 'es' }).getTime(),
        saturday.getTime(),
      );

      const short = formatDate(saturday, 'EEE, dd MMM yyyy HH:mm', { locale: 'es' });
      assert.ok(normalizeLocaleText(short, 'es').includes('sáb'));
      assert.equal(
        parseDate(short, 'EEE, dd MMM yyyy HH:mm', { locale: 'es' }).getTime(),
        saturday.getTime(),
      );
    });

    it('handles ja-Hira and ja eras across all 5 widths (G through GGGGG) for BC (-43) and AD (2026)', () => {
      const bc = new Date(0);
      bc.setFullYear(-43, 0, 15);
      bc.setHours(0, 0, 0, 0);
      const ad = new Date(2026, 0, 15, 0, 0, 0, 0);

      for (const locale of ['ja-Hira', 'ja', 'en-US']) {
        for (const width of ['G', 'GG', 'GGG', 'GGGG', 'GGGGG']) {
          const pattern = `yyyy-MM-dd ${width}`;
          for (const sample of [bc, ad]) {
            const formatted = formatDate(sample, pattern, { locale });
            const parsed = parseDate(formatted, pattern, { locale });
            assert.equal(
              parsed.getTime(),
              sample.getTime(),
              `[${locale}] failed era ${width} round-trip: "${formatted}"`,
            );
          }
        }
      }

      // Also parses Hiragana era labels directly for ja-Hira (date-fns regression case)
      assert.equal(
        parseDate('0044-01-15 きげんぜん', 'yyyy-MM-dd GGGG', { locale: 'ja-Hira' }).getTime(),
        bc.getTime(),
      );
      assert.equal(
        parseDate('2026-01-15 せいれき', 'yyyy-MM-dd GGGG', { locale: 'ja-Hira' }).getTime(),
        ad.getTime(),
      );

      // Rejects non-existent year 0 BC
      assert.throws(
        () => parseDate('0000-01-15 BC', 'yyyy-MM-dd G', { locale: 'en-US' }),
        (err) => err instanceof DateParseError && err.code === 'INVALID_CALENDAR_DATE',
      );
    });

    it('handles Welsh (cy) BC era, French (fr/fr-CA) era, pt-BR Mon/Fri, Catalan (ca) AM/PM, Vietnamese (vi) LLLL Nov/Dec, Galician (gl) evening, and zh-CN morning/night', () => {
      const bc = new Date(0);
      bc.setFullYear(-43, 0, 15);
      bc.setHours(0, 0, 0, 0);

      for (const [locale, pattern] of [
        ['cy', 'yyyy-MM-dd GGGG'],
        ['fr', 'yyyy-MM-dd G'],
        ['fr-CA', 'yyyy-MM-dd G'],
      ]) {
        const formatted = formatDate(bc, pattern, { locale });
        assert.equal(parseDate(formatted, pattern, { locale }).getTime(), bc.getTime());
      }

      // pt-BR Monday & Friday
      for (const sample of [new Date(2026, 11, 21, 10, 0), new Date(2026, 11, 25, 10, 0)]) {
        const formatted = formatDate(sample, 'EEEE, dd MMMM yyyy HH:mm', { locale: 'pt-BR' });
        assert.equal(
          parseDate(formatted, 'EEEE, dd MMMM yyyy HH:mm', { locale: 'pt-BR' }).getTime(),
          sample.getTime(),
        );
      }

      // Catalan AM/PM (contains NBSP inside p. m.)
      const caEvening = new Date(2026, 5, 15, 19, 30, 0);
      const caFormatted = formatDate(caEvening, 'yyyy-MM-dd hh:mm a', { locale: 'ca' });
      assert.equal(
        parseDate(caFormatted, 'yyyy-MM-dd hh:mm a', { locale: 'ca' }).getTime(),
        caEvening.getTime(),
      );

      // Vietnamese LLLL November & December
      for (const sample of [new Date(2026, 10, 15, 10, 0), new Date(2026, 11, 15, 10, 0)]) {
        const formatted = formatDate(sample, 'dd LLLL yyyy HH:mm', { locale: 'vi' });
        assert.equal(
          parseDate(formatted, 'dd LLLL yyyy HH:mm', { locale: 'vi' }).getTime(),
          sample.getTime(),
        );
      }

      // Galician evening & zh-CN morning/night
      const glEvening = new Date(2026, 5, 15, 19, 30, 0);
      const glFormatted = formatDate(glEvening, 'yyyy-MM-dd hh:mm bbbb', { locale: 'gl' });
      assert.equal(
        parseDate(glFormatted, 'yyyy-MM-dd hh:mm bbbb', { locale: 'gl' }).getTime(),
        glEvening.getTime(),
      );

      for (const sample of [new Date(2026, 5, 15, 8, 30), new Date(2026, 5, 15, 22, 30)]) {
        const zhFormatted = formatDate(sample, 'yyyy-MM-dd hh:mm bbbb', { locale: 'zh-CN' });
        assert.equal(
          parseDate(zhFormatted, 'yyyy-MM-dd hh:mm bbbb', { locale: 'zh-CN' }).getTime(),
          sample.getTime(),
        );
      }
    });
  });

  describe('strict validators & typed DateParseError codes', () => {
    it('rejects invalid offsets (+24:00, +99:00, +05:60) and calendar rollovers (2026-02-29) in parseISOStrict', () => {
      for (const badOffset of [
        '2026-12-23T10:00:00+24:00',
        '2026-12-23T10:00:00-24:00',
        '2026-12-23T10:00:00+99:00',
        '2026-12-23T10:00:00+05:60',
      ]) {
        assert.throws(
          () => parseISOStrict(badOffset),
          (err) => err instanceof DateParseError && err.code === 'INVALID_OFFSET',
        );
      }

      for (const badDate of ['2026-02-29', '2026-02-30T10:00:00Z', '2026-04-31']) {
        assert.throws(
          () => parseISOStrict(badDate),
          (err) => err instanceof DateParseError && err.code === 'INVALID_CALENDAR_DATE',
        );
      }

      assert.equal(
        parseISOStrict('2026-12-22T12:45:29.123+05:30').toISOString(),
        '2026-12-22T07:15:29.123Z',
      );
      assert.equal(
        parseISOStrict('2024-02-29T00:00:00Z').toISOString(),
        '2024-02-29T00:00:00.000Z',
      );
      assert.equal(assertValidOffset('+05:30'), 330);
      assert.equal(assertValidOffset('-04:00'), -240);
      assert.equal(assertValidOffset('Z'), 0);
      assert.throws(
        () => assertNoCalendarRollover(2026, 2, 30),
        (err) => err instanceof DateParseError && err.code === 'INVALID_CALENDAR_DATE',
      );
    });

    it('rejects ISO week 53 in 2025 (52-week year) and accepts ISO week 53 in 2026 (53-week year)', () => {
      assert.equal(getISOWeeksInYear(2025), 52);
      assert.equal(getISOWeeksInYear(2026), 53);

      assert.throws(
        () => assertValidISOWeek(2025, 53),
        (err) => err instanceof DateParseError && err.code === 'INVALID_ISO_WEEK',
      );
      assert.throws(
        () => parseDate('2025-W53 Monday', 'yyyy-[W]W EEEE', { locale: 'en-US' }),
        (err) => err instanceof DateParseError && err.code === 'INVALID_ISO_WEEK',
      );

      assert.doesNotThrow(() => assertValidISOWeek(2026, 53));
      const week53 = parseDate('2026-W53 Thursday', 'yyyy-[W]W EEEE', { locale: 'en-US' });
      assert.equal(formatDate(week53, 'YYYY-MM-DD'), '2026-12-31');
    });

    it('fails immediately with INVALID_TIMEZONE for invalid IANA time zones', () => {
      assert.throws(
        () => assertValidTimeZone('Mars/Olympus'),
        (err) => err instanceof DateParseError && err.code === 'INVALID_TIMEZONE',
      );
      assert.throws(
        () => formatDate('2026-12-23T00:00:00Z', 'yyyy-MM-dd', { timeZone: 'Mars/Olympus' }),
        (err) => err instanceof DateParseError && err.code === 'INVALID_TIMEZONE',
      );
      assert.throws(
        () => parseDate('2026-12-23 10:00', 'yyyy-MM-dd HH:mm', { timeZone: 'Mars/Olympus' }),
        (err) => err instanceof DateParseError && err.code === 'INVALID_TIMEZONE',
      );
    });

    it('returns discriminated SafeParseResult via safeParseDate without throwing', () => {
      const okResult = safeParseDate('2026-12-23 14:30', 'yyyy-MM-dd HH:mm', { locale: 'en-US' });
      assert.equal(okResult.ok, true);
      if (okResult.ok) {
        assert.equal(formatDate(okResult.date, 'YYYY-MM-DD HH:mm'), '2026-12-23 14:30');
      }

      const errResult = safeParseDate('2025-W53 Monday', 'yyyy-[W]W EEEE');
      assert.equal(errResult.ok, false);
      if (!errResult.ok) {
        assert.ok(errResult.error instanceof DateParseError);
        assert.equal(errResult.error.code, 'INVALID_ISO_WEEK');
      }
    });
  });

  describe('locale helper utilities', () => {
    it('supports formatLocaleDate, getMonthNames, getWeekdayNames, getLocaleWeekStart, isValidLocale, and localized day/duration/timeOfDay', () => {
      assert.equal(isValidLocale('en-US'), true);
      assert.equal(isValidLocale('hi-IN'), true);
      assert.equal(isValidLocale('not_a_valid_locale_tag_12345'), false);
      assert.equal(isValidLocale(''), false);

      assert.equal(getMonthNames('en-US', 'long').length, 12);
      assert.equal(getMonthNames('en-US', 'short')[11], 'Dec');
      assert.equal(getWeekdayNames('en-US', 'long')[0], 'Sunday');
      assert.equal(getWeekdayNames('fr-FR', 'long').length, 7);

      assert.equal(getLocaleWeekStart('en-US'), 0);
      assert.equal(getLocaleWeekStart('fr-FR'), 1);
      assert.equal(getLocaleWeekStart('ar-SA'), 0);
      assert.equal(getLocaleWeekStart('ar-EG'), 6);

      const formattedRegion = formatLocaleDate('2026-12-23T07:15:00Z', 'en-US', {
        dateStyle: 'long',
        timeZone: 'UTC',
      });
      assert.ok(formattedRegion.includes('December') && formattedRegion.includes('2026'));

      assert.equal(normalizeLocaleText(day('2026-12-23', 'fr-FR'), 'fr-FR'), 'mercredi');
      assert.ok(
        formatInTimeZone('2026-12-23T07:15:00Z', 'IST', 'EEEE', { locale: 'hi-IN' }).length > 0,
      );
      assert.ok(formatDuration(93_784_000, { style: 'long', locale: 'fr-FR' }).length > 0);
      assert.ok(
        timeOfDay(new Date(2026, 11, 23, 18, 30), { hour12: true, locale: 'hi-IN' }).length > 0,
      );
    });
  });
});
