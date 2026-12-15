import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
if (process.env.RS_GEOMETRY) await import('./observer.mjs');
export function transform(view) {
  assert.ok(['rotation', 'recode'].includes(view));
  const rotate = view === 'rotation';
  const map = rotate ? [0, 3, 4, 2, 1, 5, 6] : [0, 3, 1, 2, 4, 5, 6];
  const shift = rotate ? 9 : 6;
  const point = (x, y) => (rotate ? [y, 63 - x] : [x, y]);
  return async (games, request) => {
    const command = { ...request };
    if (request.type === 'action') {
      command.actionId = map[request.actionId] ?? request.actionId;
      if (request.actionId === 6) {
        const [x, y] = point(request.data.x, request.data.y);
        command.data = { x, y };
      }
    }
    const raw = await games.dispatch(command);
    const n = raw.palette.length,
      palette = raw.palette.map((_, i) => raw.palette[(i + n - shift) % n]);
    const convert = (rows) => {
      const copy = rows.map((row, y) =>
        row.map((_, x) => {
          const [i, j] = point(x, y);
          return (rows[j][i] + shift) % n;
        }),
      );
      // Change the visible geometry of all alternating 3x3 motifs,
      // independent of their colours, positions, and of the operations.
      if (!rotate) {
        const image = copy.map((r) => r.slice());
        for (let y = 0; y + 2 < image.length; y++)
          for (let x = 0; x + 2 < image[y].length; x++) {
            const a = image[y][x],
              b = image[y][x + 1];
            if (a === b) continue;
            const p = image.slice(y, y + 3).flatMap((r) => r.slice(x, x + 3));
            if (p.every((v, j) => v === (j % 2 === 0 ? a : b))) copy[y + 1][x + 1] = b;
          }
      }
      return copy;
    };
    return {
      ...raw,
      frame: convert(raw.frame),
      frames: raw.frames.map(convert),
      palette,
      availableActionIds: raw.availableActionIds
        .map((i) => (map.indexOf(i) === -1 ? i : map.indexOf(i)))
        .sort((a, b) => a - b),
    };
  };
}
if (process.env.RS_GEOMETRY) {
  globalThis.interpret = transform(process.env.RS_GEOMETRY);
  registerHooks({
    load(url, ctx, next) {
      const m = next(url, ctx);
      if (!url.endsWith('/scripts/check-sic-chronological.mjs')) return m;
      const s = String(m.source),
        key = 'const game=request=>games.dispatch(request);';
      assert.equal(s.split(key).length, 2);
      return { ...m, source: s.replace(key, 'const game=request=>globalThis.interpret(games,request);') };
    },
  });
}
