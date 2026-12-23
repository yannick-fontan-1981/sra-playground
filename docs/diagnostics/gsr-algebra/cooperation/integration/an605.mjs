import assert from 'node:assert/strict';
import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { start, digest, comparable, progress, step } from './an469-native.mjs';
import { LocalPlanner, experiences } from '../../../../../src/gsa/local-planner.mjs';
import { fromCalibration } from '../../../../../src/gsa/rival-effects.mjs';
import { scene } from '../../../../../src/gsa/effect-laws.mjs';
import { newStart } from '../../../../../src/gsa/finish-policy.mjs';
const guarded = process.argv.includes('--guard');
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const base = unpack('AN576-protected-' + shard),
  cal = unpack('AN505'),
  open = unpack('AN513');
const local = unpack('AN592-' + shard),
  contrast = unpack('AN599-' + shard);
const results = [];
for (const g of base) {
  const prior = g.branches.protected.slice(0, 2);
  if (!prior.some((t) => t.pass)) continue;
  const { code } = g,
    { commands, blocks } = cal.find((t) => t.code === code);
  const old = open.find((t) => t.code === code).plans.causal.map((p) => p.path[0]);
  const initial = fromCalibration(blocks),
    origin = scene(blocks[0].origin.frame);
  const entries = commands.map((c, i) => ({
    i,
    volume: initial.predict(origin, i, blocks[0].origin.digest, [])?.best.size ?? 0,
  }));
  const other = newStart(entries, old);
  const s = await start(code, 1);
  assert.deepEqual(s.commands, commands);
  const rows = experiences(prior, blocks[0]);
  const extra = [
    ...local.find((t) => t.code === code).probes,
    ...contrast.find((t) => t.code === code).examples,
  ].map(({ path, state, i, pass }) => ({ path, state, i, pass }));
  const cases = [],
    seen = new Map();
  for (const first of [
    ...new Set([
      old[2],
      other,
      ...entries
        .slice()
        .sort((a, b) => b.volume - a.volume)
        .map((r) => r.i),
    ]),
  ].slice(0, 4)) {
    const branches = {};
    for (const arm of guarded ? ['guarded'] : ['replay', 'graph', 'static', 'revise', 'enriched']) {
      const agent = new LocalPlanner(
        arm === 'enriched' ? rows.concat(extra) : rows,
        arm === 'enriched' ? 'revise' : arm,
      );
      const model = fromCalibration(blocks),
        events = [],
        path = [];
      let b = s.b,
        d;
      for (let t = 0; t < 8; t++) {
        const state = digest(b),
          now = scene(b.frame);
        const legal = commands.flatMap((c, i) => (b.availableActionIds.includes(c.id) ? [i] : []));
        if (!legal.length) break;
        const qs = commands.map((_, i) => (legal.includes(i) ? model.predict(now, i, state, path) : null));
        const used = events.filter((e) => e.state === state).map((e) => e.i);
        const fallback = legal
          .slice()
          .sort(
            (a, b) =>
              Number(used.includes(a)) - Number(used.includes(b)) ||
              (qs[b]?.best.size ?? 0) - (qs[a]?.best.size ?? 0),
          )[0];
        const decision = t
          ? agent.decide(path, state, legal, 8 - t, fallback)
          : { kind: 'opening', i: first };
        const { i } = decision;
        assert.ok(legal.includes(i));
        if (!d) {
          const launch = await s.run(commands[i]);
          d = launch.d;
          b = launch.end;
        } else b = await step(d, commands[i]);
        const after = digest(b),
          valid = comparable(s.b, b),
          pass = progress(s.b, b);
        const e = {
          state,
          i,
          after,
          valid,
          pass,
          decision,
          path: path.slice(),
          status: [b.level, b.levelsCompleted, b.state],
        };
        events.push(e);
        agent.observe(e);
        if (t && valid) model.train(now, i, scene(b.frame), state, path, qs[i]);
        path.push(i);
        if (seen.has(path.join('/'))) assert.equal(seen.get(path.join('/')), after);
        seen.set(path.join('/'), after);
        if (!valid || pass) break;
      }
      const hit = events.at(-1)?.pass ?? false;
      const novel = hit && !agent.known.some((p) => p.join('/') === path.join('/'));
      branches[arm] = { events, pass: hit, novel, misses: agent.misses };
    }
    cases.push({ first, branches });
  }
  results.push({ code, split: g.split, cases, old: old[2], other });
}
const id = (guarded ? 'AN612-local-' : 'AN605-') + shard;
publish(id + '.json', { digest: store(id, results), games: results.length });
console.log(
  id,
  results.length,
  results.reduce((s, g) => s + g.cases.length, 0),
);
