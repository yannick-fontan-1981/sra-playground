import type { State } from '../push-step.ts';
import { ordered, type World } from './world.ts';
import { knownPath } from './known-path.ts';
import type { Layout } from './plan-v2.ts';

export type PlanStep = State & {
  index: number;
  from: number;
  to: number;
  remove: boolean;
  parent?: number;
};
export type PlanAuditInput = { kind: 'path' | 'tree' | 'cells'; rows: PlanStep[] };
export function fromCommands(w: World, commands: number[]) {
  const path = knownPath(w, commands);
  const on = w.start.boxes.slice(),
    seen = new Set<number>();
  const moves = path.moves.map(({ from, to }, index) => {
    const id = on.indexOf(from);
    if (id < 0) throw Error('Reference transfer does not identify a load');
    on[id] = to;
    const remove = !seen.has(id);
    seen.add(id);
    return { index, id, remove, from: to, to: from };
  });
  const rows: PlanStep[] = [
    { ...path.states[moves.length]!, index: moves.length, from: -1, to: -1, remove: false },
  ];
  for (const { id, ...move } of moves.reverse()) {
    on[id] = move.remove ? -1 : move.to;
    rows.push({ ...move, boxes: ordered(on.filter((p) => p >= 0)), player: path.states[move.index]!.player });
  }
  return rows;
}
/** A witness numbers the unpadded diagram. Non-grid graphs use external
 * labels directly. All comparisons inside the planner use local IDs. */
function labels(w: World) {
  const width = w.stride ? w.stride - 2 : w.size;
  const encode = (site: number) => {
    const n = w.labels[site]!;
    if (!w.stride) return n;
    return (Math.floor(n / w.stride) - 1) * width + (n % w.stride) - 1;
  };
  const sites = new Map(w.cells.map((b) => [encode(b), b]));
  function decode(raw: string | undefined) {
    const id = sites.get(Number(raw));
    if (!raw || id === undefined) throw Error('Unknown witness site ' + raw);
    return id;
  }
  return { width, encode, decode };
}
export function readWitness(w: World, text: string, tree = false) {
  const { width, decode } = labels(w);
  const rows: PlanStep[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith('W ')) {
      if (Number(line.slice(2)) !== width) throw Error('Witness width mismatch');
      continue;
    }
    const [head, loads, operator] = line.split('|');
    if (loads === undefined || operator === undefined) continue;
    const parts = head!.trim().split(/\s+/);
    const root = parts[0] === 'R';
    if (!root && (tree ? parts[0] !== 'I' || parts[6] !== 'E' : parts[0] !== 'S')) continue;
    const boxes = loads.trim() ? ordered(loads.trim().split(/\s+/).map(decode)) : [];
    const player = decode(operator.trim());
    if (boxes.length > w.goals.length || new Set(boxes).size !== boxes.length || boxes.includes(player))
      throw Error('Invalid witness layout');
    const offset = tree ? 4 : 2;
    const from = root ? -1 : decode(parts[offset]);
    const to = root ? -1 : decode(parts[offset + 1]);
    const index = Number(parts[1] ?? rows.length);
    const parent = tree && !root ? Number(parts[3]) : undefined;
    const remove = !root && (tree ? !boxes.includes(to) : parts[4] === 'D');
    rows.push({ index, from, to, remove, boxes, player, parent });
  }
  if (!rows.length) throw Error('Empty planner witness');
  return rows;
}
export function planChain(best: Layout) {
  const rows: PlanStep[] = [];
  for (let p: Layout | undefined = best; p; p = p.parent) {
    const m = p.via;
    rows.push({
      index: p.id,
      boxes: ordered(p.boxes),
      player: p.player,
      from: m?.from ?? -1,
      to: m?.to ?? -1,
      remove: !!m?.remove,
    });
  }
  return rows.reverse();
}
export function writeWitness(w: World, rows: PlanStep[], tree = false) {
  const { width, encode } = labels(w);
  let data = 'W ' + width + '\n';
  for (const [i, row] of rows.entries()) {
    const move =
      row.from < 0
        ? 'R ' + row.index
        : tree
          ? `I ${row.index} 0 ${row.parent ?? i - 1} ${encode(row.from)} ${encode(row.to)} E`
          : `S ${row.index} ${encode(row.from)} ${encode(row.to)} ${row.remove ? 'D' : 'P'}`;
    data += move + ' | ' + row.boxes.map(encode).join(' ') + ' | ' + encode(row.player) + '\n';
  }
  return data;
}
