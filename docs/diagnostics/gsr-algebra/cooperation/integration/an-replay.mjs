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

import { measureJointTransport, exactJointPath } from '../../../../../src/logos-engine/v6-joint-transport.ts';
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
const [dir, code, id = 'AN8', ...arms] = process.argv.slice(2);
assert(/^AN\d+[bc]?$/.test(id));
const report = ['AN228b', 'AN228c'].includes(id)
  ? (await import('./an96-versions.mjs')).version(id)
  : (await import('./' + id + '.json', { with: { type: 'json' } })).default;
assert(catalog.some((x) => x.code === code));
seed = parseInt(
  createHash('sha256')
    .update('I1/' + code)
    .digest('hex')
    .slice(0, 8),
  16,
);

const files = fs.readdirSync(dir, { recursive: true });
const packet = (b) => [b.frame, b.frames, b.level, b.levelsCompleted, b.state, b.availableActionIds];
const hash = (b) =>
  createHash('sha256')
    .update(JSON.stringify(packet(b)))
    .digest('hex');
const capture = arms.find((x) => x.startsWith('--percepts='))?.slice('--percepts='.length);
const fork = arms.includes('--trial');
const variants = arms.filter(
  (x) =>
    x !== '--investigate' &&
    x !== '--extended' &&
    x !== '--policy' &&
    x !== '--trial' &&
    !x.startsWith('--percepts='),
);
if (capture) assert.deepEqual([id, ...variants], ['AN228c', 'active']);
for (const arm of variants.length ? variants : ['observe', 'active']) {
  const file = files.find((f) => f.split(/[\\/]/).pop() === code + '.' + arm + '.json');
  const { events, r } = read(
    resolve(dir, file.slice(0, -5)),
    catalog.find((x) => x.code === code),
    arm,
    true,
    undefined,
    report.sha ?? report.source,
    true,
  );
  if (fork) {
    assert(capture);
    const { forkTrial } = await import('./an293-fork.mjs');
    await forkTrial({
      events,
      game,
      packet,
      hash,
      code,
      capture,
      extended: arms.includes('--extended'),
      policy: arms.includes('--policy'),
    });
    continue;
  }
  let b = await game({ type: 'load', code, level: 1 }),
    actions = 0;
  const packets = capture ? [JSON.stringify(packet(b))] : null;
  const measure = ['AN204', 'AN216', 'AN216b', 'AN228b', 'AN228c'].includes(id)
    ? (await import('./an204-ground.mjs')).measureResponses
    : null;
  const checkRoles = ['AN216', 'AN216b', 'AN228b', 'AN228c'].includes(id)
    ? (await import('./an216-ground.mjs')).verifyRoles
    : null;
  const feedback = checkRoles
    ? new Map(
        events.filter((x) => x[0] === 'result').map(([, v]) => [v.ticket, v.validation.agenda.meaning.roles]),
      )
    : undefined;
  const roles = checkRoles ? { probes: 0, contrasts: 0, occupancies: 0 } : undefined;
  const score = { partner: 0, control: 0, both: 0, neither: 0 };
  let audit = false,
    pilot;
  const ground = !capture && id === 'AN228c' ? await import('./an228c-ground.mjs') : null;
  const direct = [],
    triedLevels = new Set();
  const movements = ground
    ? new Map(
        events
          .filter((x) => x[0] === 'result')
          .map(([, r]) => [r.ticket, r.validation.agenda.model?.movement]),
      )
    : null;
  const prefix = [],
    tested = new Set();
  const diagnostic = process.argv.includes('--investigate');
  for (const [type, s, ticket, owner, from, to, credit] of events) {
    if (type === 'pilot') pilot = s;
    if (type === 'pilot') audit = actions === 0 && s.strategy === 'trial-push-test';

    if (type === 'level') assert.equal(hash(b), ticket);
    if (type !== 'effect') continue;
    assert.equal(ticket, 'solo/' + ++actions);
    assert.equal(hash(b), from);
    if (diagnostic) {
      const { probe } = await import('./an144-probe.mjs');
      for (const q of pilot.library.agenda.plan) {
        if (tested.has(q.id) || !['C12', 'C18', 'C25'].includes(q.id)) continue;
        const experiment = await probe(q, b, s);
        if (!experiment) continue;
        const expected = await game({ type: 'action', actionId: s.id, data: s.data });
        assert.equal(hash(expected), to);
        const reset = async () => {
          let state = await game({ type: 'load', code, level: 1 });
          for (const x of prefix) state = await game({ type: 'action', actionId: x.id, data: x.data });
          assert.equal(hash(state), from);
        };
        await reset();
        const other = await game(experiment.input);
        console.log(
          JSON.stringify({
            code,
            level: b.level,
            ticket,
            rule: q.id,
            from,
            expected: to,
            other: hash(other),
            factual: s,
            control: experiment.input,
            result: await experiment.compare(expected, other),
          }),
        );
        tested.add(q.id);
        await reset();
      }
      prefix.push(s);
    }
    const visit = ground && pilot.library.agenda.model?.visit;
    if (visit && !triedLevels.has(b.level)) {
      triedLevels.add(b.level);
      const other = await ground.compareDirect({ game, code, prefix, board: b, hash, visit });
      if (other) direct.push(other);
    }
    if (ground && !diagnostic) prefix.push(s);
    const previous = b;
    b = await game({ type: 'action', actionId: s.id, data: s.data });
    if (visit) ground.physicalVisit(previous, b, s, visit, movements.get(ticket));
    measure?.(pilot, previous, b, s, score);
    checkRoles?.(pilot, feedback.get(ticket), previous, b, s, roles);
    assert.equal(hash(b), to);
    assert.equal(b.levelsCompleted, credit);
    packets?.push(JSON.stringify(packet(b)));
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
  if (packets) {
    const { gzipSync } = await import('node:zlib');
    fs.writeFileSync(resolve(capture, code + '.gz'), gzipSync(packets.join('\n')));
  }
  if (measure)
    console.log(
      JSON.stringify({ code, arm, actions, won: r.levels, score, roles, ...(ground ? { direct } : {}) }),
    );
  else console.log({ code, arm, actions, won: r.levels });
}
