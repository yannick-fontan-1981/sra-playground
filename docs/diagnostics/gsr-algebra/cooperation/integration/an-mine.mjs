import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import fs from 'node:fs';
const load = (f) => import(pathToFileURL(resolve(f)));
const { createGameDispatcher } = await load('src/runtime/native-game-dispatcher.ts');
import { readFile } from 'node:fs/promises';
let legacy;
async function loadLegacy() {
  if (legacy) return legacy;
  const { loadPyodide } = await load('public/vendor/pyodide/pyodide.mjs');
  const py = await loadPyodide({
    indexURL: resolve('public/vendor/pyodide'),
    stdout: () => {},
    stderr: () => {},
  });
  await py.loadPackage(['numpy', 'pydantic', 'typing-extensions']);
  for (const name of ['custom-games.zip', 'official-games.zip'])
    py.unpackArchive(new Uint8Array(await readFile(resolve('public/python', name))), 'zip', {
      extractDir: '/games',
    });
  for (const name of ['game_bridge.py', 'official_adapter.py', 'custom_level_navigation.py'])
    py.FS.writeFile('/games/' + name, await readFile(resolve('public/python', name), 'utf8'));
  py.runPython("import sys\nsys.path.insert(0, '/games')\nfrom game_bridge import dispatch");
  function dispatch(request) {
    py.globals.set('_test_request', JSON.stringify(request));
    const packet = JSON.parse(py.runPython('dispatch(_test_request)'));
    if (packet.error) throw new Error(packet.error);
    return { ...packet, gameCode: packet.code ?? packet.gameCode };
  }
  legacy = { dispatch };
  return legacy;
}

const games = createGameDispatcher(loadLegacy);
const game = (r) => games.dispatch(r);

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { load as read } from './i1-review.mjs';
import catalog from './catalog.json' with { type: 'json' };
import report from './I16b.json' with { type: 'json' };

import {
  measureCoupledPairs,
  matchCoupledPair,
} from '../../../../../src/logos-engine/v6-coupled-pair-observation.ts';
import folds from './I9-training.json' with { type: 'json' };
const [dir, out] = process.argv.slice(2);
const files = fs.readdirSync(dir, { recursive: true });
const hash = (b) =>
  createHash('sha256')
    .update(JSON.stringify([b.frame, b.frames, b.level, b.levelsCompleted, b.state, b.availableActionIds]))
    .digest('hex');
// Reproduce the campaign's per-game seed in the dispatcher only.
import { registerHooks } from 'node:module';
let seed;
registerHooks({
  load(url, context, next) {
    const result = next(url, context);
    if (url.includes('/src/games/') && url.endsWith('/backend.ts'))
      result.source = String(result.source).replace(
        'const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;',
        'const seed = ' + seed + ';',
      );
    return result;
  },
});
crypto.randomUUID = () => '98d555fa-6cf9-42fc-b483-9225bfc834d9';
const result = [];
// Keep a single public witness per law, family, source and level.
// Neither the command sequence nor the screen coordinates enter the agent.
function compact(samples) {
  const groups = new Map();
  for (const { post, a, c, ...x } of samples) {
    const axis = Math.abs(a),
      parity = Math.sign(a * c);
    const key = [axis, parity, x.code, x.level, x.size].join('/');
    if (!groups.has(key)) groups.set(key, { ...x, post, axis, parity, support: 0 });
    groups.get(key).support++;
  }
  return [...groups.values()];
}
for (const item of catalog) {
  const { code } = item;
  const file = files.find((f) => f.split(/[\\/]/).pop() === code + '.active.json');
  const { events, r } = read(
    resolve(dir, file.slice(0, -5)),
    item,
    'active',
    true,
    undefined,
    report.source,
    false,
  );
  const effects = events.filter((e) => e[0] === 'effect');
  if (!r.levels || effects.filter((e) => e[3] === 'sic_verify_coupled_route').length < 8) continue;
  seed = parseInt(
    createHash('sha256')
      .update('I1/' + code)
      .digest('hex')
      .slice(0, 8),
    16,
  );
  let b = await game({ type: 'load', code, level: 1 });
  for (let lev = 1; lev <= r.levels; lev++) {
    const found = [];
    let pairs = measureCoupledPairs(b.frame);

    while (b.levelsCompleted < lev) {
      const [, s, , , pre, post] = effects.shift();
      assert.equal(hash(b), pre, code + ' pre ' + lev);
      b = await game({ type: 'action', actionId: s.id, data: s.data });
      assert.equal(hash(b), post, code + ' post ' + lev);

      if (b.levelsCompleted === lev) break;
      const next = measureCoupledPairs(b.frame);
      for (const p of pairs) {
        const k = [p.value, p.size].join(':');
        const q = next.find((q) => q.value === p.value && q.size === p.size);
        const m = q && matchCoupledPair(p, q);
        if (!m || s.id > 4) continue;
        q.boxes = m.boxes;
        const [a, c] = m.deltas.map(([y, x]) => (y * 64 + x) / p.size);
        if (![a, c].every((z) => [0, 1, -1, 64, -64].includes(z)) || (!a && !c)) continue;
        if (!a || !c || Math.abs(a) !== Math.abs(c)) continue;
        found.push({ code, group: folds.index[code], level: lev, pre, post, size: p.size, a, c });
      }
      pairs = next;
    }

    result.push(...compact(found));
  }
}
assert(result.length);
fs.writeFileSync(out, JSON.stringify(result, null, 2) + '\n');
