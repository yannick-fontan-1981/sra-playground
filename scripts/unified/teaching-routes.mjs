// One independent restart per distinct suffix. Forecasts made earlier on
// the identical prefix share the same physical intervention, never a vote.
import assert from 'node:assert/strict';
import {read,save,digest,game,sum} from './harness.mjs';
import {archive,reference} from './teaching-sources.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';

export function residuals(test,offers){
  assert.equal(test.source.hash,offers.source);
  assert.equal(digest(offers.rows),offers.proof);
  const routes=new Map();
  for(const t of offers.conclusions){
    const u=offers.rows[t.i];
    assert.equal(u.source,t.i?test.source.steps[t.i-1].after:test.source.opening);
    assert(u.intention.terminal);
    const path=u.intention.path;
    const steps=test.source.steps.slice(t.i).filter(s=>s.level===t.l);
    const observed=steps.map(s=>s.point?[s.point.x,s.point.y]:s.action);
    const j=path.findIndex((k,i)=>i>=observed.length||digest(k)!==digest(observed[i]));
    if(!t.firstDifference){assert.deepEqual(path,observed);continue}
    const from=t.firstDifference-1;
    assert.equal(j>=0?j:Math.min(path.length,observed.length),from);
    const prefix=t.i+from,remaining=u.left-from;
    const commands=path.slice(from),key=digest([prefix,commands,remaining]);
    const route=routes.get(key)??{level:t.l,prefix,remaining,commands,forecasts:[]};
    route.forecasts.push(t.i);
    routes.set(key,route);
  }
  return [...routes.values()];
}
async function verify(test,requests){
  const h=dispatcher(test.source.seed);
  const b=bench(h,test.source);
  const branches=[];
  try{
    for(const t of requests){
      let current=await b.prefix(t.prefix);
      const initial=signature(current),returns=[];
      assert.equal(initial,b.expected(t.prefix));
      assert(t.remaining<=game.get(test.source.code).budgets[t.level-1]);
      for(const k of t.commands){
        if(current.levelsCompleted>=t.level||current.state!=='NOT_FINISHED'||returns.length>=t.remaining)break;
        const gesture=Array.isArray(k)?{action:6,point:{x:k[0],y:k[1]}}:{action:k};
        if(!current.availableActionIds.includes(gesture.action))break;
        current=await b.call(gesture);
        returns.push(signature(current));
      }
      const credit=current.levelsCompleted>=t.level;
      branches.push({...t,initial,returns,credit,state:current.state,
        exact:credit&&returns.length===t.commands.length});
    }
  }finally{h.close()}
  return {branches,costs:b.costs};
}
export function review(test,offers,experiment){
  const requests=residuals(test,offers);
  assert.equal(requests.length,experiment.branches.length);
  for(const [j,t]of experiment.branches.entries()){
    const {initial,returns,credit,state,exact,...rest}=t;
    assert.deepEqual(requests[j],rest);
    assert.equal(initial,t.prefix?test.source.steps[t.prefix-1].after:test.source.opening);
    assert(returns.length<=t.remaining);
    assert.equal(exact,credit&&returns.length===t.commands.length);
  }
  const a=experiment.branches;
  return {code:test.source.code,projected:offers.conclusions.length,followed:offers.summary.exact,
    different:sum(a,t=>t.forecasts.length),routes:a.length,credited:a.filter(t=>t.credit).length,
    accurate:sum(a,t=>t.exact?t.forecasts.length:0),tested:sum(a,t=>t.returns.length),
    rebuilt:experiment.costs.repeated};
}
if(import.meta.main){
  const [mode,...codes]=process.argv.slice(2);
  for(const code of codes){
    const file=archive+'offers/'+code;
    const original=read(file+'.json.gz');
    const t=reference(code),requests=residuals(t,original);
    const path=file+'-routes.json.gz';
    const trials=mode==='--check'?read(path):await verify(t,requests);
    const result=review(t,original,trials);
    if(mode==='--write')save(path,trials);
    else if(mode==='--replay')assert.deepEqual(read(path),trials);
    else assert.equal(mode,'--check');
    console.log(JSON.stringify(result));
  }
}
