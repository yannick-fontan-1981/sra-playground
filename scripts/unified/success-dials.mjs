// Replay the cyclic-control contrasts on the public historical trajectory.
// The control to repeat is selected by the type of its editable support.
// No period, address, symbol name or game length is provided to the pilot.
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {unit} from '../../src/gsa/factors/scene.mjs';
import {record,measuredCycle} from '../../src/gsa/factors/operators.mjs';
import {trim,phase} from '../../src/gsa/factors/cyclic-controls.mjs';
import {inscription,mark} from './teaching-alphabets.mjs';
import {decode} from './distill-records.mjs';
import {reference} from './teaching-sources.mjs';
import {bench,signature} from './interventions.mjs';
import {read,save,evidence,digest,game} from './harness.mjs';
const prefix=evidence+'U211z-';
const decodeEvent=e=>inscription(decode(e.frame,e.w));
const getName=()=>read(prefix+'paired.json').results[0].code;

export function spans(test){
  const {source:r,trace}=test;
  return Object.values(Object.groupBy(r.steps.map((_,i)=>i),i=>r.steps[i].level)).map(indices=>{
    const choices=indices.flatMap(i=>{
      const t=decodeEvent(trace.events[i]);
      if(unit[r.steps[i].action][t.layout.axis])return [];
      return [{i,width:t.value.length}];
    });
    const {i,width}=choices.sort((a,b)=>b.width-a.width)[0];
    const action=r.steps[i].action;
    let run=1;
    while(r.steps[i+run]?.level===r.steps[i].level&&r.steps[i+run].action===action)run++;
    return {first:indices[0],last:indices.at(-1),i,width,action,run};
  });
}
export async function captureDials(test){
  const r=test.source,host=dispatcher(r.seed),b=bench(host,r);
  const rows=[];
  try{
    for(const span of spans(test)){
      const {i,first,last,action,run}=span;
      const before=await b.prefix(i),origin=inscription(before.frame);
      const measured=[origin.value],witnesses=[];
      const stamp=mark(origin),allowed=game.get(r.code).budgets[r.steps[i].level-1];
      const local=new Map();
      for(let k=1;k<=allowed-(i-first);k++){
        const state=await b.call({action});
        assert.equal(state.levelsCompleted,before.levelsCompleted);
        const after=inscription(state.frame);
        assert.deepEqual(after.focus,origin.focus);
        assert.deepEqual(after.layout,origin.layout);
        const ref=signature(state);
        record(local,action,measured.at(-1),after.value,ref);
        witnesses.push({ref,mark:mark(after)});measured.push(after.value);
        if(mark(after)===stamp)break;
      }
      const c=measuredCycle(local,action,origin.value);
      assert(c&&!c.transient);
      const short=trim([c],run),keep=short.retain;
      const tail=r.steps.slice(i+run,last+1);
      const shortened=Array.from({length:keep},()=>({action})).concat(tail);
      const edit=shortened.findIndex(t=>!unit[t.action][origin.layout.axis]);
      assert(edit>=0);
      const trials=[];
      for(const turns of [0,1,2]){
        const shifts=Array.from({length:c.period*turns},()=>({action}));
        for(const extra of [false,true]){
          let state=await b.prefix(i),seen=0;
          const restore=[];
          for(const [k,step]of shifts.entries()){
            state=await b.call(step);seen++;
            assert.equal(state.levelsCompleted,before.levelsCompleted);
            if((k+1)%c.period===0)restore.push({physical:signature(state),mark:mark(inscription(state.frame))});
          }
          const chain=[];
          for(const [k,step]of shortened.entries()){
            if(extra&&k===edit)continue;
            state=await b.call(step);seen++;
            const credit=state.levelsCompleted>before.levelsCompleted;
            const next=!credit&&inscription(state.frame);
            chain.push({at:k,credit,meaning:next?mark(next):null,physical:signature(state)});
            if(credit)break;
          }
          trials.push({turns,extra,restore,chain,cost:i-first+seen,within:i-first+seen<=allowed});
        }
      }
      rows.push({span,stamp,physical:signature(before),allowed,measured,witnesses,trials});
      console.log(first,span.width,c.period,trials.map(t=>[t.cost,Number(t.chain.at(-1)?.credit),Number(t.within)].join('/')).join(' '));
    }
    return {source:r.hash,rows,costs:b.costs};
  }finally{host.close()}
}
if(import.meta.main&&process.argv[2]==='--capture'){
  const proof=await captureDials(reference(getName()));
  save(prefix+'turns.json.gz',proof);
  console.log(proof.costs);
}
export function checkDials(proof){
  const results=[];
  for(const r of proof.rows){
    const {span,stamp,witnesses,measured}=r;
    const observed=new Map();
    assert.equal(measured.length,witnesses.length+1);
    for(const [j,w]of witnesses.entries()){
      record(observed,span.action,measured[j],measured[j+1],w.ref);
      assert.equal(w.mark===stamp,j===witnesses.length-1);
    }
    const c=measuredCycle(observed,span.action,measured[0]);
    assert(c&&!c.transient&&c.period===witnesses.length);
    const base=span.last-span.first+1;
    const short=trim([c],span.run);
    const seen=new Set();
    let paid=0,accepted=0,affordable=0,rejected=0,images=0;
    const summary=[];
    for(const trial of r.trials){
      const {turns,extra,restore,chain,cost,within}=trial;
      assert(Number.isInteger(turns)&&turns>=0&&turns<=2&&typeof extra==='boolean');
      seen.add([turns,extra].join());
      const anchor=r.trials.find(t=>!t.turns&&t.extra===extra);
      assert.equal(restore.length,turns);
      for(const w of restore){assert.equal(w.mark,stamp);images+=Number(w.physical===r.physical)}
      assert.equal(cost,base-short.removed+turns*c.period-Number(extra));
      assert.equal(within,cost<=r.allowed);
      assert(!chain.slice(0,-1).some(t=>t.credit));
      assert.equal(chain.at(-1).credit,!extra);
      const reduced=w=>w.chain.map(t=>[t.at,t.credit,t.meaning]);
      assert.deepEqual(reduced(trial),reduced(anchor));
      assert(chain.every(t=>t.credit||t.meaning));
      paid+=cost;
      if(extra)rejected++;else{accepted++;affordable+=Number(within)}
      summary.push({cost,turns,extra,within});
    }
    assert.equal(seen.size,6);
    results.push({first:span.first,width:span.width,period:c.period,phase:phase(c),short,paid,
      accepted,affordable,rejected,sameImage:images,summary});
  }
  return {source:proof.source,proof:digest(proof),results,costs:proof.costs};
}
export function dialChecks(){
  const t=read(prefix+'turns.json.gz'),g=checkDials(t);
  assert.deepEqual(g,read(prefix+'dials.json'));
  return g;
}
if(import.meta.main){
  const proof=read(prefix+'turns.json.gz');
  const result=checkDials(proof);
  if(process.argv[2]==='--check'){
    assert.equal(proof.source,reference(getName()).source.hash);dialChecks();
  }else save(prefix+'dials.json',result);
  console.log(JSON.stringify(result.results.map(({width,period,phase,accepted,affordable,rejected,sameImage})=>
    [width,period,phase,accepted,affordable,rejected,sameImage])));
}
