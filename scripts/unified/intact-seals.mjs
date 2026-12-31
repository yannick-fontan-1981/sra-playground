// Historical control. The H observer never receives these examiner digests.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {digest,read,save,check,game,sum} from './harness.mjs';
import {registry,openCode} from './discovery-roster.mjs';
import {inspectPolicy} from './field-qualification.mjs';
import {edition} from './address-pilot.mjs';

export const intact=edition('reference','intact');
export const nativeDir=root=>join(root,'development','native',intact);
export function decisionSeal(dir,r){
  openCode(r.code);check(r);
  const live=read(join(dir,r.code+'.json.gz'));
  assert.equal(live.sha256,digest(live.receipt));assert.equal(digest(live.receipt.steps),r.hash);
  assert.equal(live.receipt.source,r.source);assert.equal(live.receipt.code,r.code);
  const {decisions}=live.receipt.unified;
  assert.equal(decisions.length,r.steps.length);
  const questions=decisions.map(d=>d.modeling?.question);
  return {code:r.code,decisions:digest(decisions),questions:digest(questions),
    posed:questions.filter(Boolean).length,count:questions.length,
    undo:r.steps.filter(t=>t.action==='undo').length,reset:r.steps.filter(t=>t.action==='reset').length};
}
export function match(run,old){
  assert.equal(run.manifest.policy,intact);
  assert.equal(run.manifest.view,'native');
  for(const r of [run,old]){
    assert.deepEqual(r.records.map(t=>t.code).sort(),registry.map(t=>t.code).sort());
    for(const t of r.records){openCode(t.code);check(t);assert.equal(t.won,game.get(t.code).levels)}
  }
  for(const r of run.records){
    const t=old.records.find(x=>x.code===r.code);
    for(const k of ['opening','hash','won','physical','reached','memoryDigest','advice','events'])
      assert.deepEqual(r[k],t[k],r.code+' '+k);
  }
  assert.equal(run.proof,old.proof);
}
export function verifyIntact(t){
  const old=read('docs/unified/evidence/U711c-address.json.gz').runs[0];
  match(t.run,old);
  assert.equal(t.previous,old.manifest.source);
  assert.deepEqual(t.seals.map(r=>r.code),t.run.records.map(r=>r.code));
  assert.deepEqual(t.previousSeals,t.seals);
  for(const [i,r]of t.seals.entries()){
    assert.equal(r.count,t.run.records[i].steps.length);
    for(const k of ['decisions','questions'])assert.match(r[k],/^[0-9a-f]{64}$/);
  }
  const cnt=k=>sum(t.seals,r=>r[k]);
  return {source:t.run.manifest.source,previous:t.previous,games:t.seals.length,
    levels:sum(t.run.records,r=>r.won),steps:cnt('count'),questions:cnt('posed'),
    undo:cnt('undo'),reset:cnt('reset'),hash:digest(t.seals),cost:t.cost};
}
export function build(root,archive){
  const run=inspectPolicy(root,'development','reference','intact',intact);
  const old=read('docs/unified/evidence/U711c-address.json.gz').runs[0];
  match(run,old);
  const {elapsedMs,summary}=read(join(nativeDir(root),'panel.json.gz'));
  const seals=run.records.map(t=>decisionSeal(nativeDir(root),t));
  const previousSeals=run.records.map(t=>decisionSeal(nativeDir(archive),old.records.find(r=>r.code===t.code)));
  const t={run,seals,previous:old.manifest.source,previousSeals,cost:{elapsedMs,...summary}};
  verifyIntact(t);return t;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [out,root,prior]=process.argv.slice(2);
  if(root)save(out,build(root,prior));
  console.log(verifyIntact(read(out)));
}
