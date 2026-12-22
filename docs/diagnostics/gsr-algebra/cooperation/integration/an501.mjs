import { start, step, digest, comparable } from './an469-native.mjs';
import { hash } from './an313-receipts.mjs';
import { publish, read } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { trainGate, decideEvent } from '../../../../../src/gsa/phase-gate.mjs';
import { tabulate } from '../../../../../src/gsa/phase-invention.mjs';
import assert from 'node:assert/strict';
const saved = read('AN499.json').rows,
  old = unpack('AN489'),
  prior = unpack('AN490');
const list = [];
for (const [j, g] of unpack('AN487').entries()) {
  const { code, fold, split, trials, ids } = g;
  assert.equal(prior[j].code, code);
  assert.equal(saved[j].code, code);
  const m = trainGate(trials, old[j].chosen);
  assert.deepEqual(m.guard, saved[j].guard);
  const known = new Set(prior[j].schedules.flat().map((e) => e.id));
  for (const t of trials) {
    let id = '';
    for (const e of t.events) {
      id += e.u;
      known.add(id);
    }
  }
  const s = await start(code, 1);
  assert.equal(s.root, trials[0].events[0].before);
  const schedules = [];
  for (const variant of [0, 1]) {
    const inputs = Array.from({ length: 40 }, (_, i) => i)
      .sort((a, b) => hash(['AN501', variant, a]).localeCompare(hash(['AN501', variant, b])))
      .map((i) => i % 2);
    const events = [],
      history = [];
    let b = s.b,
      d;
    for (const u of inputs) {
      const before = digest(b),
        c = s.commands[ids[u]];
      if (!b.availableActionIds.includes(c.id)) break;
      const forecast = decideEvent(m, history, { before, u });
      if (d) b = await step(d, c);
      else {
        const init = await s.run(c);
        b = init.end;
        d = init.d;
      }
      history.push(u);
      const id = history.join(''),
        after = digest(b);
      events.push({ u, before, after, change: after !== before, forecast, prior: known.has(id), id });
      known.add(id);
      if (!comparable(s.b, b)) break;
    }
    schedules.push({ events });
  }
  const table = tabulate([...trials, ...schedules]);
  const rows = schedules.flatMap((t) => t.events).filter((t) => !t.prior);
  for (const t of rows) t.ambiguous = table.get(t.before + '/' + t.u).every(Boolean);
  list.push({ code, split, fold, steps: schedules.reduce((n, t) => n + t.events.length, 0), rows });
}
const count = (rows) => ({
  n: rows.length,
  changes: rows.filter((t) => t.change).length,
  ...Object.fromEntries(
    ['public', 'old', 'always', 'gated', 'shifted'].map((k) => [
      k,
      rows.filter((t) => t.change === t.forecast[k]).length,
    ]),
  ),
});
function panel(games) {
  const rows = games.flatMap((g) => g.rows);
  const grouped = [...Map.groupBy(games, (g) => g.fold).values()]
    .map((group) => count(group.flatMap((g) => g.rows)))
    .map((t) => t.gated - t.public);
  let seed = 501;
  const boot = Array.from({ length: 2000 }, () =>
    grouped.reduce(
      (n) =>
        n +
        grouped[
          Math.floor(((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32) * grouped.length)
        ],
      0,
    ),
  ).sort((a, b) => a - b);
  return {
    games: games.length,
    steps: games.reduce((n, g) => n + g.steps, 0),
    all: count(rows),
    ambiguous: count(rows.filter((t) => t.ambiguous)),
    long: count(rows.filter((t) => t.id.length > 16)),
    interval: [boot[49], boot[1949]],
    details: games.map(({ code, fold, rows }) => ({
      code,
      fold,
      all: count(rows),
      ambiguous: count(rows.filter((e) => e.ambiguous)),
    })),
  };
}
const total = panel(list),
  reserved = panel(list.filter((g) => g.split !== 'development'));
publish('AN501.json', { digest: store('AN501', list), total, reserved });
for (const p of [total, reserved])
  console.log(p.steps, JSON.stringify(p.all), JSON.stringify(p.ambiguous), p.interval);
