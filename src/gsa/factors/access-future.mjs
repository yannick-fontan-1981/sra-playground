// A request about an entrance is not a command to keep it open at
// all costs. Another project can pass immediately or fulfil the goal.
// Before rejecting a release, try to find a timely replacement.
import {agrees} from './public-learner.mjs';
import {publicOperation,projection} from './role-dynamics.mjs';
import {wins,identify} from './processes.mjs';
import {precondition,center,permits,movement} from '../knowledge/atlas/access-premises.mjs';

const same=(a,b)=>!!a&&!!b&&a[0]===b[0]&&a[1]===b[1];
const charged=(budget,cost,limit)=>{
  if(!(budget.branches>0)||cost.branches>=limit)return false;
  budget.branches--;cost.branches++;cost.transitions++;
  return true;
};
const laws=(m,s,op)=>op>=1&&op<=4?m.live[s.turn]:[{}];
const active=(m,s,site)=>s.agents.indexOf(site);
const fastEscape=(m,need,beyond,s)=>wins(m.g,s)||s.agents[need.actor]===need.via||
  s.agents[need.actor]===beyond||permits(m,s,need);
function operations(s,menu){
  const actions=menu.filter(op=>op>0&&op<=5);
  if(menu.includes(6))for(const i of s.agents.keys())if(i!==s.turn)actions.push(-1-i);
  return actions;
}
// An existential witness suffices to withhold a veto. Conversely all
// live reachable successors must be enumerated before claiming a miss.
function repair(m,need,beyond,initial,menu,left,pay,goal=s=>fastEscape(m,need,beyond,s)){
  if(goal(initial))return 'possible';
  const seen=new Set([identify(initial)]);
  let now=[initial];
  for(let k=0;k<left;k++){
    const next=[];
    for(const s of now)for(const op of operations(s,menu)){
      const choices=laws(m,s,op);
      if(!choices.length)return 'unknown';
      for(const law of choices){
        if(!pay())return 'limit';
        const r=projection(m.g,s,op,law);
        if(r.risk)return 'unknown';
        if(goal(r.state))return 'possible';
        const id=identify(r.state);
        if(!seen.has(id)){seen.add(id);next.push(r.state)}
      }
    }
    if(!next.length)break;
    now=next;
  }
  return 'miss';
}

// The schedule comes from the current project. Missing it says nothing
// about the existence of a later solution or the world's terminal state.
// Refute a rival only after enumerating every live branch. For the
// proposed replacement, exhibit a common next command for all live laws.
function directEntry(m,need,states,menu,left,pay){
  const all=states.every(s=>s.agents[need.actor]===need.via);
  if(all)return {kind:'now'};
  if(left!==1||!states.length||!states.every(s=>s.turn===states[0].turn))return;
  const first=states[0];
  const distance=op=>m.g.step[op]?.[first.agents[need.actor]]===need.via?0:1;
  const actions=operations(first,menu).sort((a,b)=>distance(a)-distance(b));
  for(const op of actions){
    if(op<0)continue;
    let all=true;
    for(const s of states){
      const modes=laws(m,s,op);
      if(!modes.length)return;
      for(const mode of modes){
        if(!pay())return;
        const result=projection(m.g,s,op,mode);
        if(result.risk||result.state.agents[need.actor]!==need.via){all=false;break}
      }
      if(!all)break;
    }
    if(all)return {kind:'next',command:{d:op}};
  }
}
function timely(m,need,beyond,ours,theirs,input,left,pay){
  const goal=s=>wins(m.g,s)||[need.via,beyond].includes(s.agents[need.actor]);
  for(const t of theirs){
    const result=repair(m,need,beyond,t.state,input.menu,left,pay,goal);
    if(result!=='miss')return {kind:result};
  }
  const witness=directEntry(m,need,ours.map(t=>t.state),input.menu,left,pay);
  return witness?{kind:'miss',witness}:{kind:'no witness'};
}

