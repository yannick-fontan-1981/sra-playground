// Join an independent, full L1 replay to an immutable review. A different
// session id is expected. Never transfer its returns or overwrite a choice.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {inputChoiceRationale} from '../src/sic/choice-input-rationale.ts';

export function joinChoice(x, recaptured) {
  const y = recaptured;
  for (const k of ['sequence','level','operationIndex','command','publicBeforeSha256','publicAfterSha256'])
    assert.deepEqual(y[k],x[k],k+' changed at '+x.sequence);
  assert.deepEqual(y.publicBefore,x.publicBefore);
  assert.deepEqual(y.publicAfter,x.publicAfter);
  assert.equal(y.receipt.decision.family,x.receipt.decision.family);
  if (x.choice) return x;

  const {choice,machineChecks}=y;
  assert.ok(choice && !choice.invalid && machineChecks.capturedBeforeCommand && machineChecks.evidenceAvailableBeforeCommand);
  assert.equal(choice.capturedAt.sequence,x.sequence-1);
  assert.equal(choice.capturedAt.level,x.level);
  const ref=choice.capturedAt.observationRef;
  assert.equal(ref,y.receipt.decision.strategyObjective.observationRef);
  const signature = reference => reference.slice(reference.indexOf(':epoch:'));
  assert.match(ref,/:epoch:\d+:revision:\d+:frame:[a-f0-9]+$/);
  assert.equal(signature(ref),signature(x.receipt.decision.strategyObjective.observationRef));
  assert.ok(choice.evidence.includes(ref));
  const {comparison,depth,previousChange}=choice.facts;
  assert.equal(depth,0);
  assert.equal(comparison.probe,'ACTION'+x.command.id);
  const rebuilt=inputChoiceRationale(comparison,depth,previousChange,undefined,[ref]);
  assert.ok(rebuilt);
  for(const k of ['criterion','clause','expected','goal','facts','evidence'])assert.deepEqual(choice[k],rebuilt[k],k);
  return {...x,choice};
}

export function createRecheck(game,commands) {
  const map=JSON.parse(readFileSync('docs/diagnostics/sic-clarity-lot-1/campaign-6/recapture.json'));
  if (!Object.hasOwn(map,game)) return null;
  const {sha256,sourceSha,count,recovered}=map[game];
  assert.match(sourceSha,/^[a-f0-9]{40}$/);
  const file='public/sic-lot-1-review/campaign-2/sixth/'+game+'-source-proof.json.gz';
  assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex'),sha256);
  const audit={sourceSha};
  const rows=commands(file,audit);
  const linked=[];
  return async x=>{
    const next=await rows.next();
    assert.ok(!next.done);
    const y=joinChoice(x,next.value);
    if(y!==x) linked.push(x.sequence);
    if(x.sequence===count){
      assert.equal((await rows.next()).done,true);
      assert.deepEqual(linked,recovered);
      assert.equal(audit.recoveryExamples.length,0);
      assert.equal(audit.baseline.actions,count);
    }
    return y;
  };
}
