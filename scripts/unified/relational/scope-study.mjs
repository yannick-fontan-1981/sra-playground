// Prospective study of admission of prior proofs and learning from
// the remaining work. Only the sealed projection crosses the restart.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {authority,loadMemory,cohorts} from './footprint-study.mjs';
import {domains,administer} from './scope-trials.mjs';
import {audit} from './scope-audit.mjs';
import {total} from './review-audit.mjs';

export const path=i=>'docs/unified/evidence/U875b-scope-'+i+'.json.gz';
export const episodes=(source,i)=>domains(digest(['scope',source,i]));
export async function collect(source,i){
  const memory=loadMemory().states[i],data=episodes(source,i);
  const pack=await administer(data,memory);
  const report=audit(data,memory,pack);
  return {source,i,inputs:digest(data),memory:digest(memory),...pack,report};
}
export function gather(parts,accept=()=>true){
  const data=parts.flatMap(t=>episodes(t.source,t.i));
  const select=(t,i)=>accept(data[i]);
  const table={};
  for(const k of Object.keys(parts[0].report)){
    const flat=parts.flatMap(r=>r.report[k].view).filter(select);
    const aggregate=total(flat);
    const wins={};
    for(const against of ['blank','discard','prior','direct']){
      const other=parts.flatMap(r=>r.report[against].view).filter(select);
      const count=(a,b)=>flat.filter((t,i)=>t.joint===a&&other[i].joint===b).length;
      wins[against]=[count(1,0),count(0,1)];
    }
    table[k]={aggregate,wins};
  }
  return table;
}
export async function verify(repeat=false){
  const {states}=loadMemory();
  const parts=cohorts.map(i=>read(path(i))),source=parts[0].source;
  for(const [i,r]of parts.entries()){
    const data=episodes(source,i);
    assert.equal(r.i,i);assert.equal(r.source,source);
    assert.equal(r.memory,digest(states[i]));
    assert.equal(digest(data),r.inputs);
    assert.deepEqual(audit(data,states[i],r),r.report);
    if(repeat)assert.deepEqual((await collect(source,i)).report,r.report);
    console.log(i,digest(r.report));
  }
  const table=gather(parts);
  console.log('condition reused invalid wrong correct subsequent identifiable joint answers gain loss edges');
  for(const [name,{aggregate:r,wins:w}]of Object.entries(table)){
    console.log(name,r.reused,r.invalid,r.wrong,r.certified,r.practices,r.adopted,
      r.joint,r.answers,...w.blank,r.edges);
  }
  const stable=gather(parts,d=>d.group!=='silent');
  const twin=gather(parts,d=>d.group==='silent');
  for(const name of ['kept','blank','prior','unbound','direct','repeat']){
    const a=stable[name].aggregate,b=twin[name].aggregate;
    console.log('split',name,[a.reused,a.invalid,a.joint],[b.reused,b.invalid,b.joint]);
  }
  console.log('checked',digest({table,stable,twin}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op,source,n]=process.argv.slice(2);
  if(op==='--collect'){
    authority(source);
    for(const i of n===undefined?cohorts:[Number(n)]){
      assert(cohorts.includes(i)&&!existsSync(path(i)));
      const t=await collect(source,i);
      save(path(i),t);
      console.log(i,digest(t.report));
    }
  }else await verify(op==='--replay');
}
