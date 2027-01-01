// C only. The old outcomes are never sent to a worker. They are used
// to check equivalence after all fresh trajectories have finished.
import assert from 'node:assert/strict';
import {existsSync,writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {read,archive as previous,current,seal,compare,verify} from './referential-study.mjs';
import {policies} from './attainable-policies.mjs';
import {audit} from './referential-session.mjs';
import {detached} from './detached-model.mjs';
import {digest} from './redistribution-trial.mjs';

export const archive='docs/unified/evidence/U774b-twins.json.gz';
export const original=()=>verify(read(previous));
export const spec={policies,version:'deferred/v1',old:{prior:'model',explicit:'silent',disabled:'disabled'}};

export function check(data,reference,config){
  assert.equal(data.version,config.version);
  assert.equal(data.examples,reference.sha);
  assert.deepEqual(data.policies,config.policies);
  assert.deepEqual(data.groups,reference.groups);
  const arms=Object.keys(config.policies);
  assert.deepEqual(Object.keys(data.runs),arms);
  for(const a of arms){
    const r=data.runs[a];
    assert.equal(r.graph,digest(data.linkage));
    assert.equal(r.signature,seal(r.rows));
    assert.equal(r.rows.length,data.groups.length);
    for(const [i,v]of r.rows.entries())audit(data.groups[i],v);
  }
  for(const [key,control]of Object.entries(config.old)){
    assert.deepEqual(data.policies[key],reference.policies[control]);
    assert.equal(data.runs[key].signature,reference.runs[control].signature);
  }
  return data;
}
export async function measure(path,reference,config){
  assert(path?.endsWith('.json.gz')&&!existsSync(path));
  const sha=current(),tic=performance.now();
  const {receipt:linkage}=await detached('constraint-inquiry');
  const groups=reference.groups;
  const runs=await compare(sha,groups,config.policies,digest(linkage));
  assert.equal(sha,current());
  const data={version:config.version,sha,examples:reference.sha,groups,linkage,
    policies:config.policies,runs,node:process.version,elapsed:performance.now()-tic};
  writeFileSync(path,gzipSync(JSON.stringify(data),{level:8}),{flag:'wx'});
  return check(read(path),reference,config);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [op,file]=process.argv.slice(2),earlier=original();
  const x=op==='--run'?await measure(file,earlier,spec):check(read(op??archive),earlier,spec);
  console.log(x.sha,x.groups.length,Object.keys(x.runs).length,x.elapsed.toFixed(0));
}
