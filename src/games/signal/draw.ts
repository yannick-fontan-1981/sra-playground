import type { Layout, Round } from './round.ts';
export const palette = [
  '#0c1626',
  '#172c40',
  '#2d485c',
  '#567389',
  '#d4e8eb',
  '#ffcb59',
  '#4fe1c0',
  '#ff737d',
  '#60b4ff',
  '#d6a2ff',
  '#ffae56',
  '#32c8ee',
  '#ff986a',
  '#dae864',
  '#e396db',
  '#60efbd',
];
export function draw(l: Layout, r: Round, active = -1, flash = false) {
  const rows = Array.from({ length: 64 }, () => Array<number>(64).fill(0));
  function box(x: number, y: number, w: number, h: number, v: number) {
    for (let j = y; j < y + h; j++) rows[j]!.fill(v, x, x + w);
  }
  const dot = (x: number, y: number, v: number) => box(x, y, 1, 1, v);
  const tanks = l.kind === 'RSRV';
  for (let y = 1; y < 64; y += 4) for (let x = 1; x < 64; x += 4) dot(x, y, 1);
  // A segmented battery and a bolt. Segment outlines remain after use.
  const bx = tanks ? 3 : 4,
    by = tanks ? 55 : 3;
  box(bx, by, 3, 7, 1);
  box(bx + 1, by, 2, 2, 5);
  box(bx, by + 2, 2, 2, 5);
  box(bx + 1, by + 3, 2, 2, 5);
  dot(bx + 1, by + 5, 5);
  for (let i = 0; i < l.cost; i++) {
    const x = bx + 5 + i * (tanks ? 5 : 6);
    box(x, by, 4, 6, 3);
    box(x + 1, by + 1, 2, 4, i < r.energy ? 5 : 0);
  }
  if (!tanks) {
    box(42, 5, 17, 1, 2);
    for (let i = 0; i < 3; i++) {
      box(41 + i * 8, 4, 3, 3, 3);
      dot(42 + i * 8, 5, i === 1 ? 5 : 0);
    }
    box(3, 29, 58, 1, 2);
    for (let i = 0; i < 4; i++) {
      box(9 + 15 * i, 30, 1, 4, 3);
      dot(9 + 15 * i, 29, 4);
    }
  } else {
    box(30, 7, 1, 47, 3); // End at the last junction, above the charge meter.
    for (let i = 0; i < 4; i++) {
      box(30, 8 + 15 * i, 4, 2, 2);
      dot(30, 8 + 15 * i, 4);
    }
    for (let i = 0; i < 3; i++) {
      const x = 5 + i * 9;
      box(x, 6 + (i % 2) * 2, 2, 6, 12 - (i % 2));
      box(x - 1, 5 + (i % 2) * 2, 4, 2, 3);
      box(x, 12 + (i % 2) * 2, 2, 2, 4);
    }
  }
  for (const [i, color] of l.colors.entries()) {
    const n = l.capacity[i]!,
      value = r.values[i]!;
    const x = tanks ? 2 + i * 9 : Math.floor(32 + (i - (l.colors.length - 1) / 2) * 12) - 3;
    const y = tanks ? 40 : 17;
    const full = value === n;
    if (tanks) {
      box(x - 1, 18, 9, 30, 2);
      box(x, 19, 7, 28, 1);
      box(x + 1, 16, 5, 3, 3);
      box(x + 2, 16, 3, 1, 4);
      box(x + 3, 48, 1, 3, 3);
      box(x, 50, 8, 1, 2);
      for (let j = 0; j < 3; j++) box(x + 2 - (j % 2), 21 + j * 2, 2 + (j % 2) * 2, 1, color);
    } else {
      box(x + 3, 22, 1, 8, full ? color : 3);
      box(x - 2, y - 2, 11, 9, 2);
      box(x - 1, y - 1, 9, 7, 0);
      box(x + 2, y - 4, 3, 2, full ? color : 3);
      if (full) {
        dot(x + 3, y - 6, 4);
        dot(x, y - 4, 4);
        dot(x + 6, y - 4, 4);
      }
    }
    for (let j = 0; j < n; j++) {
      const t = y - j * 6;
      box(x, t, 7, 5, color);
      box(x + 1, t + 1, 5, 3, j < value ? color : 0);
      if (j < value) box(x + 1, t + 1, 2, 1, 4);
    }
    if (full) {
      box(x + 2, y + 6, 3, 1, color);
      dot(x + 3, y + 7, 4);
    }
  }
  for (const [i, [x, y]] of l.points.entries()) {
    const on = i === active;
    box(x, y + 1, 13, 12, 1);
    if (!on && !r.available[i]) {
      box(x, y, 13, 12, 1);
      box(x + 1, y + 1, 11, 10, 0);
      for (let k = 0; k < 4; k++) {
        dot(x + 4 + k, y + 4 + k, 2);
        dot(x + 7 - k, y + 4 + k, 2);
      }
      continue;
    }
    box(x, y, 13, 12, on ? 5 : 3);
    box(x + 1, y + 1, 11, 10, 1);
    box(x + 6, y + 1, 1, 10, 2);
    for (let s = 0; s < 2; s++) {
      const u = x + 2 + 6 * s,
        items = l.cards[i]![s]!;
      if (
        on &&
        flash &&
        (s === l.side || l.cards[i]!.every((c) => [...c].sort().join() === [...items].sort().join()))
      )
        box(u - 1, y + 1, 5, 10, 4);
      for (let j = 0; j < items.length; j++) {
        const tint = l.colors[items[j]!]!,
          v = y + (items.length === 1 ? 4 : 2 + j * 5);
        box(u, v, 3, 3, tint);
      }
    }
  }
  return rows;
}
