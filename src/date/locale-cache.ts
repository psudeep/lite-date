import { DateParseError } from './errors.js';

const MAX_CACHED_LOCALES = 64;

const BIDI_AND_SPACE_REGEX = /[\u200E\u200F\u202A-\u202E\u2066-\u2069\u00A0\u202F]/g;

/**
 * Common non-ASCII decimal numeral block zero code points (Arabic-Indic, Extended Arabic-Indic,
 * Devanagari, Gujarati, Odia, Bengali, Tamil, Thai) for universal digit normalization.
 */
const DECIMAL_ZERO_CODE_POINTS: readonly number[] = [
  0x0660, // Arabic-Indic (ar-SA)
  0x06f0, // Extended Arabic-Indic / Persian / Central Kurdish (ckb)
  0x0966, // Devanagari (hi)
  0x09e6, // Bengali
  0x0ae6, // Gujarati (gu)
  0x0b66, // Odia (or)
  0x0be6, // Tamil
  0x0e50, // Thai
];

export interface LookupEntry<T> {
  readonly normalized: string;
  readonly value: T;
}

export interface DayPeriodTable {
  readonly atZeroMinute: readonly string[]; // 24 entries (0..23 at :00)
  readonly atNonZeroMinute: readonly string[]; // 24 entries (0..23 at :30)
  readonly lookup: readonly LookupEntry<readonly number[]>[];
}

export interface EraStyleTable {
  readonly bc: string;
  readonly ad: string;
  readonly lookup: readonly LookupEntry<'bc' | 'ad'>[];
}

export interface LocaleDictionary {
  readonly locale: string;
  readonly months: {
    readonly wide: readonly string[];
    readonly short: readonly string[];
    readonly narrow: readonly string[];
    readonly wideLookup: readonly LookupEntry<number>[];
    readonly shortLookup: readonly LookupEntry<number>[];
    readonly narrowLookup: readonly LookupEntry<number>[];
  };
  readonly weekdays: {
    readonly wide: readonly string[];
    readonly short: readonly string[];
    readonly narrow: readonly string[];
    readonly wideLookup: readonly LookupEntry<number>[];
    readonly shortLookup: readonly LookupEntry<number>[];
    readonly narrowLookup: readonly LookupEntry<number>[];
  };
  readonly eras: {
    readonly narrow: EraStyleTable;
    readonly short: EraStyleTable;
    readonly long: EraStyleTable;
  };
  readonly meridiem: {
    readonly am: string;
    readonly pm: string;
    readonly lookup: readonly LookupEntry<'am' | 'pm'>[];
  };
  readonly dayPeriods: {
    readonly short: DayPeriodTable;
    readonly long: DayPeriodTable;
  };
  readonly digitMap: ReadonlyMap<string, string>;
}

const localeCache = new Map<string, LocaleDictionary>();

/**
 * Normalizes text for locale-safe matching without regex `/i` or plain `.toLowerCase()`.
 * Applies Unicode NFC normalization, removes invisible BiDi control marks, normalizes
 * non-breaking spaces to ASCII space, and lowercases with `.toLocaleLowerCase(locale)`.
 */
export function normalizeLocaleText(text: string, locale: string): string {
  return text
    .normalize('NFC')
    .replace(BIDI_AND_SPACE_REGEX, (ch) => (ch === '\u00A0' || ch === '\u202F' ? ' ' : ''))
    .toLocaleLowerCase(locale);
}

/**
 * Validates whether a BCP 47 locale string is recognized by the runtime's `Intl` engine.
 * Never throws.
 */
export function isValidLocale(locale: unknown): locale is string {
  if (typeof locale !== 'string' || locale.trim().length === 0) {
    return false;
  }
  try {
    Intl.getCanonicalLocales(locale.trim());
    return true;
  } catch {
    return false;
  }
}

