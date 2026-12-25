import {
  measureOrbitField,
  orbitValues,
  orbitCycles,
  fitOrbit,
} from '../logos-engine/v6-orbit-constraints.ts';
import {
  measureBentSlotCycles,
  radialSlotPermutations,
  diagonalSlotContours,
  fitDisjointSlotCycles,
} from '../sic/slot-field-transforms.ts';
import { consistent } from './permutations.ts';
import { plan } from './skill-planning.mjs';
import { point, same, groups, range } from './skill-geometry.mjs';

// Backward images on the goal slots. Rival laws need not agree on unrelated
// colours. They must agree on the source of every currently required slot.
export function pullback(values, targets, operators, left) {
  const start = [...targets.keys()],
    desired = [...targets.values()];
  const result = plan(start, {
    id: (p) => p.join(),
    left,
    limit: 32768,
    goal: (p) => p.every((j, i) => values[j] === desired[i]),
    expand: (p) =>
      operators.flatMap(({ law, id }) => {
        if (!law.length) return [];
        const state = p.map((i) => law[0][i]);
        return law.every((a) => p.every((j, i) => a[j] === state[i])) ? [{ state, id }] : [];
      }),
  });
  if (result.path) result.path.reverse();
  return result;
}

// Parallel lanes can form one cycle (raster scan, alternating or path order).
export function lanes(positions) {
  const rings = [],
    axes = [0, 1].map((i) =>
      groups(range(positions.length), (j) => positions[j][i]).sort(([a], [b]) => a - b),
    );
  const align = [new Set(), new Set()];
  const pitch = axes.map((a) => Math.min(...a.slice(1).map(([v], i) => v - a[i][0])));
  for (const [d, list] of axes.entries()) {
    const near = (i) => positions[i][1 - d];
    for (const [, rows] of groups(list, ([, line]) =>
      line
        .map(near)
        .sort((a, b) => a - b)
        .join(),
    )) {
      if (rows.length < 2 || rows[0][1].length < 3) continue;
      const lines = rows.map(([, a]) => a.sort((i, j) => near(i) - near(j)));
      if (lines[0].some((j, i, a) => i && near(j) - near(a[i - 1]) > pitch[1 - d]))
        for (const [lane] of rows) align[d].add(lane);
      rings.push(
        lines.flat(),
        lines.flatMap((a, i) => (i % 2 ? [...a].reverse() : a)),
      );
    }
  }
  const neighbors = positions.map(([x, y]) =>
    positions.flatMap(([u, v], j) =>
      Math.abs(u - x) / pitch[0] + Math.abs(v - y) / pitch[1] === 1 ? [j] : [],
    ),
  );
  if (neighbors.every((a) => a.length <= 2) && neighbors.filter((a) => a.length === 1).length === 2) {
    const path = [neighbors.findIndex((a) => a.length === 1)];
    for (const i of path) {
      const j = neighbors[i].find((x) => !path.includes(x));
      if (j !== undefined) path.push(j);
    }
    if (path.length === positions.length) rings.push(path);
  }
  return { align, rings };
}
export function orderTests(controls, f, geometry, models) {
  const { positions, targets, size } = f;
  const mean = [0, 1].map(
    (d) => [...targets.keys()].reduce((s, j) => s + positions[j][d] + (size - 1) / 2, 0) / targets.size,
  );
  const tested = new Set();
  for (const t of controls) {
    const axes = [0, 1].filter((i) =>
      [...geometry.align[i]].some((x) => x <= t.key[i] && t.key[i] < x + size),
    );
    t.axis = axes.length === 1 ? axes[0] : undefined;
    if (models.has(t.id)) tested.add(t.axis);
    t.distance = t.key.reduce((s, x, i) => s + (x - mean[i]) ** 2, 0);
  }
  const fresh = (t) => Number(t.axis != null && !tested.has(t.axis));
  return controls.sort(
    (a, b) => fresh(b) - fresh(a) || a.distance - b.distance || a.key[0] - b.key[0] || a.key[1] - b.key[1],
  );
}
export function inferOrbit(field, g, values, after) {
  const { positions, targets } = field;
  const slots = [...targets.keys()];
  g.other ??= [
    ...radialSlotPermutations(positions, slots),
    ...measureBentSlotCycles(positions, slots),
  ];
  g.cycles ??= [
    ...g.rings,
    ...diagonalSlotContours(positions),
    ...(positions.length <= 64 ? orbitCycles(positions) : []),
  ];
  const fit = [...fitOrbit(values, after, g.cycles), ...consistent(g.other, values, after)];
  const kept = [...new Map(fit.map((t) => [t.join(), t])).values()];
  return kept.length ? kept : fitDisjointSlotCycles(values, after, positions, g.cycles);
}
export class Orbits {
  boundary() {
    this.field = null;
    this.laws = new Map();
    this.stop = false;
  }
  propose({ o, inputs, rows, left }, control) {
    if (this.stop || !o.available_action_refs.includes('ACTION6')) return;
    if (!this.field) {
      const f = measureOrbitField(o, inputs);
      if (!f || f.positions.length > 128 || f.controls.size > 32) return;
      this.field = f;
      this.list = [...f.controls.values()].map(({ key }, id) => ({ key, id }));
      this.geometry = lanes(f.positions);
    }
    const { positions, size, targets } = this.field;
    const values = orbitValues(rows, positions, size);
    if (values.length !== positions.length) return;
    const ordered = orderTests(this.list, this.field, this.geometry, this.laws);
    const ops = ordered.map((t) => ({ ...t, law: this.laws.get(t.id) ?? [] }));
    const result = pullback(values, targets, ops, left);
    if (result.path?.length === 0) return;
    // A long executable route need not end experimentation. Compare its
    // cost with one sweep of the controls plus a round trip per constraint.
    // Reserve half of the route cost for recovery before testing a new input.
    const curiosity =
      control !== 'no-detours' &&
      ops.some((t) => !this.laws.has(t.id)) &&
      result.cost > ops.length + 2 * targets.size &&
      left >= 1.5 * result.cost;
    const first = curiosity ? undefined : result.path?.[0];
    const selected = first
      ? ops.find((t) => t.id === first.id)
      : (ops.find((t) => !this.laws.has(t.id)) ??
        ops.find(
          (t) => t.law.length > 1 && new Set(t.law.map((a) => a.map((i) => values[i]).join())).size > 1,
        ));
    if (!selected) return;
    const { law, id } = selected;
    return {
      action: point(selected.key),
      trace: {
        hypothesis: first ? 'required-preimage' : 'distinguish-permutations',
        nodes: result.nodes,
        alternatives: ops.length,
        length: result.cost,
        operators: ops.filter((t) => t.law.length).length,
        marks: targets.size,
        detour: !!curiosity,
        status: result.status,
      },
      verify: (next, won) => {
        if (won) return true;
        const after = orbitValues(next.rows, positions, size);
        if (after.length !== values.length) {
          this.stop = true;
          return false;
        }
        let kept;
        if (law.length) kept = consistent(law, values, after);
        else if (!same(values, after)) {
          kept = inferOrbit(this.field, this.geometry, values, after);
        }
        this.laws.set(id, kept ?? []);
        if (!kept?.length) return false;
        return law.length ? true : undefined;
      },
    };
  }
}
