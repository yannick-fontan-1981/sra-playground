// Examiner boundary. All sources are historical development admissions.
// No list used by the driver is changed. Neither roster nor identity goes
// to a learner. Validate the full roster before reading any receipt.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {commonPlaces} from './access-baseline.mjs';
import {subset} from './condition-admissions.mjs';
import {check,digest,game,read,save} from './harness.mjs';

const dev=subset('development').sort();
const historical=read('docs/unified/evidence/U638j-comparisons.json.gz');
assert.deepEqual(dev,historical.roster.toSorted());
assert.equal(dev.length,40);
assert.equal(new Set(dev).size,40);
const baseline=historical.runs.find(t=>t.tag==='U630g');
assert.equal(baseline.source,'ad756fa104352bd1af07f542862f0d3015276ec0');
assert.deepEqual(baseline.records.map(t=>t.code).sort(),dev);
export const registry=Object.freeze(dev.map(code=>{
  const {fold,levels}=game.get(code);
  return Object.freeze({code,levels,fold,population:commonPlaces.includes(code)?'A':'B',
    rights:'development-native',exposed:true});
}));
export const openCode=code=>{
  const entry=registry.find(t=>t.code===code);
  assert(entry,'Outside public development');
  return entry;
};
export const fixedPath='docs/unified/evidence/U687b-prefixes.json.gz';
export function verifyFixed(trajectory){
  const {code,policy,steps,hash,source,view}=trajectory;
  openCode(code);
  const expected=baseline.records.find(t=>t.code===code);
  assert.equal(view,'native');
  assert.equal(policy,baseline.policy);
  assert.equal(source,baseline.source);
  assert.equal(hash,expected.hash);
  assert.equal(steps.length,expected.gestures);
  assert.equal(digest(steps),hash);
  return check(trajectory);
}
export function openFixed(code){
  openCode(code);
  const {rows}=read(fixedPath);
  assert.deepEqual(rows.map(t=>t.code).sort(),dev);
  return verifyFixed(rows.find(t=>t.code===code));
}
export function exportPublic(root){
  const path=join(root,'U630g-development','native',baseline.policy);
  const {rows}=read(join(path,'panel.json.gz'));
  assert.deepEqual(rows.map(t=>t.code).sort(),dev);
  const names='code levels view policy seed opening state finished won cost steps hash source'.split(' ');
  const traces=rows.map(t=>verifyFixed(Object.fromEntries(names.map(k=>[k,t[k]]))));
  assert.equal(traces.reduce((n,r)=>n+r.steps.length,0),7144);
  return {registry,rows:traces};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const data=exportPublic(process.argv[2]);
  save(process.argv[3]??fixedPath,data);
  console.log('U630g',data.rows.length,digest(data));
}
