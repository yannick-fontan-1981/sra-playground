// Offline audit only. Neither the counts nor past decisions enter an
// inquiry. Reuse the actual fixtures and the paid-query records.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {compileAtlas} from '../../src/gsa/knowledge/atlas/catalogue.mjs';
import {applyForm,normalize,equal} from '../../src/gsa/knowledge/atlas/contracts.mjs';
import {readAtlas} from '../knowledge/atlas/files.mjs';
import {read,save,digest,sum} from './harness.mjs';
import {reportCost} from './reconstruct.mjs';
import {registry} from './discovery-roster.mjs';
import {asset as data} from './contrast-results.mjs';

export const asset='docs/unified/evidence/U836b-affinities.json.gz';

export function ports(atlas){
  const type=new Map(),term=new Map();
  const add=(map,key,id)=>{
    if(!map.has(key))map.set(key,[]);
    map.get(key).push(id);
  };
  for(const t of atlas.rules){
    add(type,t.effect.type,t.id);
    add(term,t.output,t.id);
  }
  const count=(map,k,t)=>(map.get(k)?.length??0)-Number(t===k);
  return (r,k)=>({type:count(type,k.type,r.effect.type),term:count(term,k.name,r.output)});
}

export async function capabilities(){
  const atlas=compileAtlas(),lookup=ports(atlas);
  const {forms,probes}=await readAtlas();
  assert.equal(forms.length,900);
  assert.deepEqual(new Set(forms.map(t=>t.id)),new Set(atlas.rules.map(t=>t.id)));
  const inventory=[];
  for(const f of atlas.rules){
    const contract=atlas.explain(f.id);
    const test={confirmed:0,inapplicable:0};
    for(const sample of probes.get(f.id)){
      const expected=sample.at(-1),r=applyForm(f,sample.slice(0,-1));
      if(expected===null){assert.equal(r.status,'inapplicable');test.inapplicable++}
      else{
        assert.equal(r.status,'found');
        assert(equal(r.value,normalize(f.effect.type,expected)),f.id);
        test.confirmed++;
      }
    }
    const inputs=[...contract.model,...contract.principle.requires].map(k=>({
      ...k,guard:!k.role,candidates:lookup(f,k)}));
    inventory.push({...contract,topic:f.topic,test,inputs,
      functional:test.confirmed?'verified-examples':'partial',
      native:{},causal:'unassigned'});
  }
  return inventory;
}

export function occurrences(batch,arm){
  const selected=batch.items.filter(t=>t.arm===arm);
  assert.equal(selected.length,registry.length);
  const seen=new Map();
  for(const {origin:t,result:r,seal}of selected){
    assert.equal(seal,digest(r));
    assert.equal(r.seal,digest(r.events));
    for(const [i,e]of r.events.entries()){
      const cost=reportCost(e);
      const once=new Set();
      for(const q of cost.calls){
        for(const id of q.used){
          if(!seen.has(id))seen.set(id,{uses:0,found:0,events:0,orders:0,openings:new Set(),first:{code:t.code,i}});
          const a=seen.get(id);
          a.uses++;
          if(q.status==='found')a.found++;
          if(once.has(id))continue;
          once.add(id);
          a.events++;
          if(e.proof.command)a.orders++;
          a.openings.add(t.code);
        }
      }
    }
  }
  return new Map([...seen].map(([k,v])=>[k,{...v,openings:[...v.openings].sort()}]));
}

export async function audit(){
  const rows=await capabilities();
  const native=read(data);
  const names={supplied:'prior',contrasts:'model'};
  for(const [label,arm] of Object.entries(names)){
    const calls=occurrences(native,arm);
    for(const t of rows){
      const evidence=calls.get(t.id);
      t.native[label]=evidence?{coverage:evidence.found?'partial':'solicited',...evidence}:
        {coverage:'unknown'};
      calls.delete(t.id);
    }
    assert.equal(calls.size,0);
  }
  const groups={};
  for(const key of ['all','world','reasoning','mobilization']){
    const subset=rows.filter(t=>key==='all'||t.family===key),inputs=subset.flatMap(t=>t.inputs);
    groups[key]={forms:subset.length,examples:sum(subset,t=>t.test.confirmed),refusals:sum(subset,t=>t.test.inapplicable),
      inputs:inputs.length,guards:inputs.filter(k=>k.guard).length,
      none:inputs.filter(k=>!k.candidates.type).length,
      unique:inputs.filter(k=>k.candidates.type===1).length,
      many:inputs.filter(k=>k.candidates.type>1).length,
      direct:inputs.filter(k=>k.candidates.term).length,
      directSingle:inputs.filter(k=>k.candidates.term===1).length,
      ...Object.fromEntries(Object.keys(names).map(l=>[l,subset.filter(t=>t.native[l].found).length]))};
  }
  return {basis:native.index.source,groups,rows};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const report=await audit();
  if(process.argv[2]==='--write')save(asset,report);
  assert.equal(digest(read(asset)),digest(report));
  console.log(report.groups);
  console.log('verified',digest(report));
}
