// Random positional transformations, groups with indistinguishable
// members, and cyclic phases. Compare both ordering and preprocessing.
import assert from 'node:assert/strict';
import {arrange,permutePlaces,identity} from '../../src/gsa/factors/allocation.mjs';
import {obligations,rememberCosts} from '../../src/gsa/factors/collective-goals.mjs';
import {indices,sorted} from '../../src/gsa/factors/collections.mjs';
import {stream} from './transfer-networks.mjs';
import {save,read,evidence,digest} from './harness.mjs';

function make(seed,type){
  const draw=stream(seed),n=6+draw(8),count=2+draw(3);
  const mix=()=>{
    const p=indices(n);
    for(let k=p.length-1;k>0;k--){
      const j=draw(k+1);[p[k],p[j]]=[p[j],p[k]];
    }
    return p;
  };
  const period=type==='alternating'?2:1;
  const ops=indices(period*(2+draw(3))).map(k=>{
    const p=indices(n),members=mix().slice(0,2+draw(n-1));
    for(const [i,j]of members.entries())p[j]=members[(i+1)%members.length];
    return {command:{d:k+1},p,when:k%period};
  });
  const partition=()=>{
    const r=mix().slice(0,count);
    return type==='pool'?[sorted(r)]:type==='partial'?[sorted(r.slice(1)),[r[0]]]:r.map(j=>[j]);
  };
  const source=partition();
  let target=source;
  while(identity(target)===identity(source))target=partition();
  return {source,target,period,ops};
}
function shortest({source,target,period,ops}){
  const labels=positions=>positions.map(g=>sorted(g).join(',')).join('/');
  const queue=[{a:source,cost:0}],seen=new Set(['0:'+labels(source)]);
  for(const {a,cost}of queue){
    for(const op of ops){
      if(op.when!==cost%period)continue;
      const b=a.map(g=>g.map(i=>op.p[i]));
      const id=labels(b);
      if(id===labels(target))return cost+1;
      const key=(cost+1)%period+':'+id;
      if(seen.has(key))continue;
      seen.add(key);queue.push({a:b,cost:cost+1});
    }
  }
  return null;
}
export function experiments(n=128){
  const rows=[];
  for(const [k,type]of ['distinct','partial','pool','alternating'].entries()){
    for(let i=0;i<n;i++){
      const seed=9186463+k*n+i,task=make(seed,type);
      const {source,target,period,ops}=task;
      const optimum=shortest(task),cap=24;
      const run=(order,credit=36)=>{
        const estimate=order?obligations(ops,target,order):undefined;
        const lower=estimate?.quote(source)?.bound??0;
        if(optimum!=null)assert(lower<=optimum);
        const plan=arrange(source,ops,target,cap,undefined,credit,period,undefined,estimate);
        if(plan){
          const last=plan.path.reduce((a,t,i)=>{
            assert.equal(t.command.when,i%period);
            return permutePlaces(a,t.command.p);
          },source);
          assert.deepEqual(last,target);
          assert(optimum!=null&&plan.path.length>=optimum);
        }
        return {construction:estimate?.edges??0,expanded:plan?.expanded??null,
          length:plan?.path.length??null,bound:Number.isFinite(lower)?lower:null};
      };
      const runs=[run(0),run(1),run(2)];
      // Give the baseline an additional full-state step per predecessor
      // arc used in constructing the pair relaxation. A projected pair
      // is cheaper than a full search node, so this favours the baseline.
      const steps=ops.length/period;
      const credit=36+Math.ceil(runs[2].construction/steps);
      const equivalent=run(0,credit);
      rows.push({seed,type,optimum,runs,equivalent,credit});
    }
  }
  const summarize=group=>{
    const count=fn=>group.filter(fn).length;
    const byArm=fn=>indices(3).map(j=>count(t=>fn(t.runs[j],t)));
    const solved=byArm(t=>t.length!=null);
    const matched={served:count(t=>t.equivalent.length!=null),
      gained:count(t=>t.runs[2].length!=null&&t.equivalent.length==null),
      lost:count(t=>t.runs[2].length==null&&t.equivalent.length!=null)};
    return {n:group.length,solved,matched,possible:count(t=>t.optimum!=null&&t.optimum<=24),
      optimal:byArm((t,r)=>t.length!=null&&t.length===r.optimum),
      gains:byArm((t,r)=>t.length==null&&r.runs[2].length!=null),
      regressions:byArm((t,r)=>t.length!=null&&r.runs[2].length==null),
      stricter:count(t=>t.runs[1].bound!=null&&(t.runs[2].bound==null||t.runs[2].bound>t.runs[1].bound)),
      construction:indices(3).map(j=>group.reduce((a,r)=>a+r.runs[j].construction,0))};
  };
  return {n,proof:digest(rows),total:summarize(rows),groups:Object.fromEntries(
    Object.entries(Object.groupBy(rows,t=>t.type)).map(([k,g])=>[k,summarize(g)]))};
}

