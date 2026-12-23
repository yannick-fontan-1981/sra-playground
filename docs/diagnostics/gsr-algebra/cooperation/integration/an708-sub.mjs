import { start, step } from './an469-native.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { bank, subsets } from './an662-replay.mjs';
import { hash } from './an313-receipts.mjs';
import { flatten, describe, transition, assess, guardsFor } from '../../../../../src/gsa/goal-conditions.mjs';
const alt = process.argv.includes('--replicate');
const rows = [0, 1, 2].flatMap((i) => unpack((alt ? 'AN706-alt-' : 'AN706-') + i)),
  data = [];
for (const g of rows.filter((r) => r.arms.transfer.pass)) {
  const s = await start(g.code, 1, alt ? 'AN623/v1/' : undefined),
    cache = bank(s),
    witness = new Map(),
    tested = new Set();
  const gates = guardsFor(read('AN701.json').library, g.fold);
  for (const t of Object.values(g.arms).filter((t) => t.pass)) {
    if (tested.has(hash(t.path))) continue;
    tested.add(hash(t.path));
    for (const positions of await subsets(cache, t.path)) {
      const path = positions.map((i) => t.path[i]),
        id = hash(path);
      if (witness.has(id)) continue;
      let b = s.b,
        d,
        last;
      const history = [];
      for (const c of path.slice(0, -1)) {
        const grid = flatten(b.frame);
        if (!d) {
          const r = await s.run(c);
          b = r.end;
          d = r.d;
        } else b = await step(d, c);
        history.push(transition(grid, flatten(b.frame), c, last));
        last = c;
      }
      const e = describe(flatten(b.frame), b.availableActionIds, history)(path.at(-1));
      const v = assess(
        e,
        gates.filter((t) => t.menu === e.menu),
      );
      witness.set(id, {
        id,
        length: path.length,
        role: e.role,
        repeat: e.facts.includes('bind/true'),
        from: v.support,
      });
    }
  }
  data.push({ code: g.code, calls: cache.calls, witness: [...witness.values()] });
}
publish(alt ? 'AN708-sub-alt.json' : 'AN708-sub.json', data);
console.log(data.map((t) => [t.code, t.witness.length, Math.min(...t.witness.map((r) => r.length))]));
