import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { execFileSync } from 'node:child_process';
const base = '294154383ac872f006f2f9974dbb1400f6a50433';
const path = 'src/sic/observed-actor-composition.ts';
const oldSource = execFileSync('git', ['show', base + ':' + path], { encoding: 'utf8', maxBuffer: 4194304 });
const hook = registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.split('?')[0].endsWith(path)) return mod;
    return {
      ...mod,
      source:
        (url.endsWith('?prior') ? oldSource : String(mod.source)) +
        '\nexport {rays,transferTarget,controlRay,fresh};',
    };
  },
});
const old = await import('../../../../' + path + '?prior'),
  now = await import('../../../../' + path + '?current');
hook.deregister();
let checked = 0,
  permitted = 0;
const shape = { backing: 5, mask: [1, 3, 4, 5, 7], floor: 6, pitch: 3 };
const h = { ...now.fresh(1), shape };
const clear = {
  pixels: Array(9).fill(6),
  object: false,
  passable: true,
  gate: null,
  plateAccent: null,
  uniform: true,
  mirror: null,
};
const obstacles = [
  {},
  { object: true },
  { gate: { open: false } },
  { pixels: Array(9).fill(5) },
  {
    mirror: [
      [1, 0],
      [0, -1],
    ],
  },
  { plateAccent: 7 },
  { passable: false, uniform: false },
  'actor',
  'absent',
];
for (const [x, y] of [
  [5, 7],
  [12, 11],
])
  for (const sx of [-1, 1])
    for (const sy of [-1, 1])
      for (const order of [true, false]) {
        const arms = [
          [sx, 0],
          [0, sy],
        ];
        if (order) arms.reverse();
        const cardinal = [
          [0, 1],
          [1, 0],
          [0, -1],
          [-1, 0],
        ];
        const pivot = [x, y].join(',');
        for (const n of [1, 2, 3, 4])
          for (const [dx, dy] of cardinal) {
            const source = [x + dx * n, y + dy * n].join(',');
            for (const [ex, ey] of cardinal)
              for (const k of [n, n + 1]) {
                const target = [x + ex * k, y + ey * k].join(',');
                assert.deepEqual(
                  now.rays(pivot, source, target, arms),
                  old.rays(pivot, source, target, arms),
                );
                checked++;
              }
            const cells = arms.flatMap(([dx, dy]) =>
              Array.from({ length: n }, (_, i) => [x + dx * (i + 1), y + dy * (i + 1)].join(',')),
            );
            for (const cell of cells)
              for (const variant of obstacles) {
                const tiles = new Map(cells.map((id) => [id, clear])),
                  actors = [];
                if (variant === 'actor') actors.push({ cell });
                else if (variant === 'absent') tiles.delete(cell);
                else tiles.set(cell, { ...clear, ...variant });
                const scene = { tiles, actors, goals: [] };
                for (const [fn, args] of [
                  ['transferTarget', [scene, source, pivot, arms]],
                  ['controlRay', [scene, h, source, pivot, arms]],
                ]) {
                  const prior = old[fn](...args);
                  assert.deepEqual(now[fn](...args), prior);
                  checked++;
                  if (prior) permitted++;
                }
              }
          }
      }
console.log({ checked, permitted });
