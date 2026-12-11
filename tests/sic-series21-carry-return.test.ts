import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { observeFieldCarry, type FieldCarryMemory } from '../src/sic/observed-field-carry.ts';
import { fieldCarryStepChoice } from '../src/sic/choice-field-carry-step.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { carryPathReturn } from '../src/sic/carry-path-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

function compare(sequence: number) {
  const events = JSON.parse(gunzipSync(readFileSync(new URL(
    '../docs/diagnostics/sic-clarity-lot-3/series-16-SS05-1.json.gz',import.meta.url))).toString());
  let memory: FieldCarryMemory | undefined;
  for (const e of events.slice(0,sequence - 1)) {
    const f = e.summary.choice.facts;
    memory = observeFieldCarry(memory,e.before.frame,e.after.frame,f.step.action,e.receipt.nativeCheck.observationRef,
      e.before.availableActionIds.map((n:number) => 'ACTION'+n),f.marks);
  }
  const e = events[sequence-1], c = e.summary.choice, f = c.facts;
  const plan = { ...f, evidence: c.evidence, memory, start:f.before,
    steps: events.slice(sequence - 1,sequence - 1 + f.localRoute.commands).map((x:any) => x.summary.choice.facts.step) };
  const raw = fieldCarryStepChoice(plan,f.index,f.details,f.exit,3);
  const choice = captureChoiceRationale(raw,c.capturedAt,c.continuation)!;
  const boards = { before:e.before.frame, after:e.after.frame, frames:e.after.frames };
  const read = () => {
    const result = carryPathReturn(choice,e.receipt,boards);
    return result && renderSentence(result);
  };
  return { read, choice, e };
}

test('Empty marks require visible matching tiles, not just the absence of a load in the plan', () => {
  const { read, choice } = compare(2);
  assert.match(read()!,/Both tracked marks were empty/);
  const { marks, target } = choice.facts as { marks: Record<string,number[]>; target:string };
  marks[target]![4] = 99;
  assert.doesNotMatch(read() ?? '', /empty/);
});

test('A stationary holder and the other piece are different observations', () => {
  const { read, e } = compare(4);
  assert.match(read()!,/stayed on the mark at row 10, column 3. The other piece stayed in place/);
  e.receipt.nativeCheck.matched = false;
  assert.equal(read(), undefined);
});
