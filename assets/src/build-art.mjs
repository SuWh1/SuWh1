import { writeFileSync } from 'node:fs';

const DIR = new URL('../', import.meta.url);
const MONO = "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace";
const THEMES = {
  dark: { accent: '#8df688', mute: '#7d8590', line: '#21262d', bg: '#0d1117', border: '#21262d', chip: '#161b22', chipLine: '#30363d', text: '#e6edf3' },
  light: { accent: '#1a7f37', mute: '#59636e', line: '#d1d9e0' },
};
const LOADOUT = [
  ['LANGUAGES', ['Python', 'Go', 'TypeScript', 'C++']],
  ['AI & AGENTS', ['OpenAI SDK', 'Google ADK', 'LangGraph', 'RAG', 'Embeddings', 'Gemini', 'Veo 3.1']],
  ['ML & VISION', ['PyTorch', 'SDXL', 'LoRA', 'CLIP', 'LightGBM']],
  ['BACKEND', ['FastAPI', 'NestJS', 'Celery', 'BullMQ']],
  ['FRONTEND', ['React', 'Next.js', 'Vite', 'Tailwind', 'Zustand', 'TanStack', 'R3F']],
  ['DATABASES', ['PostgreSQL', 'Redis', 'pgvector']],
  ['CLOUD & DEVOPS', ['AWS', 'Azure', 'GCP', 'Docker', 'Nginx', 'GitHub Actions', 'DigitalOcean', 'CI/CD']],
];
const ROLES = [
  ['ESEP HOME', 'AI Engineer', 'May 2026 → now', 'WhatsApp agent with RAG cut manager messages per order from 7.2 to 1.8'],
  ['DATASCI', 'Software Engineer', 'Sep 2026 → now', 'Event platforms for DATATHON 2026 and DATA CHALLENGE 2026'],
  ['NFACTORIAL SCHOOL', 'Tech Mentor', 'May 2026 → now', '6 batches mentored, every student ships a full product'],
  ['ACM@NU', 'Software Engineer', 'Aug 2025 → Jul 2026', '6 event sites in three languages, 3,500+ registrations'],
];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const svg = (w, h, body) => '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" font-family="' + MONO + '">' + body + '</svg>\n';

function label(title, note, t) {
  const W = 838, H = 40, tw = title.length * 12 * 0.62 + title.length * 2.6;
  const nw = note.length * 11 * 0.61;
  return svg(W, H, '<rect x="2" y="15" width="7" height="7" fill="' + t.accent + '"/>' +
    '<text x="18" y="23" font-size="12" font-weight="600" letter-spacing="2.6" fill="' + t.accent + '">' + esc(title) + '</text>' +
    '<line x1="' + (30 + tw) + '" x2="' + (W - 16 - nw) + '" y1="19" y2="19" stroke="' + t.line + '"/>' +
    '<text x="' + (W - 2) + '" y="23" font-size="11" text-anchor="end" fill="' + t.mute + '">' + esc(note) + '</text>');
}

function roles(t) {
  const W = 838, rowH = 52, H = 16 + ROLES.length * rowH;
  let b = '<rect x=".5" y=".5" width="' + (W - 1) + '" height="' + (H - 1) + '" rx="8" fill="' + t.bg + '" stroke="' + t.border + '"/>';
  ROLES.forEach(([company, role, dates, detail], r) => {
    const y = 8 + r * rowH;
    if (r > 0) b += '<line x1="28" x2="' + (W - 28) + '" y1="' + y + '" y2="' + y + '" stroke="' + t.border + '"/>';
    b += '<text x="28" y="' + (y + 22) + '" font-size="12.5" font-weight="700" letter-spacing="1.2" fill="' + t.text + '">' + esc(company) +
      '<tspan dx="12" font-weight="400" letter-spacing="0" fill="' + t.accent + '">' + esc(role) + '</tspan></text>' +
      '<text x="' + (W - 28) + '" y="' + (y + 22) + '" font-size="11" text-anchor="end" fill="' + t.mute + '">' + esc(dates) + '</text>' +
      '<text x="28" y="' + (y + 42) + '" font-size="12" fill="' + t.mute + '">' + esc(detail) + '</text>';
  });
  return svg(W, H, b);
}

function loadout(t) {
  const W = 838, rowH = 38, H = 28 + LOADOUT.length * rowH, cw = 12 * 0.602;
  let b = '<rect x=".5" y=".5" width="' + (W - 1) + '" height="' + (H - 1) + '" rx="8" fill="' + t.bg + '" stroke="' + t.border + '"/>';
  LOADOUT.forEach(([cat, items], r) => {
    const y = 20 + r * rowH;
    b += '<text x="28" y="' + (y + 17) + '" font-size="11" letter-spacing="1.6" fill="' + t.mute + '">' + esc(cat) + '</text>';
    let x = 180;
    items.forEach(s => {
      const w = s.length * cw + 22;
      b += '<rect x="' + x + '" y="' + y + '" width="' + w.toFixed(1) + '" height="26" rx="5" fill="' + t.chip + '" stroke="' + t.chipLine + '"/>' +
        '<text x="' + (x + 11) + '" y="' + (y + 17.5) + '" font-size="12" fill="' + t.text + '">' + esc(s) + '</text>';
      x += w + 8;
    });
  });
  return svg(W, H, b);
}

const LABELS = { experience: ['EXPERIENCE', 'where I build'], podiums: ['PODIUMS', 'click a card to open the repo'], loadout: ['LOADOUT', 'what I ship with'] };
for (const [key, [title, note]] of Object.entries(LABELS)) {
  writeFileSync(new URL('label-' + key + '.svg', DIR), label(title, note, THEMES.dark));
  writeFileSync(new URL('label-' + key + '-light.svg', DIR), label(title, note, THEMES.light));
}
writeFileSync(new URL('loadout.svg', DIR), loadout(THEMES.dark));
writeFileSync(new URL('roles.svg', DIR), roles(THEMES.dark));
console.log('art built');
