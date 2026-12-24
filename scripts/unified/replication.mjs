// U04–07. Import two independent runs from the historical experiment or
// check the frozen public trajectories in this repository. No policy here.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { read, save, capture, digest, totals, selected, baseline, matchSet,
  factorial, compare, evidence, initial, check } from './harness.mjs';
const arms=[
  ['native','dense','all'],['combined','combined','transformed'],['combined','dense','transformed'],
  ['transpose','combined','composition'],['transpose','dense','composition'],
  ['native','defer','probe'],['combined','defer','probe'],
  ['native','cut','observed'],...['cut','basisCut','basisSham','basisWin','basisTransitions'].map(k=>['combined',k,'observed'])
];
const records=evidence+'U05-runs.json.gz',summary=evidence+'U04-07.json';
const [originalRoot,repeatRoot]=process.argv.slice(2);
function loadRaw(root,view,policy,code) {
  const file=join(root,view,policy,code+'.json.gz');
  const {receipt:r,sha256}=read(file);
  assert.equal(digest(r),sha256,file);
  assert.equal(r.node,'v24.22.3');
  assert.equal(r.source,initial.source);
  assert.deepEqual([r.code,r.projection,r.variant],[code,view,policy]);
  const sample=capture(r,view,policy);
  // Timing is a measurement, not an observation available to the policy.
  const {ms,decisionAndReturnMs,...fixed}=sample;
  const stable={...fixed,extension:r.extension,filterHash:r.filterHash,
    prefixes:r.summary.levelStats.map(l=>l.prefixHash),authority:r.summary.authority};
  return {stable,digest:digest(stable),ms,decisionAndReturnMs,record:sha256};
}
if(originalRoot&&repeatRoot){
  const rows=[];
  for(const [mode,policy,which] of arms)for(const code of selected[which]){
    const a=loadRaw(originalRoot,mode,policy,code),b=loadRaw(repeatRoot,mode,policy,code);
    assert.equal(a.digest,b.digest,mode+'/'+policy+'/'+code);
    assert.notEqual(a.record,b.record);
    rows.push({...a.stable,first:a.record,second:b.record,firstMs:a.ms,ms:b.ms,decisionAndReturnMs:b.decisionAndReturnMs,stableHash:a.digest});
  }
  assert.equal(rows.length,212);
  save(records,{source:initial.source,observationsOnly:true,rows});
}
const {rows,source}=read(records);
assert.equal(source,initial.source);
assert.equal(rows.length,212);
for(const x of rows){
  const {first,second,firstMs,ms,decisionAndReturnMs,stableHash,...facts}=x;
  assert.equal(digest(facts),stableHash);assert.equal(facts.authority,0);
  assert.notEqual(first,second);check(x);
}
const get=(view,name,set)=>matchSet(rows.filter(r=>r.view===view&&r.policy===name),selected[set]);
const native=get('native','dense','all');
const rotated=get('combined','combined','transformed'),fixed=get('combined','dense','transformed');
const flipped=get('transpose','combined','composition'),aligned=get('transpose','dense','composition');
const subset=(rs,group)=>rs.filter(x=>selected[group].includes(x.code));
const effect=compare(baseline,native),visual=compare(rotated,fixed);
const composition=compare(subset(rotated,'composition'),subset(fixed,'composition'));
const transpose=compare(flipped,aligned);
const before=subset(rotated,'observed'),after=subset(fixed,'observed');
const cut=get('combined','cut','observed'),cutAligned=get('combined','basisCut','observed');
const crossed=factorial(cut,before,cutAligned,after);
const hashes=rs=>rs.map(r=>r.hash);
assert.deepEqual(hashes(before),hashes(cut));
assert.deepEqual(hashes(after),hashes(get('combined','basisSham','observed')));
for(const k of ['basisWin','basisTransitions'])assert.deepEqual(hashes(cutAligned),hashes(get('combined',k,'observed')));
const arbiter=compare(subset(baseline,'probe'),get('native','defer','probe'));
const turned=compare(subset(rotated,'probe'),get('combined','defer','probe'));
assert.deepEqual([effect.after.finished,effect.after.won,effect.after.gestures,effect.changes.length],[40,300,11901,0]);
assert.deepEqual([visual.before.finished,visual.after.finished,visual.before.won,visual.after.won],[12,19,100,137]);
assert.deepEqual([composition.before.finished,composition.after.finished,transpose.before.finished,transpose.after.finished],[3,9,4,10]);
assert.deepEqual([cut,before,cutAligned,after].map(r=>totals(r).won),[1,1,3,6]);
assert.equal(crossed.effects[0].levels,3);
assert.equal(arbiter.before.gestures-arbiter.after.gestures,3);
assert.equal(turned.after.won-turned.before.won,5);
const measures={source,repeat:rows.length,paths:digest(rows.map(r=>r.stableHash)),
  native:effect,rotated:visual,composition,transpose,crossed,
  transfer:[cut,before,cutAligned,after].map(totals),
  arbitration:arbiter,rotatedArbitration:turned};
if(originalRoot&&repeatRoot)save(summary,measures);
else assert.deepEqual(read(summary),measures);
console.log('Independent repetitions',rows.length,'projected interaction',crossed.effects[0]);
