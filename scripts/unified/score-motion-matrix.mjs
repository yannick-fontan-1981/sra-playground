// Assess all available forecasts BEFORE the next recorded action.
// Optional extra responses are measured at that same origin and may
// change only subsequent decisions. They do not change the archived
// trajectory, even when an alternative would have earned a credit.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence,matchSet} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {updateSupport,alive,preferred,extraQuestion} from '../../src/gsa/factors/contact-parents.mjs';
const variants=['passive','transferred','local','both','first','active','decision'];
const row=()=>Object.fromEntries(('worlds scenes gestures commands hidden observed locations exact credits announced grants '+
  'unexplained displacementMissing witnessed distinct records repairs errors changed trials facts conflict outside common unknown').split(' ').map(k=>[k,0]));
const add=(r,c)=>{for(const k of Object.keys(c))r[k]+=c[k]};
const zero=n=>Array(n).fill(0);
function sourceScore(batches,n){
  const loss=[zero(n),zero(n)],used=[0,0];
  for(const r of batches)for(const t of r.observations)for(const q of t.actions){
    const a=+!!t.radius;
    if(updateSupport(loss[a],q.forecast.world,q.outcome[1])==='informative')used[a]++;
  }
  return loss.map((v,k)=>v.map(x=>used[k]?1-x/used[k]:0));
}
function pool(sources,n){
  const combined=[zero(n),zero(n)];
  for(const table of sources)for(const [k,r]of table.entries())for(const [i,x]of r.entries())
    combined[k][i]+=x;
  return combined.map(r=>r.map(v=>Math.round(v*1000)));
}
function score(t,h,g){
  g.commands++;
  const {outcome:[a,z],forecast:{actor,world},credit}=t;
  g.announced+=+(actor[h]===1);
  if(credit){g.credits++;g.grants+=+(actor[h]===1)}
  if(z==null){g.hidden++;return}
  g.observed++;g.locations+=+(a===actor[h]);g.exact+=+(z===world[h]);
  g.unexplained+=+!world.includes(z);g.displacementMissing+=+!actor.includes(a);
  if(new Set(world).size>1)g.distinct++;
  if(new Set(actor).size>1)g.witnessed++;
  if(h!==0){
    g.changed+=+(actor[h]!==actor[0]);
    if(actor[h]===a&&actor[0]!==a)g.repairs++;
    if(actor[h]!==a&&actor[0]===a)g.errors++;
  }
}
function replay(sequence,prior,n,variant,stats){
  const dynamic=!['passive','transferred'].includes(variant);
  const recalled=!['passive','local'].includes(variant);
  for(const {observations}of sequence){
    const memory=new Map();
    let remaining=4;
    stats.scenes++;
    for(const t of observations){
      const k=t.role+'|'+t.radius;
      if(!memory.has(k))memory.set(k,zero(n));
      const loss=memory.get(k);
      const h=preferred(alive(loss),recalled?prior[+!!t.radius]:undefined);
      stats.gestures++;
      for(const q of t.actions)score(q,h,stats);
      if(!dynamic)continue;
      const [first,...other]=t.actions;
      const result=updateSupport(loss,first.forecast.world,first.outcome[1]);
      stats[result==='informative'?'records':result]++;
      if(remaining<2||first.credit||!['first','active','decision'].includes(variant))continue;
      const table=other.map(t=>({input:t.d,...t.forecast})).sort((a,b)=>a.input-b.input);
      const id=extraQuestion(table,alive(loss),variant,remaining);
      if(id==null)continue;
      const q=other.find(t=>t.d===id);assert(q);
      stats.trials++;remaining-=2;
      const status=updateSupport(loss,q.forecast.world,q.outcome[1]);
      stats.facts+=+(status==='informative');stats.conflict+=+(status==='outside');
    }
  }
}
export function assess(packet,cohorts){
  matchSet(packet.rows,successes);
  assert.equal(packet.proof,digest(packet.rows));
  const n=packet.names.length,inputs=packet.rows.map(t=>({...t,estimates:sourceScore(t.batches,n)}));
  const totals={},extra={},games=[],folds=[];
  for(const {train,test}of cohorts){
    const donors=inputs.filter(t=>train.includes(t.code));
    assert(donors.every(t=>!test.includes(t.code)));
    const prior=pool(donors.map(t=>t.estimates),n);
    folds.push({donors:donors.length,prior});
    for(const {code,batches}of inputs.filter(t=>test.includes(t.code))){
      const results={};
      for(const v of variants){
        const r=row();r.worlds=+!!batches.length;
        replay(batches,prior,n,v,r);
        add(totals[v]??=row(),r);
        const s=row(),other=batches.filter(t=>!t.shared);
        s.worlds=+!!other.length;
        replay(other,prior,n,v,s);add(extra[v]??=row(),s);
        results[v]=r;
      }
      games.push({code,results});
    }
  }
  matchSet(games,successes);
  const comparisons={};
  for(const v of variants){
    const compare=(other,field)=>{
      const diff=games.map(t=>t.results[v][field]-t.results[other][field]);
      return {better:diff.filter(x=>x>0).length,worse:diff.filter(x=>x<0).length};
    };
    comparisons[v]={againstFree:compare('passive','exact'),againstBoth:compare('both','exact'),
      motion:compare('both','locations')};
  }
  return {scope:'Project before observing. Extra readings are genuine counterfactuals on positive controls. Two measurements maximum per episode. This study charges a conventional return for each extra action and keeps the original origin. It cannot certify a live return or a game victory.',
    source:packet.proof,names:packet.names,folds,totals,extra,comparisons,games};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const r=assess(read(evidence+'U395a-forecasts.json.gz'),read(evidence+'U28-bank.json.gz').cohorts);
  save(process.argv[2],r);
  for(const [k,t]of Object.entries(r.totals))
    console.log(k,t.observed,t.locations,t.exact,t.repairs,t.errors,t.trials,t.facts,t.credits,t.announced,t.grants);
}
