// The previous and new estimates must agree even when a distinction
// has a different role, priority, cost model or number of hypotheses.
import assert from 'node:assert/strict';
import {read,save,evidence} from './harness.mjs';
import {gather,compareUse} from './success-resources.mjs';
const callers=['opportunity/separation','inquiry/distribution','glyph-commands/propose','response-domains/division','induced-effects/consider','bindings/separate','glyph-experiments/partition'];
const path=evidence+'U217c-information.json.gz';
export function information(block=read(path)){
  return compareUse(block,callers,t=>{
    const partitions=t['opportunity/partitionBy']??0,weighted=t['opportunity/weightedSeparation']??0;
    assert(partitions||weighted);
    return {partitions,weighted};
  });
}
if(import.meta.main){
  const dir=process.argv[2],block=dir?gather(dir,'U217c',callers):read(path);
  const result=information(block);
  if(dir)save(path,block);
  console.log(result.summary);
}
