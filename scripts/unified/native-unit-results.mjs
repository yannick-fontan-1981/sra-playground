import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read,save} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {reviews} from './decision-account.mjs';
import {reportCost} from './reconstruct.mjs';
import {policies,names} from './native-unit.mjs';
import {asset as previous,results} from './deficit-verdict.mjs';

export const source='82920663abf4e5e4490354dfa83e40f227d8e964';
export const asset='docs/unified/evidence/U826b-native.json.gz';
export function exposure(r,prior){
  assert.equal(r.code,prior.code);
  const stats={same:r.hash===prior.hash,reviewed:0,extra:0,edges:0,
    accepted:0,used:0,command:null,first:null};
  for(const [i,e]of r.events.entries()){
    const t=e.proof.attempts.find(a=>a.terms)?.terms;
    if(t?.partition){
      assert(e.proof.inputs.includes('expression'));
      stats.accepted++;
      if(e.proof.project?.constraint?.startsWith('term-'))stats.used++;
      stats.first??={at:i+1,proof:t.partition};
    }
    // Compare the cost of the same observations up to and including
    // the first disagreement. A higher cost is not a successful cut.
    if(stats.command)continue;
    const other=prior.events[i];
    if(!other){stats.command=i+1;continue}
    stats.reviewed++;
    const delta=reportCost(e).spent.edges-reportCost(other).spent.edges;
    stats.extra+=Number(delta>0);
    stats.edges+=delta;
    if(digest([e.proof.command])!==digest([other.proof.command]))stats.command=i+1;
  }
  if(!stats.command&&r.events.length<prior.events.length)stats.command=r.events.length+1;
  if(stats.same)assert(!stats.command);
  return stats;
}
export function report(batch){
  const base=results(batch,{source,names,policies,previous,control:'prior'});
  const rows={},cost={};
  for(const a of names){
    const trials=batch.items.filter(t=>t.arm===a);
    const table=rows[a]={};
    for(const {result:r}of trials){
      const prior=batch.items.find(t=>t.arm==='prior'&&t.origin.code===r.code);
      table[r.code]=exposure(r,prior.result);
      if(!policies[a].terms.inferUnit)assert.equal(table[r.code].accepted,0);
    }
    const v=Object.values(table),total=f=>v.reduce((n,x)=>n+Number(f(x)),0);
    cost[a]={matchingRuns:total(t=>t.same),sameCommands:total(t=>!t.command),
      chargedRuns:total(t=>t.extra>0),...Object.fromEntries(
        ['reviewed','extra','edges','accepted','used'].map(k=>[k,total(t=>t[k])]))};
  }
  return {...base,rows,cost};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const revisit=process.argv[2]==='--replay';
  const [out=asset,root]=revisit?[]:process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const summary=report(batch);
  if(root)save(out,{...batch,report:summary});
  assert.equal(digest(read(out).report),digest(summary));
  for(const arm of names){
    const q=summary.data[arm].all,t=summary.cost[arm];
    console.log(arm,q.complete,q.won,q.steps,q.maxBranches,t.matchingRuns,t.accepted,t.used,t.extra,t.edges);
  }
  const account=reviews(batch.items.filter(t=>t.arm==='model').flatMap(t=>t.result.events));
  const expected=summary.data.model.all;
  assert.equal(account.image.returns,expected.visual);
  assert.equal(account.image.measured,expected.visuallyMeasured);
  assert.equal(account.terminal.returns,expected.terminals);
  for(const [k,n]of Object.entries(expected.reviews))
    assert.equal(account.image[k]+account.terminal[k],n);
  console.log('reviews',JSON.stringify(account));
  if(revisit){
    const {audit}=await import('./term-readings.mjs');
    const previousReadings=read('docs/unified/evidence/U822b-readings.json.gz');
    const now=await audit(batch);
    assert.deepEqual(Object.keys(now).sort(),names.toSorted());
    for(const arm of names)
      assert.deepEqual(now[arm],previousReadings[arm==='prior'||arm==='single'?'model':arm]);
    console.log('readings',digest(now));
  }
  console.log('verified',summary.total,digest(summary));
}