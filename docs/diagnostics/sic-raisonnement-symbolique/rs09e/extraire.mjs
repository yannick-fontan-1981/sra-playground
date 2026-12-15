import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadLegacy } from '../rs05r/dispatch.mjs';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { pressureRequirements } from '../../../../src/sic/pressure-hypotheses.ts';
import { read } from '../rs09d/cadres.mjs';
import { writeFileSync } from 'node:fs';
const save = (n, v) => writeFileSync(new URL(n + '.json', import.meta.url), JSON.stringify(v) + '\n');

const folder = process.argv[2],
  subjects = read('substitution'),
  result = [];
for (const specimen of subjects) {
  const { code, at, after, sites } = specimen;
  const base = join(folder, code === 'SS15' ? '09C/active' : '09D/joint', code + '.actions');
  const lines = (ext) =>
    readFileSync(base + ext, 'utf8')
      .trim()
      .split(/\r?\n/)
      .map(JSON.parse);
  const tickets = lines('');
  const from = tickets.findIndex((t) => t.ref === at);
  assert.ok(from > 0 && tickets[from + 1].ref === after);
  let shape, effects, stop, group;
  if (code === 'SS15') {
    const ledger = lines('.passage');
    const initial = ledger.find((t) => t.kind === 'decision' && t.o.observation_ref === at).study;
    shape = initial.shape;
    const gate = initial.gates.find((g) => g.group?.sites.includes(sites[0]));
    group = gate.group;
    assert.ok(pressureRequirements(group).mandatory.includes(sites[0]));
    effects = [gate.cell];
    const actual = ledger.filter(
      (t) => t.kind === 'effect' && t.a.level_epoch === tickets[from].level && t.a.revision > from,
    );
    const use = actual.find((t) => t.study.position.state.actors.includes(gate.cell));
    assert.ok(use);
    stop = tickets.findIndex((t) => t.ref === use.b.observation_ref);
    assert.ok(stop > from);
  } else {
    const ledger = lines('.field');
    shape = read('entrees')[1].shape;
    const event = ledger.find((t) => t.kind === 'reason' && t.reason.use);
    const frame = ledger.find((t) => t.kind === 'scene' && t.o === event.ref);
    assert.deepEqual(frame.shape, shape);
    const targets = ledger.find((t) => t.kind === 'maintenance' && t.ref === after);
    assert.equal(targets.reason.handover.result, true);
    const first = ledger.find((t) => t.kind === 'start' && t.o.observation_ref === event.ref);
    const { sceneFrom, x } = await import('../rs09d/lecteur.mjs');
    const start = sceneFrom(read('entrees')[1]);
    assert.deepEqual(first.rows, start.rows);
    effects = [...start.scene.tiles].filter(([, t]) => t.gate).map(([key]) => x.encode(key));
    stop = tickets.findIndex((t) => t.ref === read('passages').final.release.after) - 1;
    assert.ok(stop > from);
  }
  const {
    pitch,
    phase: [left, top],
  } = shape;
  const sample = (rows, site) => {
    const x = left + (site % 64) * pitch,
      y = top + (site >> 6) * pitch;
    return rows
      .slice(y, y + pitch)
      .map((row) => row.slice(x, x + pitch))
      .flat()
      .map((n) => n.toString(16))
      .join('');
  };
  const host = createGameDispatcher(loadLegacy);
  let board = await host.dispatch({ type: 'load', code, level: 1 });
  const history = [];
  for (const [i, t] of tickets.slice(0, stop + 1).entries()) {
    assert.ok(t.ref.endsWith(':frame:' + (await publicFrameHash(board.frame))), t.ref);
    const prior = board.frame;
    board = await host.dispatch({ type: 'action', actionId: t.action.id, data: t.action.data });
    if (i < from) continue;
    const frames = board.frames ?? [];
    const stage = (rows) => [...sites, ...effects].map((n) => sample(rows, n));
    history.push({
      at: i + 1,
      id: t.action.id,
      initial: stage(prior),
      phases: frames.map(stage),
      last: stage(board.frame),
      prior: t.ref.split(':').at(-1),
      hash: await publicFrameHash(board.frame),
      ...(i === from ? { images: await Promise.all(frames.map((f) => publicFrameHash(f))) } : {}),
    });
  }
  assert.ok(tickets[stop + 1].ref.endsWith(':frame:' + history.at(-1).hash));
  result.push({ code, at, after, shape, sites, effects, ...(group ? { group } : {}), history });
  console.log(code, from + 1, stop + 1, history[0].phases, history.at(-1).last);
}
save('images', result);
