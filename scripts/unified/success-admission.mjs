// Select every consumer by its PRE-change entry point. Fingerprints
// of the action stream, decisions and physical replies are independent.
import assert from 'node:assert/strict';
import {read,save,evidence} from './harness.mjs';
import {gather,compareUse} from './success-resources.mjs';

const file=evidence+'U222a-admission.json.gz';
const callers=['instructions/move','lattice-growth/extend','lattice-faces/extension','allocation/eligible'];
export function admission(block=read(file)){
  return compareUse(block,callers,t=>{
    const checks=t['admission/refusal'];
    assert(checks>0);
    return {checks,clearance:t['admission/clearance']??0};
  });
}
const movements=['allocation/transfer','residual-stock/exchange'];
const other=evidence+'U222d-relocation.json.gz';
export function relocation(block=read(other)){
  return compareUse(block,movements,t=>{
    const checks=t['relocation/relocate'],assignments=t['allocation/transfer']??0;
    const exchanges=t['residual-stock/exchange']??0;
    assert(checks>0);
    assert.equal(checks,assignments+exchanges);
    return {checks,assignments,exchanges};
  });
}
if(import.meta.main){
  const [dir,tag='U222a']=process.argv.slice(2);
  assert(['U222a','U222d'].includes(tag));
  const [audit,src,names]=tag==='U222d'?[relocation,other,movements]:[admission,file,callers];
  const input=dir&&dir!=='--check'?gather(dir,tag,names):undefined;
  const {uses,summary}=audit(input);
  if(input)save(src,input);
  console.log(uses,summary);
}
