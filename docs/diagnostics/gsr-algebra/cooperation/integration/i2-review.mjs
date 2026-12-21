// Reconcile native GSA decisions independently from the model implementation.
// Usage from repository root: node .../i2-review.mjs rawDirectory outputStem
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import { isDeepStrictEqual as same } from 'node:util';
import { load, compare } from './i1-review.mjs';
import catalog from './catalog.json' with { type: 'json' };

const source = process.env.I2_SOURCE ?? '28cf10148ad88d5154ac282d8225eff644badd91';
assert(
  ['973778b4138062330297cc17a698e057308edfe6', '28cf10148ad88d5154ac282d8225eff644badd91'].includes(source),
);
const arms = ['active', 'observe', 'off'];
const sum = (xs, fn) => xs.reduce((v, x) => v + fn(x), 0);
const add = (obj, k, n = 1) => (obj[k] = (obj[k] ?? 0) + n);
const input = (a) => (a.id === 6 ? 'ACTION6:' + a.data.x + ',' + a.data.y : 'ACTION' + a.id);
const frame = (ref) => ref.split(':frame:')[1];
export function audit(run, allowTerminalTimeout = false) {
  const { events, r, meta } = run;
  const { code, arm } = meta;
  const previous = new Map(),
    recent = new Map(),
    families = {},
    predictions = {},
    effects = {},
    revisions = {},
    choices = {},
    indexByTicket = new Map(),
    lines = [],
    experiments = [];
  let p,
    applied,
    n = 0,
    level = 0,
    learned = 0,
    linked = 0;
  for (const [kind, x, ...rest] of events) {
    switch (kind) {
      case 'level':
        assert(!p && !applied);
        assert.equal(x, ++level);
        previous.clear();
        recent.clear();
        break;
      case 'forecast':
        assert(arm !== 'off' && !p && !applied);
        assert(x.forecast.contrast);
        assert.equal(x.forecast.source, x.choice.source);
        assert.equal(x.forecast.subject, 'public-transition');
        assert.equal(x.index, indexByTicket.get(x.ticket) ?? 0);
        indexByTicket.set(x.ticket, x.index + 1);
        const { input: cmd, predictions: claims } = x.forecast;
        const models = claims.map((p) => p.model);
        assert.deepEqual(claims.slice(0, 2), [
          { model: 'inertia', values: ['still'] },
          { model: 'response', values: ['change'] },
        ]);
        assert.deepEqual(
          models,
          ['inertia', 'response', 'same-context', 'same-control'].filter((m) => models.includes(m)),
        );
        assert.equal(!!x.prior, models.includes('same-control'));
        if (x.prior) {
          const last = recent.get(cmd);
          assert(last, 'no earlier sample for control');
          assert.deepEqual(claims.at(-1).values, [last.effect]);
          if (!models.includes('same-context')) assert.equal(x.prior, last.after);
        }
        if (x.prior) {
          assert(previous.has(x.prior), 'missing prior ' + code + ' ' + n);
          assert.equal(previous.get(x.prior).input, x.forecast.input);
        }
        if (x.choice.status === 'contrast' && x.choice.lead) {
          const {source, command, vote, strategy} = x.choice.lead;
          assert.equal(x.index, 0);
          assert.equal(strategy, 'contrast');
          assert.equal(source, x.forecast.source);
          assert.equal(command, vote.proposed.command);
          assert(vote.margin > 0 && vote.original.prediction === 'still' && vote.proposed.prediction === 'change');
          assert(!vote.proposed.question.endsWith('/absent'));
          const origin = previous.get(vote.original.evidence[1]);
          assert(origin && origin.input === vote.original.command && origin.effect === 'still' && origin.matched !== true);
          assert.equal(frame(origin.source), frame(source));
          assert(vote.proposed.evidence.every((ref) => previous.get(ref)?.input === command));
        } else if (x.choice.status === 'contrast') {
          const c = x.choice;
          assert.equal(x.index, 0);
          assert.equal(new Set(c.proof).size, 2);
          assert(c.peer !== c.deferred && c.score > 0);
          for (const ref of c.proof) {
            const old = previous.get(ref);
            assert(old && old.input === c.deferred && old.effect === 'still' && old.matched !== true);
            assert.equal(frame(old.source), frame(x.forecast.source));
          }
        }
        p = x;
        break;
      case 'effect':
        assert(!applied);
        n++;
        if (arm === 'off') {
          assert(!p);
          break;
        }
        assert(p, 'effect without forecast ' + code + '/' + n);
        assert.deepEqual([p.ticket, p.family, p.forecast.input], [rest[0], rest[1], input(x)]);
        applied = { n, credit: rest[4] - (level - 1), action: x };
        break;
      case 'revision': {
        assert(p && applied && x, 'unpaired return ' + code + '/' + n);
        const f = p.forecast;
        assert.deepEqual(
          [x.mode, x.ticket, x.index, x.family, x.source, x.input, x.predictions, x.choice, x.score, x.prior],
          [arm, p.ticket, p.index, p.family, f.source, f.input, f.predictions, p.choice, p.score, p.prior],
        );
        assert(x.after && x.source !== x.after && frame(x.after) && frame(x.source));
        assert.equal(x.effect === 'credit', applied.credit === 1);
        if (x.effect === 'still') assert.equal(frame(x.source), frame(x.after));
        const compatible = [],
          refuted = [];
        for (const claim of f.predictions) {
          assert.equal(claim.values.length, 1);
          const ok = claim.values[0] === x.effect;
          (ok ? compatible : refuted).push(claim.model);
          const rec = (predictions[claim.model] ??= { confirmed: 0, refuted: 0, creditOutside: 0 });
          if (!applied.credit && x.effect === 'change') add(rec, 'constantChangeHits');
          if (applied.credit) rec.creditOutside++;
          else if (ok) rec.confirmed++;
          else rec.refuted++;
          if (claim.model === 'same-context' || claim.model === 'same-control') {
            assert(x.prior);
            if (claim.model === 'same-context') {
              const prior = previous.get(x.prior);
              assert.equal(frame(prior.source), frame(x.source));
              assert.equal(prior.effect, claim.values[0]);
            }
          }
        }
        assert.deepEqual(x.review.compatible, compatible);
        assert.deepEqual(x.review.refuted, refuted);
        assert.equal(x.review.outside, !compatible.length);
        const epoch = (ref) => ref.split(':epoch:')[1]?.split(':')[0];
        const boundary = applied.credit === 1 || epoch(x.source) !== epoch(x.after);
        assert.equal(
          x.revision,
          boundary
            ? 'boundary'
            : refuted.includes('same-context')
              ? 'revise'
              : compatible.includes('same-context')
                ? 'repeat'
                : 'acquire',
        );
        if (boundary) recent.clear();
        else recent.set(x.input, x);
        assert(!previous.has(x.after));
        if (x.prior) learned++;
        add(effects, x.effect);
        add(revisions, x.revision);
        add(choices, x.choice.status);
        add(families, x.family);
        previous.set(x.after, x);
        if (x.choice.status === 'contrast')
          experiments.push({ n, level, ...x.choice, issued: x.input, family: x.family, effect: x.effect });
        lines.push([
          n,
          level,
          x.source,
          x.after,
          x.ticket,
          x.index,
          x.family,
          x.input,
          x.prior,
          x.score,
          x.effect,
          x.revision,
          x.review.compatible,
          x.review.refuted,
          x.matched,
        ]);
        linked++;
        p = null;
        applied = null;
        break;
      }
      case 'tail':
        break;
      default:
        throw Error(kind);
    }
  }
  // Optional only for the terminal action at an explicit wall deadline. It
  // still needs a matched forecast, ticket, issued input and physical receipt.
  if (applied) assert(allowTerminalTimeout === true && p && applied.n === n &&
    r.reason === 'level_wall_time_budget' && applied.credit === 0 &&
    events.at(-1)[0] === 'effect', code + ' lost a return');
  assert.equal(n, r.actions);
  assert.equal(linked, arm === 'off' ? 0 : r.actions - Number(!!applied));
  if (p) assert(r.reason.includes('time'), 'unexpected pending forecast');
  return {
    arm,
    code,
    linked,
    learned,
    families,
    choices,
    experiments,
    predictions,
    effects,
    revisions,
    lines,
    pending: p ?? null,
  };
}

