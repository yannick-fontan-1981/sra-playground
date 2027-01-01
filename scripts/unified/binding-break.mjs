// Examiner-only reconstruction of the earliest failed predicate. This
// count cannot tell the learner which target should have been assigned.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {sampleSpace} from '../../src/gsa/knowledge/common/relative-samples.mjs';
import {interpretation} from '../../src/gsa/knowledge/common/conventions.mjs';
import {opening} from './generation-openings.mjs';
import {policies} from './contrast-study.mjs';
import {asset} from './contrast-results.mjs';
import {read,save,digest} from './harness.mjs';

function leading(group){
  const counts=new Map();
  for(const {y}of group)counts.set(y,(counts.get(y)??0)+1);
  const a=[...counts].sort((u,v)=>v[1]-u[1]);
  return a.length&&a[0][1]>(a[1]?.[1]??0)?a[0][0]:null;
}
export function firstRejected(samples,pooled=false){
  const pieces=Map.groupBy(samples,t=>t.key);
  const labels=new Map();
  for(const [k,ts]of pieces){
    const answer=leading(ts);
    if(answer===null)return 'tie';
    const origins=new Set(ts.map(t=>t.origin));
    if(!pooled){
      if(origins.size<2)return 'one-origin';
      for(const id of origins)
        if(answer!==leading(ts.filter(t=>t.origin!==id)))return 'unstable';
    }
    labels.set(k,answer);
  }
  if(new Set(labels.values()).size<2)return 'constant';
  const fit=samples.filter(t=>labels.get(t.key)===t.y).length;
  const modal=Math.max(...Array.from(Map.groupBy(samples,t=>t.y).values(),v=>v.length));
  return fit-modal<=pieces.size-1?'no-economy':'qualified';
}
function rejection(x){
  const table=[];
  for(const {relation,rows}of x.alignments){
    if(rows.length<4||new Set(rows.map(t=>t.origin)).size<2)continue;
    for(const [attribute]of rows[0].features.entries()){
      const size=new Set(rows.map(t=>t.features[attribute])).size;
      if(size<2||size*2>rows.length)continue;
      for(const relative of [true,false]){
        const samples=rows.map(t=>({origin:t.origin,key:t.features[attribute],
          y:relative?Number(x.values[t.at]===t.reference):x.values[t.at]}));
        table.push({relation,attribute,relative,size:rows.length,
          rejection:firstRejected(samples),pooled:firstRejected(samples,true)});
      }
    }
  }
  return table;
}
export function retry(s,before,pooled){
  // Pay an entire new read inside the actual residue of the consultation.
  const remaining={...before.left};
  const cost=measure(remaining,{}, {capacity:32-before.branches});
  const {space:x}=sampleSpace(s,cost,policies.model.reference);
  assert(x);
  const model=interpretation(x,null,cost,{...policies.model.reference,pooled});
  const bill=cost.report();
  return {bill,why:model.reason??'admitted',log:model.log,table:rejection(x)};
}
export async function audit(batch){
  const rows=[];
  for(const {arm,result:r}of batch.items){
    const e=r.events[0],log=e.reference?.log;
    if(arm!=='prior'||!log?.considered||log.qualified||e.proof.inputs.length)continue;
    const row=await opening(r,({frame})=>{
      const s=scan(frame),before=e.proof.cost;
      const {table,...stable}=retry(s,before,false);
      const {table:again,...pooled}=retry(s,before,true);
      assert.deepEqual(table,again);
      assert.equal(table.length,log.considered);
      for(const k of ['considered','aligned','qualified','evidence','coherent'])
        assert.equal(stable.log[k],log[k]);
      assert.equal(stable.log.qualified,table.filter(t=>t.rejection==='qualified').length);
      assert.equal(pooled.log.qualified,table.filter(t=>t.pooled==='qualified').length);
      return {code:r.code,opening:r.opening,before,stable,pooled,table};
    });
    rows.push(row);
  }
  return rows;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const file='docs/unified/evidence/U836b-binding.json.gz';
  const rows=await audit(read(asset));
  if(process.argv[2]==='--write')save(file,rows);
  assert.equal(digest(read(file)),digest(rows));
  for(const t of rows){
    const summary=k=>Object.fromEntries(Array.from(Map.groupBy(t.table,v=>v[k]),([id,a])=>[id,a.length]));
    console.log(t.code,summary('rejection'),summary('pooled'),t.stable.bill.spent,t.pooled.bill.spent);
  }
}
