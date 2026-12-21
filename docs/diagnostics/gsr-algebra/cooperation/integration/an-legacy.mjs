import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const load = (f) => import(pathToFileURL(resolve(f)));
import { readFile } from 'node:fs/promises';
let legacy;
export async function loadLegacy() {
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
