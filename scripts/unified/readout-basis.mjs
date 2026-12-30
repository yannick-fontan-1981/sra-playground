import assert from 'node:assert/strict';
import {read,save,digest,evidence,sum} from './harness.mjs';
import {readout} from '../../src/gsa/factors/readout-basis.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {sameEncoding} from '../../src/gsa/factors/collections.mjs';

function evaluate(t,r,cache){
  assert.equal(t.id,r.id);
  const rows=[];
  for(const [j,anchor]of t.anchors.entries())for(const g of r.scenes[j].more){
    const laws=g.pair.map(i=>anchor.rules[i]);
    const id=JSON.stringify([t.formula,laws]);
    if(!cache.has(id))cache.set(id,readout(t.formula,laws));
    const entry=cache.get(id);
    if(g.valid.length&&entry.kind)assert.equal(entry.status,'different');
    const proof=entry.example??entry.domain;
    if(proof){
      const [a,b]=laws.map(t1=>derive(t.formula,proof.values,t1)??null);
      assert.deepEqual([a,b],[proof.a,proof.b]);assert(!sameEncoding(a,b));
    }
    rows.push({anchor:j,pair:g.pair,known:!!g.valid.length,...entry});
  }
  return {id:t.id,formula:t.formula,rows};
}
function report(t){
  const list=t.flatMap(a=>a.rows.map(r=>({...r,formula:a.formula,id:a.id})));
  function group(all){
    const counts=xs=>Object.fromEntries([...Map.groupBy(xs,t=>t.status)].map(([k,v])=>[k,v.length]));
    return {n:all.length,entries:new Set(all.map(t=>t.id)).size,cases:sum(all,t=>t.n??0),
      totals:counts(all),forms:Object.fromEntries([...Map.groupBy(all,t=>t.formula)].map(([k,v])=>[k,counts(v)])),
      changed:new Set(all.filter(t=>t.status==='different').map(t=>t.id)).size};
  }
  return {positive:group(list.filter(t=>t.known)),unresolved:group(list.filter(t=>!t.known))};
}
export function main(){
  const d=read(evidence+'U456b-interactions.json.gz'),q=read(evidence+'U551b-conditions.json.gz');
  assert.equal(digest(d.records),d.summary.proof);assert.equal(q.summary.source,d.summary.proof);
  assert.equal(digest(q.records),q.summary.proof);
  const cache=new Map(),records=d.records.map((t,i)=>evaluate(t,q.records[i],cache));
  const summary={source:q.summary.proof,protocol:digest(read(evidence+'U551c-protocol.json')),
    proof:digest(records),evaluations:cache.size,original:report(records.slice(0,207)),all:report(records)};
  if(process.argv.includes('--save')){
    save(evidence+'U551d-basis.json',summary);
    save(evidence+'U551d-basis.json.gz',{summary,records});
  }
  console.log(summary.proof);
  for(const k of ['original','all'])for(const [name,r]of Object.entries(summary[k]))
    console.log(k,name,r.n,r.cases,r.changed,r.totals);
}
if(import.meta.main)main();
