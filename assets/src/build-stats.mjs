import { writeFileSync } from 'node:fs';

const OUT = new URL('../stats.svg', import.meta.url);
const MONO = "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace";
const C = { bg: '#0d1117', border: '#21262d', text: '#e6edf3', mute: '#7d8590', off: '#1d3f33', easy: '#3f8a5c', medium: '#8df688', hard: '#f650bd', bone: '#eaf0ec' };
const PODIUMS = [1, 1, 2, 2, 3];
const TIMEOUT_MS = 10000;

// dauren.dev already proxies both; LeetCode may refuse GitHub's own runners
async function site(path) {
  const res = await fetch('https://www.dauren.dev/api/' + path, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(path + ' responded ' + res.status);
  return res.json();
}

async function leetcode() {
  const { solved } = await site('leetcode');
  if (!(solved?.all > 0)) throw new Error('leetcode: no solved counts');
  return solved;
}

async function github() {
  const { total, activeDays, calendar } = await site('github');
  const days = Object.keys(calendar ?? {}).length;
  if (days < 300) throw new Error('github: only ' + days + ' days');
  return { total, active: activeDays, days };
}

const fmt = n => n.toLocaleString('en-US');
const T = (x, y, s, size, fill, extra = '') => '<text x="' + x + '" y="' + y + '" font-size="' + size + '" fill="' + fill + '"' + extra + '>' + s + '</text>';

export function statsSvg(lc, gh) {
  const W = 838, H = 116, colW = (W - 56) / 3, CELLS = 20, cw = 9, gap = 3;
  const cells = (x, colors) => colors.map((col, i) => '<rect x="' + (x + i * (cw + gap)) + '" y="76" width="' + cw + '" height="' + cw + '" fill="' + col + '"/>').join('');
  const split = ['easy', 'medium', 'hard'].flatMap(k => Array(Math.round((lc[k] / lc.all) * CELLS)).fill(C[k])).slice(0, CELLS);
  while (split.length < CELLS) split.push(C.medium);
  const activeCells = Math.round((gh.active / gh.days) * CELLS);
  const cols = [
    ['LEETCODE SOLVED', fmt(lc.all), split, 'easy ' + lc.easy + ' · medium ' + lc.medium + ' · hard ' + lc.hard],
    ['CONTRIBUTIONS · 12 MONTHS', fmt(gh.total), Array.from({ length: CELLS }, (_, i) => (i < activeCells ? C.medium : C.off)), 'active on ' + gh.active + ' of ' + gh.days + ' days'],
    ['HACKATHON PODIUMS', String(PODIUMS.length), PODIUMS.flatMap(r => Array(4).fill(r === 1 ? C.medium : r === 2 ? C.bone : C.hard)), '2 × 1st · 2 × 2nd · 1 × 3rd'],
  ];
  let body = '';
  cols.forEach(([label, value, colors, sub], i) => {
    const x = 28 + i * colW;
    body += T(x, 32, label, 11, C.mute, ' letter-spacing="1.6"') + T(x, 64, value, 24, C.text, ' font-weight="600"') + cells(x, colors) + T(x, 104, sub, 11, C.mute);
  });
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" font-family="' + MONO + '"><rect x=".5" y=".5" width="' + (W - 1) + '" height="' + (H - 1) + '" rx="8" fill="' + C.bg + '" stroke="' + C.border + '"/>' + body + '</svg>\n';
}

if (import.meta.url === 'file://' + process.argv[1]) {
  const [lc, gh] = await Promise.all([leetcode(), github()]);
  writeFileSync(OUT, statsSvg(lc, gh));
  console.log('stats', lc.all, gh.total, gh.active + '/' + gh.days);
}
