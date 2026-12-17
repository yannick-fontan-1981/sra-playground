// Two different goals per prefix, before accessing any two-step response.
// Pick a pair likely to interact, or one likely to give the same public image.
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { sourceBackend } from '../../../../../scripts/sic-study-source-games.mjs';
import { createGameDispatcher } from '../../../../../src/runtime/native-game-dispatcher.ts';
import { rasterComponents } from '../../../../../src/logos-engine/v6-native-observer.ts';
import { compareEffects, orderMemory, chooseOrder } from '../../../../../src/sic/algebra/order-memory.ts';
import { sameImage } from '../../../../../src/sic/algebra/displacement.ts';
import { heldSources } from '../held-methods.mjs';

const hash = (t) => createHash('sha256').update(JSON.stringify(t)).digest('hex');
const train = ['DIMS', 'HDLE', 'DIM2', 'HDL2'],
  validation = ['DIM3', 'HDL3', 'DIM4'];
const panels = ['PRSM', 'RSRV', 'RLAI'];
const held = [...panels, ...Array.from({ length: 7 }, (_, i) => 'SS' + (i + 19))];
export const extra = [
  'SB26',
  'FUIT',
  'EVAS',
  'SNAR',
  'ETAG',
  'SK48',
  'LF52',
  'AR25',
  'CGWL',
  'WEAV',
  'HANO',
  'DC22',
  'GRAV',
  'SIGN',
  'GABA',
  'LKEY',
  'COLM',
  'ESCT',
  'VOIS',
  'PORT',
  'LS20',
  'WA30',
];
const families = {
  legacy: extra,
  layers: ['DIMS', 'DIM2', 'DIM3', 'DIM4'],
  paths: ['HDLE', 'HDL2', 'HDL3'],
  panel: panels,
  stars: held.slice(3),
};
const catalogue = Object.fromEntries(
  Object.entries(families).flatMap(([family, games]) => games.map((game) => [game, { game, family }])),
);
const origins = [...train, ...held, ...extra, ...validation].map((source) => ({ source, id: hash(source) }));
const rankers = {
  blind: () => 0,
  surface: (t) => t.shared / (t.union || 1),
  overlap: (t) => Number(t.shared > 0),
  competing: (t) => Number(t.clash > 0),
  activity: (t) => Number(t.first > 0) + Number(t.second > 0),
  contrast: (t) => Number(t.first > 0 !== t.second > 0),
  unequal: (t) => Math.abs(t.first - t.second) / (t.union || 1),
  size: (t) => t.union,
};
const goals = [false, true];
const key = (t) => JSON.stringify([t.left, t.right].sort());
const limit = 100000;
const grade = (question, pair) => pair?.differs === question;
const fixed = (name, goal) => (t) => rankers[name](t) * (goal ? 1 : -1);
function controls(first) {
  const a = first.availableActionIds.filter((i) => i >= 1 && i <= 5);
  if (a.length >= 2) return a.map((actionId) => ({ actionId, data: {} }));
  assert.ok(first.availableActionIds.includes(6));
  const options = new Map();
  for (const {
    bbox: [l, t, r, b],
  } of rasterComponents(first.frame)
    .sort((a, b) => b.pixels.length - a.pixels.length)
    .slice(1)) {
    const data = { x: Math.floor((l + r) / 2), y: Math.floor((t + b) / 2) };
    options.set(hash(data), { actionId: 6, data });
    if (options.size === 8) break;
  }
  return [...options.values()];
}

