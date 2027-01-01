import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {arms,codes,settings,profiles} from './matched-placement.mjs';
import {asset as live,results} from './matched-relay-verdict.mjs';
import {firstDifference} from './matched-component-verdict.mjs';
import {frozenBatch} from './open-batches.mjs';
import {read,save,digest} from './harness.mjs';

export const source='cc513712f7f296496bcd4263b93c54ca90857890';
export const asset='docs/unified/evidence/U789f-roles.json.gz';
export const specification={source,codes,settings,arms,profiles};

export function dissociate(data,protocol=specification){
  const base=read(live),report=results(data,protocol);
  assert.deepEqual(protocol.codes,Object.keys(base.report.cases).filter(k=>!base.report.cases[k].keep.conflict));
  const [code]=protocol.codes;
  const get=(set,a)=>set.items.find(t=>t.origin.code===code&&t.arm===a).result;
  const erased=get(base,'erase'),kept=get(base,'keep');
  const initial=get(data,protocol.arms[0]).history.examined.before;
  for(const a of protocol.arms){
    const r=get(data,a),record=report.cases[code][a];
    assert.deepEqual(r.history.preparation.observations,kept.history.preparation.observations);
    assert.deepEqual(r.history.examined.before,initial);
    const after=r.history.examined.after;
    record.firstRecord=firstDifference(r,erased);
    record.firstQuestion=firstDifference(r,erased,'question');
    record.firstGesture=firstDifference(r,erased,'request');
    record.equalToKeep=r.hash===kept.hash;
    record.equalToErase=r.hash===erased.hash;
    record.equalDecisions=r.history.decisions===kept.history.decisions;
    record.receiver=after;
    assert.equal(record.firstGesture,record.changes?.at??null);
    if(a==='none'||a==='all'){
      const ref=a==='none'?erased:kept;
      assert.equal(r.hash,ref.hash);
      assert.equal(r.history.decisions,ref.history.decisions);
      assert.equal(r.history.questions,ref.history.questions);
    }
    if(a==='carry')assert.equal(initial.continuity,after.continuity);
    if(a==='none'||a==='rest')assert.equal(after.continuity,digest({}));
    if(a==='placement')assert(!after.properties.includes('entry'));
    if(a==='destination')assert.deepEqual(after.properties,['entry']);
    if(a==='motion')assert(!after.properties.includes('episode')&&!after.properties.includes('goal'));
    if(a==='floorless')assert.equal(after.tiles+after.entryTiles,0);
    if(a==='unrestricted')assert(!after.properties.includes('restriction'));
  }
  return {...report,initial};
}
export function verdict(data){
  const r=dissociate(data),m=r.cases[codes[0]];
  const combine=(a,b,c,d)=>m[a].won-m[b].won-m[c].won+m[d].won;
  return {...r,interactions:{continuityAndRest:combine('all','carry','rest','none'),
    entryAndPlacement:combine('carry','destination','placement','none')}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const data=root?frozenBatch(root,arms,codes):read(out);
  const report=verdict(data);
  if(root)save(out,{...data,report});
  assert.deepEqual(read(out).report,report);
  for(const [arm,t]of Object.entries(report.cases[codes[0]]))
    console.log(arm,t.won,t.steps,t.firstRecord,t.firstQuestion,t.firstGesture,t.equalToKeep,t.equalToErase);
  console.log(report.interactions);
}
