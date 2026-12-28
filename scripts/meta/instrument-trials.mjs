import {AccessChanges} from '../../src/gsa/factors/access-changes.mjs';
import {Readability} from '../../src/gsa/factors/readability.mjs';
import {SelfAudit} from '../../src/gsa/factors/self-audit.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';

// Different interventions, one observable property. The primary and
// alternate can both distinguish the same rivals. A third command is
// deliberately uninformative. Their names carry no spatial meaning.
const identify=p=>p.id;
const inquiry=(a,list,n=2)=>a.compare(list,n,identify,()=>false,predict);
function predict(p,context){
  return {trigger:.9,signal:context?.last.trigger?p.response:.08};
}
class Passive extends SelfAudit{
  revise(list,left,id,tried){
    return AccessChanges.prototype.compare.call(this,list,left,id,tried);
  }
}
class NoHistory extends SelfAudit{
  revise(...args){
    this.coverage.clear();
    return super.revise(...args);
  }
}
class Extended extends Readability{extended=true}
const variants={base:AccessChanges,passive:Passive,forget:NoHistory,adaptive:SelfAudit,readability:Readability,extended:Extended};
const conditions={
  intact:()=>({}),
  absent:()=>({absent:0}),
  substitute:()=>({absent:0,first:1}),
  unreadable:()=>({silent:0}),
  reversal:i=>({silent:i<6?0:1}),
  restored:i=>i<6?{absent:0}:{},
  alternating:i=>({silent:i%2}),
  brief:i=>({silent:i===0?0:1}),
  offset:i=>({silent:(i+1)%2}),
  blocks:i=>({silent:Math.floor(i/2)%2}),
  sparse:i=>({silent:i%3?0:1}),
  longer:i=>({silent:Math.floor((i+1)/3)%2}),
  irregular:i=>({silent:[0,1,0,0,1,1,1,0,1,0,0,0][i]}),
  neither:()=>({silent:'both'})
};
function episode(Agent,condition,roles,cost,truth){
  const agent=new Agent();
  const offers=roles.map((id,k)=>({id,utility:1,response:[.98,.89,.08][k],
    forecast:{b:{f:'action',last:{},pre:'p'}}}));
  const sum={measured:0,secondHalf:0,switched:0,asked:0,wrongUpdate:0};
  for(let i=0;i<12;i++){
    const request=inquiry(agent,offers);
    assert.equal(request.proof.recipient,roles[0]);
    agent.observe(request.choice.id,{trigger:true},false,'start'+i,request.proof);
    const {absent,silent,first=2}=condition(i);
    const order=[first,...[0,1,2].filter(j=>j!==first)].filter(j=>j!==absent);
    const choices=order.map((k,j)=>({...offers[k],utility:1-(j?cost:0)}));
    const test=inquiry(agent,choices,1);
    const actual=test?.choice??choices[0],k=roles.indexOf(actual.id);
    const readable=silent!=='both'&&silent!==k;
    const facts=readable?{signal:truth&&k!==2}:{};
    const r=agent.observe(actual.id,facts,false,'end'+i,test?.proof);
    if(k===1)sum.switched++;
    if(k!==2)sum.asked++;
    if(typeof r?.actual==='boolean'){
      sum.measured++;sum.secondHalf+=Number(i>=6);
      if(!readable||k===2||r.actual!==truth)sum.wrongUpdate++;
    }
  }
  assert.equal(sum.measured,agent.counts.measured);
  assert.equal(sum.wrongUpdate,0);
  return sum;
}
export function study(){
  const groups=[];
  for(const [name,condition] of Object.entries(conditions)){
    const totals={};
    for(const [variant,Agent] of Object.entries(variants)){
      const acc=totals[variant]={};
      for(const cost of [0,.02])for(const truth of [true,false]){
        const result=episode(Agent,condition,['a','b','c'],cost,truth);
        const renamed=episode(Agent,condition,['c','a','b'],cost,truth);
        assert.deepEqual(renamed,result);
        for(const [k,v] of Object.entries(result))acc[k]=(acc[k]??0)+v;
      }
    }
    groups.push({name,totals});
  }
  return groups;
}
const groups=study();
for(const {name,totals} of groups)
  console.log(name,...Object.values(totals).map(t=>t.measured+'/'+t.secondHalf));
// Enumerate every eight-position visibility schedule. The suffix repeats
// the first four positions. For each method only its own observations
// are available. Neither time nor the schedule is given to the learner.
const exhaustive=[];
for(const cost of [0,.02])for(const truth of [false,true]){
  const totals={};
  for(const [variant,Agent] of Object.entries({adaptive:SelfAudit,readability:Readability,extended:Extended})){
    const acc=totals[variant]={measured:0,better:0,equal:0,worse:0};
    for(let mask=0;mask<256;mask++){
      const bit=i=>(mask>>(i%8))&1;
      const {measured}=episode(Agent,i=>({silent:bit(i)}),['a','b','c'],cost,truth);
      const baseline=Array.from({length:12},(_,i)=>bit(i)).reduce((a,b)=>a+b,0);
      acc.measured+=measured;
      acc[measured===baseline?'equal':measured>baseline?'better':'worse']++;
    }
  }
  exhaustive.push({cost,truth,totals});
  console.log(cost,truth,totals);
}
writeFileSync('docs/meta/M98.json',JSON.stringify({episodesPerCell:4,stepsPerEpisode:12,groups,exhaustive})+'\n');