export function compareRuns(reference, active, decisions) {
  const d = compare(reference, active);
  assert(same(reference.starts[0], active.starts[0]));
  const common = Math.min(reference.r.actions, active.r.actions, (d.action ?? Infinity) - 1);
  const different = !!d.action && d.action <= Math.min(reference.r.actions, active.r.actions);
  const changed = different ? d.action : null;
  const timed = [reference, active].some((t) => t.r.reason?.includes('time'));
  const delta = active.r.levels - reference.r.levels;
  const prefix = same(
    reference.effects.slice(0, common).map((x) => x.slice(4, 7)),
    active.effects.slice(0, common).map((x) => x.slice(4, 7)),
  );
  const first = decisions.experiments.find((e) => !e.fallback && e.n <= (changed ?? common + 1));
  const at = changed && active.effects[changed - 1],
    other = changed && reference.effects[changed - 1];
  const comparable = prefix && (!changed || at[4] === other[4]);
  const proposal = changed && decisions.experiments.find((e) => e.n === changed && !e.fallback);
  const pivot = changed && {
    proposal: proposal || null,
    redirected: !!proposal && proposal.deferred === input(other[1]) && proposal.issued === input(at[1]),
    n: changed,
    level: decisions.lines[changed - 1]?.[1],
    active: at.slice(1, 4),
    reference: other.slice(1, 4),
    before: at[4],
    activeAfter: at[5],
    referenceAfter: other[5],
  };
  return {
    identical: d.identical,
    common,
    changed,
    pivot,
    firstExperiment: first?.n ?? null,
    attributed: !!(comparable && changed && first),
    comparable,
    timed,
    delta,
    commandDelta: active.r.actions - reference.r.actions,
  };
}

