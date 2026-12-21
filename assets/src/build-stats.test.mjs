import { test } from 'node:test';
import assert from 'node:assert/strict';
import { statsSvg } from './build-stats.mjs';

const lc = { all: 1055, easy: 400, medium: 520, hard: 135 };
const gh = { total: 2329, active: 190, days: 366 };

test('should print the solved and contribution totals with thousands separators', () => {
  const svg = statsSvg(lc, gh);
  assert.match(svg, />1,055</);
  assert.match(svg, />2,329</);
});

test('should fill every leetcode meter cell even when the difficulty shares round down', () => {
  const svg = statsSvg({ all: 100, easy: 32, medium: 32, hard: 36 }, gh);
  const leetcodeCells = [...svg.matchAll(/<rect x="([\d.]+)" y="76"/g)].filter(m => Number(m[1]) < 280);
  assert.equal(leetcodeCells.length, 20);
});
