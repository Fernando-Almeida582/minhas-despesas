import assert from 'node:assert/strict';
import { test } from 'node:test';
import { initialTheme } from '../src/theme.js';

test('prefere o tema salvo e usa o tema do sistema sem preferência válida', () => {
  assert.equal(initialTheme('light', true), 'light');
  assert.equal(initialTheme('dark', false), 'dark');
  assert.equal(initialTheme(null, true), 'dark');
  assert.equal(initialTheme('unknown', false), 'light');
});
