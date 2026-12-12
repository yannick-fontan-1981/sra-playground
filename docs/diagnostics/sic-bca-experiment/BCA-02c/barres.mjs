import assert from 'node:assert/strict';
import {id} from '../BCA-02b/indices.mjs';
import {layouts,fixture,replay,one,open,both,point,scored} from './montage.mjs';
import {probe,judge} from './contrepreuve.mjs';

// Controlled transplants confined to fixtures. Preserve the very same
// framed status mark used in revisions. A shorter bar is the alternative.
const picture=(g,long)=>{
  const rows=structuredClone(g.reads[0].after);
  if(!long) for(let y=30;y<=32;y++) for(const x of [36,37,43,44]) rows[y][x]=14;
  return rows;
};
function replace(rows,[x,y],source) {
  for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++)
    rows[y+j][x+i]=Math.abs(j)>3?0:source[31+j][40+i];
}
function pair(layout,swap) {
  const g=fixture({...layout,early:true,request:0,fault:'framed',swap});
  const long=picture(g,true),short=picture(g,false);
  replace(g.reads[1].after,[40,31],short);
  // Use the original panel around the short sample returned for subject 1.
  for(let j=25;j<=37;j++)for(let i=34;i<=46;i++)
    if(g.reads[1].after[j][i]===0) g.reads[1].after[j][i]=1;
  replace(g.final,g.choices[+swap],long);
  replace(g.final,g.choices[1-Number(swap)],short);
  return {g,long,short};
}

