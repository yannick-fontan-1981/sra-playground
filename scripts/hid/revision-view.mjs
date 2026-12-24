// Build one self-contained document. Each game decompresses on demand.
// No oracle, engine, network access or replay service is needed to read it.
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
const dir = process.argv[2],
  root = 'docs/hid/HID-13/axes/';
mkdirSync(dir, { recursive: true });
const { summary, games } = JSON.parse(readFileSync(root + 'results.json'));
const { games: views, totals } = JSON.parse(readFileSync(root + 'views.json'));
const restricted = JSON.parse(readFileSync(root + 'restricted/results.json'));
assert.equal(restricted.source, summary.source);
assert.equal(restricted.games.length, games.length);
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
const labels = {
  native: 'Image native',
  palette: 'Palette permutée',
  mirror: 'Miroir gauche-droite',
  transpose: 'Axes échangés',
  vertical: 'Miroir haut-bas',
  halfturn: 'Demi-tour',
  clockwise: 'Quart de tour à droite',
  counterclockwise: 'Quart de tour à gauche',
  anti: 'Autre diagonale',
  combined: 'Quart de tour et palette',
};
const modes = totals.map((t) => t.mode);
const temp = mkdtempSync(join(tmpdir(), 'hid-view-'));
try {
  execFileSync('tar', ['-xzf', root + 'projections.tar.gz', '-C', temp]);
  for (const v of views)
    for (const mode of modes) {
      const name = mode + '-' + v.code;
      const file = join(temp, name + '.json.gz');
      const packet = JSON.parse(gunzipSync(readFileSync(file)));
      assert.equal(packet.code, v.code);
      assert.equal(packet.arm, mode);
      assert.equal(packet.source, summary.source);
      assert.equal(packet.hash, v[mode].fullHash);
      assert.equal(
        packet.levels.reduce((sum, l) => sum + l.actions.length, 0),
        v[mode].fullSteps,
      );
      frames[name] = gzipSync(JSON.stringify(packet.levels), { level: 9 }).toString('base64');
    }
} finally {
  rmSync(temp, { recursive: true, force: true });
}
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
    ...modes.flatMap((mode) => [
      labels[mode] + ' · témoin',
      labels[mode] + ' · HID-13',
      labels[mode] + ' · gestes',
      labels[mode] + ' · mêmes commandes que sur image native',
    ]),
    'Vague 7 · palette',
    'Vague 7 · miroir',
    'Vague 7 · axes échangés',
    'Restreint · niveaux témoin',
    'Restreint · niveaux HID-13',
    'Restreint · gestes témoin',
    'Restreint · gestes HID-13',
    'Restreint · arrêt HID-13',
    'Restreint · concordance avec le pilote complet',
    'Gestes par niveau',
    'Budgets par niveau',
    'Empreinte des commandes et retours',
    'Version',
  ],
];
for (const g of games) {
  const { code, group, levels, runs: r } = g;
  const v = views.find((x) => x.code === code);
  const pair = restricted.games.find((x) => x.code === code);
  assert.equal(pair.full.exact, r.full.hash === pair.full.hash);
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
    ...modes.flatMap((mode) => [
      v?.[mode].base,
      v?.[mode].full,
      v?.[mode].fullSteps,
      v ? Number(v[mode].sameActions) : null,
    ]),
    ...['palette', 'mirror', 'transpose'].map((mode) => v?.[mode].initial),
    pair.base.won,
    pair.full.won,
    pair.base.steps,
    pair.full.steps,
    pair.full.reason === 'abstain' ? 'Abstention' : pair.full.state,
    !pair.full.steps
      ? 'Aucun geste'
      : pair.full.exact
        ? 'Identique'
        : pair.full.prefix
          ? 'Début identique'
          : 'Différent',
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
const html = readFileSync('scripts/hid/revision-view.html', 'utf8')
  .replaceAll('\r\n', '\n')
  .replace('__DATA__', () =>
    JSON.stringify({ games, summary, views, totals, frames, waves, labels, restricted }).replaceAll(
      '<',
      '\\u003c',
    ),
  );
writeFileSync(join(dir, 'HID-13.html'), html);
const csv = (v) => (v == null ? '' : '"' + String(v).replaceAll('"', '""') + '"');
writeFileSync(
  join(dir, 'HID-13-137-jeux.csv'),
  '\ufeff' + rows.map((row) => row.map(csv).join(';')).join('\r\n') + '\r\n',
);
