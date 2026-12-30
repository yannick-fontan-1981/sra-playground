// Public experiments on the admitted development cohort. One action at
// a time from the same origin. Public images stay in the local fixture.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature,visible} from './interventions.mjs';
import {possibleTests} from '../../src/gsa/factors/possible-tests.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';

export function timedStarts(levels,offsets){
  const t=new Map();
  let first=0;
  for(const [i,k]of levels.entries()){
    if(i&&k!==levels[i-1])first=i;
    if(offsets.includes(i-first))t.set(i,i-first);
  }
  return t;
}
const call=({d,p})=>({action:d,...p&&{point:{x:p[0],y:p[1]}}});
const tests=(state,p)=>possibleTests(scan(state.frame),state.availableActionIds,p.maxPoints);
async function path(row,p,b,fresh){
  let state=await b.prefix(0);
  const starts=timedStarts(row.steps.map(a=>a.level),p.offsets);
  const observations=[];
  for(const [i]of row.steps.entries()){
    const offset=starts.get(i);
    if(offset!==undefined&&state.state==='NOT_FINISHED'){
      const origin=visible(state),results=[],before=signature(state);
      assert.equal(before,b.expected(i));
      const offers=tests(origin,p);
      for(const c of offers){
        assert.equal(signature(state),before);
        const n=await b.call(call(c));
        const credit=n.levelsCompleted>origin.levelsCompleted;
        const result={c,view:visible(n),after:signature(n),film:digest(n.frames),credit};
        const r=fresh?{state:await b.prefix(i),restoration:'prefix'}:await b.restore(i,n,credit,offset===0);
        assert.equal(signature(r.state),before);
        result.returnBy=r.restoration;
        results.push(result);state=r.state;
      }
      observations.push({i,offset,before,origin,results});
    }
    state=await b.advance(i);
  }
  assert.equal(state.state,'WIN');
  return observations;
}
async function run(row,p){
  const h=dispatcher(row.seed),b=bench(h,row);
  try{
    let observations,discarded=0;
    try{observations=await path(row,p,b,false)}
    catch(err){
      if(!/reference no longer reproduced|Expected values to be strictly equal/.test(String(err)))throw err;
      discarded=b.costs.paid;observations=await path(row,p,b,true);
    }
    return {observations,costs:b.costs,discarded,proof:digest(observations)};
  }finally{h.close()}
}
export function check(row,p,fixture){
  const {observations,proof,costs,discarded}=fixture;
  assert.equal(digest(observations),proof);
  const starts=timedStarts(row.steps.map(a=>a.level),p.offsets);
  const records=[];
  let last=-1;
  for(const {i,offset,before,origin,results}of observations){
    assert(i>last);last=i;
    assert.equal(offset,starts.get(i));assert.equal(signature(origin),before);
    assert.equal(before,i?row.steps[i-1].after:row.opening);
    assert.deepEqual(tests(origin,p),results.map(t=>t.c));
    const outcomes=results.map(({c,view,credit,after,film,returnBy})=>{
      assert.equal(after,signature(view));assert.equal(credit,view.levelsCompleted>origin.levelsCompleted);
      assert(['undo','reset','prefix'].includes(returnBy));
      const step=row.steps[i],same=JSON.stringify(call(c))===JSON.stringify({action:step.action,...step.point&&{point:step.point}});
      if(same){assert.equal(step.after,after);if(step.film)assert.equal(step.film,film)}
      return {c,credit,same,after,film,returnBy,changed:digest(origin.frame)!==digest(view.frame)};
    });
    records.push({i,offset,before,outcomes});
  }
  assert.equal(records.filter(t=>t.offset===0).length,row.levels);
  const trials=sum(records,t=>t.outcomes.length);
  if(!discarded)assert.equal(costs.paid,row.steps.length+trials+costs.repeated+costs.attempted);
  return {code:row.code,parent:row.hash,proof,discarded,costs,records};
}
function summarize(all){
  const visits=all.flatMap(w=>w.records),actions=visits.flatMap(v=>v.outcomes);
  const costs=Object.fromEntries(Object.keys(all[0].costs).map(k=>[k,sum(all,w=>w.costs[k])]));
  return {worlds:all.length,visits:visits.length,openings:visits.filter(t=>!t.offset).length,
    comparable:visits.filter(t=>t.outcomes.length>=2).length,
    alternatives:sum(visits,t=>t.outcomes.length*(t.outcomes.length-1)),trials:actions.length,
    changed:actions.filter(t=>t.changed).length,credit:actions.filter(t=>t.credit).length,
    reference:actions.filter(t=>t.same).length,
    differentCredit:actions.filter(t=>t.credit&&!t.same).length,
    returned:Object.fromEntries(['undo','reset','prefix'].map(k=>[k,actions.filter(t=>t.returnBy===k).length])),
    discarded:sum(all,t=>t.discarded),costs};
}
export async function main(input,path,i,n){
  const p=read(evidence+'U525a-protocol.json'),protocol=digest(p),{rows}=admitted(input);
  const all=[];
  for(const [j,row]of rows.toSorted((a,b)=>b.steps.length-a.steps.length).entries()){
    if(i>=0&&j%n!==i)continue;
    const file=join(path,row.code+'.json.gz');
    if(!existsSync(file)){
      assert(i>=0);save(file,{protocol,reference:row.hash,...await run(row,p)});
    }
    const fixture=read(file);assert.equal(fixture.protocol,protocol);assert.equal(fixture.reference,row.hash);
    const data=check(row,p,fixture);
    console.log(j,data.records.length,sum(data.records,t=>t.outcomes.length),data.costs.paid,data.discarded);
    all.push(data);
  }
  if(i<0){
    const summary={protocol,proof:digest(all),...summarize(all)};
    save(evidence+'U525b-actions.json.gz',{all,summary});save(evidence+'U525b-actions.json',summary);
    console.log(JSON.stringify(summary));
  }
}
if(import.meta.main){
  const [input,cache,i,n]=process.argv.slice(2);await main(input,cache,Number(i),Number(n));
}
