// Offline robustness check. Load only in the parent of transfer-run.mjs
// using node --import. The pilot is forked in a clean environment.
// Each map is a bijection on the public raster and its legal commands.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
export const projections = [
  'palette',
  'mirror',
  'transpose',
  'vertical',
  'halfturn',
  'clockwise',
  'counterclockwise',
  'anti',
  'combined',
  'shift',
];
// Extra control trials keep every pixel unchanged. Do not enlarge the
// historical set of visual projections used in robustness comparisons.
export const recognized = mode => projections.includes(mode) ||
  (typeof mode === 'string' && /^keys[abcd]{4}$/.test(mode) && new Set(mode.slice(4)).size === 4);
const mode = process.env.HID_VIEW;
if (mode && !process.send) {
  assert(recognized(mode));
  registerHooks({
    load(url, context, next) {
      const r = next(url, context);
      if (!url.endsWith('/scripts/hid/native.mjs')) return r;
      const body = String(r.source).replace(
        'export function dispatcher(seed)',
        'function rawDispatcher(seed)',
      );
      assert(body.includes('function rawDispatcher(seed)'));
      return {
        ...r,
        source:
          body +
          '\nexport function dispatcher(seed){return (' +
          project.toString() +
          ')(rawDispatcher(seed),' +
          JSON.stringify(mode) +
          ')}\n',
      };
    },
  });
}
// Coordinates of a public pixel in the original raster. A public arrow
// follows the same map. The action menu uses the opposite map, which
// matters for quarter turns when the menu lacks some directions.
export function project(raw, mode) {
  const identity = (x, y) => [x, y];
  const maps = {
    palette: identity,
    shift: identity,
    mirror: (x, y, n) => [n - x, y],
    transpose: (x, y) => [y, x],
    vertical: (x, y, n) => [x, n - y],
    halfturn: (x, y, n) => [n - x, n - y],
    clockwise: (x, y, n) => [y, n - x],
    counterclockwise: (x, y, n) => [n - y, x],
    anti: (x, y, n) => [n - y, n - x],
    combined: (x, y, n) => [y, n - x],
  };
  const keys = /^keys[abcd]{4}$/.test(mode) && new Set(mode.slice(4)).size === 4
    ? [0, ...Array.from(mode.slice(4), k => ' abcd'.indexOf(k))] : null;
  const lookup = keys ? identity : Object.hasOwn(maps, mode) ? maps[mode] : null;
  if (!lookup) throw Error('Unknown view');
  let size = 64;
  const dirs = [
    [0, 0],
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0],
  ];
  const forward = keys ?? dirs.map(([x, y]) => {
    const [dx, dy] = lookup(x, y, 0);
    return dirs.findIndex(([a, b]) => a === dx && b === dy);
  });
  const inv = (id) => (id <= 4 ? forward.indexOf(id) : id);
  return {
    close: () => raw.close(),
    async send(req) {
      let command = req;
      if (req.type === 'action') {
        const actionId = forward[req.actionId] ?? req.actionId;
        let data = req.data;
        if (req.actionId === 6) {
          const [x, y] = lookup(data.x, data.y, size - 1);
          data = { ...data, x, y };
        }
        command = { ...req, actionId, data };
      }
      const b = await raw.send(command);
      if (b.frame.length) size = b.frame.length;
      if (b.frame.length && size !== b.frame[0].length) throw Error('Expected a square public raster');
      const transform = pixels => pixels.map((line, j) =>
        line.map((_, i) => {
          const [x, y] = lookup(i, j, size - 1);
          const color = pixels[y][x];
          return mode === 'palette' ? (color * 5 + 3) % 16 : (mode === 'combined' || mode === 'shift') ? (color + 7) % 16 : color;
        }),
      );
      // A film is a series of views of the same world. Never expose an
      // untransformed animation alongside a projected terminal raster.
      const frame=transform(b.frame);
      const frames=b.frames?.map(transform);
      return { ...b, frame, ...(frames?{frames}:{}), availableActionIds: b.availableActionIds.map(inv).sort((a, b) => a - b) };
    },
  };
}
