// Reconcile the restricted pair after play. Only the optional "live"
// verification starts a game. This program never loads the policy.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';

const [directory, native, output, mode] = process.argv.slice(2);
assert(!mode || mode === 'live');
const dispatcher = mode ? (await import('./native.mjs')).dispatcher : undefined;
const read = (p) => JSON.parse(readFileSync(p));
const { games, summary } = read('docs/hid/HID-13/axes/results.json');
const digest = (x) =>
  createHash('sha256')
    .update(typeof x === 'string' ? x : JSON.stringify(x))
    .digest('hex');
const view = ({ frame, level, levelsCompleted, state, availableActionIds }) => ({
  frame,
  level,
  levelsCompleted,
  state,
  availableActionIds,
});
const variants = ['base', 'full'];
const panel = games.map((g) => g.code + '.json.gz').sort();
for (const arm of variants) assert.deepEqual(readdirSync(join(directory, arm)).sort(), panel);
let common;
async function audit(g, arm) {
  const { result: r, sha256 } = JSON.parse(
    gunzipSync(readFileSync(join(directory, arm, g.code + '.json.gz'))),
  );
  assert.equal(digest(r), sha256);
  assert.equal(r.variant, arm);
  const manifest = { node: r.node, files: r.files, ablated: r.ablated };
  if (!common) {
    common = manifest;
    const active = Object.keys(common.files);
    assert.deepEqual(
      active.filter((p) => p.startsWith('src/sic/')),
      ['src/sic/observed-command-frontier.ts'],
    );
    assert.deepEqual(
      active.filter((p) => p.endsWith('.json')),
      ['src/gsa/world-ontology.json'],
    );
    for (const entry of ['gsa/semantic-policy.mjs', 'gsa/taught-inquiry.mjs', 'sic/gsa-pilot.ts']) {
      assert(common.ablated.includes(entry));
      assert(!active.includes('src/' + entry));
    }
    for (const path of active) {
      assert(/^(?:src\/(?:gsa|logos-engine|sic)|scripts\/hid)\/[\w.-]+$/.test(path));
      if (mode || path.startsWith('scripts/'))
        assert.equal(digest(readFileSync(path, 'utf8').replaceAll('\r\n', '\n')), common.files[path], path);
    }
  }
  assert.deepEqual(manifest, common);
  assert.equal(r.hash, digest(r.steps));
  for (const key of ['seed', 'code', 'budgets', 'opening']) assert.deepEqual(r[key], g[key]);
  assert.equal(r.steps.length, r.rules.length);
  assert.equal(r.steps.length, r.outcomes.length);
  assert.equal(r.state === 'WIN', r.won === g.levels);
  assert(r.reason === 'end' || r.reason === 'abstain');
  assert(r.ended >= r.started);
  const ref = read(join(native, 'revision-' + arm + '-' + g.batch, g.code + '.json'));
  assert.equal(digest(ref.receipt), ref.sha256);
  assert.equal(ref.receipt.source, summary.source);
  assert.equal(digest(ref.receipt.steps), g.runs[arm].hash);
  const prefix = r.hash === digest(ref.receipt.steps.slice(0, r.steps.length));
  const exact = r.hash === g.runs[arm].hash;
  const engine = dispatcher?.(g.seed);
  let won = 0,
    n = 0;
  try {
    let b = await engine?.send({ type: 'load', code: g.code, level: 1 });
    if (engine) assert.equal(digest(view(b)), r.opening);
    for (const [i, s] of r.steps.entries()) {
      assert.equal(s.level, won + 1);
      assert(++n <= g.budgets[won]);
      const credit = ['credit', 'unexpected-credit'].includes(r.outcomes[i]);
      if (engine) {
        assert.equal(b.state, 'NOT_FINISHED');
        assert(b.availableActionIds.includes(s.action));
        assert.equal(b.level, s.level);
        const prior = b;
        b = await engine.send({ type: 'action', actionId: s.action, data: s.point });
        assert.equal(digest(view(b)), s.after);
        assert.equal(digest(prior.frame) !== digest(b.frame), s.changed);
        assert.equal(b.levelsCompleted, won + Number(credit));
      }
      if (credit) {
        won++;
        n = 0;
      }
    }
    if (engine) assert.equal(r.state, b.state);
  } finally {
    engine?.close();
  }
  assert.equal(won, r.won);
  assert.equal(r.reason === 'abstain', r.state === 'NOT_FINISHED' && n < g.budgets[won]);
  return {
    won,
    steps: r.steps.length,
    state: r.state,
    reason: r.reason,
    hash: r.hash,
    prefix,
    exact,
    started: r.started,
    ended: r.ended,
  };
}
const rows = [];
for (const g of games) {
  const base = await audit(g, 'base'),
    full = await audit(g, 'full');
  rows.push({ code: g.code, base, full });
  if (dispatcher) console.log('Replayed', g.code, base.steps, full.steps);
}
const totals = {};
for (const v of variants) {
  const a = rows.map((x) => x[v]);
  const sum = (fn) => a.reduce((s, p) => s + fn(p), 0);
  totals[v] = {
    games: a.length,
    won: sum((r) => r.won),
    finished: a.filter((r) => r.state === 'WIN').length,
    actions: sum((r) => r.steps),
    abstain: a.filter((r) => r.reason === 'abstain').length,
    immediate: a.filter((r) => !r.steps).length,
    elapsedMs: Math.max(...a.map((r) => r.ended)) - Math.min(...a.map((r) => r.started)),
  };
}
const codes = (fn) =>
  rows
    .filter(fn)
    .map((x) => x.code)
    .sort();
const gains = codes((r) => r.full.won > r.base.won),
  losses = codes((r) => r.full.won < r.base.won),
  different = codes((r) => r.full.hash !== r.base.hash);
const wins = codes((r) => r.full.state === 'WIN' && r.base.state !== 'WIN');
const matching = codes((r) => wins.includes(r.code) && r.full.exact);
const actions = rows.filter((r) => matching.includes(r.code)).reduce((s, r) => s + r.full.steps, 0);
console.log({ totals, gains, losses, wins, matching, actions });
writeFileSync(
  output,
  JSON.stringify({
    source: summary.source,
    common,
    totals,
    gains,
    losses,
    different,
    wins,
    matching,
    actions,
    games: rows,
  }) + '\n',
);
