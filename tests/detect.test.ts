import test from 'node:test';
import assert from 'node:assert/strict';

import { detectLine, detectText, formatScripts } from '../src/detect.ts';

test('latin text has one script', () => {
  const report = detectLine('Hello prompt');
  assert.equal(report.totalLetters, 11);
  assert.equal(report.dominant, 'Latin');
  assert.equal(report.dominantRatio, 1);
  assert.equal(report.mixed, false);
});

test('mixed latin and han is flagged', () => {
  const report = detectLine('Hello 世界');
  assert.equal(report.totalLetters, 7);
  assert.equal(report.dominant, 'Latin');
  assert.ok(report.dominantRatio > 0.7);
  assert.equal(report.mixed, true);
});

test('min ratio controls the mixed decision', () => {
  const report = detectLine('Hello 世界', 0.3);
  assert.equal(report.mixed, false);
});

test('punctuation and digits are ignored', () => {
  const report = detectLine('123, --- !');
  assert.equal(report.totalLetters, 0);
  assert.equal(report.dominant, null);
  assert.equal(report.shares.length, 0);
});

test('detectText keeps line numbers', () => {
  const reports = detectText('plain\nこんにちは world\n');
  assert.equal(reports.length, 3);
  assert.equal(reports[1].lineNumber, 2);
  assert.equal(reports[1].mixed, true);
  assert.equal(reports[2].lineNumber, 3);
});

test('formatScripts lists counts in order', () => {
  const report = detectLine('Hello 世界');
  assert.equal(formatScripts(report), 'Latin:5 Han:2');
});
