import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {asset as previous} from './expression-verdict.mjs';
import {asset as reference} from './secondary-verdict.mjs';
import {outcomes} from './surface-attribution.mjs';
import {policies,names} from './indexed-projects.mjs';

export const source='ac9d4f486283210bc33cde3cfa448d7464f0e63a';
export const asset='docs/unified/evidence/U813b-native.json.gz';

export function tradeoff(rows){
  const {base,prior,lattice,bridge,model}=rows;
  const pair=[prior,lattice,bridge,model];
  return {levels:pair.map(t=>t.won),steps:pair.map(t=>t.steps.length),
    interaction:model.won-lattice.won-bridge.won+prior.won,
    versusEarlier:model.won-base.won,restored:base.hash===model.hash,unchanged:prior.hash===model.hash};
}
export function results(batch){
  const report=outcomes(batch,{source,names,policies,previous,control:'prior'});
  const ref=read(reference);
  const changes={},conservation={both:0,earlier:0,later:0,neither:0};
  for(const {code}of report.audit){
    const rows=Object.fromEntries(batch.items.filter(t=>t.origin.code===code).map(t=>[t.arm,t.result]));
    const old=ref.items.find(t=>t.arm==='model'&&t.origin.code===code).result;
    assert.equal(digest(old.events),digest(rows.base.events));
    assert.equal(old.hash,rows.base.hash);
    const item=tradeoff(rows);
    const key=item.restored?(item.unchanged?'both':'earlier'):(item.unchanged?'later':'neither');
    conservation[key]++;
    if(key!=='both'||item.interaction)changes[code]=item;
  }
  return JSON.parse(JSON.stringify({...report,conservation,changes}));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=results(batch);
  if(root)save(out,{...batch,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const [arm,{all:q}]of Object.entries(report.data))
    console.log(arm,q.complete,q.won,q.steps,q.maxBranches,q.spent.edges,Object.keys(report.differences[arm]));
  console.log(report.total,report.conservation,JSON.stringify(report.changes));
}