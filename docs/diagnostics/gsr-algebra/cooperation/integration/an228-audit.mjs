// Run with unpacked AN228b, AN204 and the output folder. See AN228-RAPPORT.
import { experiment } from './a11-pairs.mjs';
import { roleLedger } from './an216-account.mjs';
import { version } from './an96-versions.mjs';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const [root, previous, dest] = process.argv.slice(2),
  phase = process.argv[5] ?? 'AN228b',
  source = version(phase).sha;
const metadata = (dir, arm) =>
  Object.fromEntries(
    readdirSync(dir, { recursive: true })
      .filter((f) => f.endsWith('.' + arm + '.json'))
      .map((f) => {
        const { code, seed, fold, budgets, limit } = JSON.parse(readFileSync(join(dir, f)));
        return [code, { seed, fold, budgets, limit }];
      }),
  );
const protocols = metadata(previous, 'active');
assert.equal(Object.keys(protocols).length, 137);
const arms = ['base', 'observe', 'off', 'active'];
for (const arm of arms) assert.deepEqual(metadata(root, arm), protocols);
const model = phase === 'AN228c';
const labels = ['quiet', 'local', 'remote', 'linked'];
const blank = () => labels.map(() => 0);
const bank = new Map(),
  rows = {},
  votes = new Map(),
  best = {},
  control = roleLedger(true, true);
