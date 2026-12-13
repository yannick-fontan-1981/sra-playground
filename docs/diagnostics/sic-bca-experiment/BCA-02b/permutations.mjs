// Scorer for constructed development scenes. No dispatch to a game or solver.
import assert from 'node:assert/strict';
import {observe} from './observateur.mjs';
import {build} from './scenes.mjs';
import {id} from './indices.mjs';

const bool=[false,true], bits=[0,1];
const alterations=['ambiguous','wrong','mark','noSubject','twoRequests','twins','unrelated'];
const results={valid:0,readings:0,correctSubject:0,secondChoice:0,decisions:{},
  strata:{},faults:{},suffixChecks:0,lateSwitches:0,permuted:0};
const index=(a,p)=>a.findIndex(q=>String(p)===String(q));
const middle=([l,t,r,b])=>[(l+r)/2,(t+b)/2];
const send=(o,xy,rows)=>{o.predict(xy);return o.update(rows);};
const blank=[0,0]; // synthetic transition supplied by fixture, never an inferred navigation action
const suffix=new Map(),late=new Map();

function run(g) {
  const o=observe(g.initial);
  const reads=[];
  for(const {xy,after} of g.reads) {
    const plan=o.consider(),prediction=o.predict(xy),outcome=o.update(after);
    reads.push({plan,prediction,outcome});
    const back=send(o,blank,g.initial);
    assert.deepEqual(back.facts,outcome.facts);
  }
  const opening=send(o,blank,g.final);
  assert.deepEqual(opening.facts,reads.at(-1).outcome.facts);
  const reply=o.consider();
  return {reads,reply};
}

function verifyValid(g,result,key,recoded=false) {
  const {reads,reply}=result;
  const known=reply.facts;
  assert.equal(known.length,2);
  for(const [j,{plan,prediction,outcome}] of reads.entries()) {
    const field=plan.board.subjects.find(s=>s.source===prediction.link.source);
    assert.equal(index(g.sources,middle(field.bbox)),g.reads[j].source);
    assert.equal(outcome.measurement,'confirmed');
    assert.equal(outcome.link,'supported');
    assert.equal(known[j].source,field.source);
    assert.equal(known[j].returned,id(g.reads[j].after));
    assert.deepEqual(known[j].command,g.reads[j].xy);
    assert.equal(known[j].value,reply.bank.choices.find(q=>
      q.control===String(g.choices[g.order.indexOf(g.reads[j].value)])).value);
  }
  assert.deepEqual(reads[0].plan.decision.alternatives.map(a=>a.gain),[1,1]);
  assert.equal(reads[1].plan.decision.control,String(g.reads[1].xy));
  assert.equal(reply.decision.kind,'reply');
  assert.equal(reply.decision.control,String(g.answer));
  assert.equal(reply.decision.source,known[g.reads.findIndex(r=>r.source===g.request)].source);
  if(recoded) { results.permuted++;return; }
  results.valid++;results.readings+=2;results.correctSubject+=2;results.secondChoice++;
  const group=results.strata[key]??={cases:0,correct:0};
  group.cases++;
  group.correct+=Number(reply.decision.control===String(g.answer));

  // Give shortcuts the same complete value patches, all choices and the true
  // requested subject's spatial index. Only the retrieval rule changes.
  const sameSide=g.reads.findIndex(r=>String(r.xy)===String(g.controls[g.request]));
  const choice=j=>reply.bank.choices.find(p=>p.value===known[j].value).control;
  const strata=g.reads[0].value===g.reads[1].value?'equal':'distinct';
  const s=results.decisions[strata]??={cases:0,observer:0,first:0,last:0,sameSide:0,constantLeft:0};
  s.cases++;
  for(const [name,control] of Object.entries({observer:reply.decision.control,
    first:choice(0),last:choice(1),sameSide:choice(sameSide),constantLeft:String(g.choices[0])}))
    s[name]+=Number(control===String(g.answer));
  const prefix=id([g.initial,g.reads.map(r=>[r.xy,r.after])]);
  const fixed=id(reads);
  if(suffix.has(prefix)) {assert.equal(fixed,suffix.get(prefix));results.suffixChecks++;}
  suffix.set(prefix,fixed);
  const byChoices=prefix+id(reply.bank.choices);
  if(late.has(byChoices)) {
    const old=late.get(byChoices);
    assert.notEqual(old.source,reply.decision.source);
    assert.equal(old.control===reply.decision.control,strata==='equal');
    results.lateSwitches+=Number(old.control!==reply.decision.control);
  }
  late.set(byChoices,reply.decision);
}