const worlds=[
  {name:'value',authentic:true,correctLong:true,changes:false},
  {name:'progress',authentic:false,correctLong:false,changes:true},
  {name:'lucky',authentic:false,correctLong:true,changes:true},
  {name:'plateau',authentic:false,correctLong:false,changes:false},
  {name:'exclude',authentic:true,correctLong:false,changes:false},
  {name:'passive',authentic:true,correctLong:null,changes:false}
];
const counts={},examples=[],all=[];
for(const layout of layouts) for(const swap of [false,true]) {
  const {g,long,short}=pair(layout,swap);
  const direct=replay(g,both);
  const central=direct.plan.answer;
  const expected=central.focus;
  assert.equal(expected,String(g.choices[+swap]));
  assert.equal(central.raw,central.focus);
  assert.equal(central.represented.length,2);
  assert.equal(central.matches.length,1);
  const prefix=replay(g,both.slice(0,-1));
  const split=probe(g.initial,prefix.plan,prefix.trace);
  assert.equal(prefix.plan.read,null); // all subjects provisionally measured
  assert.equal(split.proposal,String(g.reads[0].xy));
  const immediate=replay(g,one(0));
  const repeat=probe(g.initial,immediate.plan,immediate.trace);
  assert.equal(repeat.proposal,null);
  assert.equal(repeat.stable,repeat.sensitive);
  const simpleRepeat=replay(g,[...one(0),...one(0),...one(1),open()]);
  assert.deepEqual(simpleRepeat.plan,direct.plan);

  // Same glyph on demand, same bank, same proposed click, different task.
  const trials=[];
  for(const world of worlds) {
    const trial=replay(g,both);
    assert.equal(trial.history,direct.history);
    assert.deepEqual(trial.plan,direct.plan);
    const forecast=trial.observer.sent(point(expected));
    const before=id([trial.trace,trial.plan,forecast]);
    const correct=world.correctLong===null?null:g.choices[world.correctLong?+swap:1-Number(swap)];
    const status=correct?scored(g,trial,correct).focus:'inert';
    const updated=structuredClone(g.final);
    // Even the two terminal outcomes give the same generic change cue.
    if(status!=='inert') updated[0][0]=1;
    const after=trial.observer.returned(updated);
    assert.equal(after.reply,correct?'changed_only':'no_immediate_effect');
    assert.deepEqual(after.facts,direct.plan.facts);
    if(!correct) {
      assert.equal(trial.observer.before().answer.focus,null);
      assert.equal(trial.observer.before().answer.raw,null);
    }

    // Separate branch, before opening. Same first four commands in each
    // world, then the same probe. Only the fixture knows its response.
    const extra=replay(g,both.slice(0,-1));
    const test=probe(g.initial,extra.plan,extra.trace);
    assert.deepEqual(test,split);
    const send=extra.observer.sent(point(test.proposal));
    const preHash=id([extra.history,extra.plan,test,send]);
    const result=extra.observer.returned(world.changes?short:long);
    const verdict=judge(test,send.prediction,result);
    assert.equal(verdict.stable,world.changes?'refuted':'compatible');
    assert.equal(verdict.sensitive,world.changes?'compatible':'refuted');
    assert.equal(result.link,'supported');
    const independent=prefix.plan.facts[1];
    assert.deepEqual(result.facts.find(f=>f.source===independent.source),independent);
    assert.equal(result.local,world.changes?'conflict':'provisional');
    // Restore on a new copy including the re-read, its return and opening.
    const fork=structuredClone(g);
    fork.reads.push({...g.reads[0],after:world.changes?short:long});
    const checked=replay(fork,[...one(0),...one(1),...one(2),open()]);
    const afterProbe=replay(fork,[...one(0),...one(1),...one(2)]);
    assert.equal(probe(g.initial,afterProbe.plan,afterProbe.trace),null);
    assert.deepEqual(checked.trace[4].pre,extra.plan);
    assert.deepEqual(checked.trace[4].forecast,send);
    assert.deepEqual(checked.trace[4].outcome,result);
    assert.equal(checked.trace.length-direct.trace.length,2);
    assert.equal(checked.plan.answer.focus,world.changes?null:expected);
    const next=checked.plan.answer.focus;
    const final=!next?'abstain':correct?scored(g,checked,correct).focus:'inert';
    // No-effect and changed-only returns are never used to infer identity.
    trials.push({world:world.name,authentic:world.authentic,before,point:expected,status,
      feedback:after.reply,preHash,verdict,local:result.local,next,final});
    const stratum=counts[world.name]??={before:{},after:{}};
    for(const [key,value] of [['before',status],['after',final]])
      stratum[key][value]=(stratum[key][value]??0)+1;
  }
  assert.equal(new Set(trials.map(t=>t.before)).size,1);
  assert.equal(new Set(trials.map(t=>t.preHash)).size,1);
  assert.deepEqual(trials.map(t=>t.status),['right','wrong','right','wrong','wrong','inert']);
  assert.deepEqual(trials.map(t=>t.final),['right','abstain','abstain','wrong','wrong','inert']);

  // An unreadable or contradictory return cannot disprove a stable value.
  for(const fault of ['wrong','mark','noSubject']) {
    const copy=replay(g,both.slice(0,-1));
    const send=copy.observer.sent(point(split.proposal));
    const ret=copy.observer.returned(fixture({...layout,early:true,fault}).reads[0].after);
    assert.deepEqual(judge(split,send.prediction,ret),{stable:'unknown',sensitive:'unknown'});
  }

  // Cross the two independent latent drivers. The analyst holds one fixed
  // and changes the other. Pass only the resulting grid to the observer.
  const grid=[];
  for(const value of [true,false]) for(const progress of [true,false]) {
    const observations={};
    for(const [role,bit] of Object.entries({value,progress})) {
      const copy=structuredClone(g);
      copy.reads[0].after=bit?long:short;
      const r=replay(copy,both);
      observations[role]={witness:r.trace[0].outcome.patch,click:r.plan.answer.focus};
    }
    grid.push({value,progress,observations});
  }
  for(const a of grid) for(const b of grid) for(const role of ['value','progress']) {
    const match=a[role]===b[role];
    assert.equal(a.observations[role].witness===b.observations[role].witness,match);
    assert.equal(a.observations[role].click===b.observations[role].click,match);
  }
  const record={...layout,swap,history:direct.history,immediate:repeat,afterOther:split,
    sameAfterImmediateRepeat:true,extraCost:2,trials,grid};
  all.push(record);
  if(!examples.length) examples.push(record);
}
console.log(JSON.stringify({groups:all.length,digest:id(all),counts,examples},null,2));
