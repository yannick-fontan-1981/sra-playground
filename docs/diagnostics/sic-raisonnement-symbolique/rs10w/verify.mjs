import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { loadHandlePolicy } from '../../../../src/logos-engine/v6-handle.ts';
import {
  startHandles,
  nextHandles,
  recordHandle,
  handleGuard,
  handleCheck,
} from '../../../../src/sic/handle-study.ts';
import { handlePoint } from '../../../../src/sic/handle-observations.ts';
import { clearForUse, reviewEffects } from '../../../../src/sic/inner-voice-occupancy.ts';

const gz = (file) => JSON.parse(gunzipSync(readFileSync(new URL(file, import.meta.url))));
const { frames, records } = gz('./HDLE.observations.gz');
const policy = await loadHandlePolicy();
const obs = (i) => ({
  observation_ref: records[i].ref,
  level_epoch: records[i].level,
  available_action_refs: Array.from({ length: 7 }, (_, j) => 'ACTION' + (j + 1)),
});
const old = gz('../rs10t/receipts/HDLE.json.gz').run;
const report = { levels: [], experiments: [] };
let memory, entry;
const keys = (steps) =>
  steps?.map((t) =>
    t.selection ? [t.input, ...handlePoint(entry.grid, t.after.actors[t.actor])] : t.input,
  ) ?? [];
for (let level = 1; level <= 4; level++) {
  const segment = records.filter((t) => t.level === level);
  const begin = segment[0].order - 1,
    end = begin + segment.length;
  const study = startHandles(frames[begin], obs(begin), policy, memory);
  assert.ok(study);
  if (level === 4) entry = structuredClone(study);
  const plans = [];
  for (let i = begin; i < end; ) {
    const actions = nextHandles(study, frames[i], obs(i), 240 - (i - begin), policy);
    assert.ok(actions?.length, 'missing decision at ' + (i + 1));
    const length = records[i].length;
    plans.push(length);
    assert.equal(actions.length, length);
    for (let j = 0; j < actions.length; j++) {
      const step = actions[j],
        ticket = records[i],
        outcome = ticket.actual.outcome;
      assert.equal(ticket.index, j);
      assert.equal(ticket.actionRef, step.input);
      assert.equal(ticket.ref.split(':frame:').at(-1), await publicFrameHash(frames[i]));
      if (step.selection)
        assert.deepEqual(handlePoint(study.grid, step.after.actors[step.actor]), [
          ticket.data.x,
          ticket.data.y,
        ]);
      if (level === 4) assert.equal(outcome.matched, true);
      assert.equal(outcome.observation_ref, records[i + 1].ref);
      assert.equal(ticket.actual.outcomeCount, 1);
      assert.ok(handleGuard(study, step, frames[i], ticket.ref, policy));
      if (i + 1 < end) {
        assert.equal(handleCheck(study, step, frames[i + 1], records[i + 1].ref, policy), outcome.matched);
        recordHandle(study, step, frames[i], frames[i + 1], obs(i), obs(i + 1), policy);
        assert.ok(!study.suspended);
      } else assert.equal(outcome.reason, 'official_boundary');
      if (step.clearance || step.activation)
        report.experiments.push({
          order: i + 1,
          level,
          kind: step.activation ? 'activation' : 'preparation',
          rules: step.clearance?.questions,
          source: ticket.ref,
          proofs: step.proofs,
          after: outcome.observation_ref,
          observed: study.linked?.outcome ?? study.linked?.pending?.use?.status,
        });
      i++;
      if (i === end || outcome.seal_prefix || records[i].index === 0) break;
    }
  }
  const { known, changes, teams, commands, interact } = study;
  memory = structuredClone({ known, changes, teams, commands, interact });
  report.levels.push({ level, actions: segment.length, plans });
}
const i = records.findIndex((t) => t.level === 4);
function change(edit) {
  const k = structuredClone(entry);
  edit(k);
  return keys(nextHandles(k, frames[i], obs(i), 240, policy));
}
report.atEntry = {
  before: old.effects.slice(i, i + 2).map((t) => t[0]),
  now: change(() => {}),
  withoutRotation: change((m) => {
    for (const [key, law] of Object.entries(m.changes)) if (law.turn) delete m.changes[key];
  }),
  withoutPush: change((m) => {
    for (const key in m.known) if (key.endsWith(':in')) delete m.known[key];
  }),
  withoutHiddenGoals: change((m) => (m.goals = [])),
};
// Use the observed first PRSM action to oppose a universal shared veto.
import { locateDisplays, fieldState } from '../../../../src/sic/linked-displays.ts';
const prsm = gz('../../gsr/receipts/PRSM.json.gz').packet;
const view = locateDisplays(prsm.frames[0]);
const fields = prsm.frames.slice(0, 2).map((rows) => fieldState(rows, view));
const delta = fields[0].map((x, i) => x !== fields[1][i]);
const trial = reviewEffects(prsm.records[0].ref, prsm.records[1].ref, prsm.records[0].actionRef, delta);
assert.equal(trial.observed, 'partial');
assert.equal(trial.answers.find((a) => a.model === 'shared').status, 'refuted');
report.counterexample = { game: prsm.run.code, fields, trial };

// Translation and renaming of the three positions from the controlled
// interventions. Project the newly observed remote demand as well.
const contrast = gz('../rs10v/reversal.json.gz');
const ref = contrast[0].ref;
const movement = contrast[2].ref;
const demands = ['a', 'c'].map((site) => ({ kind: 'contact', role: 'tool/' + site, site }));
const occupant = (kind, site) => ({ kind, role: 'peer', site });
const control = (kind, compatible) =>
  clearForUse({
    source: ref,
    command: 'apply',
    proof: records[87].ref,
    supports: ['left', 'right'],
    occupants: [occupant(kind, 'a')],
    demands,
    compatible,
    alternatives: ['c', 'b'].map((site, i) => ({
      input: 'try/' + site,
      proof: movement,
      after: [occupant(kind, site)],
      cost: i + 1,
    })),
  });
const permission = [['contact', 'actor']];
const choice = control('body', permission);
assert.equal(choice.index, 1);
assert.equal(control('actor', permission), undefined);
report.rebinding = { proposed: choice.use.producer, allowedOverlap: !control('actor', permission) };

console.log(
  report.levels.map((l) => [l.level, l.actions, l.plans.length]),
  report.atEntry,
);
writeFileSync(new URL('verification.json', import.meta.url), JSON.stringify(report, null, 2) + '\n');
