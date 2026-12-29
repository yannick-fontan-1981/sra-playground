// Offline construct-validity checks. The classes and follow-up experiments
// are judgements by the reviewer, never targets for a decision in play.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {isDeepStrictEqual as equal} from 'node:util';
import {review} from './variation-coding.mjs';
import {observe} from '../../src/gsa/factors/variations/collection.mjs';

const read=p=>JSON.parse(readFileSync(p,'utf8'));
const file='docs/unified/distillation/variation-exceptions.json';
const numberDistinct=xs=>new Set(xs).size;
const sorted=xs=>xs.toSorted((a,b)=>a-b);
const pair=(a,b)=>[a,b];

// A positive answer to a weaker test is held fixed. Find two conditions
// that differ on the intended observation. Retain the witness, not just
// the success of this search. The order of the pair is not significant.
function separate(samples){
  const eligible=samples.filter(t=>t.reading.value===1);
  const first=eligible.find(t=>t.meets===true);
  const other=eligible.find(t=>t.meets===false);
  assert(first&&other,'No separating example');
  return {sufficient:first,insufficient:other};
}
function measured(reading,evidence,meets){
  return {reading:{cell:reading.input,value:reading.value},evidence,meets};
}

export function assignments(starts,replies,delays){
  if(starts.length!==2||replies.length!==2)return [];
  const [a,b]=sorted(replies);
  return (a===b?[[a,b]]:[[a,b],[b,a]]).filter(row=>row.every((r,i)=>delays.includes(r-starts[i])));
}
export function priority(lists,order){
  const picks=[],used=new Set();
  for(const who of order){
    const pick=lists[who].find(v=>!used.has(v));
    if(pick==null)return;
    picks[who]=pick;used.add(pick);
  }
  return picks;
}
export function provedPeriod(events){
  // Require a repeated interval before making a prediction.
  if(events.length<3)return;
  const step=events[1]-events[0];
  if(!(step>0)||!events.slice(1).every((e,i)=>e-events[i]===step))return;
  return events.at(-1)+step;
}
export function projectedEffects(measurements){
  const [base,onlyA,onlyB,together]=measurements;
  if(measurements.length!==4||!measurements.every(Number.isFinite))return;
  return {a:onlyA-base,b:onlyB-base,interaction:together-onlyA-onlyB+base};
}
const trials={
  independentWitness:rows=>rows.map(r=>{
    const reports=r.trace;
    const different=reports.some(a=>reports.some(b=>a.reader!==b.reader&&a.ref!==b.ref));
    return measured(r,{reports},different);
  }),
  intermediateSnapshot:rows=>rows.map(r=>{
    const states=r.trace,available=r.expected;
    return measured(r,{states,available},available.includes(states[1]));
  }),
  sourceSeparation:(rows,n)=>rows.map(r=>{
    const start=[0,r.input%2?2*n:0],observed=sorted(r.trace);
    const options=assignments(start,observed,[0,1]);
    return measured(r,{start,observed,options},options.length===1);
  }),
  informativeWaypoint:(rows,n)=>{
    const r=rows[3],stops=r.trace;
    // Same visit and same clue. Does the suffix actually follow a change
    // in the clue? Test both a frozen path and an adaptive one.
    const signals=[n,n+1];
    return pair(false,true).map(use=>{
      const decisions=signals.map(destination=>use?destination:stops.at(-1));
      return measured(r,{stops,signals,decisions},equal(decisions,signals));
    });
  },
  delegateCompetition:(rows,n)=>{
    const r=rows[3],assigned=r.trace,lists=[[0,n+2],[0,n+1]];
    assert.equal(numberDistinct(assigned),lists.length);
    return pair([0,1],[1,0]).map(order=>{
      const expected=priority(lists,order);
      return measured(r,{assigned,lists,order,expected},equal(assigned,expected));
    });
  },
  periodColumns:rows=>{
    const r=rows[2];
    // The generator supplies the periods to the original measurement.
    // Only the dates below are made available to the second estimator.
    return pair(1,3).map(count=>{
      const traces=r.trace.map(t=>[-t,0,t].slice(3-count));
      const predicted=traces.map(xs=>provedPeriod(xs)??null);
      return measured(r,{traces,predicted,targets:r.actual},equal(predicted,r.actual));
    });
  },
  auraBoundary:(rows,n)=>{
    const r=rows[3],first=r.trace;
    // Move only the source. One possible response stays at the same place.
    return pair(0,1).map(shift=>{
      const second=first.map(([x,y])=>[x+shift*n,y]);
      const at=xs=>xs.filter(([,v])=>v).map(([x])=>x);
      return measured(r,{first,second,displacement:n},equal(at(second),at(first).map(x=>x+n)));
    });
  },
  confoundedImprovement:rows=>{
    const r=rows[3],[a,b]=r.actual;
    // Same net observation, different underlying effects. An observer
    // gets the two single interventions only in the second experiment.
    const alternative=[a+1,b-1],net=a+b;
    assert.equal(net,alternative[0]+alternative[1]);
    return pair([0,null,null,net],[0,a,b,net]).map(measures=>{
      const estimate=projectedEffects(measures)??null;
      return measured(r,{measures,alternative,estimate},
        !!estimate&&equal([estimate.a,estimate.b],[a,b])&&!estimate.interaction);
    });
  }
};

export function reviewExceptions(log=review(),records=read(file)){
  const differences=Object.values(log.rows).filter(t=>t.disagree);
  assert.deepEqual(differences.map(v=>v.id),records.map(v=>v.id));
  const counts={'prévision':0,'cadre':0,'lecture':0},cases={},rows={};
  const tested=new Set();
  let missed=0,additional=0;
  for(const [i,record]of records.entries()){
    const t=differences[i],{id,category,reason,proposed}=record;
    assert(Object.hasOwn(counts,category));
    assert.equal(t.proposal,record.proposal,id);
    assert.equal(t.digest,record.evidence,id);
    assert(reason.length>45&&proposed.length>35);
    counts[category]++;
    const readings=[...new Set(t.response)];
    assert.equal(readings.length,1,'Size-dependent reading needs separate analysis');
    const [actual]=readings;
    const changed=[...actual].flatMap((v,k)=>v===t.expected[k]?[]:[k]);
    for(const k of changed)if(actual[k]==='0')missed++;else additional++;
    rows[id]={category,reason,proposed,expected:t.expected,actual,changed};
    const check=trials[t.method];
    assert.equal(!!check,category==='lecture');
    if(!check)continue;
    tested.add(t.method);
    cases[id]=Array.from({length:7},(_,k)=>{
      const size=k+2;
      const inputs=[0,1,2,3].map(cell=>observe(t.axis,t.index,cell,{size}));
      assert.equal(inputs.map(r=>r.value).join(''),actual);
      return {size,...separate(check(inputs,size))};
    });
  }
  assert.deepEqual(tested,new Set(Object.keys(trials)));
  return {scope:'review of discrepancies in constructed examples, not native control',
    counts,missed,additional,rows,cases};
}

if(import.meta.main){
  const [mode,tag]=process.argv.slice(2);
  assert(['--save','--check'].includes(mode)&&/^U\d+a$/.test(tag));
  const result=reviewExceptions(),path='docs/unified/evidence/'+tag+'-exceptions.json';
  if(mode==='--save')writeFileSync(path,JSON.stringify(result)+'\n');
  else assert.deepEqual(result,read(path));
  const {counts,missed,additional,cases}=result;
  console.log({counts,missed,additional,separations:Object.values(cases).flat().length});
}
