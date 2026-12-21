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
import report from './AN8.json' with { type: 'json' };
import { measureJointTransport, exactJointPath } from '../../../../../src/logos-engine/v6-joint-transport.ts';
const [dir, code] = process.argv.slice(2);
const files = fs.readdirSync(dir, { recursive: true });
const hash = (b) =>
  createHash('sha256')
    .update(JSON.stringify([b.frame, b.frames, b.level, b.levelsCompleted, b.state, b.availableActionIds]))
    .digest('hex');
for (const arm of ['observe', 'active']) {
  const file = files.find((f) => f.endsWith(code + '.' + arm + '.json'));
  const { events, r } = read(
    resolve(dir, file.slice(0, -5)),
    catalog.find((x) => x.code === code),
    arm,
    true,
    undefined,
    report.source,
    true,
  );
  let b = await game({ type: 'load', code, level: 1 }),
    actions = 0;
  let audit = false;
  for (const [type, s, ticket, owner, from, to, credit] of events) {
    if (type === 'pilot') audit = actions === 0 && s.strategy === 'trial-push-test';

    if (type === 'level') assert.equal(hash(b), ticket);
    if (type !== 'effect') continue;
    assert.equal(ticket, 'solo/' + ++actions);
    assert.equal(hash(b), from);
    b = await game({ type: 'action', actionId: s.id, data: s.data });
    assert.equal(hash(b), to);
    assert.equal(b.levelsCompleted, credit);
    // Retrospective check only. No access to the actor, no plan fed back.
    if (audit) {
      const scene = measureJointTransport(b.frame, []);
      try {
        exactJointPath(
          scene,
          { ACTION1: [0, -1], ACTION2: [0, 1], ACTION3: [-1, 0], ACTION4: [1, 0] },
          performance.now() / 1000 + 1,
        );
        console.log('Possible continuation');
      } catch (e) {
        if (!/Observed body on certified dead cell/.test(e.message)) throw e;
        console.log(code, arm, ticket, [...scene.boxes], [...scene.targets], e.message);
      }
    }
  }
  assert.equal(b.levelsCompleted, r.levels);
  assert.equal(actions, r.actions);
  console.log({ code, arm, actions, won: r.levels });
}
