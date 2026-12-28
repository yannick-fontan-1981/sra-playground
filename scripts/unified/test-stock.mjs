// No off-trajectory answer is available to the next prediction.
// Read the original prefix again, simulate both the unchanged register
// and the exchange and compare each to a branch fixed in U222c.
import assert from 'node:assert/strict';
import {read,evidence,digest,save} from './harness.mjs';
import {check,experiments} from './test-admission.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {bindStock,recognize,trackStock} from '../../src/gsa/factors/observed-stock.mjs';
import {locations,exchange} from '../../src/gsa/factors/residual-stock.mjs';
import {sameEncoding} from '../../src/gsa/factors/collections.mjs';
import {observeFlow} from '../../src/gsa/factors/observed-flow.mjs';

const source=evidence+'U222c-placements.json.gz';
const target=evidence+'U227a-contents.json.gz';
function ledger(a){
  return a.ledger.split('/').map(k=>k?k.split(',').map(Number):[]);
}
const point=cmd=>[cmd.point.x,cmd.point.y];
export function trace({code,row,decisions,result}){
  let opening;
  const cases=[],plans=experiments(row,decisions);
  for(const [j,{i,start,trials}]of result.cases.entries()){
    const level=row.steps[i].level,old=scan(start.frame);
    const a=decisions[i+1].modeling.question.allocation,sites=a.proposal.sites;
    const places=ledger(a);
    if(opening?.level!==level){
      const initial=bindStock(old,sites,places);
      assert(initial);
      opening={...initial,level};
    }
    const {sensor}=opening;
    assert.deepEqual(sensor.sites,sites);
    const before=trackStock(sensor,old)?.rows;
    assert(before);
    assert.deepEqual(before.map(t=>t.length),places.map(t=>t.length));
    const fresh=bindStock(old,sites,places);
    for(const {to,reason,same}of plans[j].trials){
      for(const {type,proof}of trials.filter(t=>t.to===to)){
        let base=before;
        for(let k=0;k+1<proof.history.length;k+=2){
          const [choose,apply]=proof.history.slice(k,k+2);
          const last=k+2===proof.history.length;
          // The original click can be on an exposed part away from the
          // centre of the support. Its binding predates this branch.
          const origin=last?a.from:sites.findIndex(p=>sameEncoding(p,point(choose.cmd)));
          const dest=sites.findIndex(p=>sameEncoding(p,point(apply.cmd)));
          assert(origin>=0&&dest>=0);
          if(last){assert.deepEqual(choose.cmd.point,row.steps[i].point);assert.equal(dest,to)}
          const trial={code,i,to,reason,same,type,k,last,level,mode:sensor.mode};
          const state=base&&a.proposal.counts.every(n=>n<=1)?locations(base):undefined;
          // Both candidate projections are made before reading the reply.
          const displaced=state&&exchange(state,origin,dest);
          const response=displaced?.map(v=>v==null?[]:[v]);
          if(response){
            trial.distinct=!sameEncoding(base,response);
            trial.occupied=state[dest]!=null;
          }
          if(apply.credited){
            cases.push({...trial,kind:'credit'});break;
          }
          const next=scan(apply.effect.frame);
          const transfer=base&&recognize({sensor,before:base},next,origin,dest);
          const {kind='unobserved',forward,back,after,other}=transfer??{};
          if(type==='direct'){
            trial.raw=observeFlow(old,next,sites).kind;
            trial.fresh=recognize(fresh,next,origin,dest)?.kind??'unobserved';
          }
          if(after&&response){
            trial.still=sameEncoding(base,after);
            trial.exchange=sameEncoding(response,after);
          }
          cases.push({...trial,kind,forward,back,other});
          base=after;
        }
      }
    }
  }
  return cases;
}

const kinds=t=>Object.fromEntries(Object.entries(Object.groupBy(t,x=>x.kind)).map(([k,a])=>[k,a.length]));
export function summarize(cases){
  const direct=cases.filter(t=>t.type==='direct');
  const costs=cases.filter(t=>t.other>0);
  const places=cases.filter(t=>t.exchange!=null);
  const table={};
  for(const [key,rows]of Object.entries(Object.groupBy(cases,t=>[t.reason,t.type,t.last?'attempt':'preparation'].join('/')))){
    const projections=rows.filter(t=>t.exchange!=null);
    const audible=projections.filter(t=>t.distinct);
    table[key]={n:rows.length,kinds:kinds(rows),classified:rows.filter(t=>t.forward).length,
      projected:projections.length,exclusive:audible.filter(t=>t.exchange&&!t.still).length,
      dual:projections.filter(t=>t.still&&t.exchange).length,
      changedOutsideReading:rows.filter(t=>t.other).length};
  }
  return {direct:direct.length,gestures:cases.length*2,projections:places.length,
    withOtherMarks:costs.length,raw:kinds(direct.filter(t=>t.raw).map(t=>({kind:t.raw}))),
    fresh:kinds(direct.filter(t=>t.fresh).map(t=>({kind:t.fresh}))),table};
}
export function review(set=read(source)){
  const verified=check(set);
  const cases=set.flatMap(trace);
  const direct=cases.filter(t=>t.type==='direct');
  assert.equal(direct.length,verified.records.length);
  for(const [j,t]of direct.entries()){
    const row=verified.records[j];
    for(const key of ['code','i','to','reason','same'])assert.equal(t[key],row[key]);
    if(t.kind==='credit')assert.equal(row.direct.credited,true);
    if(t.forward)assert.equal(row.direct.packet,true);
  }
  return {source:digest(set),summary:summarize(cases),cases};
}
if(import.meta.main){
  const results=review();
  if(process.argv[2]==='--write')save(target,results);
  assert.deepEqual(read(target),JSON.parse(JSON.stringify(results)));
  console.log(JSON.stringify(results.summary));
}
