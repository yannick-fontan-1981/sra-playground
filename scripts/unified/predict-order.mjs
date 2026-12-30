import assert from 'node:assert/strict';
import {exclusions} from './partition.mjs';
import {digest,read,save,evidence,sum} from './harness.mjs';
import {assessOrders,fitOrders,orderScores,layers} from '../../src/gsa/factors/order-contrast.mjs';
const modes=['repeat','alternate',...layers];
const prior={now:'history',possible:'now',effect:'possible'};
export function include(records,list){
  assert.deepEqual(records.map(t=>t.code).sort(),list.map(t=>t.code).sort());
  return records.map(t=>{
    const d=list.find(r=>r.code===t.code);
    assert.equal(t.source,d.source);assert.equal(t.parent,d.parent);
    const examples=[];
    for(const {i,j,record,sign}of t.items){
      const task=d.cases.find(r=>i===r.i),trial=task.trials[0];
      assert(trial.at===1&&trial.sequence[0]===j&&trial.sequence[1]===i);
      if(trial.blocked||trial.creditedBefore)continue;
      assert(trial.inserted);
      examples.push({i,record,sign,required:!trial.won});
    }
    return {code:t.code,examples,weights:assessOrders(examples)};
  });
}
const score=(z,m)=>.5+.5*z.results[m];
export function compare(data,sets,p){
  return data.map(w=>{
    const forbidden=sets.get(w.code);assert(forbidden.has(w.code));
    const pool=data.filter(t=>!forbidden.has(t.code));
    const trained=fitOrders(pool.map(t=>t.weights),p.priorWeight);
    const reversed=fitOrders(pool.map(t=>t.weights).reverse(),p.priorWeight);
    const forecasts=w.examples.map(({record,i,sign,required})=>{
      const value=orderScores(trained,record);
      const other=orderScores(reversed,record);
      const results={};
      for(const k of modes){
        assert(Math.abs(value[k]-other[k])<1e-9);
        results[k]=Math.sign(value[k])*sign;
        if(results[k]===0)results[k]=0;
      }
      return {i,required,channel:record.kind,predictions:record.projected,changed:record.changed,results};
    });
    return {code:w.code,pool:pool.map(t=>t.code),forecasts};
  });
}
const count=(t,k)=>t.filter(q=>q[k]).length;
function tally(group){
  const need=group.filter(t=>t.required);
  return {all:group.length,required:need.length,firstOnly:need.length,
    safe:group.length-need.length,forecast:count(need,'predictions'),changed:count(need,'changed'),
    table:Object.fromEntries(modes.map(k=>{
      const comp=t=>score(t,k)-(prior[k]?score(t,prior[k]):.5);
      const moves=need.filter(t=>comp(t)!==0);
      const exact=sum(need,t=>score(t,k));
      return [k,{right:need.filter(t=>t.results[k]>0).length,wrong:need.filter(t=>t.results[k]<0).length,
        draw:need.filter(t=>t.results[k]===0).length,points:exact,total:exact+group.length-need.length,
        improved:sum(need,t=>Math.max(0,comp(t))),hurt:sum(need,t=>Math.max(0,-comp(t))),
        moved:moves.length}];
    }))};
}
export function summaryOf(trials){
  const all=trials.flatMap(t=>t.forecasts);
  const worlds={};
  for(const k of modes){
    const scores=trials.map(t=>tally(t.forecasts)).filter(t=>t.required>0);
    const effects=scores.map(s=>(s.table[k].points-(prior[k]?s.table[prior[k]].points:s.required/2))/s.required);
    worlds[k]={active:scores.length,better:effects.filter(x=>x>0).length,worse:effects.filter(x=>x<0).length,
      mean:sum(scores,s=>s.table[k].points/s.required)/scores.length};
  }
  return {all:tally(all),projected:tally(all.filter(t=>t.changed)),worlds,
    byChannel:Object.fromEntries([...Map.groupBy(all,t=>t.channel)].map(([k,t])=>[k,tally(t)]))};
}
export function main(){
  const p=read(evidence+'U496a-protocol.json'),a=read(evidence+'U496b-readings.json.gz');
  const b=read(evidence+'U493b-schedules.json.gz'),{identities}=read(evidence+'U28-bank.json.gz');
  assert.equal(a.summary.protocol,digest(p));assert.equal(digest(a.records),a.summary.proof);
  assert.equal(digest(b.all),b.summary.proof);assert.equal(a.summary.parent,b.summary.parent);
  const {sets}=exclusions(identities),worlds=include(a.records,b.all);
  const trials=compare(worlds,sets,p);
  const summary={protocol:digest(p),parents:[a.summary.proof,b.summary.proof],exclusions:digest(identities),
    seen:sum(a.records,t=>t.items.length),proof:digest(trials),...summaryOf(trials)};
  if(process.argv.includes('--save')){
    save(evidence+'U496c-comparisons.json',summary);
    save(evidence+'U496c-comparisons.json.gz',{trials,summary});
  }
  console.log(JSON.stringify(summary.all));
}
if(import.meta.main)main();
