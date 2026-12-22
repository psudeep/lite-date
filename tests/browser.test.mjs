import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { URL } from 'node:url';
import vm from 'node:vm';

describe('lite-date (Browser IIFE / CDN bundle)', () => {
  it('runs cleanly in an isolated browser-like global without Node APIs and exposes window.litedate', () => {
    const bundleCode = readFileSync(
      new URL('../lib/browser/lite-date.min.js', import.meta.url),
      'utf8',
    );

    const sandbox = {
      Date,
      Intl,
      Math,
      Number,
      String,
      Array,
      Object,
      Map,
      Set,
      RegExp,
      Error,
      TypeError,
      RangeError,
    };
    sandbox.window = sandbox;
    sandbox.globalThis = sandbox;

    vm.runInNewContext(bundleCode, sandbox);

    const api = sandbox.litedate;
    assert.ok(api && typeof api === 'object');
    assert.equal(typeof api.formatDate, 'function');
    assert.equal(typeof api.parseDate, 'function');
    assert.equal(typeof api.formatLocaleDate, 'function');
    assert.equal(typeof api.utcToIST, 'function');
    assert.equal(typeof api.dateToEpoch, 'function');

    // French (Canada) fr-CA: verifies no erroneous "17e" suffix
    const sample = new Date(2023, 4, 17, 12, 33, 57);
    assert.equal(api.formatDate(sample, 'MMM DD YY', { locale: 'fr-CA' }), 'mai 17 23');
    assert.equal(api.formatDate(sample, 'DD MMMM YYYY', { locale: 'fr-CA' }), '17 mai 2023');
    assert.equal(api.formatLocaleDate(sample, 'fr-CA', { dateStyle: 'long' }), '17 mai 2023');

    // Japanese Hiragana (ja-Hira) BC/AD era round-trip
    const bc = new Date(0);
    bc.setFullYear(-43, 0, 15);
    bc.setHours(0, 0, 0, 0);
    const formattedBc = api.formatDate(bc, 'yyyy-MM-dd GGGG', { locale: 'ja-Hira' });
    assert.equal(
      api.parseDate(formattedBc, 'yyyy-MM-dd GGGG', { locale: 'ja-Hira' }).getTime(),
      bc.getTime(),
    );
    assert.equal(
      api.parseDate('0044-01-15 きげんぜん', 'yyyy-MM-dd GGGG', { locale: 'ja-Hira' }).getTime(),
      bc.getTime(),
    );

    // Round-trip + timezone + epoch + strict ISO in browser global
    const formattedTr = api.formatDate(
      new Date(2026, 5, 15, 12, 0, 0),
      'EEEE, MMMM dd, yyyy hh:mm bbbb',
      {
        locale: 'tr',
      },
    );
    assert.equal(
      api.parseDate(formattedTr, 'EEEE, MMMM dd, yyyy hh:mm bbbb', { locale: 'tr' }).getHours(),
      12,
    );
    assert.equal(api.utcToIST('2026-12-22 07:15:29'), '2026-12-22T12:45:29.000+05:30');
    assert.equal(api.dateToEpoch('2026-12-22T07:15:29Z'), 1797923729);
    assert.throws(
      () => api.parseISOStrict('2026-12-23T10:00:00+24:00'),
      (err) => err instanceof api.DateParseError && err.code === 'INVALID_OFFSET',
    );
  });
});
