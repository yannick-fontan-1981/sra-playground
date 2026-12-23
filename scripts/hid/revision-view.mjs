// Build one self-contained document. Each game decompresses on demand.
// No oracle, engine, network access or replay service is needed to read it.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const dir = process.argv[2],
  root = 'docs/hid/HID-13/';
mkdirSync(dir, { recursive: true });
const { summary, games } = JSON.parse(readFileSync(root + 'results.json'));
const { games: views, totals } = JSON.parse(readFileSync(root + 'views.json'));
const waves = JSON.parse(readFileSync(root + 'waves.json'));
const packets = JSON.parse(gunzipSync(readFileSync(root + 'frames.json.gz')));
const frames = {};
for (const f of packets) {
  const g = games.find((v) => v.code === f.code);
  assert(g);
  assert.equal(f.source, summary.source);
  assert.equal(f.hash, g.runs.full.hash);
  assert.equal(
    f.levels.reduce((n, l) => n + l.actions.length, 0),
    g.runs.full.steps,
  );
  frames[f.code] = gzipSync(JSON.stringify(f.levels), { level: 9 }).toString('base64');
}
assert.equal(Object.keys(frames).length, games.length);
const rows = [
  [
    'Jeu',
    'Collection',
    'Niveaux',
    'HID-12',
    'HID-13',
    'Gain',
    'Terminé',
    'Débloqué',
    'Niveaux atteints',
    'Rôles fixes',
    'Sans rappel',
    'Exclusion avant',
    'Exclusion après',
    'Gestes avant',
    'Gestes après',
    'Parcours modifié',
    'Décisions HID-13',
    'Désaccords',
    'Plans initiaux exacts',
    'Palette avant',
    'Palette après',
    'Miroir avant',
    'Miroir après',
    'Axes échangés avant',
    'Axes échangés après',
    'Gestes par niveau',
    'Budgets par niveau',
    'Empreinte des commandes et retours',
    'Version',
  ],
];
for (const g of games) {
  const { code, group, levels, runs: r } = g;
  const v = views.find((x) => x.code === code);
  rows.push([
    code,
    group,
    levels,
    r.base.won,
    r.full.won,
    r.full.won - r.base.won,
    Number(r.full.won === g.levels),
    Number(g.blocked && r.full.won > 0),
    r.full.reached,
    r.fixed.won,
    r.fresh.won,
    r.reference.won,
    r.outside.won,
    r.base.steps,
    r.full.steps,
    Number(r.base.hash !== r.full.hash),
    r.full.actions.length,
    r.full.actions.filter((a) => a.outcome === 'refuted').length,
    r.full.plans.filter((p) => p.matched && p.firstStep === 1).length,
    ...['palette', 'mirror', 'transpose'].flatMap((mode) => [v?.[mode].base, v?.[mode].full]),
    r.full.native.map((a) => a[0]).join(' | '),
    g.budgets.join(' | '),
    r.full.hash,
    summary.source,
  ]);
  g.refuted = r.full.actions.filter((a) => a.outcome === 'refuted').length;
  g.active = r.full.actions.length;
  for (const t of Object.values(r)) {
    delete t.actions;
    if (t !== r.full) delete t.plans;
  }
}
const html = readFileSync('scripts/hid/revision-view.html', 'utf8').replace('__DATA__', () =>
  JSON.stringify({ games, summary, views, totals, frames, waves }).replaceAll('<', '\\u003c'),
);
writeFileSync(join(dir, 'HID-13.html'), html);
const csv = (v) => (v == null ? '' : '"' + String(v).replaceAll('"', '""') + '"');
writeFileSync(
  join(dir, 'HID-13-137-jeux.csv'),
  '\ufeff' + rows.map((row) => row.map(csv).join(';')).join('\r\n') + '\r\n',
);
