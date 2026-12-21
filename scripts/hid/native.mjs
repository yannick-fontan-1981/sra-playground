// Replay only. Match an-replay.mjs and seed only the dispatcher in this dedicated process.
import { registerHooks } from 'node:module';
import { readFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createGameDispatcher } from '../../src/runtime/native-game-dispatcher.ts';

let legacy;
async function loadPython() {
  const vendor = resolve('public/vendor/pyodide');
  const { loadPyodide } = await import(pathToFileURL(resolve(vendor, 'pyodide.mjs')).href);
  const py = await loadPyodide({ indexURL: vendor + sep, stdout() {}, stderr() {} });
  await py.loadPackage(['numpy', 'pydantic', 'typing-extensions']);
  for (const name of ['custom-games.zip', 'official-games.zip'])
    py.unpackArchive(new Uint8Array(await readFile(resolve('public/python', name))), 'zip', { extractDir: '/games' });
  for (const name of ['game_bridge.py', 'official_adapter.py', 'custom_level_navigation.py'])
    py.FS.writeFile('/games/' + name, await readFile(resolve('public/python', name), 'utf8'));
  py.runPython("import sys\nsys.path.insert(0, '/games')\nfrom game_bridge import dispatch");
  return { dispatch(request) {
    py.globals.set('_request', JSON.stringify(request));
    const packet = JSON.parse(py.runPython('dispatch(_request)'));
    if (packet.error) throw Error(packet.error);
    return packet;
  } };
}

export function dispatcher(seed) {
  const hook = registerHooks({
    load(url, context, next) {
      const result = next(url, context);
      if (url.includes('/src/games/') && url.endsWith('/backend.ts')) {
        result.source = String(result.source).replace(
          'const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;', 'const seed = ' + seed + ';',
        );
      }
      return result;
    },
  });
  const engine = createGameDispatcher(() => legacy ??= loadPython());
  return { send: request => engine.dispatch(request), close: () => hook.deregister() };
}
