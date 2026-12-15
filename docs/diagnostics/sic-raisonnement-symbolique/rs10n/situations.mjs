import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { stackQuestions } from '../../../../src/sic/resource-questions.ts';
import { supportPriority } from '../../../../src/sic/replacement-use.ts';
import {
  searchOrderedSupports,
  applySupportStep,
} from '../../../../src/logos-engine/ordered-support-search.ts';
import {
  planReplacement,
  releasedPlace,
  receiveAt,
  observedReplacement,
} from '../../../../src/sic/support-replacement.ts';
const stats = () => ({
  arrangements: 0,
  jointQuestions: 0,
  priority: 0,
  earlier: 0,
  tie: 0,
  later: 0,
  changed: 0,
  confirmed: 0,
  with: 0,
  without: 0,
  otherLegalFirst: 0,
  otherFaster: 0,
  otherEqual: 0,
  otherSlower: 0,
});
const groups = {},
  total = stats();
for (const n of [3, 4])
  for (const k of [3, 4, 5]) {
    const z = stats();
    groups[n + '/' + k] = z;
    for (let i = 0; i < n ** k; i++) {
      const stacks = Array.from({ length: n }, () => []);
      for (let j = 0; j < k; j++) stacks[Math.floor(i / n ** j) % n].push((k - j) * (k - j) + 2 * n);
      const q = stackQuestions('occupied', stacks);
      for (let t = 0; t < n; t++) {
        z.arrangements++;
        if (q.some((x) => x.id === 'C06') && q.some((x) => x.id === 'C19')) z.jointQuestions++;
        const p = supportPriority('occupied', q, stacks, t);
        if (!p) continue;
        z.priority++;
        for (const id of ['C06', 'C19'])
          assert.equal(
            supportPriority(
              'occupied',
              q.filter((x) => x.id !== id),
              stacks,
              t,
            ),
            undefined,
          );
        const solve = (hint, cap = 65536) =>
          searchOrderedSupports(
            stacks,
            [...stacks.keys()],
            (a) => a[t].length === k,
            cap,
            128,
            undefined,
            hint,
          );
        const a = solve(p),
          b = solve();
        assert.equal(a.path.length, b.path.length);
        if (JSON.stringify(a.path[0]) !== JSON.stringify(b.path[0])) z.changed++;
        z.with += a.expanded;
        z.without += b.expanded;
        z[a.expanded < b.expanded ? 'earlier' : a.expanded > b.expanded ? 'later' : 'tie']++;
        if (a.expanded < b.expanded) {
          assert.equal(solve(undefined, a.expanded).stateBound, true);
          assert.deepEqual(solve(p, a.expanded).path, a.path);
        }
        for (const [source, s] of stacks.entries())
          for (const [destination, d] of stacks.entries()) {
            if (
              source === destination ||
              !s.length ||
              s.at(-1) >= (d.at(-1) ?? Infinity) ||
              (source === p.source && destination === p.destination)
            )
              continue;
            z.otherLegalFirst++;
            const alt = solve({ source, destination });
            assert.equal(alt.path.length, a.path.length);
            z[
              alt.expanded < a.expanded
                ? 'otherFaster'
                : alt.expanded > a.expanded
                  ? 'otherSlower'
                  : 'otherEqual'
            ]++;
          }
        const steps = a.path.map(([extent, source_support_index, destination_support_index]) => ({
          extent,
          source_support_index,
          destination_support_index,
        }));
        const plan = planReplacement('occupied', 1, stacks, t, p, steps);
        assert.ok(plan);
        const after = applySupportStep(stacks, a.path[0]),
          end = applySupportStep(after, a.path[1]);
        const access = releasedPlace(plan, 1, 'select', 'vacant', 'place', after, t);
        const use = receiveAt(access, 1, 'vacant', after, t, steps[1], 'receive');
        assert.ok(use);
        const h = observedReplacement(use, 1, 'select2', 'after', { configuration: end, target: t });
        assert.deepEqual([h.replaced, h.preserved, h.continuity], ['confirmed', 'confirmed', 'contradicted']);
        z.confirmed++;
      }
    }
    for (const key of Object.keys(z)) total[key] += z[key];
  }
const file = new URL('situations.json', import.meta.url);
if (process.argv[2] === '--write') writeFileSync(file, JSON.stringify({ groups, total }, null, 2) + '\n');
else assert.deepEqual({ groups, total }, JSON.parse(readFileSync(file)));
console.log(total);