// Same goal, different states. Charge construction exactly once for
// the whole sequence. Grant the ordinary planner the same allowance
// divided across the queries, rounding upwards in its favour.
export function repetition(per=32,n=8){
  const rows=[];
  for(const [k,type]of ['distinct','partial','pool','alternating'].entries()){
    for(let i=0;i<per;i++){
      const seed=471631+k*per+i,task=make(seed,type);
      const {ops,target,period}=task;
      const store={},draw=stream(seed+336);
      const count=ops[0].p.length,starts=[];
      for(let q=0;q<n;q++){
        let source=target;
        while(identity(source)===identity(target)){
          const offered=indices(count);
          source=target.map(group=>sorted(group.map(()=>offered.splice(draw(offered.length),1)[0])));
        }
        starts.push(source);
      }
      const run=(s,cap,estimate)=>{
        const answer=arrange(s,ops,target,24,undefined,cap,period,undefined,estimate);
        if(!answer)return null;
        assert.deepEqual(answer.path.reduce((a,t,j)=>{
          assert.equal(j%period,t.command.when);
          return permutePlaces(a,t.command.p);
        },s),target);
        return answer.path.length;
      };
      const probes=starts.map((s,j)=>{
        const forecast=rememberCosts(store,ops,target);
        assert.equal(forecast.reused,!!j);
        const credit=36+Math.ceil(forecast.edges/(n*ops.length/period));
        const pair=run(s,36,forecast);
        const ordinary=run(s,credit);
        if(pair!=null&&ordinary!=null)assert.equal(pair,ordinary);
        return {ordinary,pair,reuse:forecast.reused,charged:forecast.reused?0:forecast.edges,credit};
      });
      rows.push(...probes.map(t=>({seed,...t})));
    }
  }
  const count=p=>rows.filter(p).length;
  return {n,per,queries:rows.length,reuse:count(t=>t.reuse),construction:rows.reduce((v,t)=>v+t.charged,0),
    pairs:count(t=>t.pair!=null),plain:count(t=>t.ordinary!=null),
    gained:count(t=>t.pair!=null&&t.ordinary==null),lost:count(t=>t.pair==null&&t.ordinary!=null),
    proof:digest(rows)};
}
if(import.meta.main&&process.argv[3]==='--repeat'){
  const result=[1,4,8].map(n=>repetition(32,n));
  const path=evidence+'U212j-reuse.json';
  if(process.argv[2]==='--write')save(path,result);
  else assert.deepEqual(read(path),result);
  console.log(JSON.stringify(result));
}else if(import.meta.main){
  const path=evidence+'U212i-obligations.json';
  const report=experiments();
  if(process.argv[2]==='--write')save(path,report);
  else assert.deepEqual(read(path),report);
  console.log(JSON.stringify(report.total));
}
