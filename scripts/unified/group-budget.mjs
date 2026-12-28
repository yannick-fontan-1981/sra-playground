// Paired price in calls to the same primitive model. Invalid attempts
// and confirmations of cached routes count. This is not wall clock time.
import assert from 'node:assert/strict';
import {compose} from '../../src/gsa/factors/allocation.mjs';
import {grouped,invest} from '../../src/gsa/factors/commitments.mjs';
import {generate,execute} from './transfer-groups.mjs';
import {digest,read,save,evidence} from './harness.mjs';
function meter(max){
  const m={paid:0,max};
  m.visit=()=>{
    if(m.paid===max)return false;
    m.paid++;return true;
  };
  return m;
}
export function budgeted(max){
  const path=evidence+'U212b-groups-validation.json';
  const {lessons,proof,base}=read(path),tasks=read(path+'.gz');
  assert.equal(digest(tasks),proof);
  const rows=tasks.map(({i,mode,optimum,combined,flat})=>{
    const t=generate(base+i,mode),{spec,places}=t;
    const a=meter(max);
    const start=compose(spec,places,80,undefined,undefined,30,a.visit);
    const kept=grouped(spec,places,80,undefined,lessons,start,a.visit);
    const other=limit=>{
      const m=meter(limit);
      const q=compose(spec,places,80,undefined,undefined,limit+1,m.visit);
      if(q)execute(t,q.moves);
      return {cost:q?.moves.length??null,paid:m.paid};
    };
    if(kept)execute(t,kept.moves);
    const b=other(a.paid),c=other(max);
    if(a.paid<max){assert.equal(kept?.moves.length??null,combined);assert.equal(start?.moves.length??null,flat)}
    const initialPrice=a.paid;
    const residual=kept??compose(spec,places,80,undefined,undefined,max+1,a.visit);
    if(residual)execute(t,residual.moves);
    const arm=patterns=>{
      const q=invest(spec,places,80,undefined,patterns,max);
      if(q.answer)execute(t,q.answer.moves);
      const cost=q.answer?.moves.length??null;
      assert(q.paid<=max);
      assert(cost==null||optimum!=null&&cost>=optimum);
      return [cost,q.paid];
    };
    const [estimated,forecast]=arm([]),[portfolio,spent]=arm(lessons);
    assert(estimated==null||estimated===optimum);
    return {i,mode,optimum,estimated,forecast,portfolio,spent,residual:residual?.moves.length??null,reinvested:a.paid,used:initialPrice,combined:kept?.moves.length??null,matched:b.cost,
      simple:c.cost,paid:c.paid,attempts:b.paid};
  });
  const count=fn=>rows.filter(fn).length;
  const sum=k=>rows.reduce((n,t)=>n+t[k],0);
  const metrics=(name,arm="combined")=>({served:count(t=>t[name]!=null),optimal:count(t=>t[name]!=null&&t[name]===t.optimum),
    extraWins:count(t=>t[arm]!=null&&t[name]==null),regressions:count(t=>t[arm]==null&&t[name]!=null),
    longer:count(t=>t[arm]!=null&&t[name]!=null&&t[arm]>t[name])});
  const compares=(name,arm)=>({base:name,treatment:arm,...metrics(name,arm)});
  return {max,n:rows.length,used:sum('used'),attempts:sum('attempts'),paid:sum('paid'),reinvested:sum('reinvested'),forecast:sum('forecast'),spent:sum('spent'),
    scores:Object.fromEntries(['simple','matched','combined','residual','estimated','portfolio'].map(name=>
      [name,{served:count(t=>t[name]!=null),optimal:count(t=>t[name]!=null&&t[name]===t.optimum)}])),
    differences:[compares('matched','combined'),compares('simple','combined'),compares('simple','residual'),
      compares('simple','portfolio'),compares('estimated','portfolio')].map(({served,optimal,...t})=>t),proof:digest(rows)};
}
if(import.meta.main){
  const result=[budgeted(1600),budgeted(6400)];
  const path=evidence+'U212b-effort.json';
  if(process.argv[2]==='--write')save(path,result);
  else assert.deepEqual(read(path),result);
  console.log(JSON.stringify(result));
}