export function review(root, out, partial = false) {
  const files = readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.json'));
  const index = new Map();
  for (const file of files) {
    const path = join(root, file);
    const { code, arm } = JSON.parse(readFileSync(path));
    assert(arms.includes(arm) && catalog.some((g) => g.code === code), file);
    const k = code + '/' + arm;
    assert(!index.has(k), k);
    index.set(k, path.slice(0, -5));
  }
  const games = [],
    missing = [],
    errors = [],
    trials = [],
    families = {},
    predictions = {};
  const controls = { active: {}, observe: {}, off: {} };
  const baseline = JSON.parse(
    gunzipSync(readFileSync(new URL('./I1-native.json.gz', import.meta.url))),
  ).games;
  for (const game of catalog) {
    const { code, group, levels } = game;
    const runs = {},
      checks = {},
      projections = {};
    for (const mode of arms) {
      const path = index.get(code + '/' + mode);
      if (!path) {
        missing.push(code + '/' + mode);
        continue;
      }
      try {
        const v = load(path, game, mode, true, undefined, source);
        const a = audit(v);
        const { r, meta } = v;
        runs[mode] = v;
        checks[mode] = a;
        projections[mode] = {
          actions: r.actions,
          credits: r.levels,
          reason: r.reason,
          trace: r.trace,
          hashes: meta.hashes,
          seed: meta.seed,
          ms: sum(r.levelStats, (l) => l.ms),
          levels: r.levelStats.map((l) => [l.level, l.won, l.actions, l.ms, l.prefixHash]),
          linked: a.linked,
          learned: a.learned,
          experiments: a.experiments.length,
        };
      } catch (e) {
        errors.push([code, mode, e.message.slice(0, 180), e.stack.split('at ').at(1)?.slice(-35)]);
      }
    }
    if (!arms.every((k) => checks[k])) continue;
    const { active, observe, off } = runs;
    for (const v of [observe, off])
      assert.deepEqual([v.meta.budgets, v.meta.version], [active.meta.budgets, active.meta.version]);
    const contrast = compareRuns(observe, active, checks.active),
      control = compareRuns(off, observe, checks.observe);
    const direct = compareRuns(off, active, checks.active);
    const a = checks.active;
    const hist = baseline.find((g) => g.code === code);
    const previous = hist.meter.levels;
    for (const [name, qty] of Object.entries(a.families)) add(families, name, qty);
    for (const [model, stat] of Object.entries(a.predictions)) {
      const rec = (predictions[model] ??= {});
      for (const [k, n] of Object.entries(stat)) add(rec, k, n);
    }
    for (const [mode, v] of Object.entries(projections)) {
      for (const k of ['actions', 'credits', 'linked', 'learned', 'ms', 'experiments'])
        add(controls[mode], k, v[k]);
      add(controls[mode], 'visited', v.levels.length);
      add(controls[mode], 'timed', Number(v.reason.includes('time')));
    }
    const summary = { code, group, levels, previous, ...projections, contrast, control, direct };
    games.push(summary);
    trials.push({
      code,
      active: checks.active,
      observe: checks.observe,
      effects: Object.fromEntries(arms.map((k) => [k, runs[k].effects.map((e) => e.slice(1, 7))])),
    });
  }
  const count = (fn) => games.filter(fn).length;
  const counts = {
    games: games.length,
    receipts: index.size,
    levels: sum(games, (g) => g.levels),
    families: Object.keys(families).length,
    proposals: count((g) => g.active.experiments > 0),
    changes: count((g) => g.contrast.changed),
    attributed: count((g) => g.contrast.attributed),
    redirects: games.filter((g) => g.contrast.pivot?.redirected).map((g) => g.code),
    directFamilies: [
      ...new Set(
        games
          .filter((g) => g.contrast.pivot?.redirected && g.direct.pivot?.redirected)
          .map((g) => g.contrast.pivot.active[2]),
      ),
    ],
    shiftsWithoutProposal: games
      .filter((g) => g.contrast.changed && !g.contrast.attributed)
      .map((g) => g.code),
    observerShifts: games.filter((g) => g.control.changed).map((g) => g.code),
    scoreDifferences: games
      .filter((g) => g.contrast.delta || g.direct.delta)
      .map((g) => [g.code, g.off.credits, g.observe.credits, g.active.credits]),
    gains: games
      .filter(
        (g) =>
          g.contrast.attributed &&
          g.contrast.delta > 0 &&
          g.direct.delta > 0 &&
          !g.contrast.timed &&
          !g.direct.timed,
      )
      .map((g) => g.code),
    losses: games
      .filter(
        (g) =>
          g.contrast.attributed &&
          g.contrast.delta < 0 &&
          g.direct.delta < 0 &&
          !g.contrast.timed &&
          !g.direct.timed,
      )
      .map((g) => g.code),
    vsI1: games
      .filter((g) => g.previous !== g.active.credits)
      .map((g) => [g.code, g.previous, g.active.credits]),
    changedFamilies: [
      ...new Set(games.filter((g) => g.contrast.attributed).map((g) => g.contrast.pivot.active[2])),
    ],
  };
  const revisions = {},
    observations = {},
    admissions = {},
    groups = {};
  for (const { active: a } of trials) {
    for (const [k, n] of Object.entries(a.revisions)) add(revisions, k, n);
    for (const [k, n] of Object.entries(a.effects)) add(observations, k, n);
    for (const e of a.experiments) {
      const status = e.fallback
        ? 'fallback'
        : e.issued === e.deferred
          ? 'retained'
          : e.issued === e.peer
            ? 'preferred'
            : 'other';
      add(admissions, status);
    }
  }
  for (const g of games) {
    const totals = (groups[g.group] ??= {});
    for (const [key, n] of Object.entries({
      games: 1,
      levels: g.levels,
      visited: g.active.levels.length,
      credits: g.active.credits,
      actions: g.active.actions,
      linked: g.active.linked,
      proposals: g.active.experiments,
      changed: Number(!!g.contrast.changed),
    }))
      add(totals, key, n);
  }
  const report = {
    source,
    counts,
    controls,
    groups,
    families,
    predictions,
    revisions,
    observations,
    admissions,
    missing,
    errors,
    games,
  };
  console.log(
    JSON.stringify({
      counts,
      controls,
      missing: missing.length,
      errors: errors.length,
      examples: errors.slice(0, 3),
    }),
  );
  writeFileSync(out + '.json', JSON.stringify(report, null, 2) + '\n');
  writeFileSync(out + '.json.gz', gzipSync(JSON.stringify(trials)));
  const csv = [
    [
      'game',
      'group',
      'levels',
      'I1',
      'off',
      'observe',
      'active',
      'active_actions',
      'closed',
      'with_prior',
      'offers',
      'first_offer',
      'first_action_difference',
      'timed',
      'stop',
    ],
  ];
  for (const g of games)
    csv.push([
      g.code,
      g.group,
      g.levels,
      g.previous,
      g.off.credits,
      g.observe.credits,
      g.active.credits,
      g.active.actions,
      g.active.linked,
      g.active.learned,
      g.active.experiments,
      g.contrast.firstExperiment,
      g.contrast.changed,
      g.contrast.timed,
      g.active.reason,
    ]);
  writeFileSync(out + '.csv', csv.map((r) => r.join(',')).join('\n') + '\n');
  const table = [
    [
      'jeu',
      'niveau',
      'statut',
      'gestes',
      'boucles',
      'avec_memoire',
      'contrastes',
      'retours_inchanges',
      'revisions',
      'score_sans',
      'score_observation',
    ],
  ];
  for (const [i, g] of games.entries()) {
    const a = trials[i].active;
    for (let level = 1; level <= g.levels; level++) {
      const l = g.active.levels[level - 1];
      const steps = a.lines.filter((row) => row[1] === level);
      if (l) assert.equal(steps.length, l[2]);
      table.push([
        g.code,
        level,
        !l ? 'non_atteint' : l[1] ? 'credit' : g.active.reason,
        l?.[2],
        l ? steps.length : null,
        l ? steps.filter((row) => row[8]).length : null,
        l ? a.experiments.filter((e) => e.level === level).length : null,
        l ? steps.filter((row) => row[10] === 'still').length : null,
        l ? steps.filter((row) => row[11] === 'revise').length : null,
        g.off.levels[level - 1]?.[1],
        g.observe.levels[level - 1]?.[1],
      ]);
    }
  }
  writeFileSync(out + '-levels.csv', table.map((r) => r.join(',')).join('\n') + '\n');
  if (!partial) {
    assert.deepEqual(missing, []);
    assert.deepEqual(errors, []);
    assert.equal(counts.games, catalog.length);
    assert.equal(counts.receipts, 3 * catalog.length);
    for (const k of ['active', 'observe']) assert.equal(controls[k].linked, controls[k].actions);
    for (const g of games) {
      assert.equal(g.active.linked, g.active.actions);
      assert.equal(g.observe.linked, g.observe.actions);
      assert.equal(g.off.linked, 0);
    }
    assert.deepEqual(counts.shiftsWithoutProposal, []);
    assert.deepEqual(counts.observerShifts, []);
    assert(games.every((g) => g.contrast.comparable && g.control.comparable && g.direct.comparable));
    assert(counts.directFamilies.length >= 2, 'Need two distinct native uses against both controls');
  }
  return report;
}
if (import.meta.main) review(process.argv[2], process.argv[3], process.argv[4] === '--partial');