let legacy;
export async function survey(code, choose, transform = false, calibrate, initial) {
  const game = createGameDispatcher(async () => (legacy ??= await sourceBackend(process.cwd()))),
    load = { type: 'load', code, level: 1 };
  const first = await game.dispatch(load);
  const actions = controls(first);
  const tokens = actions.map((a, i) => hash([code, i, 'hidden']));
  const order = actions.map((a, i) => i).sort((a, b) => tokens[a].localeCompare(tokens[b]));
  const read = (f) => (transform ? f[0].map((_, x) => f.map((row) => 100 - row[x])) : f);
  let commands = 0,
    skipped = 0;
  const run = async (path) => {
    let b = await game.dispatch(first.canSelectLevel ? { type: 'selectLevel', level: 1 } : load);
    assert.ok(sameImage(first.frame, b.frame), code + ' start');
    for (const i of path) {
      if (!b.availableActionIds.includes(actions[i].actionId)) return;
      b = await game.dispatch({ type: 'action', ...actions[i] });
      commands++;
      if (b.level !== 1 || b.levelsCompleted || b.state !== 'NOT_FINISHED') return;
    }
    return read(b.frame);
  };
  const starts = new Set(),
    rows = [];
  for (const prefix of initial ? [[]] : [[], ...order.map((i) => [i])]) {
    const start = await run(prefix);
    if (!start || starts.has(hash(start))) continue;
    starts.add(hash(start));
    const singles = [];
    for (const i of order) {
      const frame = await run([...prefix, i]);
      if (frame) singles.push({ frame, token: tokens[i] });
    }
    const source = hash([start, singles]);
    const options = compareEffects(start, singles, source);
    if (!options || options.length < 2) {
      skipped++;
      continue;
    }
    // No control token has semantics, and no decision can refer to an
    // outcome of either ordering on this target until all arms are frozen.
    const plans = choose(options, prefix.length),
      pairs = new Map();
    const ask = async (id) => {
      const t = options.find((t) => key(t) === id);
      assert.ok(t && !pairs.has(id));
      const a = tokens.indexOf(t.left),
        b = tokens.indexOf(t.right);
      const ab = await run([...prefix, a, b]),
        ba = await run([...prefix, b, a]);
      if (!ab || !ba) return;
      pairs.set(key(t), {
        order: t,
        differs: !sameImage(ab, ba),
        receipt: hash([source, t.left, t.right, ab, ba]),
      });
      return pairs.get(id).differs;
    };
    if (initial) {
      await initial(plans, ask);
      rows.push({ source, plans, pairs });
      continue;
    }
    for (const t of options) await ask(key(t));
    if (pairs.size !== options.length) {
      skipped++;
      continue;
    }
    if (!prefix.length && calibrate) calibrate(plans, pairs);
    rows.push({
      depth: prefix.length,
      source,
      plans,
      pairs,
      variable: new Set([...pairs.values()].map((p) => p.differs)).size === 2,
    });
  }
  return { code, commands, skipped, rows };
}
export async function prepare() {
  const all = Object.keys(rankers);
  const records = [],
    separate = Object.fromEntries(
      [...held, ...extra].map((target) => [target, heldSources({ catalogue, target, origins })]),
    );
  for (const split of Object.values(separate)) {
    const allowed = split.included.map((t) => t.origin.source);
    assert.ok([...train, ...validation].every((c) => allowed.includes(c)));
  }
  for (const code of train) {
    const { rows } = await survey(code, () => []);
    const donor = separate[held[0]].included.find((t) => t.origin.source === code);
    assert.ok(donor);
    for (const r of rows) for (const p of r.pairs.values()) records.push({ ...p, group: donor.families[0] });
  }
  const select = (options, goal, name) => chooseOrder(options, goal, fixed(name, goal));
  const totals = goals.map(() => Object.fromEntries(all.map((name) => [name, 0])));
  for (const code of validation) {
    const { rows } = await survey(code, (options) =>
      goals.map((goal) => all.map((n) => select(options, goal, n))),
    );
    for (const r of rows)
      for (const [i, g] of goals.entries())
        for (const [j, name] of all.entries())
          totals[i][name] += Number(grade(g, r.pairs.get(key(r.plans[i][j].option))));
  }
  const best = totals.map((t) => all.slice().sort((a, b) => t[b] - t[a])[0]);
  const bank = orderMemory(records);
  const permuted = orderMemory(
    records.map((r, i) => ({
      ...r,
      differs: records[(i + Math.floor(records.length / 2)) % records.length].differs,
    })),
  );
  const decide = (options, useSurface = false, extended = false, only) =>
    goals.map((goal, i) => {
      const rank = fixed(useSurface ? 'surface' : best[i], goal);
      if (only && (only === 'generic' || Object.hasOwn(rankers, only)))
        return select(options, goal, only === 'generic' ? best[i] : only);
      const result = {
        generic: select(options, goal, best[i]),
        blind: select(options, goal, 'blind'),
        surface: select(options, goal, 'surface'),
      };
      if (extended) for (const method of all) result[method] ??= select(options, goal, method);
      for (const variant of ['cases', 'methods', 'joint', 'permuted']) {
        if (only && variant !== only) continue;
        const choice = chooseOrder(
          options,
          goal,
          rank,
          variant === 'permuted' ? permuted : bank,
          limit,
          variant === 'permuted' ? 'joint' : variant,
        );
        assert.ok(choice.work <= limit);
        if (only) return choice;
        result[variant] = choice;
      }
      assert.ok(!only);
      return result;
    });
  return { best, validationScores: totals, records: records.length, decide };
}
function stats() {
  return {
    issued: 0,
    correct: 0,
    changed: 0,
    helped: 0,
    harmed: 0,
    cost: 0,
    lookups: 0,
    advice: 0,
    goals: [0, 0],
  };
}
export function score(s, baseline = 'generic', witness = 'joint') {
  const counts = {},
    witnesses = {};
  let variable = 0;
  for (const row of s.rows) {
    if (!row.variable) continue;
    variable++;
    for (const [i, g] of goals.entries()) {
      const options = row.plans[i];
      const base = key(options[baseline].option);
      const before = grade(g, row.pairs.get(base));
      for (const [name, c] of Object.entries(options)) {
        const out = (counts[name] ??= stats());
        out.cost += c.work;
        if (!c.option) continue;
        const id = key(c.option),
          pair = row.pairs.get(id),
          ok = grade(g, pair);
        out.issued++;
        out.correct += +ok;
        out.goals[i] += +ok;
        out.changed += Number(base !== id);
        out.helped += Number(!before && ok);
        out.harmed += Number(before && !ok);
        out.lookups += c.lookups ?? 0;
        out.advice += Number(c.used?.status === 'forecast');
        if (name === witness && base !== id && before !== ok) {
          witnesses[String(ok)] ??= {
            source: row.source,
            goal: g,
            used: c.used?.via,
            donors: c.used?.receipts?.slice(0, 2),
            tested: id,
            receipt: pair.receipt,
            observed: pair.differs,
            without: base,
            withoutReceipt: row.pairs.get(base).receipt,
          };
        }
      }
    }
  }
  return {
    code: s.code,
    family: catalogue[s.code].family,
    commands: s.commands,
    skipped: s.skipped,
    starts: s.rows.length,
    variable,
    counts,
    witnesses,
  };
}
export async function orderWorlds(transform = false) {
  const { decide, ...setup } = await prepare();
  const data = [],
    totals = {};
  for (const code of held) {
    const row = score(await survey(code, (options) => decide(options), transform));
    data.push(row);
    for (const [arm, statsOf] of Object.entries(row.counts)) {
      const sum = (totals[arm] ??= stats());
      for (const [k, v] of Object.entries(statsOf)) {
        if (k === 'goals') v.forEach((n, i) => (sum.goals[i] += n));
        else sum[k] += v;
      }
    }
  }
  return { train, validation, held, ...setup, data, totals };
}
if (import.meta.main) {
  const base = await orderWorlds(),
    changed = await orderWorlds(true);
  writeFileSync(process.argv[2], JSON.stringify({ base, changed }, null, 2) + '\n');
  assert.deepEqual(base.totals, changed.totals);
  console.log(
    base.records,
    base.best,
    base.data.map((t) => [t.code, t.variable, t.counts.generic?.correct, t.counts.joint?.correct]),
  );
  console.log(
    Object.entries(base.totals).map(([k, v]) => [k, v.issued, v.correct, v.changed, v.helped, v.harmed]),
  );
}
