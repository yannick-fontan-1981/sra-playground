import assert from 'node:assert/strict';
import { start, step, digest, comparable, progress } from './an469-native.mjs';
import { follow } from './an565-native.mjs';
import { hash } from './an313-receipts.mjs';
import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { scene } from '../../../../../src/gsa/effect-laws.mjs';
import { context, facts, votes } from '../../../../../src/gsa/goal-views.mjs';
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const ref = unpack('AN576-protected-' + shard);
const data = [];
for (const g of unpack('AN592-' + shard)) {
  const s = await start(g.code, 1);
  const origin = scene(s.b.frame),
    n = s.commands.length;
  const known = new Set([s.root]),
    skip = new Set();
  for (const r of ref.find((t) => t.code === g.code).branches.protected) {
    const p = [];
    for (const e of r.events) {
      known.add(e.state);
      skip.add(p.join('/'));
      p.push(e.i);
    }
  }
  for (const t of g.probes) {
    known.add(t.state);
    skip.add(t.path.join('/'));
  }
  const actions = [...new Set(g.rules.concat(g.revised).map((r) => r.i))];
  const examples = [];
  let calls = 0;
  // Fixed sampling by action count only. Do not choose a prefix using replies.
  for (let depth = 2; depth <= 6; depth++) {
    const paths = new Map();
    for (let k = 0; k < 80 && paths.size < 6; k++) {
      const h = hash(['AN599', depth, k]);
      const path = Array.from({ length: depth }, (_, j) => parseInt(h.slice(j * 4, j * 4 + 4), 16) % n);
      if (!skip.has(path.join('/'))) paths.set(path.join('/'), path);
    }
    for (const path of paths.values()) {
      let b = s.b,
        driver,
        done = 0;
      for (const i of path) {
        const c = s.commands[i];
        if (!b.availableActionIds.includes(c.id)) break;
        if (!driver) {
          const r = await s.run(c);
          driver = r.d;
          b = r.end;
        } else b = await step(driver, c);
        calls++;
        done++;
        if (!comparable(s.b, b)) break;
      }
      if (done !== depth || !comparable(s.b, b)) continue;
      const state = digest(b),
        ctx = context(origin, scene(b.frame), path);
      const legal = s.commands.flatMap((c, i) => (b.availableActionIds.includes(c.id) ? [i] : []));
      const proposals = actions
        .filter((i) => legal.includes(i))
        .map((i) => {
          const x = facts(ctx, i);
          return {
            path,
            state,
            fresh: !known.has(state),
            i,
            before: votes(g.rules, x, i),
            after: votes(g.revised, x, i),
          };
        });
      const observed = new Map();
      async function test(i) {
        if (!observed.has(i)) {
          let pass;
          if (!observed.size) {
            const end = await step(driver, s.commands[i]);
            calls++;
            pass = progress(s.b, end);
          } else {
            const r = await follow(s, [...path, i]);
            calls += r.edges.length;
            assert.equal(r.edges.at(-1).before, state);
            pass = r.pass;
          }
          observed.set(i, pass);
        }
        return observed.get(i);
      }
      for (const p of proposals) {
        const alt = legal[(legal.indexOf(p.i) + 1) % legal.length];
        const pass = await test(p.i);
        const control = alt === p.i ? null : await test(alt);
        examples.push({ ...p, pass, alt, control });
      }
    }
  }
  data.push({ code: g.code, examples, calls });
}
const id = 'AN599-' + shard;
publish(id + '.json', { digest: store(id, data), games: data.length });
console.log(
  id,
  data.length,
  data.reduce((s, g) => s + g.calls, 0),
);
