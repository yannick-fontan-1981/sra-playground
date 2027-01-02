// Confirm each free choice against its actual causal contrast. Group
// all indistinguishable outcomes before giving credit to a base case.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {decisions} from './contract-analysis.mjs';
import {first} from './independent-forecast.mjs';
import {second} from './independent-decision.mjs';
import {third} from './independent-verdict.mjs';
import {directory,versioned,seal,digest} from './anticipation-log.mjs';
import {history} from './independent-vocabulary.mjs';
import {shape} from './contract-sampling.mjs';

export const summary=directory+'U927d-summary.json.gz';
const same=(x,y)=>digest(x)===digest(y);
const count=(rows,f)=>rows.filter(f).length;
const distinct=xs=>new Set(xs).size;
export function evaluate(a,b,c){
  const {rows,vocabulary,answers}=a.record;
  const {worlds,measures,observed}=c.record;
  const {results}=b.record;
  assert(a.sealedAt<b.sealedAt&&b.sealedAt<c.sealedAt);
  assert.equal(a.hash,b.record.previous);assert.equal(b.hash,c.record.previous);
  assert.deepEqual(vocabulary,history());
  const points=worlds.map(({index,version},i)=>{
    const row=rows[index],m=measures[i],f=answers.core[index].forecast;
    const {given,primary,search}=m;
    assert(given.seen&&!given.known);
    const result=observed.ranked[i].actual;
    const path=result.orders;
    const success=!!result.solved,paid=results.ranked[index].decision;
    const policy=observed.withheld[i].actual;
    const necessity=!search.available.some(x=>x.path.length<2)&&search.pairLimit!==null;
    const free=!!(primary?.seen&&!primary.known);
    const strict=free&&primary.observed.strict;
    const actual=path.length===2?shape(path.map(id=>row.frame.catalog.find(t=>t.id===id))):null;
    const bound=f.primary?.pair,ordered=bound&&f.primary.order==='reverse'?[...bound].reverse():bound;
    const followed=path.length===2&&bound?.length===2&&bound.every(id=>path.includes(id));
    const truth=primary?.observed.reversal;
    const direction=truth>0?'forward':truth<0?'reverse':'equal';
    const orderedMatch=followed&&f.primary.order===direction&&(direction==='equal'||same(path,ordered));
    const necessary=!!(success&&necessity&&strict&&orderedMatch&&f.primary.strict);
    const predictedFirst=paid.value?.tree?.emit??null;
    if(necessary){
      assert.equal(actual,primary.semantic);
      assert.equal(predictedFirst,path[0]);
      assert(!vocabulary.pairs.includes(actual));
      assert(primary.observed.forced.slice(0,3).every(t=>!t.solved));
    }
    return {i,index,version,id:row.family+'/'+row.r+'/'+row.contrast,
      family:row.family,copy:row.copy,token:row.token,need:necessity,success,
      receipt:path,withheld:!!policy.solved,benefit:success&&!policy.solved,harm:!success&&!!policy.solved,
      individual:!!primary?.seen,free,actual,strict,followed:!!followed,called:!!f.primary?.strict,
      necessary,unique:necessary&&primary.observed.reversal!==0,
      first:predictedFirst,others:policy.orders};
  });
  const groups=xs=>Object.values(Object.groupBy(xs,t=>t.id));
  function take(xs){
    const cases=groups(xs);
    const robust=f=>count(cases,t=>t.every(f));
    const sometimes=f=>count(cases,t=>t.some(f));
    const base=t=>t.every(r=>r.success);
    const other=t=>t.every(r=>r.withheld);
    return {cases:cases.length,realizations:xs.length,labels:distinct(xs.map(x=>x.token)),
      won:count(cases,base),withheld:count(cases,other),
      added:count(cases,g=>base(g)&&!other(g)),lost:count(cases,g=>other(g)&&!base(g)),
      must:robust(t=>t.need),unseen:robust(t=>t.free),
      strict:robust(t=>t.strict),strictAndRequired:robust(t=>t.necessary),
      asymmetric:robust(t=>t.unique),sometimesRequired:sometimes(t=>t.necessary),
      enabled:count(cases,g=>g.every(t=>t.necessary)&&!other(g)),
      novelShapes:distinct(cases.filter(g=>g.every(t=>t.necessary)).flat().map(t=>t.actual)),
      anyHarm:sometimes(t=>t.harm),anyGain:sometimes(t=>t.benefit)};
  }
  const byFamily=Object.fromEntries(Object.entries(Object.groupBy(points,t=>t.family)).map(([k,g])=>[k,take(g)]));
  const groupsByToken=Object.values(Object.groupBy(points,t=>t.token));
  const robustByToken=groupsByToken.filter(g=>g.every(t=>t.necessary));
  return {previous:c.hash,...decisions(a,b,c),screen:{all:take(points),byFamily,
    raw:count(points,t=>t.necessary),perUnique:robustByToken.length,points}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=evaluate(versioned(first),versioned(second),versioned(third));
  const saved=seal(summary,r,{},process.argv[2]==='--write');
  console.log(saved.hash,r.screen.all,r.screen.perUnique);
}
