import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const base = (name) => new URL(name, import.meta.url);
const read = (p) => JSON.parse(readFileSync(p));
const d = read(base('../rs08d/resultat.json')),
  k = read(base('../rs08k/resultat.json'));
const root = process.argv[2];
assert.ok(root);
const results = [];
for (const code of ['SS10', 'SS13', 'SS15']) {
  const old = code === 'SS10' ? d.games.find((g) => g.code === code) : k.find((g) => g.code === code);
  const prefix = code === 'SS10' ? '08D' : '08K/start';
  const lines = (dir, ext = '') =>
    readFileSync(join(root, dir, code + '.actions' + ext), 'utf8')
      .trim()
      .split(/\r?\n/)
      .map(JSON.parse);
  const r = read(join(root, '08O/start', code + '-active.json'));
  const prev = lines(prefix),
    events = lines('08O/start');
  assert.deepEqual(events, r.audit.events);
  assert.equal(r.revision, '1364b0457b15a6b5d5afcefc37ba0ed428728773');
  assert.equal(r.mode, 'active');
  assert.equal(r.workers, 1);
  assert.equal(r.target, code === 'SS10' ? 2 : 4);
  assert.equal(r.cap, old.cap);
  assert.equal(r.credit, r.levels.filter((l) => l.won).length);
  assert.equal(r.levels.length, r.target);
  const levels = r.levels.map((l, i) => {
    const before = old.levels[i];
    for (const key of ['level', 'won', 'trace', 'tickets', 'actions', 'undo', 'reset'])
      assert.equal(l[key], before[key], code + '/' + l.level + '/' + key);
    const e = events.filter((t) => t.level === i + 1);
    assert.equal(e.length, l.actions);
    const a = prev.filter((t) => t.level === i + 1);
    assert.equal(a.length, e.length);
    for (const [n, t] of e.entries()) {
      for (const key of ['ref', 'digest', 'action', 'index', 'plan']) assert.deepEqual(t[key], a[n][key]);
      assert.ok(t.plan && t.digest && t.index < 16);
      if (t.index) {
        assert.equal(e[n - 1].index + 1, t.index);
        assert.equal(e[n - 1].plan, t.plan);
      }
    }
    return { ...l, continued: e.filter((t) => t.index).length };
  });
  results.push({
    code,
    revision: r.revision,
    baseline: old.revision ?? d.revision,
    credit: r.credit,
    cap: r.cap,
    reason: r.reason,
    levels,
  });
}
// Screen-derived topology at the first failed proposal. No solution reads this diagnostic.
const proposals = readFileSync(join(root, '08O/start/SS15.actions.joint'), 'utf8')
  .trim()
  .split(/\r?\n/)
  .map(JSON.parse);
const last = proposals.at(-1);
const { position, gates, floor, water, shape } = last.study;
const next = gates[1].group;
const pending = next.sites.filter(
  (c) => !position.state.actors.includes(c) && !position.state.loads.includes(c),
);
assert.equal(pending.length, 1);
const site = pending[0];
assert.ok(next.live.every((rule) => rule.sites.includes(site) && rule.sites.length === rule.count));
const neighbours = [-64, 64, -1, 1].map((d) => d + site);
assert.ok(neighbours.every((c) => !floor.includes(c) && !water.includes(c)));
const tile = (c) =>
  Array.from(
    { length: shape.pitch ** 2 },
    (_, i) =>
      last.rows[shape.phase[1] + (c >> 6) * shape.pitch + Math.floor(i / shape.pitch)][
        shape.phase[0] + (c % 64) * shape.pitch + (i % shape.pitch)
      ],
  );
const evidence = {
  source: last.o.observation_ref,
  site,
  live: next.live,
  neighbours: neighbours.map((c) => ({ cell: c, pixels: tile(c) })),
};
assert.equal(evidence.neighbours.filter((t) => t.pixels.every((x) => x === shape.backing)).length, 3);
writeFileSync(base('frontiere.json'), JSON.stringify(evidence, null, 2) + '\n');
console.table(
  results.map((r) => ({
    game: r.code,
    credits: r.credit,
    steps: r.levels.map((t) => t.actions).join('/'),
    continued: r.levels.reduce((a, t) => a + t.continued, 0),
  })),
);
writeFileSync(base('resultat.json'), JSON.stringify(results, null, 2) + '\n');
