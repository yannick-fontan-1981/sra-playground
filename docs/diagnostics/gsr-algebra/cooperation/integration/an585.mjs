import { start, digest, step, comparable, progress } from './an469-native.mjs';
import { scene } from '../../../../../src/gsa/effect-laws.mjs';
import { describe, trigger, applies } from '../../../../../src/gsa/local-trigger.mjs';
import { publish } from './an316-io.mjs';
import { store, unpack } from './an352-io.mjs';
import assert from 'node:assert/strict';
// First surveying win per game and all new on-policy wins. Keep protocol
// labels separate. Only outcomes on the seed and calibration fit a trigger.
const seeds = new Map();
function add(code, path, label) {
  const key = code + ':' + path.join('/');
  if (!seeds.has(key)) seeds.set(key, { code, path, label });
}
for (let j = 0; j < 3; j++) {
  for (const g of unpack('AN583-' + j))
    for (const c of g.cases) {
      const win = c.answers?.find((r) => r.pass);
      if (c.early || win) {
        add(g.code, win ? [...c.path, win.i] : c.path, 'survey');
        break;
      }
    }
  for (const p of ['AN586-', 'AN587-'])
    for (const g of unpack(p + j))
      for (const [arm, r] of Object.entries(g.branches)) {
        if (!r[0].pass && !r[1].pass && r[2].pass)
          add(
            g.code,
            r[2].events.map((e) => e.i),
            arm,
          );
      }
}
const records = [],
  cal = unpack('AN505');
for (const seed of seeds.values()) {
  const { code, path } = seed,
    s = await start(code, 1),
    last = path.at(-1);
  const block = cal.find((g) => g.code === code).blocks[0];
  const cache = new Map();
  let calls = 0;
  async function run(seq) {
    const key = seq.join('/');
    if (cache.has(key)) return cache.get(key);
    const events = [];
    let b = s.b,
      driver;
    for (const i of seq) {
      const c = s.commands[i];
      if (!b.availableActionIds.includes(c.id)) break;
      const state = digest(b),
        facts = describe(scene(b.frame));
      if (!driver) {
        const launch = await s.run(c);
        driver = launch.d;
        b = launch.end;
      } else b = await step(driver, c);
      calls++;
      events.push({ i, state, facts, pass: progress(s.b, b), after: digest(b) });
      if (!comparable(s.b, b)) break;
    }
    cache.set(key, events);
    return events;
  }
  const base = await run(path);
  assert.ok(base.length === path.length && base.at(-1).pass);
  const positive = base.at(-1);
  const negatives = base.filter((e) => !e.pass && e.i === last);
  if (!block.results[last].pass) negatives.push({ state: s.root, facts: describe(scene(s.b.frame)) });
  const need = trigger(
    positive.facts,
    negatives.map((e) => e.facts),
  );
  const known = new Set([positive.state, ...negatives.map((e) => e.state)]);
  const drop = [],
    changes = [];
  for (let k = 0; k < path.length; k++) {
    const seq = path.filter((_, i) => i !== k);
    drop.push(!!(await run(seq)).at(-1)?.pass);
    for (let j = 0; j < s.commands.length; j++) {
      if (j === path[k]) continue;
      const alt = path.with(k, j),
        events = await run(alt);
      changes.push({ k, j, applied: events.length > k, pass: !!events.at(-1)?.pass });
    }
  }
  for (let mask = 1; mask < (1 << path.length) - 1; mask++) await run(path.filter((_, i) => (1 << i) & mask));
  const hold = new Map(),
    wins = [];
  for (const events of cache.values()) {
    if (events.at(-1)?.pass) wins.push(events.map((e) => e.i));
    for (const e of events) {
      if (e.i !== last || known.has(e.state)) continue;
      const prev = hold.get(e.state);
      if (!prev)
        hold.set(e.state, {
          facts: e.facts,
          prediction: need ? applies(need, e.facts) : null,
          outcomes: [e.pass],
        });
      else prev.outcomes.push(e.pass);
    }
  }
  wins.sort((a, b) => a.length - b.length);
  records.push({
    ...seed,
    calls,
    need,
    positive,
    negatives,
    drop,
    changes,
    shortest: wins[0],
    tested: cache.size,
    hold: [...hold],
  });
}
publish('AN585.json', { digest: store('AN585', records), seeds: records.length });
console.log(
  'AN585',
  records.length,
  records.reduce((a, b) => a + b.calls, 0),
);
