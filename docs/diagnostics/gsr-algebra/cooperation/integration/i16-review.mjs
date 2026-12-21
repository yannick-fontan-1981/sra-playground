// node i16-review.mjs extracted_directory output_stem [--partial]
import assert from 'node:assert/strict';
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual as same } from 'node:util';
import { load } from './i1-review.mjs';
import { audit, compareRuns } from './i2-review.mjs';
import catalog from './catalog.json' with { type: 'json' };
import training from './I9-training.json' with { type: 'json' };
const final = process.argv.includes('--final');
const source = final
  ? 'e9ed3c7d403e4366f9af2d283669f17bfb20cb94'
  : '23f9d2c4fdf44d8877f1ee72259e4c2fef2697cb';
const [root, out] = process.argv.slice(2);
const partial = process.argv.includes('--partial'),
  files = new Map();
for (const f of readdirSync(root, { recursive: true }).filter((f) =>
  /\.(active|base|observe)\.json$/.test(f),
)) {
  const key = f.split(/[\\/]/).at(-1).slice(0, -5);
  assert(!files.has(key));
  files.set(key, join(root, f.slice(0, -5)));
}
const sum = (xs, f) => xs.reduce((s, x) => s + Number(f(x)), 0);
const action = (x) => (x.id === 6 ? 'ACTION6:' + x.data.x + ',' + x.data.y : 'ACTION' + x.id);
const summary = {},
  games = [],
  levels = [],
  decisions = [];
