import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { inputChoiceRationale, priorInputForm } from '../src/sic/choice-input-rationale.ts';
import { captureReading, ordinaryPresentation } from '../src/sic/decision-reading.ts';

test('Changed input grammar preserves each witnessed click and rejects a changed comparison',()=>{
  const read=name=>JSON.parse(gunzipSync(readFileSync('public/sic-lot-1-review/campaign-2/'+name+'.json.gz')));
  const {levels,palette}=read('viewer/ther');
  const examples=read('THER-source-proof').examples;
  let checked=0;
  for(const s of levels.flatMap(l=>l.timeline)){
    const old=s.choice;
    if(!old?.criterion.startsWith('input.encounter_order.') || examples[s.action-1].command.id!==6)continue;
    const {comparison:c,depth,target,peer,previousChange}=old.facts;
    if(!target?.shape||!peer?.shape)continue;
    const ref=old.capturedAt.observationRef;
    const source=inputChoiceRationale(c,depth,previousChange,
      new Map([[c.probe,target],[c.alternative,peer]]),[ref]);
    const current={...source,capturedAt:old.capturedAt};
    assert.equal(JSON.stringify(priorInputForm(current)),JSON.stringify(old));
    const {receipt,publicBefore}=examples[s.action-1];
    const view=choice=>ordinaryPresentation({field:'expectation',choice,clause:choice.expected,
      palette,knownEvidence:new Set(old.evidence),legacy:s.expected,gameCode:'THER'},
      captureReading(choice,receipt,publicBefore.frame));
    const expected=view(old);
    if(expected.status!=='composed_qualified')continue;
    assert.deepEqual(view(current),expected);
    const other=structuredClone(current);
    other.facts.comparison.otherInputs++;
    assert.equal(priorInputForm(other),undefined);
    assert.equal(view(other).status,'prewritten');
    checked++;
  }
  assert.equal(checked,16);
});
