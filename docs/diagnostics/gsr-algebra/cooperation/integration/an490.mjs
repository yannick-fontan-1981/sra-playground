import { start, digest, step, comparable, progress } from './an469-native.mjs';
import { hash } from './an313-receipts.mjs';
import { publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { fitPhases, predictPhase, tabulate } from '../../../../../src/gsa/phase-invention.mjs';
import assert from 'node:assert/strict';
const records = [],
  fitted = unpack('AN489');
for (const [index, g] of unpack('AN487').entries()) {
  const { code, split, fold, ids, trials } = g;
  const { chosen, transfer, rules } = fitted[index];
  assert.equal(fitted[index].code, code);
  const model = fitPhases(trials.slice(0, 2));
  assert.deepEqual(model.rules, rules);
  const examples = trials.slice(0, 4);
  const controls = {
    ...model,
    table: tabulate(examples),
    prior: [0, 1].map((u) => {
      const obs = examples.flatMap((t) => t.events.filter((e) => e.u === u));
      return obs.filter((e) => e.change).length > obs.length / 2;
    }),
  };
  const scene = await start(code, 1);
  // Precommit a novel, balanced order then reverse it. Same command
  // frequencies, different histories. Freeze before observing the result.
  const schedules = [];
  const known = new Set(
    trials.flatMap((t) =>
      t.events.map((_, i) =>
        t.events
          .slice(0, i + 1)
          .map((e) => e.u)
          .join(''),
      ),
    ),
  );
  const sequence = Array.from({ length: 32 }, (_, i) => i)
    .sort((a, b) => hash(['AN490', a]).localeCompare(hash(['AN490', b])))
    .map((i) => i % 2);
  for (const plan of [sequence, sequence.slice().reverse()]) {
    const events = [],
      history = [];
    let b = scene.b,
      d,
      last;
    for (const u of plan) {
      const c = scene.commands[ids[u]];
      if (!b.availableActionIds.includes(c.id)) break;
      const before = digest(b);
      const pred = predictPhase(model, history, { before, u }, last);
      const publicOnly = predictPhase(controls, history, { before, u }, last).seen;
      const forecast = {
        publicOnly,
        constantTable: pred.seen,
        last: pred.last,
        time: pred.time,
        selected: pred[chosen],
        transferred: pred[transfer],
      };
      if (d) b = await step(d, c);
      else {
        const launch = await scene.run(c);
        b = launch.end;
        d = launch.d;
      }
      const after = digest(b);
      history.push(u);
      const id = history.join('');
      last = before !== after;
      events.push({
        id,
        prior: known.has(id),
        u,
        before,
        after,
        change: last,
        forecast,
        progress: progress(scene.b, b),
      });
      known.add(id);
      if (!comparable(scene.b, b)) break;
    }
    schedules.push(events);
  }
  // Stratification only; neither the keys nor labels update forecasts.
  const all = tabulate([...trials, ...schedules.map((events) => ({ events }))]);
  for (const e of schedules.flat()) e.alias = all.get(e.before + '/' + e.u).every(Boolean);
  records.push({ code, fold, split, chosen, transfer, schedules });
}
function summarize(list) {
  const raw = list.flatMap((g) => g.schedules.flat()),
    x = raw.filter((e) => !e.prior);
  const score = (rows) => ({
    n: rows.length,
    change: rows.filter((e) => e.change).length,
    ...Object.fromEntries(
      Object.keys(raw[0].forecast).map((k) => [k, rows.filter((e) => e.forecast[k] === e.change).length]),
    ),
  });
  return {
    games: list.length,
    steps: raw.length,
    total: score(x),
    alias: score(x.filter((e) => e.alias)),
    long: score(x.filter((e) => e.id.length > 16)),
    byGame: list.map((g) => ({
      code: g.code,
      fold: g.fold,
      ...score(g.schedules.flat().filter((e) => !e.prior)),
    })),
  };
}
const total = summarize(records),
  reserved = summarize(records.filter((g) => g.split !== 'development'));
publish('AN490.json', { digest: store('AN490', records), total, reserved });
for (const s of [total, reserved]) console.log(s.steps, JSON.stringify(s.total), JSON.stringify(s.alias));
