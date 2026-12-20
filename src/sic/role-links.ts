import type { Board } from './context-board.ts';
import { fact, witnesses } from './algebra/inference.ts';

export type Links = {
  patterns: Record<number, number[]>;
  ground: [number, number][];
  exits: Record<number, number>;
  plate?: number;
  door?: number;
  open?: number[];
};

export function linkOpen(b: Board, links: Links) {
  const n = links.plate;
  return n !== undefined && (b.positions.includes(n) || b.cells[n] !== b.delivery!.ground[n]);
}

// Identical framed patches suggest a pair of endpoints. A contrasting
// outline and an inset with the same ink suggest a conditional opening.
export function readLinks(
  map: Map<number, number[]>,
  q: number,
  tip: number,
  floors: number[],
  cells: Record<number, number>,
): Links | undefined {
  const depth = (i: number) => Math.min(i % q, q - 1 - (i % q), Math.floor(i / q), q - 1 - Math.floor(i / q));
  const frames = [...map].filter(
    ([n, p]) =>
      !(n in cells) &&
      floors.includes(p[0]!) &&
      p[0] !== p[q + 1] &&
      p.every((v, i) => v === (depth(i) === 0 ? p[0] : depth(i) === 1 ? p[q + 1] : p[2 * q + 2])),
  );
  const site = { variable: 'site' },
    other = { variable: 'other' },
    ink = { variable: 'ink' };
  const readings = witnesses(
    frames.map(([site, p]) => fact('frame', { site, ink: p[q + 1]! }, 'patch/' + site)),
    [
      { predicate: 'frame', pattern: { site, ink } },
      { predicate: 'frame', pattern: { site: other, ink } },
    ],
    256,
    { distinct: ['site', 'other'] },
  );
  if (readings.status !== 'complete') return;
  if (frames.length === 2 && readings.value.length === 2) {
    const [a, p] = frames[0]!,
      [b, r] = frames[1]!;
    if (p[q + 1] !== tip || !p.every((v, i) => v === r[i])) return;
    return {
      patterns: { [a]: p, [b]: r },
      ground: [
        [a, p[0]!],
        [b, r[0]!],
      ],
      exits: { [a]: b, [b]: a },
    };
  }
  if (frames.length !== 1) return;
  const [plate, p] = frames[0]!,
    mark = p[q + 1]!;
  if (p[2 * q + 2] !== tip || mark === tip) return;
  const doors = [...map].filter(
    ([n, r]) =>
      !(n in cells) &&
      r[0] === mark &&
      r.every((v, i) => v === mark || (depth(i) > 0 && floors.includes(v))) &&
      r.some((v) => v !== mark),
  );
  if (doors.length !== 1) return;
  const [door, r] = doors[0]!,
    floor = r.find((v) => v !== mark)!;
  if (!r.every((v) => v === mark || v === floor)) return;
  return {
    patterns: { [plate]: p, [door]: r },
    ground: [
      [plate, p[0]!],
      [door, floor],
    ],
    exits: {},
    plate,
    door,
    open: r.map((v, i) => (depth(i) ? floor : v)),
  };
}
