import { room } from '../rs05f/rooms.mjs';
import {
  readChoices,
  freshBelief,
  rankChoices,
  compareReturns,
  assessExperiment,
} from '../../../../src/sic/conditional-choice.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, appendFileSync } from 'node:fs';

// Independent control when a wiring has already been identified. Offers are
// each usable once. Their modular additions commute, so enumerate subsets.
function shortest(scene, model) {
  const { offers, energy, capacity, values } = scene;
  assert.ok(offers.length < 24);
  let best = null;
  for (let mask = 1; mask < 2 ** offers.length; mask++) {
    const selected = offers.filter((_, i) => mask & (1 << i));
    if (selected.length > energy || (best !== null && selected.length >= best)) continue;
    const v = [...values];
    for (const offer of selected)
      for (const axis of offer.effects[model]) v[axis] = (v[axis] + 1) % (capacity[axis] + 1);
    if (capacity.every((c, i) => v[i] === c)) best = selected.length;
  }
  return best;
}
const file = process.argv[2];
const records = existsSync(file) ? readFileSync(file, 'utf8').trim().split(/\r?\n/).map(JSON.parse) : [];
async function trial(code, config) {
  const prior = records.find((t) => t.code === code && t.config.join() === config.join());
  if (prior) return prior;
  const game = room(code, ...config);
  let board = game.observe(),
    belief = freshBelief(),
    analysis;
  const commands = [];
  const initial = await publicFrameHash(board.frame);
  while (board.state === 'NOT_FINISHED' && commands.length < 12) {
    const scene = readChoices(board.frame);
    assert.ok(scene);
    const before = 'b' + commands.length;
    const { chosen } = rankChoices(scene, belief, 'reversible', 50 - commands.length, before);
    const [l, t, r, b] = chosen.box,
      x = Math.floor((l + r) / 2),
      y = Math.floor((t + b) / 2);
    const action = 'ACTION6:' + x + ',' + y;
    commands.push(action);
    const after = 'b' + commands.length;
    const reply = game.click({ x, y });
    if (reply.state !== 'NOT_FINISHED') {
      board = reply;
      break;
    }
    const visible = readChoices(reply.frame);
    const checked = compareReturns(
      scene,
      chosen.index,
      belief,
      visible,
      before,
      after,
      chosen.projection ? { projection: chosen.projection, action } : undefined,
    );
    assert.ok(checked.belief);
    if (chosen.informative) {
      assert.ok(!analysis);
      const result = assessExperiment(
        scene,
        chosen.index,
        belief,
        visible,
        before,
        after,
        50 - commands.length,
        reply.canUndo,
        true,
        {
          projection: chosen.projection,
          action,
          priorImage: await publicFrameHash(board.frame),
          returnedImage: await publicFrameHash(reply.frame),
        },
      );
      // Determine the model from the public effect, never from config.
      const possible = chosen.predictions.flatMap((p, i) =>
        p.every((v, k) => visible.values[k] === v) ? [belief.models[i]] : [],
      );
      assert.equal(possible.length, 1);
      const [model] = possible;
      assert.equal(result.model, String(model));
      const keep = shortest(visible, model);
      const restored = shortest(scene, model);
      const direct = restored !== null && (keep === null || 1 + restored < keep) ? 'undo' : 'continue';
      analysis = {
        at: commands.length,
        model,
        keep,
        restored,
        direct,
        decision: result.decision,
        costs: result.costs,
        opposite: result.recovery.opposite,
        transferable: result.recovery.transferable,
      };
      if (result.decision === 'undo') {
        commands.push('undo');
        const arrival = game.undo();
        assert.deepEqual(arrival.frame, board.frame);
        board = arrival;
        belief = checked.belief;
        continue;
      }
    }
    belief = checked.belief;
    board = reply;
  }
  const row = { code, config, initial, commands, analysis, state: board.state };
  appendFileSync(file, JSON.stringify(row) + '\n');
  return row;
}
for (const code of ['RLAI', 'RSRV']) {
  for (let difficulty = 2; difficulty <= 6; difficulty++) {
    let wins = 0,
      total = 0,
      undos = 0,
      assessed = 0,
      gap = 0;
    for (let seed = 201; seed <= 232; seed++) {
      let other;
      for (const side of [0, 1]) {
        const row = await trial(code, [difficulty, seed, side, 2]);
        if (other) {
          assert.equal(row.initial, other.initial);
          assert.equal(row.commands[0], other.commands[0]);
        }
        other = row;
        wins += Number(row.state === 'WIN');
        total += row.commands.length;
        if (row.analysis) {
          const a = row.analysis;
          assessed++;
          gap += Number(a.direct !== a.decision);
          undos += Number(a.decision === 'undo');
        }
      }
    }
    console.log(code, difficulty, { wins, total, assessed, undos, gap });
  }
}
