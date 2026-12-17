// Execute only the public action pairs that could still change the winner.
// The evaluator runs its exhaustive check on a separate fresh start afterwards.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import {
  nextComparison,
  planComparison,
  verifiedChoice,
} from '../../../../../src/sic/algebra/verified-choice.ts';
import { extra, prepare, survey } from './order-worlds.mjs';
import { broad } from './order-transfer.mjs';
const key = (p) => JSON.stringify([p.option.left, p.option.right].sort());

async function investigate(code, decide, names, next = nextComparison) {
  const trace = [];
  let winner, proposed;
  const pick = (o) => decide(o, true, true);
  const result = await survey(code, pick, false, null, async ([negative, positive], ask) => {
    const bids = names.map((method) => ({
      method,
      forChange: key(positive[method]),
      forEquality: key(negative[method]),
    }));
    const known = new Map();
    proposed = new Set(bids.flatMap((t) => [t.forChange, t.forEquality])).size;
    while (known.size <= proposed) {
      const r = next(bids, known, 4096);
      if (r.status === 'settled') {
        winner = r.method;
        break;
      }
      assert.equal(r.status, 'test');
      const value = await ask(r.pair);
      trace.push({
        pair: r.pair,
        value,
        remaining: r.remaining,
        weight: r.weight,
        worst: r.worst,
        work: r.work,
      });
      if (value === undefined) break;
      known.set(r.pair, value);
    }
  });
  return { commands: result.commands, row: result.rows[0], winner, proposed, trace };
}
function complete(row, names) {
  const observations = row.plans.map((p, i) => ({
    source: row.source,
    question: String(i),
    proposals: new Map(names.map((method) => [method, key(p[method])])),
    receipts: new Map([...row.pairs].map(([id, t]) => [id, t.differs === !!i])),
  }));
  const best = verifiedChoice(names, observations, 256);
  assert.equal(best.status, 'examined');
  return best.method;
}
export async function inquiries(codes = extra) {
  const { decide } = await prepare(),
    rows = [];
  for (const code of codes) {
    const local = await investigate(code, decide, broad.local);
    const controlled = await investigate(code, decide, broad.controlled);
    const planned = await investigate(code, decide, broad.controlled, planComparison);
    const full = await survey(
      code,
      (o) => ({
        candidates: decide(o, true, true),
        options: o.map((t) => JSON.stringify([t.left, t.right].sort())),
      }),
      false,
      null,
      async (p, ask) => {
        for (const pair of p.options) await ask(pair);
      },
    );
    const oracle = full.rows[0];
    if (!oracle || oracle.pairs.size !== oracle.plans.options.length) {
      rows.push({ code, unavailable: true, reason: 'incomplete public replies' });
      continue;
    }
    const data = { code, all: oracle.pairs.size, commands: full.commands, source: oracle.source };
    for (const [arm, run] of Object.entries({ local, controlled, planned })) {
      assert.equal(run.row.source, oracle.source);
      for (const [id, t] of run.row.pairs) assert.equal(t.receipt, oracle.pairs.get(id).receipt);
      assert.equal(
        run.winner,
        complete(
          { ...oracle, plans: oracle.plans.candidates },
          arm === 'planned' ? broad.controlled : broad[arm],
        ),
        code,
      );
      data[arm] = {
        selected: run.winner,
        proposed: run.proposed,
        asked: run.trace.length,
        commands: run.commands,
        trace: run.trace,
      };
    }
    rows.push(data);
  }
  const valid = rows.filter((r) => !r.unavailable);
  const sum = (fn) => valid.reduce((n, r) => n + fn(r), 0);
  const total = { games: valid.length, all: sum((t) => t.all), commands: sum((t) => t.commands) };
  for (const name of ['local', 'controlled', 'planned'])
    total[name] = {
      proposed: sum((t) => t[name].proposed),
      asked: sum((t) => t[name].asked),
      commands: sum((t) => t[name].commands),
      atMostOne: valid.filter((t) => t[name].asked <= 1).length,
      changed: valid.filter((t) => t[name].selected !== t.local.selected).length,
    };
  return { rows, total };
}
if (import.meta.main) {
  const data = await inquiries();
  writeFileSync(process.argv[2], JSON.stringify(data, null, 2) + '\n');
  console.log(data.total);
}
