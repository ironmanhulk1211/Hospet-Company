import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { translations } from '../src/translations.js';

test('all visible and dynamic messages are available in each language', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const htmlKeys = [...html.matchAll(/data-i18n(?:-aria|-placeholder|-alt)?="([^"]+)"/g)].map((match) => match[1]);
  const dynamicKeys = ['pageTitle', 'phoneUnavailable', 'notAvailable', 'paymentUnavailable', 'paymentError', 'copied', 'copyFailed',
    'bookingCopied', 'bookingCopyFailed', 'requiredBookingDetails', 'invalidBookingPhone', 'invalidBookingReference'];
  const expectedKeys = new Set([...htmlKeys, ...dynamicKeys]);
  for (const language of ['en', 'hi', 'kn']) {
    for (const key of expectedKeys) {
      assert.equal(typeof translations[language][key], 'string', `${language}: ${key}`);
      assert.ok(translations[language][key].trim(), `${language}: ${key} is empty`);
    }
  }
});
