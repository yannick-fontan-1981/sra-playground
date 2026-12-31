// Two independent readers disagree at a real choice. Can one obtain
// extra information and still realise the next state of the other plan?
// Do not compare coordinates or rule indices across their private frames.
import {move} from './scene.mjs';
import {wins,identify} from './processes.mjs';
import {projection} from './role-dynamics.mjs';
import {agrees} from './public-learner.mjs';

export const consultationLimit=32;

// A larger number of groups alone does not imply a refinement.
export function contrast(oldReadings,newReadings){
  if(!oldReadings.length||oldReadings.length!==newReadings.length)throw Error('Unpaired models');
  let lost=0,extra=0,retained=0;
  for(let i=0;i<oldReadings.length;i++)for(let j=0;j<i;j++){
    const a=oldReadings[i]!==oldReadings[j],b=newReadings[i]!==newReadings[j];
    if(a&&b)retained++;
    if(a&&!b)lost++;
    if(b&&!a)extra++;
  }
  return {lost,extra,retained};
}

// A continuation may depend on a public effect. It cannot depend on
// which of several indistinguishable laws caused that effect.
export function connections(cases,menu,tryNext){
  const branches=new Map();
  for(const [i,c]of cases.entries()){
    if(!branches.has(c.signal))branches.set(c.signal,[]);
    branches.get(c.signal).push(i);
  }
  const replies=[];
  for(const ids of branches.values()){
    const all=f=>ids.every(i=>f(cases[i]));
    if(all(c=>c.ends||c.next===c.goal)){replies.push({ids,extra:0});continue}
    if(all(c=>c.ends||c.next===c.start)){replies.push({ids,extra:1});continue}
    let found;
    for(const d of menu.filter(move)){
      let reaches=true,returns=true;
      for(const i of ids){
        const c=cases[i];
        if(c.ends)continue;
        const after=tryNext(i,d);
        if(!after)return {status:'limited',replies};
        reaches&&=after.ends||after.key===c.goal;
        returns&&=after.ends||after.key===c.start;
        if(!reaches&&!returns)break;
      }
      if(reaches||returns){found={ids,d,extra:reaches?1:2};break}
    }
    if(!found)return {status:'open',replies};
    replies.push(found);
  }
  return {status:'connected',replies,extra:Math.max(...replies.map(r=>r.extra))};
}

// Each hypothetical transition, including a failed return, is charged.
// A common silent effect or a lucrative experiment without a safe return
// is reported even if the arbiter preserves the incumbent.
export function compareEffects({ordinary,candidate,menu,remaining,model,limit=consultationLimit}){
  if(!Number.isSafeInteger(limit)||limit<0||limit>consultationLimit)throw Error('Invalid projection allowance');
  let cost=0;
  const report=(status,info={})=>({status,cost,...info});
  if(!candidate)return report('no offer');
  if(!ordinary)return report('available');
  if(agrees(ordinary.command,candidate.command))return report('same');
  if(ordinary.terminal)return report('preserve completion');
  const first=ordinary.command.d,second=candidate.command.d;
  if(!model||!move(first)||!move(second))return report('outside');
  const {g,state,live}=model;
  const laws=live[state.turn];
  if(!laws?.length)return report('unreadable');
  if(2*laws.length>limit)return report('limited');
  const project=(s,d,i)=>{
    if(cost===limit)return;
    cost++;
    const next=projection(g,s,d,laws[i]).state;
    return {state:next,key:identify(next),ends:wins(g,next)};
  };
  const start=identify(state);
  const alternatives=[],cases=laws.map((_,i)=>{
    const a=project(state,first,i),b=project(state,second,i);
    alternatives.push(b);
    return {goal:a.key,signal:b.key,start,next:b.key,ends:b.ends,prior:a.ends};
  });
  const test=contrast(cases.map(r=>r.goal),cases.map(r=>r.signal));
  const info={...test,laws:laws.length,proposed:candidate.terminal,
    ordinaryEnds:cases.filter(t=>t.prior).length,alternativeEnds:cases.filter(t=>t.ends).length};
  if(candidate.terminal&&cases.every(c=>c.ends))return report('joint completion',info);
  if(cases.some(c=>c.prior&&!c.ends))return report('possible completion',info);
  if(test.lost||!test.extra)return report('no refinement',info);
  if(alternatives.some(a=>a.state.turn!==state.turn))return report('role change',info);
  const reserve=remaining-ordinary.proof.remaining;
  if(!Number.isSafeInteger(reserve)||reserve<0)return report('unknown cost',info);
  const link=connections(cases,menu,(i,d)=>project(alternatives[i].state,d,i));
  const detail={...info,reserve,link};
  if(link.status==='limited')return report('limited',detail);
  if(link.status==='open')return report('no verified return',detail);
  if(link.extra>reserve)return report('short of time',detail);
  return report('refining detour',detail);
}
export function preferAlternative(report,{passive=false,unprotected=false}={}){
  if(report.status==='available')return true;
  if(passive)return false;
  return report.status==='refining detour'||report.status==='joint completion'||
    unprotected&&report.status==='no verified return'&&report.reserve>=1;
}
