import type { State } from '../push-step.ts';
import { ordered, type Endpoint, type World } from './world.ts';
import { EventOrder } from './placement.ts';

export type TargetBoard = { header: string; target: Endpoint; wallChanges: number };
function dimensions(w: World) {
  if (!w.stride || !w.problem.height)
    throw Error('Grid interchange requires the original rectangular dimensions');
  return { width: w.stride - 2, height: w.problem.height - 2, stride: w.stride };
}
export function drawBoard(w: World, state: State, goals = false) {
  const { width, height, stride } = dimensions(w);
  const rows = Array.from({ length: height }, () => Array<string>(width).fill('#'));
  const occupied = w.mask(state.boxes);
  for (const p of w.cells) {
    const label = w.labels[p]!,
      x = (label % stride) - 1,
      y = Math.floor(label / stride) - 1;
    if (x < 0 || x >= width || y < 0 || y >= height) throw RangeError('Out-of-bounds grid label');
    const on = goals && w.goal[p];
    rows[y]![x] = occupied[p] ? (on ? '*' : '$') : p === state.player ? (on ? '+' : '@') : on ? '.' : ' ';
  }
  return rows.map((row) => row.join('')).join('\n') + '\n';
}
export function readTargets(w: World, data: string, raw = false) {
  const { width, height, stride } = dimensions(w);
  const cells = new Map(w.cells.map((p) => [w.labels[p], p]));
  const lines = data.replace(/^\uFEFF/, '').split(/\r?\n/);
  const out: TargetBoard[] = [];
  for (let i = 0; i < lines.length;) {
    let header = lines[i++]!;
    if (!header.trim()) continue;
    if (!/^(?:HUB|IMAGINED|\[)/.test(header)) {
      if (!raw) continue;
      header = 'IMAGINED';
      i--;
    }
    if (i + height > lines.length) throw Error('Truncated target grid');
    let player = -1,
      wallChanges = 0;
    const boxes: number[] = [];
    for (let y = 1; y <= height; y++) {
      const line = lines[i++]!;
      if (line.trimEnd().length > width) throw Error('Target exceeds source width');
      for (let x = 1; x <= width; x++) {
        const symbol = line[x - 1],
          p = cells.get(y * stride + x);
        if (symbol === '#' && p !== undefined) {
          wallChanges++;
          if (w.goal[p] && w.start.boxes.includes(p)) boxes.push(p);
        }
        if (!symbol || !'@+$*'.includes(symbol)) continue;
        if (p === undefined) throw Error('Target occupies a closed site');
        if (symbol === '@' || symbol === '+') {
          if (player >= 0) throw Error('Multiple operators in target');
          player = p;
        } else boxes.push(p);
      }
    }
    if (player < 0 || boxes.length !== w.goals.length) throw Error('Invalid target cardinality or operator');
    const state = { boxes: ordered(boxes), player };
    state.player = w.walk(state).anchor;
    out.push({ header, target: { state, actions: [] }, wallChanges });
  }
  return out;
}
export function targetPlan(w: World, target: Endpoint) {
  const entries: { from: number; to: number }[] = [];
  const sites = ordered(target.state.boxes),
    start = w.mask(w.start.boxes);
  for (const p of sites) if (start[p]) entries.push({ from: -2, to: p });
  const initial = entries.length;
  for (const p of sites) if (!start[p]) entries.push({ from: -1, to: p });
  for (const m of target.actions) {
    const prev = entries.at(-1);
    const to = w.next(m.from, m.dir);
    if (prev && prev.from >= 0 && prev.to === m.from) prev.to = to;
    else entries.push({ from: m.from, to });
  }
  return new EventOrder(entries, initial);
}
export function exportTargetPlan(w: World, t: Endpoint) {
  const { W, E, init } = targetPlan(w, t).write(w);
  return { W, E: E.map(([a, b]) => [a!, b!]), init };
}