function outcome(m,need,beyond,command,t){
  const s=t.state,via=need.via;
  const holder=need.gate?.condition?.plates.map(i=>({
    point:center(m.g,i),role:active(m,s,i),load:s.crates.includes(i)
  }))??[];
  return {command,position:center(m.g,s.agents[need.actor]),progress:movement(m,need,beyond,s),
    terminal:wins(m.g,s),open:permits(m,s,need),holders:holder,coverage:t.risk?'partial':'live'};
}
// Test both offers under ONE local account without feeding the
// competitor a desired answer. The original HID forecast has been paid.
export function futureFor(base,x,input,cost,limit){
  const {model:m,offered,budget}=base;
  if(!m||!budget||!offered||!agrees(offered.command,input.ordinary?.command))return;
  const index=p=>m.g.cells.findIndex(c=>same(c.source,p));
  const here=index(x.origin),via=index(x.via),beyond=index(x.beyond);
  const actor=m.state.agents.indexOf(here);
  if(actor<0||via<0||beyond<0||m.state.agents.lastIndexOf(here)!==actor)return;
  const need=precondition(m,actor,via);
  if(!need||need.kind!=='surface')return;
  const pay=()=>charged(budget,cost,limit);
  const f=offered.forecast;
  if(!f?.indices.length||f.source!==identify(m.state)||f.version!==m.version||
    f.op!==publicOperation(m.g,m.state,offered.command))return;
  const a=f.indices.map(i=>f.projections[i]);
  const ordinary=a.map(t=>outcome(m,need,beyond,offered.command,t));
  const records={ordinary,candidate:[],repair:'unnecessary'};
  const left=x.entry-input.at;
  const schedule=input.bindEntry&&left>=0&&left<=1&&left<input.remaining;
  if(ordinary.some(t=>t.terminal||(!schedule&&t.open)||t.progress==='via'||t.progress==='beyond'||
    t.coverage!=='live'))return records;
  const action=input.candidate?.command;
  if(!action||!input.menu.includes(action.d))return records;
  const op=publicOperation(m.g,m.state,action);
  if(op==null)return records;
  const live=laws(m,m.state,op);
  if(!live.length)return records;
  const projected=[],ours=[];
  for(const law of live){
    if(!pay())return {...records,repair:'limit'};
    const r=projection(m.g,m.state,op,law);
    ours.push(r);
    projected.push(outcome(m,need,beyond,action,r));
  }
  records.candidate=projected;
  if(schedule){
    records.timing=timely(m,need,beyond,ours,a,input,left,pay);
    return {...records,repair:records.timing.kind};
  }
  if(left<0||left>=input.remaining)return {...records,repair:'unknown'};
  for(const t of a){
    const status=repair(m,need,beyond,t.state,input.menu,left,pay);
    if(status!=='miss')return {...records,repair:status};
  }
  return {...records,repair:'miss'};
}

export function duty(x,at){
  if(![at,x.from,x.entry,x.until].every(Number.isSafeInteger)||x.from<0||x.from>x.entry||
    x.entry>x.until||!x.origin||!x.via||!x.beyond||same(x.via,x.beyond))return 'unknown';
  if(x.until<at)return 'expired';
  if(x.visited||same(x.origin,x.via))return 'await exit';
  if(x.entry<at)return 'expired';
  if(x.state==='defer'||x.from>at)return 'defer';
  if(x.state==='insufficient'||x.contradictions?.length||!x.supports?.length||
    x.supports.some(s=>s.present==null))return 'unknown';
  if(x.state==='maintain'&&x.open===true)return 'maintain';
  if(x.state==='establish'&&x.open===false)return 'establish';
  return 'unknown';
}
const complete=(xs,command)=>!!xs?.length&&xs.every(t=>t.coverage==='live'&&
  agrees(t.command,command)&&Array.isArray(t.position)&&typeof t.open==='boolean'&&t.progress!=='unknown');
const through=t=>['via','beyond'].includes(t.progress);
function substitute(x,p){
  return p.holders?.some(t=>x.supports.some(s=>s.present&&same(s.at,t.point)&&
    (s.holder!=null&&s.holder!==t.role&&(t.role>=0||t.load)||s.holder==null&&t.role>=0)));
}
export function resolveAccess(x,input,future,changeable=true){
  const obligation=duty(x,input.at);
  const result=(reason,proposed=false)=>({obligation,reason,proposed});
  if(!['maintain','establish'].includes(obligation))return result(obligation);
  const a=input.ordinary?.command,b=input.candidate?.command;
  if(!a||!b||agrees(a,b)||!future)return result('no alternative');
  const {ordinary,candidate,repair}=future;
  if(!complete(ordinary,a))return result('unknown alternative');
  if(ordinary.some(t=>t.terminal))return result('independent completion');
  if(ordinary.some(through))return result('possible passage');
  const siteOpen=ordinary.some(t=>t.open);
  const timing=input.bindEntry&&future.timing?.kind==='miss'&&future.timing.witness;
  if(siteOpen&&!timing)return result('available');
  if(repair!=='miss')return result(repair==='possible'?'replaceable later':'unknown renewal');
  if(!complete(candidate,b)||!complete(x.predictions,b))return result('unmeasured');
  if(candidate.some(t=>t.terminal||t.progress==='beyond'))return result('independent forecast');
  if(![...candidate,...x.predictions].every(t=>t.open||t.progress==='via'))return result('contested');
  // Require the offered operation's effects to agree under both models.
  const matches=(v,z)=>v.open===z.open&&same(v.position,z.position);
  if(!candidate.every(v=>x.predictions.some(z=>matches(v,z)))||
    !x.predictions.every(z=>candidate.some(v=>matches(v,z))))return result('contrary forecast');
  if(x.entry===input.at&&candidate.some(t=>t.progress!=='via'))return result('late entry');
  if(!changeable)return result('protected');
  if(candidate.every(t=>t.progress==='via'))return result('enter',true);
  if(siteOpen&&timing)return result('enable timely entry',true);
  if(candidate.every(t=>substitute(x,t)))return result('replace',true);
  return result(obligation,true);
}
