import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { preparedChoiceRationale } from '../src/sic/choice-prepared-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { projectResolutionReasoning } from '../src/sic/resolution-reasoning.ts';
import { preparedPhysicalReturn } from '../src/sic/prepared-physical-return.ts';

function saved(file: string) {
  const dir = '../docs/diagnostics/sic-clarity-lot-3/evidence-804e4e/SS01/';
  return JSON.parse(gunzipSync(readFileSync(new URL(dir + file + '.json.gz', import.meta.url))).toString());
}
const packets = (n: number) => saved('action-' + n);
const forecasts = saved('frontier');
function example(n: number) {
  const p = packets(n);
  const { receipt, facts, proposal, capturedAt, continuation, completed, palette } = p;
  const { phase, a, b, refs } = facts;
  const experiment: any = { phase, a, b, refs };
  const inputs = [proposal.binding.observation_ref];
  if (facts.cursor) experiment.cursorTrial = facts.cursor;
  else if (facts.phase === 'reconfigureMechanism') {
    // The archive kept the approach and its first push but omitted five
    // intermediate steps. Fill that test-only gap from the measured stride,
    // selected placement and launch. No returned image is an input to Why.
    const { selection, cause, selectedPlacement, launch, controls } = facts;
    const key = selection.compared.find((v: any) => v.rank === selection.rank).key;
    const [role] = JSON.parse(key);
    const [actor, , , part] = JSON.parse(role);
    const delta = (cmd: string) => controls.find((v: any) => v.op === cmd).d;
    const plus = (p: number[], d: number[]) => p.map((v, i) => v + d[i]!);
    const steps = [38, 39, 40, 41, 42].map(n => packets(n).facts.step);
    for (const op of ['ACTION3', 'ACTION3', 'ACTION4', 'ACTION4', 'ACTION4']) {
      const { to: p, placed: c } = steps.at(-1);
      const write = op === 'ACTION3';
      steps.push({ op, stage: write ? 'write' : 'move', p, c, to: plus(p, delta(op)), placed: write ? plus(c, delta(op)) : c });
    }
    steps.push(...[48, 49, 50].map(n => packets(n).facts.step));
    assert.deepEqual(steps[facts.index], facts.step);
    assert.deepEqual(steps[4], facts.nextTest);
    assert.deepEqual(steps[11].p, launch);
    assert.deepEqual(steps[11].c, selectedPlacement);
    experiment.mechanism = { index: facts.index - facts.offset, selection, cause, plan: { ...facts, key, steps,
      placed: selectedPlacement, p: actor, c: part, pitch: [delta('ACTION4')[0], delta('ACTION2')[1]] } };
  }
  else {
    assert.deepEqual(forecasts[n].proof, p.proof);
    const f = forecasts[n].contactFrontierForecast;
    // Reassemble the recorded forecast, not the returned board or the winning score.
    // This geometry is the test fixture's grid, measured in doubled pixels.
    const steps = Array.from({ length: f.remaining }, (_, i) => packets(n - facts.offset + i).facts.step);
    assert.deepEqual(steps[facts.offset], facts.step);
    experiment.contactProject = { ref: inputs[0], width: f.width, priorContact: f.priorContact,
      origin: [0, 0], pitch: [6, 6], transform: facts.transform, scoringObservationRef: facts.scoring,
      project: { steps, site: f.site, purpose: f.purpose },
      relay: { witness: f.relay.cargo, transfer: facts.transform, plan: { design: f.relay, steps } } };
  }
  const raw = preparedChoiceRationale(experiment, facts.offset, inputs);
  const choice = captureChoiceRationale(raw, capturedAt, continuation);
  assert.ok(choice?.expected);
  const boards = { before: p.before.frame, after: p.after.frame, frames: p.after.frames };
  const plan: any = { family: receipt.nativeCheck.family, resolutionEvidence: { choice } };
  const rendered = projectResolutionReasoning(receipt, plan, completed, boards)!;
  const show = (c: any) => resolutionSentence(c, palette, choice)!;
  const read = () => preparedPhysicalReturn(receipt, choice, completed, boards);
  {
    assert.ok(rendered.findingCoversObservation);
    assert.deepEqual(rendered.finding, read());
  }
  return { receipt, boards, choice, read, show, why: show(rendered.why), check: show(rendered.expected), observed: show(rendered.finding) };
}

test('a selection swaps the two accent pixels, without claiming the next command moves either piece', () => {
  const mark = example(1);
  assert.match(mark.observed, /mark moved from pixel \(16, 33\) to pixel \(13, 39\)/);
  mark.boards.after[38][12] = mark.boards.before[38][12];
  mark.boards.after[0][0] ^= 1;
  assert.equal(mark.read(), undefined);
});

