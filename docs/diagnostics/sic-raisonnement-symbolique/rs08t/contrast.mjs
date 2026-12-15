import assert from 'node:assert/strict';
import { actor, oldActor, coverage, oldCoverage, read, log, save, summarize } from './history.mjs';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
const path = '08T/start/';
const [nine] = log(path + 'SS09.jsonl');
const prior = log('06M/catalogue/rs05b-06/strict.jsonl').find((g) => g.code === 'SS09');
assert.equal(nine.relations.mode, 'active');
assert.equal(nine.parallelWorkers, 1);
assert.equal(nine.authority, 168);
assert.equal(nine.levels, 2);
assert.deepEqual(nine.recoveries, { reset: 0, undo: 0 });
assert.deepEqual(nine.effects, prior.effects.slice(0, nine.actions));
assert.deepEqual(
  nine.levelStats.map((t) => t.prefixHash),
  prior.levelStats.slice(0, 2).map((t) => t.prefixHash),
);
const history = JSON.parse(read('08T/frames.json'));
const role = 'verify_controller_for_cooperative_coverage';
const results = [];
for (const [code, file] of [
  ['SS09', 'SS09.jsonl'],
  ['SS15', 'SS15.actions'],
]) {
  const samples = log(path + file + '.trial');
  const calls = samples.filter((t) => t.kind === 'test'),
    tickets = samples.filter((t) => t.kind === 'allowed');
  const trials = [];
  for (const sample of calls) {
    const { o, h, rows, remaining, use } = sample;
    const at = o.observation_ref;
    const scene = actor.decode(rows, h.shape, h);
    const peer = scene.actors.find((t) => t.ink !== scene.active.ink);
    const a = actor.coverageBox(h.shape, scene.active.cell),
      b = actor.coverageBox(h.shape, peer.cell);
    const { blocked } = coverage.coverageLayout(rows, a, b);
    const choose = (engine) => engine.cooperativeCoverageOffer(scene, structuredClone(h), o, rows, remaining);
    const earlier = choose(oldActor);
    assert.equal(earlier?.kind, role);
    assert.deepEqual(actor.coverageUse(scene, h, o, rows, peer, remaining), use);
    const now = choose(actor);
    const ticket = tickets.find((t) => t.at === at);
    // A direct rule can check the same prerequisite, available measurements
    // and two-gesture horizon without constructing a contrast.
    const canMeasure =
      h.directions.length < 4 &&
      o.available_action_refs.some(
        (action) =>
          action !== 'ACTION6' &&
          !h.directions.some((d) => d.action === action) &&
          !h.guarded.includes(JSON.stringify([peer.ink, peer.cell, action, 'calibration'])),
      );
    const direct = remaining >= 2 && (!blocked || canMeasure);
    assert.equal(!!now, direct);
    assert.equal(!!now, use !== 'no-use');
    if (now) {
      assert.deepEqual(now.steps, earlier.steps);
      assert.equal(use.question.id, 'C13');
      assert.equal(use.question.source, at);
      assert.equal(ticket.kindOfOffer, role);
      assert.ok(ticket.refs.includes(at));
      assert.deepEqual(ticket.action, now.steps[0].action);
      globalThis.cut = 'C13';
      try {
        assert.equal(choose(actor), undefined);
      } finally {
        delete globalThis.cut;
      }
      assert.equal(actor.cooperativeCoverageOffer(scene, h, o, rows, 1), undefined);
    } else assert.notEqual(ticket?.kindOfOffer, role);
    trials.push({
      at,
      blocked,
      remaining,
      calibration: canMeasure,
      use: use.use ?? use,
      direct,
      proposed: earlier.steps[0].action,
      executed: ticket?.kindOfOffer ?? null,
      action: ticket?.action,
    });
  }
  const chosen = trials.filter((t) => t.use !== 'no-use');
  console.log(code, summarize(trials), chosen.length);
  if (code === 'SS09') {
    assert.equal(chosen.length, 1);
    assert.equal(chosen[0].use, 'coverage');
    const t = calls.find((t) => t.o.observation_ref === chosen[0].at);
    const host = createGameDispatcher(async () => {
      throw Error('unexpected backend');
    });
    let board = await host.dispatch({ type: 'load', code, level: 1 });
    for (const [id, data] of nine.effects.slice(0, t.o.revision - 1))
      board = await host.dispatch({ type: 'action', actionId: id, ...(data ? { data } : {}) });
    assert.equal(board.level, 2);
    assert.deepEqual(board.frame, t.rows);
    const scene = actor.decode(t.rows, t.h.shape, t.h);
    const peer = scene.actors.find((x) => x.ink !== scene.active.ink);
    const [id, data] = nine.effects[t.o.revision - 1];
    assert.deepEqual(data, chosen[0].action.data);
    const after = await host.dispatch({ type: 'action', actionId: id, data });
    const next = tickets[tickets.findIndex((x) => x.at === chosen[0].at) + 1];
    assert.equal(next.kindOfOffer, 'measure_motion_for_cooperative_coverage');
    assert.ok(next.refs.includes(next.at));
    const args = [
      board.frame,
      after.frame,
      actor.coverageBox(t.h.shape, scene.active.cell),
      actor.coverageBox(t.h.shape, peer.cell),
      next.at,
    ];
    const learned = coverage.registerCoverage(...args);
    assert.ok(learned?.selection === next.at);
    assert.deepEqual(learned, oldCoverage.registerCoverage(...args));
    trials.find((x) => x.at === chosen[0].at).next = {
      selection: next.at,
      reader: next.kindOfOffer,
      refs: next.refs,
    };
  } else {
    for (const t of chosen.filter((t) => t.use === 'calibration')) {
      const prior = history.find((x) => x.ref === t.at);
      assert.ok(prior?.calibrate);
      assert.deepEqual(prior.selection, t.action.data);
    }
  }
  results.push({ code, trials });
}
save('contrastes.json', results);
