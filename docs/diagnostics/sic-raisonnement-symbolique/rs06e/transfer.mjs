import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import {
  measureNativeObservation,
  publicFrameHash,
} from '../../../../src/logos-engine/v6-native-observer.ts';
import { createSicSubsetExperiment } from '../../../../src/sic/subset-experiment.ts';
import { captureChoiceRationale } from '../../../../src/sic/choice-rationale.ts';
import { renderSentence } from '../../../../src/sic/reasoning-english.ts';
import { loadLegacy } from '../rs05r/dispatch.mjs';
const game = createGameDispatcher(loadLegacy);
const receipts = [];
for (const { mirror, factor, shift } of [
  { mirror: true, factor: 1, shift: 3 },
  { mirror: false, factor: 2, shift: 7 },
]) {
  const family = createSicSubsetExperiment();
  const transform = (rows) =>
    rows.flatMap((row) => {
      const next = (mirror ? [...row].reverse() : row).flatMap((p) => Array(factor).fill((p + shift) % 16));
      return Array.from({ length: factor }, () => [...next]);
    });
  let b = await game.dispatch({ type: 'load', code: 'DICO', level: 1 }),
    steps = 0;
  const observe = async (b, frame, revision = steps + 1) =>
    measureNativeObservation(
      {
        frame_rows: frame,
        frame_hash: await publicFrameHash(frame),
        level: b.level,
        levels_completed: b.levelsCompleted,
        state: b.state,
        palette: b.palette,
        available_action_refs: b.availableActionIds.map((i) => 'ACTION' + i),
      },
      revision,
      'transfer',
    );
  let frame = transform(b.frame),
    obs = await observe(b, frame);
  const decisions = [],
    credits = [],
    checked = [],
    seen = new Set();
  while (b.levelsCompleted < 2 && b.state === 'NOT_FINISHED' && steps < 60) {
    const p = await family.propose(obs, frame, [], 60 - steps);
    assert.ok(p, 'missing proposal');
    const action = p.actions[0];
    const { x, y } = action.data;
    const mapped = {
      x: mirror ? b.frame[0].length - 1 - Math.floor(x / factor) : Math.floor(x / factor),
      y: Math.floor(y / factor),
    };
    const reason = p.steps[0].resolutionExplanation.choice;
    const search = reason?.facts?.search;
    if (search) {
      const captured = captureChoiceRationale(reason, {
        observationRef: obs.observation_ref,
        sequence: steps,
        level: b.level,
        stepIndex: 0,
      });
      assert.ok(captured);
      assert.ok(Object.values(search.sources).every((r) => seen.has(r)));
      decisions.push({
        level: b.level,
        step: steps + 1,
        worlds: search.coverage.worlds,
        via: search.via.point,
        point: [x, y],
        mapped,
        selected: p.sicLocalDecision.strategy,
        evidence: search.sources,
        why: renderSentence(captured.clause),
      });
      if (search.coverage.dominates && !checked.length) {
        const index = p.choice.group[0];
        const { measureSubsetScene } = await import('../../../../src/logos-engine/v6-subset-diagnosis.ts');
        const scene = measureSubsetScene(frame);
        const wrong = scene.boxes.find((box, i) => i !== index);
        const different = frame.map((v) => v.slice());
        const [l, t, r, u] = wrong;
        for (let j = t; j <= u; j++)
          for (let k = l; k <= r; k++) different[j][k] = (different[j][k] + 1) % 16;
        for (const [label, returned] of [
          ['ambiguous', frame],
          ['other_site', different],
        ]) {
          const isolated = createSicSubsetExperiment();
          const after = await observe(b, returned, steps + 2);
          isolated.record(obs, after, action, frame, returned, p, 0, [returned]);
          const state = isolated.state();
          assert.ok(!state.individual?.confirmed && !state.individual?.excluded);
          checked.push(label);
        }
      }
    }
    const next = await game.dispatch({ type: 'action', actionId: 6, data: mapped });
    steps++;
    const view = transform(next.frame),
      after = await observe(next, view);
    family.record(obs, after, action, frame, view, p, 0, next.frames.map(transform));
    seen.add(after.observation_ref);
    if (next.levelsCompleted > b.levelsCompleted) credits.push(steps);
    obs = after;
    frame = view;
    b = next;
  }
  assert.equal(credits.length, 2);
  assert.deepEqual(checked, ['ambiguous', 'other_site']);
  assert.ok(decisions.some((d) => d.selected === 'confirm_candidate'));
  assert.ok(decisions.some((d) => d.selected === 'access_smaller_group'));
  console.log({ factor, credits, checked, choices: decisions.map((t) => [t.step, t.worlds, t.selected]) });
  receipts.push({ mirror, factor, shift, credits, checked, decisions });
}
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(receipts, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(receipts, JSON.parse(readFileSync(new URL('transfer.json', import.meta.url))));