const modes = { reference: 'observe', active: 'active', solo: 'base' };
function inspect(g, mode) {
  const arm = modes[mode],
    key = g.code + '.' + arm;
  if (!files.has(key)) {
    assert(partial, key);
    return;
  }
  const run = load(files.get(key), g, arm, true, undefined, source, mode === 'solo');
  const { meta, r, events } = run;
  assert.equal(meta.fold, training.index[g.code]);
  const stats = r.levelStats;
  for (const s of stats) assert(s.actions <= s.budget.actions);
  const data = {
    won: r.levels,
    actions: r.actions,
    ms: sum(stats, (s) => s.ms),
    reason: r.reason,
    linked: 0,
  };
  let check;
  if (mode === 'solo') {
    data.methods = [];
    let i = 0,
      p,
      prior;
    for (const [kind, x, t, f, b, a] of events) {
      if (kind === 'level') {
        assert(!p);
        prior = t;
        data.methods.push({ frontier: 0, repeat: 0, contrast: 0 });
        continue;
      }
      if (kind === 'tail') continue;
      if (kind === 'pilot') {
        assert(!p && ['frontier', 'contrast', 'repeat'].includes(x.strategy));
        p = x;
        continue;
      }
      assert.equal(kind, 'effect');
      assert.equal(t, 'solo/' + ++i);
      assert.equal(b, prior);
      assert.equal(f, 'gsa-pilot');
      assert.equal(p.ticket, t);
      assert.equal(p.command, action(x));
      data.methods.at(-1)[p.strategy]++;
      p = undefined;
      prior = a;
    }
    assert(!p && i === r.actions);
    data.linked = i;
  } else {
    check = audit({ ...run, meta: { ...meta, arm: 'active' } }, true);
    data.linked = check.linked;
    let n = 0,
      level,
      first;
    for (const [kind, x] of events) {
      if (kind === 'level') {
        level = x;
        first = n;
      }
      if (kind !== 'forecast') continue;
      const { lead, projection, screened } = x.choice;
      const effect = run.effects[n];
      n++;
      if (!effect || (!lead && !projection && !screened)) continue;
      assert.equal(mode, 'active');
      const plan = lead ?? projection ?? screened;
      assert.equal(plan.source, x.forecast.source);
      if (projection) {
        assert(projection.remaining <= stats[level - 1].budget.actions - (n - first - 1));
        if (projection.useful)
          assert(projection.prefix <= projection.remaining && projection.trials.every((t) => t.score > 0));
      }
      const issued = action(effect[1]);
      const admitted = lead
        ? issued === lead.command && x.index === 0 && !x.choice.fallback && x.choice.goal?.active === true
        : !!projection &&
          issued === projection.action &&
          x.family === 'sic_observed_actor_composition' &&
          x.index === 0;
      if (final && lead && admitted) {
        assert.equal(lead.vote.original.command, x.choice.goal.original.command);
        assert.equal(lead.vote.proposed.command, issued);
      }
      decisions.push({
        game: g.code,
        level,
        n,
        step: n - first,
        issued,
        admitted,
        effect: check.lines[n - 1]?.[10],
        matched: check.lines[n - 1]?.[14],
        ticket: x.ticket,
        credit8: run.effects.slice(n - 1, n + 7).some((e) => e[6] >= level),
        lead,
        projection,
        screened,
      });
    }
  }
  const s = (summary[mode] ??= { games: 0, won: 0, completed: 0, actions: 0, ms: 0, linked: 0, timed: 0 });
  s.games++;
  s.completed += Number(r.levels === g.levels);
  s.timed += Number(!!r.reason?.includes('time'));
  for (const k of ['won', 'actions', 'ms', 'linked']) s[k] += data[k];
  return { run, check, data };
}
for (const g of catalog) {
  const ref = inspect(g, 'reference'),
    act = inspect(g, 'active'),
    solo = inspect(g, 'solo');
  if (!ref || !act || !solo) continue;
  assert.deepEqual(ref.run.starts[0], solo.run.starts[0]);
  const diff = compareRuns(ref.run, act.run, act.check);
  const { common, comparable, changed, timed, delta } = diff;
  const pivot = decisions.find((x) => x.game === g.code && x.n === changed && x.admitted);
  const pair = {
    code: g.code,
    target: g.levels,
    reference: ref.data,
    active: act.data,
    solo: solo.data,
    common,
    comparable,
    changed,
    timed,
    delta,
    reason: changed ? (pivot?.projection ? 'projection' : pivot?.lead ? 'priority' : 'other') : null,
  };
  games.push(pair);
  const pick = (branch, i) => branch.run.r.levelStats[i];
  const status = (s) => (s ? (s.won ? 'won' : 'failed') : 'unreached');
  const paths = (branch, i) =>
    branch.run.effects
      .filter(
        (x, n) =>
          n >= sum(branch.run.r.levelStats.slice(0, i), (l) => l.actions) &&
          n < sum(branch.run.r.levelStats.slice(0, i + 1), (l) => l.actions),
      )
      .map((x) => action(x[1]));
  for (let i = 0; i < g.levels; i++) {
    const r = pick(ref, i),
      a = pick(act, i),
      s = pick(solo, i);
    const sameStart = r && s && ref.run.starts[i][2] === solo.run.starts[i][2];
    const hybridAlternate = !!(
      r?.won &&
      a?.won &&
      ref.run.starts[i][2] === act.run.starts[i][2] &&
      !same(paths(ref, i), paths(act, i))
    );
    const alternate = !!(r?.won && s?.won && sameStart && !same(paths(ref, i), paths(solo, i)));
    // A longer sequence can be the original solution padded with probes.
    // Compare literal commands both ways, keeping distinct initial boards apart.
    const contains = (long, short) => {
      let j = 0;
      for (const x of long) if (x === short[j]) j++;
      return j === short.length;
    };
    let relation;
    if (s?.won && r?.won) {
      const u = paths(ref, i),
        v = paths(solo, i);
      relation = !sameStart
        ? 'different_start'
        : !alternate
          ? 'same'
          : contains(v, u)
            ? 'includes_reference'
            : contains(u, v)
              ? 'subsequence'
              : 'different';
    }
    const methods = solo.data.methods[i];
    levels.push({
      game: g.code,
      level: i + 1,
      reference: status(r),
      active: status(a),
      solo: status(s),
      refSteps: r?.actions,
      activeSteps: a?.actions,
      soloSteps: s?.actions,
      alternate,
      hybridAlternate,
      relation,
      probe: methods?.frontier,
      repeat: methods?.repeat,
      contrast: methods?.contrast,
      delta: Number(!!a?.won) - Number(!!r?.won),
    });
  }
}
const count = (fn) => levels.filter(fn).length;
const comparison = {
  pairs: games.length,
  gain: count((l) => l.delta > 0),
  loss: count((l) => l.delta < 0),
  alternate: count((l) => l.alternate),
  hybridAlternate: count((l) => l.hybridAlternate),
  redundant: count((l) => l.reference === 'won' && l.solo === 'won'),
  firstChanges: games.filter((g) => g.changed).length,
  leads: decisions.filter((x) => x.lead).length,
  accepted: decisions.filter((x) => x.lead && x.admitted).length,
  screened: decisions.filter((x) => x.screened).length,
  projected: decisions.filter((x) => x.projection).length,
};
if (!partial) {
  assert.equal(files.size, 411);
  assert.equal(games.length, 137);
  assert.equal(levels.length, 923);
  assert.equal(comparison.gain - comparison.loss, summary.active.won - summary.reference.won);
}
console.log(JSON.stringify({ summary, comparison }));
if (!partial) {
  function csv(name, rows) {
    const keys = Object.keys(rows[0]);
    writeFileSync(
      out + name + '.csv',
      [keys, ...rows.map((x) => keys.map((k) => x[k]))]
        .map((r) => r.map((v) => v ?? '').join(','))
        .join('\n') + '\n',
    );
  }
  csv(
    '',
    games.map((g) => ({
      game: g.code,
      target: g.target,
      reference: g.reference.won,
      priority: g.active.won,
      delta: g.delta,
      solo: g.solo.won,
      referenceSteps: g.reference.actions,
      prioritySteps: g.active.actions,
      soloSteps: g.solo.actions,
      firstChange: g.changed,
      reason: g.reason,
      commonPrefix: g.comparable,
      timed: g.timed,
    })),
  );
  csv('-levels', levels);
  writeFileSync(
    out + '.json',
    JSON.stringify({ source, summary, comparison, games, decisions }, null, 2) + '\n',
  );
}
