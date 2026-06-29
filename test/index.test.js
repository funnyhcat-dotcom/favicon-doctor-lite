import test from 'node:test';
import assert from 'node:assert/strict';
import { parseIconTags, auditFavicons, formatReport } from '../src/index.js';

test('parses icon tags', () => {
  const parsed = parseIconTags('<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="manifest" href="/site.webmanifest"><meta name="theme-color" content="#fff">');
  assert.equal(parsed.icons.length, 1);
  assert.equal(parsed.manifest, '/site.webmanifest');
  assert.equal(parsed.themeColor, '#fff');
});

test('good setup has no findings', () => {
  const html = '<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple.png" sizes="180x180"><link rel="manifest" href="/site.webmanifest"><meta name="theme-color" content="#fff">';
  const report = auditFavicons(html);
  assert.equal(report.summary.errors, 0);
  assert.equal(report.summary.warnings, 0);
});

test('bad setup reports common issues', () => {
  const report = auditFavicons('<link rel="icon" href="favicon.png" type="image/png">');
  assert.ok(report.findings.some(f => f.code === 'missing_apple_touch_icon'));
  assert.ok(report.findings.some(f => f.code === 'missing_manifest'));
  assert.ok(report.findings.some(f => f.code === 'missing_theme_color'));
  assert.ok(report.findings.some(f => f.code === 'png_missing_sizes'));
});

test('formats text json markdown', () => {
  const report = auditFavicons('');
  assert.match(formatReport(report, 'text'), /Favicon Doctor/);
  assert.match(formatReport(report, 'markdown'), /Doctor Report/);
  assert.doesNotThrow(() => JSON.parse(formatReport(report, 'json')));
});
