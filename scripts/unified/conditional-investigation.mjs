// Goal-free finite exercises. A world is a response function, not
// an identity. Distinct experiments can leave the same options open.
import assert from 'node:assert/strict';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {alternatives,imagine,permissions,inquiries} from '../../src/gsa/factors/imagined-permissions.mjs';
import {partitions,assess} from '../../src/gsa/factors/continuation-conflicts.mjs';
const size=a=>a.toString(2).replaceAll('0','').length;
const count=(rows,k)=>rows.filter(t=>t[k]).length;
export function evaluate(t,anchor,p){
  const {initial,inputs,rows,laws,excluded}=alternatives(t.formula,anchor);
  const base={inputs,laws,excluded,n:rows.length};
  if(!inputs.length||rows.length<2)return {...base,items:[]};
  const tests=partitions(rows),{votes,abstain}=inquiries(t.method,rows);
  const intents=imagine(rows.map(r=>permissions(t.formula,initial,r)),p.arity);
  const items=intents.map(task=>{
    const {masks}=task;
    const r=assess(masks,tests,votes,p);
    if(r.immediate)return {...task,immediate:r.immediate};
    const {selected,cert,pairs}=r;
    const table=Object.fromEntries(Object.entries(selected).map(([k,v])=>[k,[v.j,v.coverage]]));
    const all=selected.decision.coverage===rows.length;
    const smallest=cert.cores?.length?Math.min(...cert.cores.map(size)):undefined;
    const largest=cert.cores?.length?Math.max(...cert.cores.map(size)):undefined;
    if(cert.cores)assert.equal((smallest===2),!!pairs);
    return {...task,table,all,pairs,smallest,largest,cert};
  });
  return {...base,votes,abstain,items};
}
function group(records){
  const cases=records.flatMap(w=>w.anchors.map(t=>({...t,id:w.id,method:w.method})));
  const ambiguous=cases.filter(t=>t.n>1&&t.inputs.length);
  const items=ambiguous.flatMap(t=>t.items.map(q=>({...q,id:t.id,method:t.method,n:t.n})));
  const dependent=items.filter(t=>!t.immediate),complete=dependent.filter(t=>t.cert.cores);
  const many=complete.filter(t=>t.largest>2),blind=complete.filter(t=>t.smallest>2);
  const distinct=(a,k)=>new Set(a.map(t=>t[k])).size;
  const score=tasks=>{
    const scores={};
    for(const mode of ['ordinary','information','pair','core','decision']){
      const rows=tasks.filter(t=>t.table[mode]);
      const hits=rows.filter(t=>t.table[mode][1]===t.n);
      const delta=t=>t.table[mode][1]-t.table.ordinary[1];
      const better=rows.filter(t=>delta(t)>0),worse=rows.filter(t=>delta(t)<0);
      scores[mode]={n:rows.length,sufficient:hits.length,answered:sum(rows,t=>t.table[mode][1]),
        improves:better.length,degrades:worse.length,betterCards:distinct(better,'id'),
        betterMethods:distinct(better,'method'),newFull:hits.filter(t=>t.table.ordinary[1]<t.n).length,
        lostFull:rows.filter(t=>t.table.ordinary[1]===t.n&&t.table[mode][1]<t.n).length};
    }
    return {n:tasks.length,weight:sum(tasks,t=>t.n),scores};
  };
  return {cards:records.length,anchors:cases.length,ambiguous:ambiguous.length,
    ambiguousCards:distinct(ambiguous,'id'),activeMethods:distinct(ambiguous,'method'),
    unchanged:cases.filter(t=>t.n<=1).length,laws:sum(cases,t=>t.laws),distinctTables:sum(cases,t=>t.n),
    excluded:sum(cases,t=>t.excluded),abstain:sum(ambiguous,t=>t.abstain),proposals:sum(ambiguous,t=>sum(t.votes)),
    conditions:items.length,justifications:sum(items,t=>t.count),immediate:count(items,'immediate'),
    dependentCards:distinct(dependent,'id'),dependentMethods:distinct(dependent,'method'),unresolved:dependent.length-complete.length,
    certificates:sum(complete,t=>t.cert.cores.length),size:Math.max(0,...complete.map(t=>t.largest)),
    withHigher:many.length,higherCards:distinct(many,'id'),all:score(dependent),onlyHigher:score(blind),
    single:score(dependent.filter(t=>t.intent.mode==='single')),joint:score(dependent.filter(t=>t.intent.mode!=='single')),
    allReachable:score(dependent.filter(t=>!t.masks.includes(1)))};
}
export function main(){
  const p=read(evidence+'U521a-protocol.json'),d=read(evidence+'U456b-interactions.json.gz');
  assert.equal(digest(d.records),d.summary.proof);
  const records=d.records.map(t=>({id:t.id,method:t.method,formula:t.formula,anchors:t.anchors.map(z=>evaluate(t,z,p))}));
  const summary={protocol:digest(p),parent:d.summary.proof,proof:digest(records),
    initial:group(records.slice(0,207)),added:group(records.slice(207)),all:group(records)};
  if(process.argv.includes('--save')){
    save(evidence+'U521b-permissions.json.gz',{records,summary});
    save(evidence+'U521b-permissions.json',summary);
  }
  const {all,single,joint,onlyHigher,allReachable,...brief}=summary.all;
  console.log(JSON.stringify(brief));console.log(JSON.stringify(all));
  console.log(JSON.stringify(onlyHigher));
}
if(import.meta.main)main();
