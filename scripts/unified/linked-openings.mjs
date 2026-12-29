// Compare role pairs on the same evidence. Stable weight per source
// universe, zero weight for a missing answer. The selection procedure
// can only ask about the earlier of two consecutive situations.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,matchSet,evidence} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {goals,encode,score} from './opening-transfer.mjs';
import {questions} from './effect-families.mjs';
import {witness,relative,distinguish} from '../../src/gsa/factors/response-links.mjs';

export function publicRoles(t){
  const result=Object.create(null);
  for(const {name,history:[h]}of t.tests){
    const lost=h.effect.change==='lost';
    result[name]={token:h.after,change:h.effect.change,lost,
      visible:!lost&&h.after!==t.base,credit:!!h.credited};
  }
  return result;
}
const linked=(episodes)=>episodes.slice(1).map((after,i)=>({before:episodes[i],after,weight:1/(episodes.length-1)}));
export const prepare=row=>linked(row.cases.map(publicRoles));
export function questionsFor(target,goal){
  const anchor=target[0];
  const alternatives=goal==='contrast'?target.slice(1):target;
  const targets=questions(alternatives);
  const evaluate=goal==='contrast'?(row,key)=>relative(row,key,anchor):(row,key)=>row[key]?.[goal];
  return {anchor,targets,evaluate};
}
export function predict(donors,request,probe,restored){
  const {target,source,goal}=request;
  const {anchor,targets,evaluate}=questionsFor(target,goal);
  const members=donors.map(({before,after,weight})=>witness(before,after,targets,evaluate,weight));
  const probes=source.map(input=>({input,cost:1,restore:1}));
  const inspect=(row,input)=>row[input]?.change;
  const paired=(row,input,record)=>{
    if(record.length&&record[0].input===anchor){
      const v=relative(row,input,anchor);
      if(v!=null)return v;
    }else return inspect(row,input);
  };
  const run=params=>distinguish({members,targets,probes,inspect,evaluate,ask:probe,restored,...params});
  const results={prior:run({strategy:'prior'}),ordered:run({strategy:'ordered'}),
    active:run({}),local:run({direct:true})};
  if(goal==='contrast'){
    results.anchor=run({first:anchor});
    results.relation=run({first:anchor,inspect:paired});
    results.keep=run({first:anchor,inspect:paired,direct:true});
  }
  return results;
}
function add(t,s){
  for(const [k,v]of Object.entries(s))t[k]=(t[k]??0)+v;
}
export function audit(packet,cohorts,goal){
  const rows=packet.rows.map(t=>({...t,links:prepare(t)}));
  const total={},scores=[];
  for(const {test,train}of cohorts){
    assert(test.every(t=>!train.includes(t)));
    const donors=rows.filter(t=>train.includes(t.code)).flatMap(t=>t.links);
    for(const {code,cases,links}of rows.filter(t=>test.includes(t.code))){
      const sums={};
      for(const [i,{before}]of links.entries()){
        const source=cases[i].tests.map(t=>t.name),target=cases[i+1].tests.map(t=>t.name);
        if(!source.length||target.length<(goal==='contrast'?3:2))continue;
        const a=encode(cases[i],goal);
        const results=predict(donors,{target,source,goal},k=>before[k],k=>a.costs[k].route!=='prefix');
        const b=encode(cases[i+1],goal);
        for(const [key,decision]of Object.entries(results)){
          const s=score(decision,{a,b});
          Object.assign(s,decision.authority);
          add(sums[key]??={},s);add(total[key]??={},s);
        }
      }
      scores.push({code,sums});
    }
  }
  matchSet(scores,successes);
  const changes={};
  for(const key of Object.keys(total)){
    const rows=scores.filter(t=>t.sums.prior?.eligible);
    const deltas=rows.map(t=>t.sums[key].balance-t.sums.prior.balance);
    const mean=rows.reduce((s,t,j)=>s+deltas[j]/t.sums.prior.eligible,0)/(rows.length||1);
    changes[key]={relevant:rows.length,better:deltas.filter(x=>x>0).length,worse:deltas.filter(x=>x<0).length,mean};
  }
  return {goal,total,changes,scores};
}
export function report(){
  const packet=read(evidence+'U389b-openings.json.gz'),{cohorts}=read(evidence+'U28-bank.json.gz');
  matchSet(packet.rows,successes);assert.equal(packet.proof,digest(packet.rows));
  return {source:packet.proof,summary:packet.summary,
    scope:'Excluding the entire receiving group. One initial vote per source universe split over all its episode pairs. At most two earlier measurements. Stop at an expensive rollback. No use of target intervention results for selection.',
    tasks:goals.map(g=>audit(packet,cohorts,g))};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const r=report();save(process.argv[2],r);
  for(const {goal,total,changes}of r.tasks)for(const [key,t]of Object.entries(total)){
    const {better,worse,mean}=changes[key];
    console.log(goal,key,t.eligible,t.right,t.wrong,t.tie,t.queried,t.balance,better,worse,mean.toFixed(4));
  }
}
