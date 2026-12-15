import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  pressureRequirements,
  groupFor,
  agreedOpen,
  type PressureGroup,
} from '../src/sic/pressure-hypotheses.ts';

const state = (actors: number[]) => ({ actors, reflectors: [], loads: [], supports: [] });
test('All 2 to 5 input occupancy patterns agree with independent enumeration', () => {
  let checked = 0;
  for (let count = 2; count <= 5; count++) {
    const sites = Array.from({ length: count }, (_, i) => i * 9 + 7);
    const patterns = Array.from({ length: 2 ** count }, (_, mask) => sites.filter((_, i) => mask & (1 << i)));
    for (const active of patterns)
      for (const open of [false, true]) {
        const g = groupFor(sites, state(active), open, 'frame');
        if (!g) continue;
        const feasible = patterns.filter((ps) =>
          g.live.some((r) => agreedOpen({ ...g, live: [r] }, state(ps))),
        );
        const robust = agreedOpen(g, state(sites));
        const expected = robust ? sites.filter((n) => feasible.every((ps) => ps.includes(n))) : undefined;
        const actual = pressureRequirements(g)?.mandatory;
        assert.deepEqual(actual, expected);
        if (!open && active.length === count - 1) {
          const direct = sites.filter((s) =>
            g.live.every((r) => r.sites.length === r.count && r.sites.includes(s)),
          );
          assert.deepEqual(actual, direct);
        }
        checked++;
      }
  }
  assert.equal(checked, 116);
});

test('Withhold unsupported pressure, including a rule which opens on release', () => {
  const group = groupFor([21, 28], state([21]), false, 'a')!;
  assert.deepEqual(pressureRequirements(group)?.mandatory, [28]);
  const inverse = groupFor([21, 28], state([]), true, 'b')!;
  assert.ok(inverse.live.every((t) => t.inverse));
  const contrary: PressureGroup = {
    ...group,
    live: [{ id: 'release', sites: [21], count: 1, inverse: true }],
  };
  for (const g of [
    inverse,
    contrary,
    { ...group, live: [] },
    { ...group, samples: [] },
    { ...group, proofs: [] },
    { ...group, proofs: ['a', 'later'] },
    { ...group, open: true },
    { ...group, samples: [{ ...group.samples[0]!, active: group.sites }] },
  ])
    assert.equal(pressureRequirements(g), undefined);
});
