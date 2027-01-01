import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {frozenBatch} from './open-batches.mjs';
import {arms,pairs,settings} from './realization-relay.mjs';
import {evaluate} from './role-relay-verdict.mjs';
import {asset as previous} from './constraint-relay-verdict.mjs';
import {asset as live} from './crossing-realization-verdict.mjs';
import {read,save} from './harness.mjs';
import {divergence} from './reconstruction-verdict.mjs';

export const source='6730c76c5caf92e147bf1c8522086a4571ec5c98';
export const asset='docs/unified/evidence/U785b-relay.json.gz';
// Check authorship even if both methods happen to take the same actions.
// Count a level as mixed only when both acted inside that very level.
export function lineage(row,old){
  const {modelSteps:n,modelCredits:earned,hand,steps,decisions}=row;
  const changed=decisions.findIndex((a,i)=>old.decisions[i]&&old.decisions[i]!==a);
  const reached=steps.filter((_,i)=>i<n&&steps[i].level===earned+1);
  const exhausted=!hand&&!row.finished;
  const takeover=Boolean(hand&&n);
  const held=hand?.used??0;
  if(hand)assert.equal(held,reached.length);
  if(takeover){
    assert.equal(hand.won,earned);
    assert.equal(row.history.allow,false);
    assert.equal(hand.received,steps[n-1].after);
    assert(row.history.notes[0]?.spatial.landmarks.length===0||!row.delegated);
  }
  const mixed=takeover&&held>0&&row.delegated>0;
  const credit=mixed&&row.won>earned;
  const lost=row.won<old.won?old.won-row.won:0;
  const from=changed>=0?changed+1:null;
  return {from,exhausted,takeover,held,mixed,credit,lost,
    levels:[earned,row.delegatedCredits],steps:[n,row.delegated],
    sameBefore:old.modelSteps===n&&old.modelCredits===earned,
    sole:n>0&&row.finished&&earned===row.levels,
    initial:!!hand&&!n,short:takeover&&!row.finished};
}
export function results(batch){
  const report=evaluate(batch,{arms,pairs,source,live,settings});
  const base=read(previous).items;
  for(const [code,x]of Object.entries(report.audit)){
    const old=base.find(t=>t.arm==='model'&&t.origin.code===code).result;
    x.prior={};x.authors={};
    const [updated,witness]=arms.map(arm=>batch.items.find(t=>t.arm===arm&&t.origin.code===code).result);
    x.credits=updated.modelCredits-witness.modelCredits;
    x.balance=updated.won-witness.won;
    x.sameActions=divergence(updated,witness)===null;
    for(const arm of arms){
      const row=batch.items.find(t=>t.arm===arm&&t.origin.code===code).result;
      x.authors[arm]=lineage(row,old);
      const diff=divergence(row,old);
      if(diff)x.prior[arm]={...diff,changeInModel:row.modelCredits-old.modelCredits,
        changeInHelp:row.delegatedCredits-old.delegatedCredits};
    }
  }
  for(const arm of arms){
    for(const population of ['A','B','all']){
      const episodes=batch.items.filter(t=>t.arm===arm&&
        (population==='all'||t.origin.population===population)).map(t=>report.audit[t.origin.code].authors[arm]);
      const s=report.stats[arm][population];
      const count=k=>episodes.filter(a=>a[k]).length;
      s.lineage=Object.fromEntries(['sole','initial','takeover','mixed','credit','short','exhausted'].map(k=>[k,count(k)]));
      assert.equal(s.lineage.initial+s.lineage.takeover,s.abstentions);
      assert.equal(s.lineage.sole+s.lineage.initial+s.lineage.takeover+s.lineage.exhausted,s.games);
      assert.equal(s.used,0);
    }
  }
  return JSON.parse(JSON.stringify(report));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const data=root?frozenBatch(root,arms):read(out);
  const report=results(data);
  if(root)save(out,{...data,report});
  assert.deepEqual(read(out).report,report);
  for(const [arm,{all:t}]of Object.entries(report.stats))console.log(arm,t.full,t.won,t.modelLevels,t.tailLevels,
    t.modelSteps,t.tailSteps,t.steps,t.lost,t.released,t.used,t.peakBranches);
}
