// A failed forecast can be locally right and incomplete elsewhere.
// Fit a rule for the residual independently of the original predictor.
// A change is represented by a connected footprint, not its pixel count.
import { rasterComponents, type NativeRows, type Pixel } from '../../logos-engine/v6-native-observer.ts';
import { checkBudget } from './relations.ts';
import { trackingLimits } from './grid-tracking.ts';

type Observation = {
  scope: string;
  receipt: string;
  anchor: Pixel;
  step: Pixel;
  projected: NativeRows;
  observed: NativeRows;
};
type Stamp = { origin: Pixel; signal: readonly (readonly [number, number, number])[] };
const signature = (p: Stamp) => JSON.stringify(p.signal);
const shifted = (a: Pixel, b: Pixel): Pixel => [a[0] - b[0], a[1] - b[1]];
const plus = (a: Pixel, b: Pixel): Pixel => [a[0] + b[0], a[1] + b[1]];
const same = (a: Pixel, b: Pixel) => a[0] === b[0] && a[1] === b[1];
const offsets: ((p: Pixel) => Pixel)[] = [() => [0, 0]];
for (const u of [-1, 1])
  for (const v of [-1, 1]) {
    offsets.push(
      ([x, y]) => [u * x, v * y],
      ([x, y]) => [u * y, v * x],
    );
  }

function patches({ projected, observed }: Observation) {
  const width = projected[0]!.length;
  const flags = projected.map((r, j) => r.map((v, i) => Number(v !== observed[j]![i])));
  const result: Stamp[] = [];
  const seen = new Set<string>();
  for (const {
    pixels,
    bbox: [x, y],
    color,
  } of rasterComponents(flags)) {
    if (!color) continue;
    if (pixels.length > trackingLimits.maxArea || result.length >= trackingLimits.maxComponents) return;
    const signal = pixels
      .slice()
      .sort((a, b) => a - b)
      .map((index) => {
        const i = index % width,
          j = Math.floor(index / width);
        return [i - x, j - y, observed[j]![i]!] as const;
      });
    const entry: Stamp = { origin: [x, y], signal };
    if (seen.has(signature(entry))) return; // ambiguous correspondence
    seen.add(signature(entry));
    result.push(entry);
  }
  return result;
}

export function learnResidual(samples: readonly Observation[], limit: number) {
  checkBudget(limit);
  const first = samples[0],
    width = first?.projected[0]?.length;
  if (!first || !first.scope || !width) return;
  const height = first.projected.length;
  const matches = (frame: NativeRows) =>
    frame.length === height && frame.every((row) => row.length === width);
  const seen = new Set<string>();
  const events: { anchor: Pixel; step: Pixel; stamps: Stamp[] }[] = [];
  let work = 0;
  // A fixed image position, a translation, a reflection or a quarter turn.
  // Do not condition on the action label or use the target's future frame.
  for (const s of samples) {
    if (
      !s.receipt ||
      seen.has(s.receipt) ||
      s.scope !== first.scope ||
      !s.anchor.every(Number.isSafeInteger) ||
      !s.step.every(Number.isSafeInteger) ||
      !matches(s.projected) ||
      !matches(s.observed)
    )
      return;
    seen.add(s.receipt);
    if (width * height > limit - work) return { status: 'incomplete', work } as const;
    work += width * height;
    const stamps = patches(s);
    if (!stamps) return { status: 'ambiguous', work } as const;
    events.push({ anchor: [...s.anchor], step: [...s.step], stamps });
  }
  const active = events.filter((e) => e.stamps.length);
  const seed = active[0];
  if (!seed || active.length === events.length || active.every((t) => same(t.anchor, seed.anchor)))
    return { status: 'insufficient', work } as const;
  const axis = ([0, 1] as const).find((k) => active.every((e) => e.anchor[k] === seed.anchor[k]));
  if (axis === undefined || active.some((e) => e.stamps.length !== seed.stamps.length))
    return { status: 'refuted', work } as const;
  // Occupancy, crossing from either side and arrival from a given
  // direction agree on many short traces. Keep all surviving guards.
  const direction = Math.sign(seed.step[axis]);
  const gates = {
    position: (_: number) => true,
    arrival: (d: number) => d !== 0,
    directed: (d: number) => d !== 0 && Math.sign(d) === direction,
  };
  const fires = (test: (v: number) => boolean, a: Pixel, d: Pixel) =>
    a[axis] === seed.anchor[axis] && test(d[axis]);
  const guards = Object.entries(gates).filter(([, test]) =>
    events.every((e) => fires(test, e.anchor, e.step) === !!e.stamps.length),
  );
  if (!guards.length) return { status: 'refuted', work } as const;
  const rules: { stamp: Stamp; candidates: typeof offsets }[] = [];
  for (const stamp of seed.stamps) {
    const candidates = [];
    for (const transform of offsets) {
      if (active.length > limit - work) return { status: 'incomplete', work } as const;
      work += active.length;
      if (
        active.every((e) => {
          const target = plus(stamp.origin, transform(shifted(e.anchor, seed.anchor)));
          return e.stamps.some((p) => signature(p) === signature(stamp) && same(p.origin, target));
        })
      )
        candidates.push(transform);
    }
    if (!candidates.length) return { status: 'refuted', work } as const;
    rules.push({ stamp, candidates });
  }
  const localScope = first.scope;
  const predict = (scope: string, anchor: Pixel, step: Pixel, projection: NativeRows) => {
    if (
      scope !== localScope ||
      !matches(projection) ||
      !anchor.every(Number.isSafeInteger) ||
      !step.every(Number.isSafeInteger)
    )
      return;
    const votes = guards.map(([, test]) => fires(test, anchor, step));
    if (!votes.every((v) => v === votes[0])) return;
    if (!votes[0]) return projection;
    const next = projection.map((row) => row.slice()),
      written = new Set<number>();
    for (const { stamp, candidates } of rules) {
      const delta = shifted(anchor, seed.anchor);
      const offset = candidates[0]!(delta);
      if (!candidates.every((f) => same(f(delta), offset))) return;
      const [x, y] = plus(stamp.origin, offset);
      for (const [a, b, v] of stamp.signal) {
        const i = x + a,
          j = y + b,
          key = j * width + i;
        if (i < 0 || i >= width || j < 0 || j >= height || written.has(key)) return;
        written.add(key);
        next[j]![i] = v;
      }
    }
    return next;
  };
  return {
    status: 'model',
    axis,
    work,
    guards: guards.map(([name]) => name),
    sources: [...seen],
    choices: rules.map((r) => r.candidates.length),
    predict,
  } as const;
}
