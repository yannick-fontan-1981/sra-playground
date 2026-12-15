import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import './observer.mjs';
const view = process.env.RS_VIEW;
assert.ok(['mirror', 'palette', 'transpose'].includes(view));
globalThis.interpret = async (games, request) => {
  const command = { ...request };
  const map =
    view === 'mirror'
      ? [0, 1, 2, 4, 3, 5, 6]
      : view === 'transpose'
        ? [0, 3, 4, 1, 2, 5, 6]
        : [0, 1, 2, 3, 4, 5, 6];
  const point = (x, y) => (view === 'mirror' ? [63 - x, y] : view === 'transpose' ? [y, x] : [x, y]);
  if (request.type === 'action') {
    command.actionId = map[request.actionId];
    if (request.actionId === 6) {
      const [x, y] = point(request.data.x, request.data.y);
      command.data = { x, y };
    }
  }
  const raw = await games.dispatch(command);
  const n = raw.palette.length,
    shift = view === 'mirror' ? 2 : view === 'transpose' ? 4 : 5;
  const palette = raw.palette.map((_, i) => raw.palette[(i + n - shift) % n]);
  const convert = (rows) =>
    rows.map((r, y) =>
      r.map((_, x) => {
        const [i, j] = point(x, y);
        return (rows[j][i] + shift) % n;
      }),
    );
  return {
    ...raw,
    palette,
    frame: convert(raw.frame),
    frames: raw.frames.map(convert),
    availableActionIds: raw.availableActionIds.map((i) => map[i] ?? i).sort((a, b) => a - b),
  };
};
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
