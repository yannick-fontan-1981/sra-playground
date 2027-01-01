import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {identify} from '../../src/gsa/factors/processes.mjs';
import {digest,read,save} from './harness.mjs';
import {outcomes} from './surface-attribution.mjs';
import {frozenBatch} from './open-batches.mjs';
import {asset as previous} from './surface-oversight-verdict.mjs';
import {names,policies} from './capability-projects.mjs';

export const source='d123175aa42759c9efa2233845efa6b0d78d6f49';
export const asset='docs/unified/evidence/U780b-native.json.gz';
export function results(batch){
  const r=outcomes(batch,{source,names,policies,previous,control:'prior'},
    {factors:['prior','memory','expense','model']});
  r.recall={};
  for(const {arm,result}of batch.items){
    const t=history(result,policies[arm].surface??{});
    if(t.learned.length||t.funded.length||t.uses.length||t.releases.length)
      (r.recall[arm]??={})[result.code]=t;
  }
  return r;
}

// Reconstruct the chronology from the native run in isolation. Every
// inherited constraint needs a separating prediction and visible return
// before the credit which made it available to a subsequent episode.
export function history(result,options){
  const learned=[],uses=[],releases=[],funded=[];
  const closed=new Set(),source=new Map();
  for(const [i,e]of result.events.entries()){
    const {proof:p,review:t}=e,at=i+1,scope=p.scope;
    for(const c of e.recall??[]){
      assert(options.retain&&!options.forget);
      assert.equal(c.applied,!options.withoutUse);
      assert(c.prior>1&&c.support>=(options.twice?2:1));
      const old=source.get(c.source);
      assert(old&&closed.has(old.scope)&&old.at<at&&old.scope<scope);
      assert.equal(old.law,c.law);
      uses.push({at,scope,actor:c.actor,from:old.at,support:c.support,
        used:c.applied,action:!!p.command,expanded:p.cost.spent.search});
    }
    for(const a of p.attempts)if(a.distinct){
      assert(options.distinct);
      const {minimum,counts,selected,cheaper,previous}=a.distinct;
      const bound=minimum??Infinity;
      const low=counts[0].flatMap((_,j)=>selected.some(n=>(counts[n][j]??Infinity)<bound)?[j]:[]);
      assert.deepEqual(low,cheaper);
      assert(selected.length>low.length&&previous<=bound);
      funded.push({at,scope,previous,minimum,selected,cheaper,counts,investigate:a.demand?.otherMechanism??false});
    }
    if(!t)continue;
    const m=t.reads.find(q=>q.relation==='mobility');
    if(m?.release)releases.push({at,scope,...m.release});
    if(m?.discovery){
      const c=m.discovery;
      const f=e.applied.forecasts.find(v=>v.change==='pooled-contact');
      assert(!t.credit&&options.retain&&m.actual&&m.status==='confirmed');
      assert.equal(c.actor,f.from.turn);
      assert(m.prior>1&&m.left===1&&f.ways.length>1);
      assert.notEqual(identify(f.from),identify(m.actual));
      assert(f.ways.some(t=>identify(t.state)===identify(m.actual)));
      assert(!source.has(c.source));
      const item={at,scope,...c};
      source.set(c.source,item);
      learned.push(item);
    }
    if(t.credit)closed.add(scope);
  }
  return {learned,uses,releases,funded};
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