const summary = () => ({
  actions: 0,
  tests: 0,
  scored: 0,
  positive: 0,
  roles: 0,
  hits: 0,
  offers: 0,
  scores: 0,
  bonuses: 0,
  unique: 0,
  budget: 0,
  arrivals: 0,
  departures: 0,
  restored: 0,
  conflicts: 0,
  global: 0,
  family: 0,
  context: 0,
  pooled: 0,
});
const close = (a, b) => assert(Math.abs(a - b) < 1e-10, a + ' != ' + b);
import { modelAudit } from './an228c-account.mjs';
const explanation = model ? modelAudit() : undefined;
const parity = new Map();
function inspect(event) {
  explanation?.record(event);
  const { code, level, arm, v, result } = event;
  if (['observe', 'active'].includes(arm)) control.accept(event);
  const t = v.library.agenda.meaning.roles,
    note = t.ontology;
  const r = result.validation.agenda.meaning.roles;
  const k = arm + '/' + code;
  const stats = (rows[k] ??= summary());
  stats.actions++;
  if (t.vote) {
    assert.equal(t.vote.projected, v.command);
    stats.roles++;
    if (['local', 'remote', 'linked'].includes(r.response)) stats.hits++;
  }
  if (arm === 'base' || arm === 'observe') {
    const id = code + '/' + v.ticket;
    const trace = [v.source, v.library.agenda.meaning.world, result.validation.agenda.meaning.world];
    if (arm === 'base') {
      assert(!parity.has(id));
      parity.set(id, trace);
    } else {
      assert.deepEqual(trace, parity.get(id), id);
      parity.delete(id);
    }
  }
  if (arm === 'base' && !model) {
    assert(!note);
    return;
  }
  assert(note.version === 1 && note.cmd === v.command && v.source.endsWith(':' + note.frame));
  if (note.mapping) {
    stats[note.mapping.status] = (stats[note.mapping.status] ?? 0) + 1;
    if (note.mapping.status === 'unique') {
      assert(v.library.calls.includes('Q02'));
      const pairs = note.mapping.pairs;
      assert(pairs.length > 0);
      for (const i of [0, 1]) assert.equal(new Set(pairs.map((p) => p[i])).size, pairs.length);
    }
  }
  if (r.ontology.arrival) {
    assert(r.occupied && !r.ontology.arrival.ready);
    stats.arrivals++;
  }
  if (note.departure) {
    assert(note.departure.since < note.tick && !note.departure.question.ready);
    stats.departures++;
    if (r.ontology.departure === 'mark-restored') stats.restored++;
  }
  if (Object.values(r.ontology.revision ?? {}).includes('conflict')) stats.conflicts++;
  if (!bank.has(k)) bank.set(k, new Map());
  const past = bank.get(k);
  const freq = (key) => past.get(key) ?? blank();
  const strata = (f) => ['all', f, f + '#' + t.prior];
  const normalize = (counts, parent = [0.25, 0.25, 0.25, 0.25]) =>
    counts.map((x, i) => (x + 4 * parent[i]) / (4 + counts.reduce((a, b) => a + b, 0)));
  function check(f, q) {
    const levels = strata(f).map(freq);
    assert.deepEqual(q.levels, levels);
    const p = levels.reduce((parent, x) => normalize(x, parent), undefined);
    p.forEach((x, i) => close(q.distribution[i], x));
    const linked = f.split('/').at(-1).split('+').includes('translation');
    const n = f.endsWith('/unbound') ? 4 : 5;
    const info = p[0] * (1 - 2 / n) + (p[1] + p[2] + (n === 5 ? p[3] : 0)) * (1 - 1 / n);
    close(q.information, info);
    close(q.pooled, 2 - p[0] - p.reduce((s, x) => s + x * x, 0) + (linked ? 0.12 : 0));
    close(q.bonus, info * (q.grounded.length ? (linked ? 0.5 : 0.25) : 0));
    return p;
  }
  if (t.ranking?.length) {
    stats.offers++;
    let last = Infinity;
    for (const entry of t.ranking) {
      const { family, query, score, penalty } = entry;
      check(family, query);
      if (model || arm !== 'observe') {
        const bonus = model ? ['base', 'observe'].includes(arm) : arm === 'active';
        close(score, query.pooled + query.track + (bonus ? query.bonus : 0) - penalty);
      }
      assert(score <= last);
      last = score;
      stats.scores++;
      if (query.bonus > 0) stats.bonuses++;
    }
    if (t.vote) assert.equal(t.ranking[0].cmd, v.command);
    votes.set(k + '/' + level + '/' + note.tick, {
      cmd: v.command,
      top: t.ranking[0].cmd,
      prior: t.vote?.prior ?? v.command,
      response: r.response,
    });
  }
  if (!t.test) return;
  stats.tests++;
  assert(note.test.ready);
  const f = t.test.family,
    p = check(f, t.test.query);
  const y = labels.indexOf(r.response);
  if (y < 0) {
    assert.equal(r.response, 'unknown');
    return;
  }
  if (y > 0) stats.positive++;
  stats.scored++;
  const loss = (a) => a.reduce((s, x, i) => s + (x - Number(i === y)) ** 2, 0);
  stats.pooled += loss(p);
  strata(f).forEach((key, i) => {
    const h = freq(key);
    stats[['global', 'family', 'context'][i]] += loss(normalize(h));
    h[y]++;
    past.set(key, h);
  });
}
const data = experiment(root, source, true, arms, inspect);
const historic = experiment(previous, version('AN204').sha, true, ['active']).active;
assert.deepEqual(data.base.games, data.observe.games);
const checked = control.finish();
if (model) {
  const old = experiment(process.argv[6], version('AN228b').sha, true, ['off']);
  assert.deepEqual(old.off.games, data.off.games);
}
for (const arm of arms) {
  const s = summary();
  for (const [id, r] of Object.entries(rows))
    if (id.startsWith(arm + '/')) for (const [key, n] of Object.entries(r)) s[key] = (s[key] ?? 0) + n;
  if (checked.totals[arm]) close(s.pooled / s.scored, checked.totals[arm].pooledLoss / s.scored);
  for (const key of ['global', 'family', 'context', 'pooled']) s[key] = s.scored ? s[key] / s.scored : null;
  best[arm] = { ...data[arm].summary, ...s };
}
const comparisons = {};
for (const [key, left, right] of [
  ['activeVsBase', 'base', 'active'],
  ['pooledVsBase', 'base', 'off'],
  ['activeVsPooled', 'off', 'active'],
  ['activeVsAN204', 'historic', 'active'],
]) {
  const diff = (comparisons[key] = {
    gains: [],
    losses: [],
    later: [],
    blocked: [],
    common: 0,
    different: [],
    alternatives: [],
    extraOnRetained: 0,
  });
  const baseline = left === 'historic' ? historic : data[left];
  for (const [index, a] of baseline.games.entries()) {
    const b = data[right].games[index];
    assert.equal(a.code, b.code);
    for (let j = 0; j < Math.max(a.attempts.length, b.attempts.length); j++) {
      const x = a.attempts[j],
        y = b.attempts[j],
        id = a.code + '/' + (j + 1);
      if (model && x && y && x.start !== y.start) {
        (diff.differentStart ??= []).push({id,old:x.won,new:y.won});
        continue;
      }
      if (!x || !y || x.start !== y.start) {
        (x ? diff.blocked : diff.later).push({ id, old: x?.won, new: y?.won });
        continue;
      }
      diff.common++;
      if (x.won !== y.won) (y.won ? diff.gains : diff.losses).push(id);
      if (x.won && y.won) diff.extraOnRetained += y.actions - x.actions;
      const first = x.trace.findIndex(([cmd], i) => cmd !== y.trace[i]?.[0]);
      if (first < 0) {
        assert.equal(x.actions, y.actions);
        continue;
      }
      const step = first + 1;
      if (first) assert.equal(x.trace[first - 1][1], y.trace[first - 1][1]);
      const vote = (arm) => votes.get(arm + '/' + id + '/' + step);
      const describe = (arm, t) => ({
        cmd: t.trace[first]?.[0],
        strategy: t.trace[first]?.[2],
        vote: vote(arm),
      });
      diff.different.push({ id, step, from: describe(left, x), to: describe(right, y) });
      if (x.won && y.won) diff.alternatives.push({ id, extra: y.actions - x.actions });
    }
  }
}
assert.equal(parity.size, 0);
const report = { source, best, comparisons, rows, model: explanation?.finish() };
writeFileSync(join(dest, phase + '-ontology.json'), JSON.stringify(report, null, 2) + '\n');
console.log(
  best,
  Object.fromEntries(
    Object.entries(comparisons).map(([k, v]) => [
      k,
      [v.common, v.different.length, v.gains, v.losses, v.alternatives.length, v.extraOnRetained],
    ]),
  ),
);