function canonicalizeLocale(locale: string): string {
  if (typeof locale !== 'string' || locale.trim().length === 0) {
    throw new DateParseError('INVALID_FORMAT', 'Expected "locale" to be a non-empty BCP 47 tag.', {
      locale,
    });
  }
  try {
    const canonical = Intl.getCanonicalLocales(locale.trim())[0];
    if (canonical === undefined) {
      throw new DateParseError('INVALID_FORMAT', `Invalid locale tag: "${locale}".`, { locale });
    }
    return canonical;
  } catch (err) {
    if (err instanceof DateParseError) {
      throw err;
    }
    throw new DateParseError('INVALID_FORMAT', `Invalid locale tag: "${locale}".`, { locale });
  }
}

function sortLongestFirst<T>(entries: LookupEntry<T>[]): readonly LookupEntry<T>[] {
  return entries.sort((a, b) => b.normalized.length - a.normalized.length);
}

function buildIndexedLookup(
  primary: readonly string[],
  secondary: readonly string[],
  locale: string,
): readonly LookupEntry<number>[] {
  const seen = new Map<string, number>();
  for (let i = 0; i < primary.length; i += 1) {
    const label = primary[i];
    if (label !== undefined) {
      const norm = normalizeLocaleText(label, locale);
      if (norm.length > 0 && !seen.has(norm)) {
        seen.set(norm, i);
      }
    }
  }
  for (let i = 0; i < secondary.length; i += 1) {
    const label = secondary[i];
    if (label !== undefined) {
      const norm = normalizeLocaleText(label, locale);
      if (norm.length > 0 && !seen.has(norm)) {
        seen.set(norm, i);
      }
    }
  }
  const entries: LookupEntry<number>[] = [];
  for (const [normalized, value] of seen.entries()) {
    entries.push({ normalized, value });
  }
  return sortLongestFirst(entries);
}

function extractMonthStyle(
  locale: string,
  style: 'long' | 'short' | 'narrow',
): {
  readonly labels: readonly string[];
  readonly lookup: readonly LookupEntry<number>[];
} {
  const standaloneFmt = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', month: style });
  const contextFmt = new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    day: 'numeric',
    month: style,
  });

  const labels: string[] = [];
  const contextLabels: string[] = [];

  for (let monthIndex = 0; monthIndex < 12; monthIndex += 1) {
    const sample = new Date(Date.UTC(2026, monthIndex, 15, 12, 0, 0));
    const standalone =
      standaloneFmt.formatToParts(sample).find((p) => p.type === 'month')?.value ??
      standaloneFmt.format(sample);
    const contextual =
      contextFmt.formatToParts(sample).find((p) => p.type === 'month')?.value ?? standalone;
    labels.push(standalone);
    contextLabels.push(contextual);
  }

  return {
    labels,
    lookup: buildIndexedLookup(labels, contextLabels, locale),
  };
}

function extractWeekdayStyle(
  locale: string,
  style: 'long' | 'short' | 'narrow',
): {
  readonly labels: readonly string[];
  readonly lookup: readonly LookupEntry<number>[];
} {
  const fmt = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', weekday: style });
  const labels: string[] = [];
  // 2026-01-04 is Sunday (0) .. 2026-01-10 is Saturday (6)
  for (let weekday = 0; weekday < 7; weekday += 1) {
    const sample = new Date(Date.UTC(2026, 0, 4 + weekday, 12, 0, 0));
    const label =
      fmt.formatToParts(sample).find((p) => p.type === 'weekday')?.value ?? fmt.format(sample);
    labels.push(label);
  }

  return {
    labels,
    lookup: buildIndexedLookup(labels, [], locale),
  };
}

