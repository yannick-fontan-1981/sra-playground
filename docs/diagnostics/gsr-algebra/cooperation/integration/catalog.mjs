// Public openings only, no replay or inference of a win from a frame.
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { PLAYGROUND_GAMES } from '../../../../../src/games/playground-catalog.ts';
import { createGameDispatcher } from '../../../../../src/runtime/native-game-dispatcher.ts';
import { readBoard } from '../../../../../src/sic/context-board.ts';
import { gridPermanence } from '../../../../../src/sic/algebra/grid-permanence.ts';
import { registry, developmentDirectory } from '../../../../../scripts/sic-active-receipts.mjs';

let legacy;
async function loadLegacy() {
  if (legacy) return legacy;
  const { loadPyodide } = await import('../../../../../public/vendor/pyodide/pyodide.mjs');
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

function history(code) {
  const entries = [];
  for (const dir of [developmentDirectory, registry]) {
    const path = dir + '/' + code + '.json.gz';
    if (!existsSync(path)) continue;
    const data = JSON.parse(gunzipSync(readFileSync(path)));
    const { run, origin } = data.packet ?? data;
    if (
      run?.code !== code ||
      run.mode !== 'sic' ||
      run.authority !== run.actions ||
      !run.levelStats?.every((l, i) => l.level === i + 1 && (i >= run.levels || l.won))
    )
      continue;
    entries.push({
      path,
      source: origin.sha,
      levels: run.levels,
      target: run.target,
      reason: run.reason,
      last: run.levelStats.at(-1)?.level,
      dominant: Object.entries(run.usage ?? {}).sort((a, b) => b[1] - a[1])[0]?.[0],
    });
  }
  return entries;
}
const games = createGameDispatcher(loadLegacy);
const results = [];
for (const { code, group, levels } of PLAYGROUND_GAMES) {
  const row = { code, group, levels, history: history(code) };
  try {
    const view = await games.dispatch({ type: 'load', code, level: 1 });
    if (!view.frame?.length || view.levelsCompleted !== 0) throw Error('no fresh frame');
    const b = readBoard(view.frame);
    Object.assign(row, {
      levels: view.levelCount ?? levels,
      commands: view.availableActionIds,
      frame: createHash('sha256').update(JSON.stringify(view.frame)).digest('hex'),
      tracks: gridPermanence().locate(view.frame).size,
      roles: b?.positions.length ?? 0,
      model: b?.delivery?.links ? 'links' : b?.delivery ? 'delivery' : b ? 'routes' : null,
    });
  } catch (e) {
    row.error = String(e).slice(0, 160);
  }
  results.push(row);
}
await writeFile(new URL('catalog.json', import.meta.url), JSON.stringify(results, null, 2) + '\n');
console.log(
  results.length,
  results.filter((x) => x.frame).length,
  results.filter((x) => x.history.length).length,
  results.filter((x) => x.error).slice(0, 1),
  results.filter((x) => x.model).map((x) => x.code),
);
