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
if(import.meta.main){
  const dir=process.argv[2];
  const input=dir?gather(dir,'U222a',callers):read(file);
  const {uses,summary}=admission(input);
  if(dir)save(file,input);
  console.log(uses,summary);
}