function extractEraStyle(locale: string, style: 'narrow' | 'short' | 'long'): EraStyleTable {
  const fmt = new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    year: 'numeric',
    era: style,
  });

  const bcSample = new Date(0);
  bcSample.setUTCFullYear(-43, 0, 15);
  const adSample = new Date(Date.UTC(2026, 0, 15));

  const bc = fmt.formatToParts(bcSample).find((p) => p.type === 'era')?.value ?? 'BC';
  const ad = fmt.formatToParts(adSample).find((p) => p.type === 'era')?.value ?? 'AD';

  const seen = new Map<string, 'bc' | 'ad'>();
  const addAlias = (raw: string, value: 'bc' | 'ad'): void => {
    const norm = normalizeLocaleText(raw, locale);
    if (norm.length > 0 && !seen.has(norm)) {
      seen.set(norm, value);
    }
  };

  addAlias(bc, 'bc');
  addAlias(ad, 'ad');

  // Accept Hiragana era labels for ja-Hira in addition to ICU's canonical output
  if (locale.toLowerCase().startsWith('ja-hira')) {
    addAlias('きげんぜん', 'bc');
    addAlias('せいれき', 'ad');
  }

  const entries: LookupEntry<'bc' | 'ad'>[] = [];
  for (const [normalized, value] of seen.entries()) {
    entries.push({ normalized, value });
  }
  return { bc, ad, lookup: sortLongestFirst(entries) };
}

function extractMeridiem(locale: string): {
  readonly am: string;
  readonly pm: string;
  readonly lookup: readonly LookupEntry<'am' | 'pm'>[];
} {
  const fmt = new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    hour: 'numeric',
    hour12: true,
  });

  const amSample = new Date(Date.UTC(2026, 0, 1, 1, 0, 0));
  const pmSample = new Date(Date.UTC(2026, 0, 1, 13, 0, 0));

  const am = fmt.formatToParts(amSample).find((p) => p.type === 'dayPeriod')?.value ?? 'AM';
  const pm = fmt.formatToParts(pmSample).find((p) => p.type === 'dayPeriod')?.value ?? 'PM';

  const seen = new Map<string, 'am' | 'pm'>();
  const addEntry = (raw: string, value: 'am' | 'pm'): void => {
    const norm = normalizeLocaleText(raw, locale);
    if (norm.length > 0 && !seen.has(norm)) {
      seen.set(norm, value);
    }
  };

  addEntry(am, 'am');
  addEntry(pm, 'pm');
  addEntry('am', 'am');
  addEntry('pm', 'pm');

  const entries: LookupEntry<'am' | 'pm'>[] = [];
  for (const [normalized, value] of seen.entries()) {
    entries.push({ normalized, value });
  }
  return { am, pm, lookup: sortLongestFirst(entries) };
}

function extractDayPeriods(locale: string, style: 'short' | 'long'): DayPeriodTable {
  const fmt = new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    hour: 'numeric',
    minute: '2-digit',
    dayPeriod: style,
    hourCycle: 'h12',
  });

  const atZeroMinute: string[] = [];
  const atNonZeroMinute: string[] = [];
  const labelToHours = new Map<string, Set<number>>();

  const register = (raw: string, hour: number): void => {
    const norm = normalizeLocaleText(raw, locale);
    if (norm.length === 0) {
      return;
    }
    const existing = labelToHours.get(norm);
    if (existing !== undefined) {
      existing.add(hour);
    } else {
      labelToHours.set(norm, new Set([hour]));
    }
  };

  for (let hour = 0; hour < 24; hour += 1) {
    const zeroSample = new Date(Date.UTC(2026, 0, 1, hour, 0, 0));
    const nonZeroSample = new Date(Date.UTC(2026, 0, 1, hour, 30, 0));

    const zeroLabel =
      fmt.formatToParts(zeroSample).find((p) => p.type === 'dayPeriod')?.value ?? '';
    const nonZeroLabel =
      fmt.formatToParts(nonZeroSample).find((p) => p.type === 'dayPeriod')?.value ?? zeroLabel;

    atZeroMinute.push(zeroLabel);
    atNonZeroMinute.push(nonZeroLabel);

    register(zeroLabel, hour);
    register(nonZeroLabel, hour);
  }

  const entries: LookupEntry<readonly number[]>[] = [];
  for (const [normalized, hoursSet] of labelToHours.entries()) {
    entries.push({ normalized, value: Array.from(hoursSet) });
  }

  return {
    atZeroMinute,
    atNonZeroMinute,
    lookup: sortLongestFirst(entries),
  };
}

