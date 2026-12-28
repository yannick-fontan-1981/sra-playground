// Fresh, displaced starts and non-exclusive goals. The demonstration
// stays frozen. Grade with an independent exhaustive simulator.
import assert from 'node:assert/strict';
import {invest,grouped,singleCommitment} from '../../src/gsa/factors/commitments.mjs';
import {compose} from '../../src/gsa/factors/allocation.mjs';
import {indices} from '../../src/gsa/factors/collections.mjs';
import {generate,execute,distance} from './transfer-groups.mjs';
import {stream} from './transfer-networks.mjs';
import {read,save,evidence,digest} from './harness.mjs';

export function disturbed(seed,mode){
  const draw=stream(seed);
  const task=generate(seed,draw(2)?'partial':'ordered');
  const {places,spec,from,to}=task;
  const aux=indices(places.length).filter(j=>j!==from&&j!==to);
  const other=aux[draw(aux.length)];
  if(mode==='resident'){
    const i=spec.items.length;
    spec.items.push({where:[to],admissible:draw(2)?[to]:[to,other]});
    spec.precedence[i]=draw(3)?[]:places[from].filter(()=>draw(2));
    spec.capacity[to]++;places[to].push(i);
  }
  if(mode==='displaced'){
    const n=1+draw(places[from].length-1);
    for(let k=0;k<n;k++){
      const j=aux[draw(aux.length)];
      places[j].unshift(places[from].pop());
    }
  }
  if(mode==='several'){
    for(const item of spec.items)if(draw(2))item.where.push(aux[draw(aux.length)]);
  }
  if(mode==='cross'){
    const i=places[from].pop();
    spec.items[i].where=[other];
    places[to].push(i);
  }
  return task;
}
function paired(task,max,lessons,scope){
  const {spec,places}=task;
  const arm=(macro,estimate)=>{
    let price=0,result;
    const count=()=>price<max&&++price;
    if(estimate){
      const t=invest(spec,places,80,undefined,macro?lessons:[],max,scope);
      price=t.paid;result=t.answer;
    }else{
      const route=macro&&(!scope||singleCommitment(spec,places))&&grouped(spec,places,80,undefined,lessons,undefined,count);
      const remain=route?route.cost-2:80;
      result=compose(spec,places,remain,undefined,undefined,max+1,count)??route;
    }
    if(result)execute(task,result.moves);
    assert(price<=max);
    return {cost:result?.moves?.length??null,price};
  };
  const arms=[arm(false,false),arm(true,false),arm(false,true),arm(true,true)];
  return {costs:arms.map(a=>a.cost),prices:arms.map(a=>a.price)};
}
export function extended(lessons,n=192,base=1946372,scope=true){
  const rows=[];
  for(const mode of ['resident','displaced','several','cross'])for(let i=0;i<n;i++){
    const task=disturbed(base+i,mode);
    const optimum=distance(task);
    for(const max of [1600,6400]){
      const {costs,prices}=paired(task,max,lessons,scope);
      assert(costs.every(v=>v==null||optimum!=null&&v>=optimum));
      assert([0,2].every(k=>costs[k]==null||optimum===costs[k]));
      rows.push({mode,i,max,optimum,costs,prices});
    }
  }
  const summarize=list=>{
    const count=fn=>list.filter(fn).length;
    const by=fn=>indices(4).map(k=>count(t=>fn(t,k)));
    const solved=by((t,k)=>t.costs[k]!=null);
    return {n:list.length,possible:count(t=>t.optimum!=null),solved,
      optimal:by((t,k)=>t.costs[k]!=null&&t.costs[k]===t.optimum),
      paid:indices(4).map(k=>list.reduce((n,a)=>n+a.prices[k],0)),
      interaction:solved[3]-solved[2]-solved[1]+solved[0],
      gained:by((t,k)=>t.costs[k]==null&&t.costs[3]!=null),
      lost:by((t,k)=>t.costs[k]!=null&&t.costs[3]==null),
      longer:by((t,k)=>t.costs[k]!=null&&t.costs[3]>t.costs[k]),
      exclusive:count(t=>t.costs[3]!=null&&t.costs.slice(0,3).every(x=>x==null))};
  };
  const stats=[1600,6400].map(max=>{
    const r=rows.filter(t=>t.max===max);
    return {max,total:summarize(r),groups:Object.fromEntries(Object.entries(Object.groupBy(r,t=>t.mode)).map(([k,a])=>[k,summarize(a)]))};
  });
  return {rows,report:{base,n,stats,proof:digest(rows)}};
}
if(import.meta.main){
  const {lessons}=read(evidence+'U212b-groups-validation.json');
  const round=process.argv[3]??'U212d';
  const {rows,report}=extended(lessons,192,round==='U212e'?3071891:1946372,round!=='U212c');
  const path=evidence+round+'-starts.json';
  if(process.argv[2]==='--write'){save(path,report);save(path+'.gz',rows)}
  else{assert.deepEqual(read(path),report);assert.equal(digest(read(path+'.gz')),report.proof)}
  console.log(JSON.stringify(report.stats.map(t=>t.total)));
}
