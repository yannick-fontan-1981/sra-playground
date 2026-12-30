// An unexplained link becomes a task with a testable end condition.
// Keep the approach, the actual intervention and its reply separate.
import {closed,identify,wins} from './processes.mjs';
import {move} from './scene.mjs';
import {projection} from './role-dynamics.mjs';
import {possiblePlan} from './possible-plan.mjs';
import {reach} from './travel-space.mjs';
import {anticipateReceivers,classifyReceiver,receiverBudget} from './latent-receiver.mjs';

const value=(s,c)=>closed(s,{condition:c,reversed:true});
const key=(i,v)=>2*i+Number(v);
export const exposureLimits=Object.freeze({nodes:1800,edges:24000,questions:4});
function openConditions(model,asked,mode){
  const {g,state}=model;
  const candidates=[];
  for(const [i,c]of g.conditions.entries()){
    if(!c.plates.length||mode==='orphan'&&c.linked.length)continue;
    const v=value(state,c);
    if(asked.has(key(i,v)))continue;
    candidates.push({i,v,c});
  }
  return candidates;
}
export function approachCondition(model,asked,mode,{menu,left,avoid,actions,budget}){
  if(left<2||!budget.search||!budget.branches||!budget.walks)return;
  const {g,state}=model;
  const goals=openConditions(model,asked,mode);
  if(!goals.length)return;
  const dist=reach(g);
  const estimate=s=>{
    let low=g.w+g.h;
    for(const x of goals){
      if(x.v!==value(s,x.c))return 0;
      for(const i of x.c.plates)for(const j of s.agents){
        low=Math.min(low,dist(i,j)+Number(s.agents[s.turn]!==j));
      }
    }
    return low*1.5;
  };
  const {path,status,assumptions,meter}=possiblePlan(state,model.live,{
    identify,goal:s=>wins(g,s)||goals.some(x=>x.v!==value(s,x.c)),
    actions:s=>actions(s,menu),
    allow:(s,d,first)=>!first||!avoid?.has(d),
    depends:(s,d)=>move(d)?s.turn:undefined,
    project:(s,d,law)=>projection(g,s,d,law??{}),estimate
  },{remaining:left-1,limit:Math.min(exposureLimits.nodes,budget.search),
    transitions:Math.min(exposureLimits.edges,budget.branches)});
  const plan=path?.length?{path,intent:'reveal',uncertain:status==='conditional',assumptions}:undefined;
  return {plan,meter};
}

// Commit to the publicly chosen operation, not the command sought in
// the earlier plan. Keep a tied reply ambiguous. No link is installed
// from a match alone. The ordinary image reader is still authoritative.
export function frameCondition(model,asked,mode,forecast,available){
  const triggered=openConditions(model,asked,mode).filter(x=>
    forecast.indices.some(i=>!forecast.projections[i].risk&&x.v!==value(forecast.projections[i].state,x.c)));
  if(!triggered.length)return;
  const forecastLinks=mode==='receiver'&&anticipateReceivers(model,forecast,
    {trials:Math.min(available,receiverBudget.trials)});
  return {triggered,forecastLinks,public:{
    conditions:triggered.map(x=>({source:x.i,from:x.v,known:x.c.linked.length})),
    ...forecastLinks&&{trials:forecastLinks.attempted,limited:forecastLinks.limited,
      distinct:forecastLinks.distinct,alternatives:forecastLinks.cases.length}
  }};
}
export function answerCondition(question,observed,asked){
  if(!question||!observed?.state)return;
  const {triggered,forecastLinks}=question;
  const changed=[];
  for(const {i,c,v}of triggered)if(value(observed.state,c)!==v){
    asked.add(key(i,v));
    changed.push(i);
  }
  const r=forecastLinks&&classifyReceiver(forecastLinks,observed);
  return {changed,...r&&{matching:r.matching,depth:r.shortest}};
}

// A revealed extra effect is evidence that the path to a goal can
// depend on another condition. Distinguish a change in search order
// from a change in the subgoal at the same expansion budget.
export function resumeSearch(learner){
  const {options,received,witnessed}=learner;
  if(!received||options.requireForecast&&!witnessed)return;
  switch(options.reconsider){
    case 'longer':return {scale:4};
    case 'focus':return {order:w=>w.remote.length?w.orient:w.ranked};
    case 'stage':return {investigate:true};
    case 'backup':return {investigate:true,retainProgress:true};
    case 'joint':return {investigate:true,retainProgress:true,order:w=>w.remote.length?w.orient:w.ranked};
  }
}