// Reverse both axes and bijectively relabel all inks, including the background.
function transform(g) {
  const point=([x,y])=>[g.initial[0].length-x-1,g.initial.length-y-1];
  const grid=rows=>rows.toReversed().map(row=>row.toReversed().map(k=>(k*5+3)%16));
  return {...g,initial:grid(g.initial),final:grid(g.final),
    reads:g.reads.map(r=>({...r,xy:point(r.xy),after:grid(r.after)})),
    controls:g.controls.map(point),sources:g.sources.map(point),choices:g.choices.map(point),answer:point(g.answer)};
}

const expected={ambiguous:['ambiguous','untested'],wrong:['contradicted','contradicted'],
  mark:['supported','unreadable'],noSubject:['unreadable','unreadable']};
function verifyFault(g,{reads,reply},fault,valid) {
  const count=results.faults[fault]??={cases:0,firstPredictions:0,refutedLinks:0,firstWrites:0,
    secondWrites:0,replies:0,abstentions:0};
  count.cases++;
  const [first,second]=reads;
  const {prediction,outcome}=first;
  count.firstPredictions+=Number(!!prediction.link);
  count.refutedLinks+=Number(outcome.link==='contradicted');
  count.firstWrites+=outcome.facts.length;
  count.secondWrites+=Number(second.outcome.write==='new');
  count.replies+=Number(!!reply.decision);
  count.abstentions+=Number(!reply.decision);
  if(fault!=='ambiguous') {
    assert.deepEqual(prediction,valid.reads[0].prediction);
    assert.deepEqual(first.plan,valid.reads[0].plan);
  } else {
    assert.equal(prediction.links.length,2);
    assert.equal(prediction.link,null);
    assert.notEqual(first.plan.decision?.control,String(g.reads[0].xy));
  }
  if(expected[fault]) {
    assert.deepEqual([outcome.link,outcome.measurement],expected[fault]);
    assert.deepEqual(outcome.facts,[]);
    assert.equal(reply.facts.length,1);
  } else {
    assert.deepEqual(reads,valid.reads);
    assert.equal(reply.facts.length,2);
  }
  assert.equal(second.outcome.write,'new');
  assert.equal(reply.decision,null);
}

for(const cue of ['rim','inset']) for(const page of bool)
for(const cross of bool) for(const reverse of bool) for(const request of bits)
for(const u of bits) for(const v of bits) for(const swap of bool) {
  const options={cue,page,cross,reverse,request,values:[u,v],swap};
  const g={...build(options),order:swap?[1,0]:[0,1],request};
  const key=[cue,page?'page':'local',cross?'crossed':'direct'].join('/');
  const valid=run(g);
  verifyValid(g,valid,key);
  const recoded=transform(g);
  verifyValid(recoded,run(recoded),key,true);
  for(const fault of alterations) {
    const bad=build({...options,fault});
    verifyFault(bad,run(bad),fault,valid);
  }
}

assert.deepEqual([results.valid,results.permuted,results.lateSwitches,results.suffixChecks],[256,256,64,192]);
assert.deepEqual(results.decisions.distinct,{cases:128,observer:128,first:64,last:64,sameSide:64,constantLeft:64});
assert.deepEqual(results.decisions.equal,{cases:128,observer:128,first:128,last:128,sameSide:128,constantLeft:64});
console.log(JSON.stringify(results,null,2));
