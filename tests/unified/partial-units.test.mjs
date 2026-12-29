import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {Inferences} from '../../src/gsa/factors/inferences.mjs';
import {RegisterStudy} from '../../src/gsa/factors/register-study.mjs';
import {registerReading} from '../../src/gsa/factors/actor-registers.mjs';
import {display} from '../../scripts/unified/register-scales.mjs';
import {terminal,dialogue} from '../../scripts/unified/register-dialogues.mjs';
import {aggregateOnly} from '../../scripts/unified/graduate-test.mjs';

test('the known part is stable when a new label first occurs after a repeat',()=>{
  const {scene,field}=display([1,1,2],3,1);
  const units=new Map([[1,3]]),d={...field,units,partialUnits:true};
  const read=body=>registerReading(scene,d,body);
  const r=read([1,1,2]);
  assert(r.proof.partial&&!r.proof.partialMarks);
  assert.deepEqual(r.entries.map(t=>t.c),[1,1,2]);
  assert.deepEqual(r.entries.map(t=>t.p),[[0,7],[0,4],[0,1]]);
  assert.deepEqual([...units],[[1,3]]);
  for(const b of [undefined,[1],[1,2]])assert(!read(b).proof.partial);
  for(const width of [0,1.5,4,8]){units.set(1,width);assert(!read([1,1,2]).proof.partial)}
});
test('the independent view can rule out compact segments without undoing a known calibration',()=>{
  const target=[1,1,2,2,1],units=new Map([[1,3]]);
  const {scene,field}=display(target,c=>c===1?3:1,1,{rotated:true});
  const r=registerReading(scene,{...field,units,partialUnits:true},target);
  assert(r.proof.partial&&r.proof.partialMarks);
  assert.deepEqual(r.entries.map(t=>t.c),target);
  assert.deepEqual([...units],[[1,3]]);
});
test('the candidate changes just the partial interpretation and restricts output to anonymous counts',()=>{
  const a=configuration('factoredunitchecks'),b=configuration('factoredpartialunits');
  assert.deepEqual(b,{...a,partialUnits:true});
  assert.deepEqual(configuration('factoredpartialunitswithoutpartialunits'),a);
  const trials=new Inferences([],b),study=trials.probes.find(t=>t instanceof RegisterStudy);
  assert(study.flags.partialUnits&&study.flags.unitChecks&&study.flags.tapeTests);
  assert(trials.partialCounts&&study.flags.partialCounts===trials.partialCounts);
  const record={learning:{partialUnits:{...trials.partialCounts,compared:1,scene:'secret'}}};
  const match=aggregateOnly([record,record],2);
  assert.deepEqual(match.partialUnits,{...trials.partialCounts,compared:2});
  assert.throws(()=>aggregateOnly([record],2));
});
test('all older edit results reproduce and measured prefixes survive palette and axis changes',()=>{
  const prior=JSON.parse(readFileSync('docs/unified/evidence/U339a-dialogues.json'));
  const data=JSON.parse(readFileSync('docs/unified/evidence/U340a-dialogues.json'));
  assert.equal(data.challenge.partial,data.challenge.total);
  delete data.challenge.partial;
  for(const group of Object.values(data.groups)){
    const v=group.partial;
    assert.equal(v.attempts,v.complete);
    assert.equal(v.writes,v.erased);
    assert.equal(v.wrongAddress,0);
    delete group.partial;
  }
  assert.deepEqual(data,prior);
  for(const mixed of [false,true])for(const start of [0,1]){
    const t=dialogue(terminal(3,1,mixed),[start,start,1-start],'partial');
    assert(t.complete&&t.acquired===2&&t.verified===6);
  }
});

test('four distinct signs at four scales in every presentation order, with two intervening repeats',()=>{
  // Separate from the two-sign development sample. The register must
  // still be empty at the end of every sequence of twelve edits.
  function permutations(xs){
    return xs.length?xs.flatMap((x,i)=>permutations(xs.toSpliced(i,1)).map(v=>[x,...v])):[[]];
  }
  let count=0;
  for(const mixed of [false,true])for(const pitch of [1,2,3,4]){
    const device=terminal([1,2,3,4],pitch,mixed,[6,9]);
    for(const [a,b,c,d]of permutations([0,1,2,3])){
      for(const word of [[a,a,b,c,c,d],[a,b,b,c,d,d],[a,b,a,b,c,d]]){
        const r=dialogue(device,word,'partial');
        assert.equal(r.acquired,4);
        assert.equal(r.verified,12);
        assert(r.complete);
        count++;
      }
    }
  }
  assert.equal(count,576);
});
