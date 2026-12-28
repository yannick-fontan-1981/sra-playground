// Find consumers from the pre-change profile rather than selecting
// titles from the observed successes of the replacement.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,evidence,matchSet,sum,digest} from './harness.mjs';
import {packView,validateProfiles} from './success-reuse.mjs';

const path=evidence+'U217a-resources.json.gz';
const baseline=read(evidence+'U215c-reuse.json.gz');
const callers=['bindings/assignments','programs/permutations','setting-plans/parallel',
  'glyph-phrase/assignments','expansion/infer','glyph-addresses/solutions'];
const group=baseline.profiles.filter(t=>callers.some(k=>t.calls[k])).map(t=>t.code);
function gather(dir){
  const views=['native','combined'].map(v=>packView(dir,v,'U217a',group));
  const profiles=group.map(c=>read(join(dir,'U217a-measure',c+'.json.gz')));
  return {views,profiles,base:digest(baseline)};
}
export function resources(block=read(path)){
  assert.equal(block.base,digest(baseline));
  const {views,profiles}=block;
  const source=views[0].manifest.source;
  matchSet(profiles,group);
  assert.deepEqual(views.map(t=>t.manifest.view),['native','combined']);
  validateProfiles(views[0],profiles);
  const uses=profiles.map(t=>{
    const old=baseline.profiles.find(p=>p.code===t.code);
    const active=callers.filter(k=>old.calls[k]);
    assert(active.length&&active.every(k=>t.calls[k]));
    const calls=t.calls['material-flow/reservable'];
    assert(calls>0);
    return {code:t.code,active,calls,allocations:t.calls['material-flow/allocations']??0};
  });
  const tests=views.flatMap(({manifest,receipts},i)=>{
    const prior=baseline.views[i];
    assert.equal(source,manifest.source);assert.equal(manifest.policy,prior.manifest.policy);
    matchSet(receipts.map(t=>t.proof),group);
    return receipts.map(r=>{
      const {proof:p}=r;
      const before=prior.receipts.find(t=>t.proof.code===p.code);
      assert.equal(p.view,manifest.view);assert.equal(r.opening,before.opening);
      assert.equal(r.levels,before.levels);assert.equal(p.won,r.levels);
      return {game:p.code,view:p.view,levels:p.won,steps:p.count,
        path:p.hash===before.proof.hash,physics:p.physical===before.proof.physical,
        decision:r.audit===before.audit,cpu:[before.cpuUs,r.cpuUs]};
    });
  });
  return {source,uses,tests,summary:{games:uses.length,runs:tests.length,levels:sum(tests,t=>t.levels),
    identical:tests.filter(t=>t.path&&t.physics&&t.decision).length,steps:sum(tests,t=>t.steps),
    cpuMs:[0,1].map(i=>Math.round(sum(tests,t=>t.cpu[i])/1000))}};
}
if(import.meta.main){
  const dir=process.argv[2],block=dir?gather(dir):read(path);
  const report=resources(block);
  if(dir)save(path,block);
  console.log(report.uses,report.summary);
}
