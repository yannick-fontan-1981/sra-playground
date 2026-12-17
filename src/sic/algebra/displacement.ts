// Fit a reversible description of one visible translation. Require a
// disjoint footprint, a uniform reveal and no unexplained changed pixels.
// A plausible move is a conjecture, including on a familiar surface.
import type { NativeRows, Pixel } from '../../logos-engine/v6-native-observer.ts';
import { trackingLimits } from './grid-tracking.ts';
import { fact } from './inference.ts';
import { relationalMemory, type Episode } from './analogy.ts';

type Patch = { x: number; y: number; value: number };
export type Displacement = {
  input: string;
  receipt: string;
  offset: Pixel;
  patch: readonly (Patch & { under: number })[];
  revealed: number;
};
export function sameImage(a: NativeRows, b: NativeRows) {
  return (
    a.length === b.length &&
    a.every((row, y) => row.length === b[y]!.length && row.every((v, x) => b[y]![x] === v))
  );
}
export function inferDisplacement(a: NativeRows, b: NativeRows, input: string, receipt: string) {
  const width = a[0]?.length;
  if (
    !input ||
    !receipt ||
    !width ||
    a.length !== b.length ||
    a.some((r, y) => r.length !== width || b[y]?.length !== width)
  )
    return;
  const changed: Patch[] = [];
  for (const [y, row] of a.entries())
    for (const [x, value] of row.entries()) {
      if (b[y]![x] === value) continue;
      if (changed.length >= 2 * trackingLimits.maxArea) return;
      changed.push({ x, y, value });
    }
  const first = changed[0];
  if (!first || changed.length % 2) return;
  const options = new Map<string, Displacement>();
  for (const other of changed.slice(1))
    for (const sign of [-1, 1]) {
      const dx: number = sign * (other.x - first.x),
        dy: number = sign * (other.y - first.y);
      const key = dx + '/' + dy;
      if (options.has(key)) continue;
      const patch: Array<Patch & { under: number }> = [];
      let revealed: number | undefined;
      const used = new Set<number>();
      for (const { x, y, value } of changed) {
        const tx = x + dx,
          ty = y + dy;
        if (b[ty]?.[tx] !== value || a[ty]?.[tx] === value) continue;
        revealed ??= b[y]![x]!;
        const from = y * width + x,
          to = ty * width + tx;
        if (b[y]![x] !== revealed || used.has(from) || used.has(to)) break;
        used.add(from);
        used.add(to);
        patch.push({ x: tx, y: ty, value, under: a[ty]![tx]! });
      }
      if (revealed !== undefined && used.size === changed.length)
        options.set(key, { input, receipt, offset: [dx || 0, dy || 0], patch, revealed });
    }
  if (options.size === 1) return [...options.values()][0]!;
}

// Keep the readout local. Never copy a pixel or command from another game.
export function projectDisplacement(s: Displacement, b: NativeRows) {
  const [dx, dy] = s.offset;
  if (!s.patch.every(({ x, y, value }) => b[y]?.[x] === value)) return;
  const patch = s.patch.map(({ x, y, value }) => ({ x: x + dx, y: y + dy, value }));
  const surfaces = new Set(patch.map(({ x, y }) => b[y]?.[x]));
  const exposure = surfaces.has(undefined)
    ? 'edge'
    : surfaces.size > 1
      ? 'mixed'
      : surfaces.has(s.revealed)
        ? 'same'
        : 'other';
  const role = { input: s.input };
  const premises = [fact('translated', role, s.receipt), fact('ahead/' + exposure, role, s.receipt)];
  const slide = (restore: boolean | readonly number[] = true) => {
    if (typeof restore !== 'boolean' && restore.length !== s.patch.length) return;
    if (exposure === 'edge') return;
    const frame = b.map((row) => [...row]);
    for (const [i, { x, y, under }] of s.patch.entries())
      frame[y]![x] = typeof restore === 'boolean' ? (restore ? under : s.revealed) : restore[i]!;
    for (const { x, y, value } of patch) frame[y]![x] = value;
    return { frame, motion: { ...s, patch: patch.map((p) => ({ ...p, under: b[p.y]![p.x]! })) } };
  };
  return { role, premises, exposure, b, slide };
}

export type Scene = NonNullable<ReturnType<typeof projectDisplacement>>;
export function observeContinuation(
  scene: Scene,
  after: NativeRows,
  group: string,
  receipt: string,
): Episode[] {
  const { role, premises, b } = scene;
  const slide = scene.slide();
  return [
    ['rest', sameImage(b, after)],
    ['slide', !!slide && sameImage(slide.frame, after)],
  ].map(([effect, seen]) => ({
    receipt: receipt + '/' + effect,
    group,
    premises,
    basis: 'observed',
    result: fact('motion/' + effect, role, receipt, !seen),
  }));
}
export function recallContinuation(episodes: readonly Episode[]) {
  const recall = relationalMemory(episodes);
  return (s: Scene, limit: number) => {
    const alternatives = [];
    let compared = 0;
    for (const kind of ['rest', 'slide'] as const) {
      const r = recall(s.premises, 'motion/' + kind, limit - compared);
      compared += r.compared;
      if (r.status !== 'complete') return { status: 'incomplete', compared } as const;
      if (r.predictions.some((t) => t.status === 'conflict'))
        return { status: 'conflict', compared } as const;
      const prediction = r.predictions.find((t) => t.status === 'hypothesis');
      if (prediction) alternatives.push({ kind, prediction });
    }
    const only = alternatives[0];
    if (alternatives.length !== 1 || !only) return { status: 'unknown', compared } as const;
    const frame = only.kind === 'rest' ? s.b : s.slide()?.frame;
    return frame
      ? ({ status: 'forecast', compared, frame, ...only } as const)
      : ({ status: 'unknown', compared } as const);
  };
}