function buildDigitMap(locale: string): ReadonlyMap<string, string> {
  const map = new Map<string, string>();
  const nf = new Intl.NumberFormat(locale, { useGrouping: false });
  for (let d = 0; d <= 9; d += 1) {
    const formatted = nf.format(d);
    if (formatted !== String(d)) {
      map.set(formatted, String(d));
    }
  }
  for (const zeroCodePoint of DECIMAL_ZERO_CODE_POINTS) {
    for (let d = 0; d <= 9; d += 1) {
      map.set(String.fromCodePoint(zeroCodePoint + d), String(d));
    }
  }
  return map;
}

/**
 * Converts localized decimal digits (e.g. Gujarati, Devanagari, Odia, Arabic-Indic)
 * into ASCII `'0'`–`'9'` using the locale's cached digit map.
 */
export function normalizeLocaleDigits(text: string, locale: string): string {
  const { digitMap } = getLocaleDictionary(locale);
  let result = '';
  for (const ch of text) {
    result += digitMap.get(ch) ?? ch;
  }
  return result;
}

/**
 * Lazily builds and caches the full `Intl` dictionary for a BCP 47 locale tag
 * using a bounded LRU cache (`MAX_CACHED_LOCALES = 64`).
 */
export function getLocaleDictionary(locale: string): LocaleDictionary {
  const canonical = canonicalizeLocale(locale);
  const cached = localeCache.get(canonical);
  if (cached !== undefined) {
    // Refresh LRU recency
    localeCache.delete(canonical);
    localeCache.set(canonical, cached);
    return cached;
  }

  const wideMonths = extractMonthStyle(canonical, 'long');
  const shortMonths = extractMonthStyle(canonical, 'short');
  const narrowMonths = extractMonthStyle(canonical, 'narrow');

  const wideWeekdays = extractWeekdayStyle(canonical, 'long');
  const shortWeekdays = extractWeekdayStyle(canonical, 'short');
  const narrowWeekdays = extractWeekdayStyle(canonical, 'narrow');

  const narrowEras = extractEraStyle(canonical, 'narrow');
  const shortEras = extractEraStyle(canonical, 'short');
  const longEras = extractEraStyle(canonical, 'long');

  const meridiem = extractMeridiem(canonical);
  const shortDayPeriods = extractDayPeriods(canonical, 'short');
  const longDayPeriods = extractDayPeriods(canonical, 'long');
  const digitMap = buildDigitMap(canonical);

  const dictionary: LocaleDictionary = {
    locale: canonical,
    months: {
      wide: wideMonths.labels,
      short: shortMonths.labels,
      narrow: narrowMonths.labels,
      wideLookup: wideMonths.lookup,
      shortLookup: shortMonths.lookup,
      narrowLookup: narrowMonths.lookup,
    },
    weekdays: {
      wide: wideWeekdays.labels,
      short: shortWeekdays.labels,
      narrow: narrowWeekdays.labels,
      wideLookup: wideWeekdays.lookup,
      shortLookup: shortWeekdays.lookup,
      narrowLookup: narrowWeekdays.lookup,
    },
    eras: {
      narrow: narrowEras,
      short: shortEras,
      long: longEras,
    },
    meridiem,
    dayPeriods: {
      short: shortDayPeriods,
      long: longDayPeriods,
    },
    digitMap,
  };

  if (localeCache.size >= MAX_CACHED_LOCALES) {
    const oldestKey = localeCache.keys().next().value;
    if (oldestKey !== undefined) {
      localeCache.delete(oldestKey);
    }
  }
  localeCache.set(canonical, dictionary);
  return dictionary;
}
