import { transport } from './covariance.ts';
import {
  measureCoupledPairs,
  matchCoupledPair,
  type CoupledPair,
} from '../logos-engine/v6-coupled-pair-observation.ts';
import { path, same, type Board, type Prediction } from './autonomous.ts';
import type { NativeCommand } from '../logos-engine/v6-native-types.ts';

type PairState = { positions: number[]; via: string };
type Sample = { a: number; b: number };
const positions = (p: CoupledPair) => p.boxes.map(([y, x]) => y * 64 + x);
const read = (b: Board, previous?: CoupledPair) => {
  const tiles = measureCoupledPairs(b.rows).filter((p) =>
    previous
      ? p.value === previous.value && p.size === previous.size
      : p.boxes[0]!.slice(0, 2).every((v, i) => (v - p.boxes[1]![i]!) % p.size === 0),
  );
  if (tiles.length !== 1) return;
  const pair = tiles[0]!;
  if (!previous) return pair;
  const match = matchCoupledPair(previous, pair);
  if (match) return { ...pair, boxes: match.boxes };
};
export class TwinModel {
  private donor?: number;
  private veto = false;
  constructor(donor?: number) {
    this.donor = donor;
  }
  private pair?: CoupledPair;
  private evidence = new Map<string, Sample[]>();
  private floor = new Set<number>();
  private stopped = false;
  observe(b: Board, next: Board, cmd: NativeCommand) {
    if (!this.pair || this.stopped) return;
    const old = this.pair,
      actual = read(next, old);
    if (!actual) {
      this.stopped = true;
      return;
    }
    this.pair = actual;
    if (!/^ACTION[1-4]$/.test(cmd.action_ref)) return;
    const diff = positions(actual).map((p, i) => p - positions(old)[i]!);
    const [a, b2] = diff as [number, number];
    if (diff.some((n) => n && Math.abs(n) !== old.size && Math.abs(n) !== 64 * old.size)) {
      this.stopped = true;
      return;
    }
    for (const [i, [top, left, bottom, right]] of old.boxes.entries()) {
      if (!diff[i]) continue;
      const values = new Set(next.rows.slice(top, bottom + 1).flatMap((r) => r.slice(left, right + 1)));
      if (values.size === 1 && !values.has(old.value)) this.floor.add([...values][0]!);
    }
    const samples = this.evidence.get(cmd.action_ref) ?? [];
    samples.push({ a, b: b2 });
    this.evidence.set(cmd.action_ref, samples);
  }
  predict(b: Board): Prediction | undefined {
    const probes = b.inputs.filter((c) => /^ACTION[1-4]$/.test(c.action_ref));
    if (this.stopped || probes.length < 3) return;
    const pair = this.pair ?? read(b);
    if (!pair) {
      this.stopped = true;
      return;
    }
    this.pair = pair;
    const untried = probes.find((c) => !this.evidence.has(c.action_ref));
    if (untried)
      return { rule: 'coupling-probe', operations: ['C01', 'L08'], support: 2, cost: 1, command: untried };
    const signs = new Map<number, number>();
    for (const { a, b: other } of [...this.evidence.values()].flat()) {
      if (!a || !other) continue;
      const axis = Math.abs(a),
        sign = Math.sign(a * other);
      if (axis !== Math.abs(other) || (signs.has(axis) && signs.get(axis) !== sign)) return;
      signs.set(axis, sign);
    }
    if (!signs.size || !this.floor.size) return;
    const projection = this.donor !== undefined && !this.veto ? transport(this.donor, signs) : [];
    for (const h of projection) signs.set(h.axis, h.parity);
    const models = new Map<string, [number, number]>();
    for (const cmd of probes) {
      const samples = this.evidence.get(cmd.action_ref)!;
      const u = new Set(samples.map((s) => s.a).filter(Boolean)),
        v = new Set(samples.map((s) => s.b).filter(Boolean));
      if (u.size > 1 || v.size > 1) continue;
      let a = [...u][0],
        d = [...v][0];
      if (a && !d && signs.has(Math.abs(a))) d = a * signs.get(Math.abs(a))!;
      if (d && !a && signs.has(Math.abs(d))) a = d * signs.get(Math.abs(d))!;
      if (a && d) models.set(cmd.action_ref, [a, d]);
    }
    const start = positions(pair);
    const allowed = new Map<number, boolean>();
    function move(at: number, d: number) {
      const p = at + d;
      if (Math.abs((p % 64) - (at % 64)) > pair!.size || p < 0 || p >= 4096) return at;
      return allowed.get(p) ? p : at;
    }
    const [[top, left]] = pair.boxes as [CoupledPair['boxes'][number]];
    for (let y = top % pair.size; y + pair.size <= 64; y += pair.size)
      for (let x = left % pair.size; x + pair.size <= 64; x += pair.size) {
        const p = y * 64 + x;
        const cells = new Set(b.rows.slice(y, y + pair.size).flatMap((r) => r.slice(x, x + pair.size)));
        allowed.set(p, start.includes(p) || (cells.size === 1 && this.floor.has([...cells][0]!)));
      }
    const route = path<PairState>(
      { positions: start, via: '' },
      (s) => s.positions[0] === s.positions[1],
      (s) => [...models].map(([via, ds]) => ({ via, positions: s.positions.map((p, i) => move(p, ds[i]!)) })),
      (s) => s.positions.join(),
      Math.min(b.left, 48),
    );
    const first = route?.[0];
    if (!route || !first) return;
    return {
      ...(projection.length ? { induction: { kind: 'covariance', projection } } : {}),
      rule: 'rendezvous',
      operations: ['C01', 'R03', 'R02', 'S06'],
      cost: route.length,
      support: 6,
      command: { action_ref: first.via, data: {} },
      test: (next) => {
        const seen = read(next, pair);
        if (!seen) return;
        const ok = same(positions(seen), first.positions);
        if (!ok && projection.length) this.veto = true;
        return ok;
      },
    };
  }
}