test('the current walk, first push, later placement and predicted access stay distinct when the sprite turns', () => {
  const start = example(38);
  assert.match(start.why, /4 moves remain before the push.*final placement at pixel \(24.5, 15.5\).*may open access to pixel \(24.5, 31\).*tie among 3 routes/);
  const walk = example(39);
  assert.match(walk.why, /Use Right.*\(36.5, 16\).*3 moves remain before the push/);
  assert.match(walk.why, /push may move.*\(33.5, 15.5\).*\(30.5, 15.5\)/);
  assert.doesNotMatch(walk.why, /tie among|final placement/);
  const last = example(41);
  assert.match(last.why, /Down to reach.*push may move.*\(30.5, 15.5\).*requires.*\(24.5, 15.5\) before Space/);
  for (const leg of [start, walk, last]) assert.ok(leg.why.split(/\s+/).length <= 45, leg.why);
  assert.match(walk.check, /cell at pixel \(33.5, 13\).*stays at pixel \(33.5, 15.5\)/);
  assert.match(walk.observed, /moved from pixel \(31, 13.5\) to pixel \(33.5, 13\).*stayed at pixel \(33.5, 15.5\)/);
  walk.boards.after[12][32] ^= 1;
  assert.equal(walk.read(), undefined);
  const part = example(39);
  part.boards.after[14][32] ^= 1;
  assert.equal(part.read(), undefined);
  assert.match(example(40).observed, /rightward movement covered 3 pixels/);
  // Distinguish the observational walk guard from the independently matched silhouettes.
  assert.match(last.observed, /37, 15.5.*within the planned cell at pixel \(36.5, 16\).*stayed at pixel \(33.5, 15.5\)/);
  last.choice.facts.step.to[0] -= 6;
  assert.equal(last.read(), undefined, 'the same center cannot establish an arrival one cell away');
  const unsupported = example(41);
  delete unsupported.receipt.nativeCheck.experimentVerdict;
  assert.equal(unsupported.read(), undefined);
  assert.equal(last.receipt.nativeCheck.matched, false);
  assert.match(last.check, /whether Down brings the center of the controlled piece into the planned cell at pixel \(36.5, 16\).*stays at pixel \(33.5, 15.5\)/);
  assert.doesNotMatch(last.check, /contact|push|37, 15.5|Left/);
});

test('the final stance precedes the transfer and cannot establish the later arrival', () => {
  const stance = example(441);
  assert.match(stance.why, /position prepares.*other piece from row 15, column 14 to row 6, column 5/);
  assert.match(stance.observed, /to row 7, column 15.*other piece stayed at row 15, column 14/);
  assert.doesNotMatch(stance.observed, /row 6, column 5/);
});

test('a transfer parks the other piece, then the controlled piece walks to its own mark', () => {
  const transfer = example(442), walk = example(443), arrival = example(444);
  assert.match(transfer.why, /Space.*row 15, column 14.*row 6, column 5.*controlled piece.*row 7, column 17/);
  assert.match(transfer.observed, /other piece moved from row 15, column 14 to row 6, column 5.*controlled piece stayed at row 7, column 15/i);
  assert.match(walk.why, /remaining mark at row 7, column 17 through row 7, column 16/);
  assert.match(walk.observed, /to row 7, column 16.*other piece stayed at row 6, column 5/);
  assert.match(arrival.check, /other piece stays at row 6, column 5.*controlled piece reaches row 7, column 17/);
  assert.match(arrival.observed, /to row 7, column 17.*other piece stayed at row 6, column 5/);
  assert.match(arrival.observed, /kept its orange outline.*rightward movement covered 3 pixels/);
  assert.match(arrival.observed, /7 pixels changed outside the initial outline and the final outline/);
  assert.match(arrival.observed, /white mark moved from pixel \(47, 19\) to pixel \(50, 19\)/);
  assert.match(arrival.observed, /5 of 7 changes were outside both cells of the controlled piece.*row 15, column 14/);
  assert.match(arrival.observed, /completed level 8.*did not confirm the exact rule/);
  for (const step of [transfer, walk, arrival]) {
    assert.ok(step.choice.evidence.includes(forecasts[442].contactFrontierForecast.relay.cargo));
    assert.ok(!step.choice.evidence.includes(packets(442).facts.scoring));
  }
});

test('wrong departure, missing stationary piece, absent frame and stale receipt are not evidence', () => {
  const transfer = example(442);
  transfer.boards.after[42][39] = transfer.boards.before[42][39];
  assert.equal(transfer.read(), undefined);
  const walk = example(443);
  walk.boards.after[15][12] ^= 1;
  assert.equal(walk.read(), undefined);
  const arrival = example(444);
  arrival.boards.frames = [];
  assert.equal(arrival.read(), undefined);
  const old = example(443);
  old.receipt.nativeCheck.observationRef = old.choice.capturedAt.observationRef;
  assert.equal(old.read(), undefined);
});

test('the final mask excludes empty corners, and a different accent cannot be reported as a translation', () => {
  const altered = example(444);
  const { after, frames } = altered.boards;
  after[17][44] = 9; // Inside the old bounding rectangle but outside its orange mask.
  frames.at(-1)[17][44] = 9;
  const changed = altered.show(altered.read());
  assert.match(changed, /8 pixels changed outside.*5 of 8 changes were outside/);
  assert.doesNotMatch(changed, /mark moved/);
  const mismatch = example(444);
  mismatch.boards.after[18][49] = 9;
  mismatch.boards.frames.at(-1)[18][49] = 9;
  const different = mismatch.show(mismatch.read());
  assert.match(different, /5 of 7 changes were outside/);
  assert.doesNotMatch(different, /mark moved/);
  const recolored = example(444);
  recolored.boards.before[18][46] = 9;
  recolored.boards.after[18][49] = 9;
  recolored.boards.frames.at(-1)[18][49] = 9;
  assert.match(recolored.show(recolored.read()), /blue mark moved/);
});

test('an extra change elsewhere rules out a single cell, and a matching intermediate frame is insufficient', () => {
  const altered = example(444);
  altered.boards.after[0][0] ^= 1;
  altered.boards.frames.at(-1)[0][0] = altered.boards.after[0][0];
  const changed = altered.show(altered.read());
  assert.match(changed, /8 pixels changed outside.*white mark moved.*6 of 8 changes were outside/);
  assert.doesNotMatch(changed, /row 15, column 14/);
  const stale = example(444);
  stale.boards.frames.push(stale.boards.before);
  assert.equal(stale.read(), undefined);
});
