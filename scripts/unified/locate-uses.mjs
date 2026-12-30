// Run one stream, then score against a separate set of interventions.
// No class, omission result or further command enters the observer.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,digest,evidence,sum} from './harness.mjs';
import {UseOfEdits} from '../../src/gsa/factors/use-of-edits.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';

const command=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
export function record(examples){
  const reader=new UseOfEdits(),records=[];
  let input=scan(examples[0].view);
  for(const [i,t]of examples.entries()){
    const c=command(t);
    const proposals=reader.propose(input,c);
    const n=examples[i+1]&&scan(examples[i+1].view);
    const events=reader.observe(input,c,t.credit?undefined:n,i,proposals);
    records.push({prior:digest(proposals),plans:proposals.length,
      uses:[...events].map(([at,types])=>({at,types:[...types]}))});
    input=n;
  }
  return records;
}
export function readSignals(records){
  const links=new Map();
  for(const [k,event]of records.entries())for(const {at,types}of event.uses){
    assert(at<k);
    const t=links.get(at)??{};
    for(const name of types)if(!t[name])t[name]=k-at;
    links.set(at,t);
  }
  return links;
}
const keys=['overwritten','restored','newValue','repeated','different','direction','transformed','passed',
  'expected','known','derived','verified','either','both','visible'];
export function evaluate(records,examples,control){
  const links=readSignals(records);
  return control.map(t=>{
    const times=links.get(t.at)??{};
    let end=t.at;
    while(examples[end]&&!examples[end].credit)end++;
    assert(end<examples.length);
    for(const j of Object.values(times))assert(t.at+j<=end);
    assert(!times.verified||times.passed&&times.expected&&times.verified>=times.expected);
    assert(!times.passed||times.passed+t.at<end);
    const either=Math.min(times.direction??Infinity,times.passed??Infinity);
    return {at:t.at,lost:t.lost,level:t.level,remaining:end-t.at,intervening:!t.direct,
      long:t.long,delayed:t.long>1,signals:{...times,...Number.isFinite(either)&&{either},
        ...times.direction&&times.passed&&{both:Math.max(times.direction,times.passed)},
        ...t.signals.visible&&{visible:0}}};
  });
}
const count=(a,f)=>a.filter(f).length;
export function sample(rows){
  const n=rows.length,positive=count(rows,t=>t.lost),negative=n-positive;
  const signals={};
  for(const name of keys){
    const a=rows.filter(t=>t.signals[name]!=null);
    const yes=count(a,t=>t.lost),no=a.length-yes;
    const delays=a.map(t=>t.signals[name]).sort((x,y)=>x-y);
    const relevant=a.filter(t=>t.long!=null);
    signals[name]={yes,no,balanced:positive&&negative?.5*(1+yes/positive-no/negative):null,
      early:count(a,t=>t.signals[name]<t.remaining),last:count(a,t=>t.signals[name]===t.remaining),
      before:count(relevant,t=>t.signals[name]<t.long),same:count(relevant,t=>t.signals[name]===t.long),
      after:count(relevant,t=>t.signals[name]>t.long),max:delays.at(-1)??null,
      median:delays[Math.floor(delays.length/2)]??null};
  }
  return {n,positive,negative,signals};
}
export function main(root){
  const data=read(evidence+'U567b-follow.json.gz');
  const disclosed=read(evidence+'U563c-preparations.json');
  assert.equal(data.summary.proof,digest(data.records));
  assert.equal(read(evidence+'U564c-operations.json').proof,data.identity.parent);
  const records=[];
  const start=performance.now();
  for(const [i,w]of [...data.records,data.identity].entries()){
    const diagnostic=i===data.records.length;
    const file=diagnostic?join(root,'U563-trace.json.gz'):join(root,'U435-events',w.code+'.json.gz');
    const path=read(file);
    assert.equal(digest(path.examples),diagnostic?disclosed.locks.observations:path.digest);
    const traces=record(path.examples);
    const checks=w.items.map(t=>({...t,direct:[1,2,3,4].includes(path.examples[t.at+1].action)}));
    records.push({diagnostic,source:path.hash,proof:digest(traces),steps:traces.length,
      plans:sum(traces,t=>t.plans),items:evaluate(traces,path.examples,checks)});
  }
  const a=records.filter(t=>!t.diagnostic).flatMap(t=>t.items),d=records.at(-1).items;
  const summary={parent:data.summary.proof,diagnosticParent:data.identity.parent,
    protocol:digest(read(evidence+'U568a-protocol.json')),proof:digest(records),
    steps:sum(records,t=>t.steps),plans:sum(records,t=>t.plans),
    diagnostic:sample(d),admitted:sample(a),delayed:sample(d.filter(t=>t.delayed)),
    further:sample(a.filter(t=>t.intervening)),levels:Object.fromEntries([...Map.groupBy(d,t=>t.level)].map(([k,v])=>[k,sample(v)]))};
  console.log('ms',Math.round(performance.now()-start));
  for(const k of ['diagnostic','admitted','delayed','further']){
    const x=summary[k];
    console.log(k,x.n,x.positive,...Object.entries(x.signals).map(([f,m])=>f+' '+m.yes+'/'+m.no));
  }
  if(process.argv.includes('--save')){
    save(evidence+'U568b-uses.json',summary);
    save(evidence+'U568b-uses.json.gz',{summary,records});
  }
}
if(import.meta.main)main(process.argv[2]);
