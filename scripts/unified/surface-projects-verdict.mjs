import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read,save} from './harness.mjs';
import {outcomes} from './surface-attribution.mjs';
import {frozenBatch} from './open-batches.mjs';
import {asset as previous} from './scope-transfer-verdict.mjs';
import {names,policies} from './surface-projects.mjs';

export const source='e9380d0b920b0decd01282eaa4457ea4675ae2f9';
export const asset='docs/unified/evidence/U778b-native.json.gz';
export function results(batch){
  return outcomes(batch,{source,names,policies,previous,control:'prior'},
    {factors:['both','unbound','target','model']});
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const data=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=results(data);
  if(root)save(out,{...data,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const [a,{all:t}]of Object.entries(report.data))
    console.log(a,t.complete,t.won,t.steps,t.maxBranches,t.spent.edges,Object.keys(report.differences[a]));
  console.log(report.joint,report.total,report.audit.filter(x=>!x.direct||!x.stable).map(x=>x.code));
}
