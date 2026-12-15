import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { measureReferencePopulation } from '../../../../src/logos-engine/v6-reference-population-observation.ts';
import { measureOrderedSupportScene } from '../../../../src/logos-engine/v6-ordered-support.ts';
import { stackGoal } from '../../../../src/sic/correction-readers.ts';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { read } from '../rs09w/archive.mjs';
const load = (file) => import(pathToFileURL(resolve(file)));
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

// Public counterfactuals only. Do not call SIC, edit a state, or inspect the game implementation.
const file = process.argv[2];
const output = file + '.controls';
const lines = (p) => readFileSync(p, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const completed = new Set(existsSync(output) ? lines(output).map((x) => x.id) : []);
const engine = createGameDispatcher(loadLegacy);
const hash = (frame) => createHash('sha256').update(JSON.stringify(frame)).digest('hex');
for (const { code, decisions } of read('parcours')) {
  if (process.argv[3] && process.argv[3] !== code) continue;
  const steps = lines(file + '.flow.' + code + '.tickets');
  const boards = lines(file + '.flow.' + code + '.boards');
  const seen = new Set();
  for (const { level, readings, p } of decisions) {
    const start = steps.findIndex((t) => t.level === level) + 1;
    const stop = steps.findLastIndex((t) => t.level === level) + 1;
    for (const { role, left, due } of readings) {
      const key = [code, level, left, due, role].join('/');
      if (seen.has(key)) continue;
      seen.add(key);
      const reference = boards[left - 1].scene;
      const width = reference ? 1 : 2;
      const begin = left - width + 1;
      const readRole = async (board) => {
        if (board.levelsCompleted >= level || board.level !== level) return null;
        if (reference) {
          const scene = measureReferencePopulation(board.frame, reference);
          if (scene?.reference_digest !== p.goal) return null;
          return scene.bodies.some((b) => JSON.stringify(b.cell) === role);
        }
        const scene = await measureOrderedSupportScene(board.frame);
        if (!scene || stackGoal(scene.target, scene.configuration) !== p.goal) return null;
        return scene.configuration[scene.target].map(String).includes(role);
      };
      // The 11 arm is the executed native plan saved by 09X. In the
      // other three arms keep every unrelated command, in its original order.
      for (const arm of ['00', '01', '10']) {
        const id = key + '/' + arm;
        if (completed.has(id)) continue;
        let board = await engine.dispatch({ type: 'load', code, level });
        let before,
          intermediate,
          atDue,
          firstDifference,
          executed = 0,
          creditedAt;
        const omitted = [];
        for (let order = start; order <= stop; order++) {
          const step = steps[order - 1],
            prior = boards[order - 1];
          const same = hash(board.frame) === prior.hash;
          if (order <= begin || (arm === '10' && order <= due - width + 1))
            assert.ok(same, id + ' prefix ' + order);
          if (!same) firstDifference ??= order;
          if (order === begin) {
            before = await readRole(board);
            assert.equal(before, true, id + ' before');
          }
          const skip =
            (arm[0] === '0' && order >= begin && order <= left) ||
            (arm[1] === '0' && order > due - width && order <= due);
          if (skip) omitted.push(order);
          else {
            board = await engine.dispatch({
              type: 'action',
              actionId: Number(step.action.slice(6)),
              ...(step.data ? { data: step.data } : {}),
            });
            executed++;
          }
          if (order === left) intermediate = await readRole(board);
          if (order === due) atDue = await readRole(board);
          if (board.levelsCompleted >= level) {
            creditedAt = order;
            break;
          }
          if (board.state === 'GAME_OVER') break;
        }
        const rec = {
          id,
          code,
          level,
          role,
          arm,
          left,
          due,
          begin,
          stop,
          prefix: boards[begin - 1].hash,
          omitted,
          before,
          intermediate,
          atDue,
          executed,
          firstDifference,
          creditedAt,
          won: !!creditedAt,
          state: board.state,
          end: hash(board.frame),
        };
        appendFileSync(output, JSON.stringify(rec) + '\n');
        console.log(id, intermediate, atDue, !!creditedAt);
      }
    }
  }
}
