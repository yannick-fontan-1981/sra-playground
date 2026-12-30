import test from 'node:test';
import assert from 'node:assert/strict';
import {digest} from '../../scripts/unified/harness.mjs';
import {pairedPolicy} from '../../scripts/unified/graduate-test.mjs';
import {pairedCounts,examine,summarizeEpisodes} from '../../scripts/unified/effect-acquisition.mjs';

const role={effect:'region',original:'1',proposed:'3',values:[false],wouldRead:[true],charge:0,reason:'dominates',
  criteria:[{}],support:['a','b'],locked:false,contrast:true,count:1,alternatives:2,opposed:false,legacy:false};
function experiment(code,changed,won){
  const d=changed?3:1;
  const q={...role,status:changed?'changed':'passive',chosen:String(d),forecast:changed,last:false,majority:false};
  const steps=[{action:1,level:1,after:'public-1'},{action:d,level:1,after:'public-2'}];
  const effectAnswer={issued:true,measured:true,actual:true,matched:changed};
  const m={decisions:1,mixed:1,requested:1,fitted:1,switched:+changed,
    measured:1,accurate:+changed,decisive:0,majority:0,recent:0};
  return {code,seed:1,opening:'same',view:'native',source:'same',fingerprint:'same',
    memoryDigest:'same',steps,cost:[2],levels:1,hash:digest(steps),finished:!!won,won,
    learning:{effectQuestions:m},intents:[{},{effectRequest:q,effectAnswer}]};
}
test('An activation followed by success is distinct from a gain over the same passive policy',()=>{
  const a=[experiment('first',true,1),experiment('next',true,1)];
  const b=[experiment('first',false,1),experiment('next',false,0)];
  const r=summarizeEpisodes(a);
  assert.deepEqual(r.levels.intervened,{seen:2,passed:2,open:0});
  assert.equal(r.status.untested,2);assert.equal(r.status.changed,2);
  const x=pairedCounts(a,b,new Map([['next',0]]));
  assert.equal(x.diverged,2);assert.equal(x.passedBoth,1);assert.equal(x.directGains,1);
  assert.equal(x.gains,1);assert.equal(x.additionalGames,1);assert.equal(x.beyondReference,1);
  assert(!JSON.stringify(x).includes('next'));assert(!JSON.stringify(x).includes('first'));
  assert.throws(()=>examine(a,b));
});
test('Opposite changes remain separate even when totals coincide, exclusions are applied',()=>{
  const a=[experiment('a',true,1),experiment('b',true,0)];
  const b=[experiment('a',false,0),experiment('b',false,1)];
  const r=pairedCounts(a,b,new Map([['b',0]]));
  assert.equal(r.directGains,1);assert.equal(r.directLosses,1);
  assert.equal(r.gamesLost,1);assert.equal(r.gamesGained,1);
  assert.equal(r.beyondReference,0);assert.equal(r.additionalGames,0);
});
test('A different opening, initial input, justification or measurement rejects causal attribution',()=>{
  for(const corrupt of [
    t=>t.opening='different',t=>t.memoryDigest='different',
    t=>t.intents[1].effectRequest.original='8',t=>t.intents[1].effectRequest.criteria=[],
    t=>t.intents[1].effectAnswer.issued=false,
    t=>{t.steps[0].action=2;t.hash=digest(t.steps)}
  ]){
    const a=[experiment('a',true,1),experiment('b',true,0)];
    corrupt(a[0]);
    assert.throws(()=>pairedCounts(a,[experiment('a',false,0),experiment('b',false,1)]));
  }
  const a=[experiment('a',true,1)];a[0].intents[1].effectRequest.locked=true;
  assert.throws(()=>summarizeEpisodes(a));
});
test('Only matched active treatments may request the additional autonomous control',()=>{
  assert.equal(pairedPolicy('counted-factoredtestedfocus'),'counted-factoredrequestedfocus');
  assert.equal(pairedPolicy('counted-factoredmeasuredfocus'),'counted-factoredrequestedfocus');
  for(const name of ['receivedroles','requestedfocus','simplefocus','questionregistry'])
    assert.equal(pairedPolicy('counted-factored'+name),undefined);
});
