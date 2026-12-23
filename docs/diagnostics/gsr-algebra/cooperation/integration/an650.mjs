import assert from 'node:assert/strict';
import { start, games, step, progress, comparable } from './an469-native.mjs';
import { observed, predicate } from '../../../../../src/gsa/functional-trigger.mjs';
import { store, unpack } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
const rows = [];
for (const { idx, fold, split, programs } of [0, 1, 2].flatMap((i) => unpack('AN640-' + i))) {
  assert.equal(split, 'development');
  const s = await start(games[idx].code, 1),
    seen = new Set();
  for (const { path } of programs) {
    const a = path[0],
      b = path.at(-1);
    if (a === b || !path.slice(0, -1).every((i) => i === a) || path.length < 3 || seen.has(a + '/' + b))
      continue;
    seen.add(a + '/' + b);
    const samples = [];
    let calls = 0;
    const prefaces = [[], ...[...s.commands.keys()].filter((i) => i !== a).map((i) => [i])];
    for (const offset of prefaces)
      for (let k = 1; k + offset.length <= 7; k++) {
        let d,
          x = s.b,
          u = null,
          valid = true;
        for (const i of [...offset, ...Array(k).fill(a)]) {
          const c = s.commands[i],
            before = x;
          if (!x.availableActionIds.includes(c.id)) {
            valid = false;
            break;
          }
          if (!d) {
            const t = await s.run(c);
            x = t.end;
            d = t.d;
          } else x = await step(d, c);
          calls++;
          if (!comparable(s.b, x)) {
            valid = false;
            break;
          }
          if (i === a) u = observed(before.frame, x.frame, u?.effect);
        }
        if (!valid || !u || !x.availableActionIds.includes(s.commands[b].id)) continue;
        const end = await step(d, s.commands[b]);
        calls++;
        samples.push({ offset, k, facts: u.facts, pass: progress(s.b, end) });
      }
    rows.push({
      idx,
      fold,
      split,
      a,
      b,
      types: [a, b].map((i) => s.commands[i].id),
      samples,
      calls,
      need: predicate(samples),
    });
  }
}
publish('AN650.json', { digest: store('AN650', rows), families: rows.length });
console.log(rows.map((r) => [r.idx, r.need, r.samples.filter((x) => x.pass).length]));
