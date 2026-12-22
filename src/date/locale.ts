import { getLocaleDictionary, isValidLocale } from './locale-cache.js';
import { parseDate } from './parse.js';
import type { DateInput, LocaleDateFormatOptions, LocaleNameStyle, WeekStartDay } from './types.js';
import { assertValidTimeZone } from './validators.js';

export { isValidLocale };

/**
 * Fallback first-day-of-week map for Node 20 runtimes where `Intl.Locale#getWeekInfo()`
 * is not yet available (Node 22+ uses `getWeekInfo()` natively).
 */
const SUNDAY_START_REGIONS = new Set([
  'US',
  'CA',
  'IN',
  'JP',
  'BR',
  'MX',
  'AU',
  'PH',
  'KR',
  'TW',
  'HK',
  'SG',
  'ZA',
  'IL',
  'TH',
  'ID',
  'CO',
  'PE',
  'VE',
  'SA',
  'AE',
]);

const SATURDAY_START_REGIONS = new Set([
  'EG',
  'IQ',
  'JO',
  'KW',
  'LY',
  'OM',
  'QA',
  'SY',
  'YE',
  'AF',
  'DZ',
  'BH',
  'DJ',
  'IR',
  'SD',
]);

interface IntlLocaleWithWeekInfo extends Intl.Locale {
  getWeekInfo?: () => { readonly firstDay: number };
  weekInfo?: { readonly firstDay: number };
}

/**
 * Formats a date using regional `Intl.DateTimeFormat` presets (`full`, `long`, `medium`, `short`).
 */
export function formatLocaleDate(
  date: DateInput = new Date(),
  locale = 'en-US',
  options: LocaleDateFormatOptions = {},
): string {
  const parsed = parseDate(date);
  const dict = getLocaleDictionary(locale);
  const intlOptions: Intl.DateTimeFormatOptions = {};

  if (options.dateStyle !== undefined) {
    intlOptions.dateStyle = options.dateStyle;
  } else if (options.timeStyle === undefined) {
    intlOptions.dateStyle = 'medium';
  }

  if (options.timeStyle !== undefined) {
    intlOptions.timeStyle = options.timeStyle;
  }

  if (options.timeZone !== undefined) {
    intlOptions.timeZone = assertValidTimeZone(options.timeZone);
  }

  return new Intl.DateTimeFormat(dict.locale, intlOptions).format(parsed);
}

/**
 * Returns all 12 localized month names (January through December) for `locale`.
 */
export function getMonthNames(
  locale = 'en-US',
  style: LocaleNameStyle = 'long',
): readonly string[] {
  const dict = getLocaleDictionary(locale);
  if (style === 'short') {
    return dict.months.short;
  }
  if (style === 'narrow') {
    return dict.months.narrow;
  }
  return dict.months.wide;
}

/**
 * Returns all 7 localized weekday names (Sunday through Saturday) for `locale`.
 */
export function getWeekdayNames(
  locale = 'en-US',
  style: LocaleNameStyle = 'long',
): readonly string[] {
  const dict = getLocaleDictionary(locale);
  if (style === 'short') {
    return dict.weekdays.short;
  }
  if (style === 'narrow') {
    return dict.weekdays.narrow;
  }
  return dict.weekdays.wide;
}

/**
 * Returns the conventional first day of the week (`0` = Sunday, `1` = Monday, `6` = Saturday)
 * for a BCP 47 locale tag.
 */
export function getLocaleWeekStart(locale = 'en-US'): WeekStartDay {
  const dict = getLocaleDictionary(locale);
  const intlLocale = new Intl.Locale(dict.locale) as IntlLocaleWithWeekInfo;
  const info =
    typeof intlLocale.getWeekInfo === 'function' ? intlLocale.getWeekInfo() : intlLocale.weekInfo;

  if (info !== undefined && typeof info.firstDay === 'number') {
    // Intl weekInfo uses ISO numbering: 1=Mon..6=Sat, 7=Sun -> map 7 -> 0
    return (info.firstDay % 7) as WeekStartDay;
  }

  const maximized = intlLocale.maximize();
  const region = maximized.region?.toUpperCase() ?? '';
  if (SATURDAY_START_REGIONS.has(region)) {
    return 6;
  }
  if (SUNDAY_START_REGIONS.has(region)) {
    return 0;
  }
  return 1;
}
