import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { NativeKnowledgeStore } from '../src/logos-engine/v6-knowledge-store.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { createSicWindowRelation } from '../src/sic/window-relation.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import type { FieldChoiceFacts } from '../src/sic/choice-field-rationale.ts';

const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-field-prefix-public.json.gz', import.meta.url))).toString());
async function propose(sequence: number, change?: (memory: any) => void) {
  const row = fixture.observations.find((row: any) => row.sequence === sequence);
  const parts = /^(.*):epoch:(\d+):revision:(\d+):frame:(.+)$/.exec(row.ref)!;
  const before = row.before, rows = before.frame;
  const observation = await measureNativeObservation({ frame_rows: rows, frame_hash: await publicFrameHash(rows),
    level: before.level, levels_completed: before.levelsCompleted, state: before.state, palette: before.palette,
    available_action_refs: before.availableActionIds.map((id: number) => `ACTION${id}`) }, Number(parts[3]), parts[1]);
  const family = createSicWindowRelation();
  await family.attachPrograms!(new NativeKnowledgeStore('field-prefix-review', observation.observation_ref));
  const memory = structuredClone(row.memory); change?.(memory); family.restore(memory);
  const proposal = await family.propose(observation, rows, [], 100);
  assert.ok(proposal);
  return { row, proposal, family, observation };
}

test('ordinary field prefix keeps its 16 commands but explains each preceding mismatch count', async () => {
  const { row, proposal } = await propose(46);
  assert.deepEqual(proposal.actions, row.actions);
  assert.equal(proposal.steps?.length, 16);
  for (const [index, step] of proposal.steps!.entries()) {
    const choice = step.resolutionExplanation!.choice!;
    const facts = choice.facts as unknown as FieldChoiceFacts;
    assert.equal(facts.binary?.mismatchesBefore, 17 - index);
    assert.equal(facts.binary?.mismatchesAfter, 16 - index);
    assert.equal(facts.binary?.effect, 'ordinary');
    assert.match(renderSentence(choice.clause, row.before.palette)!, new RegExp(`from ${17 - index} cells? to ${16 - index} cells?`));
  }
  assert.equal(proposal.cell.binary?.mismatchesBefore, 17, 'The native selected plan is not rewritten by later explanatory steps');
});

test('removing independent effect support changes a known rewrite into an explicit repeat test', async () => {
  const measured = await propose(3);
  assert.equal(measured.proposal.steps![0]!.resolutionExplanation!.choice!.criterion, 'field.reuse_observed_cell_rewrite');
  const once = await propose(3, memory => { memory.state.effects = memory.state.effects.slice(0, 1); });
  assert.equal(once.proposal.steps![0]!.resolutionExplanation!.choice!.criterion, 'field.replicate_single_cell_effect');
  const unknown = await propose(3, memory => { memory.state.effects = []; });
  assert.equal(unknown.proposal.steps![0]!.resolutionExplanation!.choice!.criterion, 'field.measure_unknown_cell_effect');
  assert.notDeepEqual(measured.proposal.steps![0]!.resolutionExplanation!.choice!.clause,
    once.proposal.steps![0]!.resolutionExplanation!.choice!.clause);
});

test('one contradicted successor removes the reusable-effect claim while preserving the observed alignment', async () => {
  const measured = await propose(3);
  const contradicted = await propose(3, memory => { memory.state.effects[1].to = 12; });
  const original = measured.proposal.steps![0]!.resolutionExplanation!.choice!;
  const changed = contradicted.proposal.steps![0]!.resolutionExplanation!.choice!;
  assert.equal(changed.criterion, 'field.measure_unknown_cell_effect');
  assert.deepEqual(changed.facts.alignment, original.facts.alignment);
  assert.notDeepEqual(changed.clause, original.clause);
});

test('an ordinary effect stays a probe until its own observed confirmation is retained', async () => {
  const measured = await propose(46);
  const unknown = await propose(46, memory => { memory.state.grouped.ordinary = false;
    delete memory.state.grouped.confirmations.ordinary; });
  assert.equal(measured.proposal.steps![0]!.resolutionExplanation!.choice!.criterion, 'field.group_repair');
  assert.equal(unknown.proposal.steps![0]!.resolutionExplanation!.choice!.criterion, 'field.group_effect_probe');
  assert.equal(unknown.proposal.actions.length, 1);
});
