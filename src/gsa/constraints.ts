import { measureOrderedSupportScene, measureSupportBand } from '../logos-engine/v6-ordered-support.ts';
import { measureTraceField, traceFieldCenter } from '../logos-engine/v6-trace-field-observation.ts';
import {
  measureBandGeometry,
  bandQuantities,
  bandEffect,
  type BandSense,
} from '../logos-engine/v6-band-transfer.ts';
import {
  measureRadialPorts,
  rotateRadialPorts,
  radialAtGeometry,
} from '../logos-engine/v6-radial-port-observation.ts';
import { click, path, same, type Board, type Prediction } from './autonomous.ts';
import type { NativePoint, NativeCommand } from '../logos-engine/v6-native-types.ts';

type Emit = (p: Prediction) => void;
type Towers = { stacks: number[][]; from: number; to: number };
export function orderMoves(stacks: number[][], target: number, budget: number) {
  return path<Towers>(
    { stacks, from: -1, to: -1 },
    (s) => s.stacks.every((a, i) => !a.length || i === target),
    (s) => {
      const children: Towers[] = [];
      for (const [from, stack] of s.stacks.entries()) {
        const x = stack.at(-1);
        if (x === undefined) continue;
        for (const [to, d] of s.stacks.entries()) {
          if (from === to || x >= (d.at(-1) ?? Infinity)) continue;
          const next = s.stacks.map((a) => a.slice());
          next[from]!.pop();
          next[to]!.push(x);
          children.push({ stacks: next, from, to });
        }
      }
      return children;
    },
    (s) => JSON.stringify(s.stacks),
    Math.floor(budget / 2),
  );
}
// Each edge must agree at both ends. Do not guess among inconsistent rotations.
export function portDomains(ports: number[][], n: number) {
  const near = (i: number, d: number) =>
    [i - n, i % n === n - 1 ? -1 : i + 1, i + n, i % n === 0 ? -1 : i - 1][d]!;
  const rows = ports.map((p) => [0, 1, 2, 3].map((t) => rotateRadialPorts(p, t)));
  let domains = ports.map(() => [0, 1, 2, 3]),
    changed = true;
  while (changed) {
    changed = false;
    for (const [i, opts] of domains.entries()) {
      const next = opts.filter((t) =>
        [0, 1, 2, 3].every((d) => {
          const j = near(i, d),
            out = rows[i]![t]!.includes(d);
          if (!domains[j]) return !out;
          return domains[j]!.some((u) => rows[j]![u]!.includes((d + 2) % 4) === out);
        }),
      );
      if (!next.length) return;
      if (next.length < opts.length) {
        domains[i] = next;
        changed = true;
      }
    }
  }
  return domains;
}
type Cell = readonly [number, number];
export function singleVisit(edges: [Cell, Cell][], prefix: Cell[], end: Cell, limit: number) {
  const adj = new Map<string, string[]>();
  for (const [a, b] of edges)
    for (const [x, y] of [
      [a, b],
      [b, a],
    ] as const) {
      const items = adj.get(x.join()) ?? [];
      items.push(y.join());
      adj.set(x.join(), items);
    }
  const seen = new Set(prefix.map((p) => p.join())),
    goal = end.join();
  if (!prefix.length || adj.size > 128 || seen.size >= adj.size || adj.size - seen.size > limit) return;
  let budget = 15000;
  const next = (s: string) => (adj.get(s) ?? []).filter((x) => !seen.has(x));
  const steps: string[] = [];
  function go(at: string): boolean {
    if (--budget < 0) return false;
    if (at === goal) return seen.size === adj.size;
    for (const v of next(at).sort((a, b) => next(a).length - next(b).length)) {
      if (budget <= 0) return false;
      seen.add(v);
      steps.push(v);
      if (go(v)) return true;
      steps.pop();
      seen.delete(v);
    }
    return false;
  }
  if (go(prefix.at(-1)!.join())) return steps.map((x) => x.split(',').map(Number) as [number, number]);
}
export function constraintRules() {
  let place: { to: NativePoint; stacks: number[][]; hash: string } | undefined;
  let trace: ReturnType<typeof measureTraceField> = null;
  let bands: ReturnType<typeof measureBandGeometry> = null,
    senses: BandSense[] = ['into_clicked', 'away_from_clicked'];
  let rotations: ReturnType<typeof measureRadialPorts> = null;
  let direction = 1;
  return async (b: Board, offer: Emit) => {
    const { rows, o } = b;
    if (place) {
      const p = place;
      place = undefined;
      if (p.hash === o.frame_hash) {
        offer({
          rule: 'ordered-place',
          operations: ['R04', 'P04'],
          support: 20,
          cost: 1,
          command: click(p.to),
          test: async (t) => {
            const next = await measureOrderedSupportScene(t.rows);
            return next ? same(next.configuration, p.stacks) : undefined;
          },
        });
        return;
      }
    }
    const scene = await measureOrderedSupportScene(rows);
    if (scene) {
      const seq = orderMoves(scene.configuration, scene.target, b.left),
        move = seq?.[0];
      if (
        move &&
        seq &&
        (await measureSupportBand(rows, scene, move.from, scene.configuration[move.from]!.at(-1)!))
      ) {
        const point = (i: number): NativePoint => {
          const [y, x] = scene.geometry.supports[i]!.point;
          return [x, y];
        };
        offer({
          rule: 'ordered-select',
          operations: ['Q04', 'R02', 'P03'],
          cost: seq.length * 2,
          support: 10,
          command: click(point(move.from)),
          test: (t) => {
            if (t.o.frame_hash === o.frame_hash) return false;
            place = { to: point(move.to), stacks: move.stacks, hash: t.o.frame_hash };
            return true;
          },
        });
      }
    }
    const graph = measureTraceField(rows, trace?.geometry ?? null, { distinguishCellSupport: true });
    if (graph) {
      const route = singleVisit(
        graph.allowed_edges_hypothesis,
        graph.prefix,
        graph.receiver_hypothesis.cell,
        b.left,
      );
      const cell = route?.[0];
      if (cell && route)
        offer({
          rule: 'coverage',
          operations: ['H01', 'Q04', 'R02'],
          cost: route.length,
          support: 9,
          command: click(traceFieldCenter(graph.geometry, cell)),
          test: (t) => {
            trace = measureTraceField(t.rows, graph.geometry, { distinguishCellSupport: true });
            return trace ? same(trace.head.cell, cell) : undefined;
          },
        });
    }
    const radial = rotations ? radialAtGeometry(rows, rotations) : measureRadialPorts(rows);
    if (radial) {
      const cells = radial.cells as { ports: number[]; point: NativePoint }[];
      const options = portDomains(
        cells.map((c) => c.ports),
        radial.shape[0],
      );
      const i = options?.findIndex((ds) => !ds.includes(0));
      if (i !== undefined && i >= 0) {
        const cell = cells[i]!;
        offer({
          rule: 'ports',
          operations: ['H01', 'Q04'],
          cost: 1,
          support: 8,
          command: click(cell.point),
          test: (t) => {
            rotations = radialAtGeometry(t.rows, radial);
            if (!rotations) return;
            const actual = rotations.cells[i].ports;
            if (same(actual, rotateRadialPorts(cell.ports, direction))) return true;
            if (same(actual, rotateRadialPorts(cell.ports, -direction))) direction *= -1;
            return false;
          },
        });
      }
    }
    bands ??= measureBandGeometry(o, rows, b.inputs);
    if (bands && senses.length) {
      const model = bands,
        q = bandQuantities(rows, model);
      const controls = model.controls as NativeCommand[];
      if (!q.length || !controls.length || !Object.keys(model.targets).length) return;
      type State = { q: number[]; via: number };
      const plans = senses.map((sense) =>
        path<State>(
          { q, via: -1 },
          (s) => Object.entries(model.targets).every(([i, v]) => s.q[+i] === v),
          (s) => controls.map((_, via) => ({ q: bandEffect(s.q, via, sense, model.step), via })),
          (s) => s.q.join(),
          b.left,
        ),
      );
      const best = plans.filter((p) => p?.length).sort((a, b) => a!.length - b!.length)[0];
      if (best?.length) {
        const n = best[0]!.via;
        offer({
          rule: 'conservation',
          operations: ['R02', 'L08', 'Q04'],
          cost: best.length,
          support: 7,
          command: controls[n]!,
          test: (t) => {
            const next = bandQuantities(t.rows, model);
            senses = senses.filter((s) => same(next, bandEffect(q, n, s, model.step)));
            return same(next, best[0]!.q);
          },
        });
      }
    }
  };
}
