// A handover has an arrival, a receiving stance and a way for the
// supplier to get clear. A state search verifies the interval between
// deliveries. Never give individual identities to members of a uniform file.
import {difference as toward} from './collections.mjs';
import {relays} from './relays.mjs';
import {identify,images,transition} from './processes.mjs';

const groups=['crates','mirrors','threats','bridges'];
function movement(g,s,z,d,k){
  if(!z||d<1||d>5||s.turn!==z.turn)return;
  const out=toward(s[k],z[k]),into=toward(z[k],s[k]);
  if(out.length!==1||into.length!==1)return;
  const from=out[0],to=into[0],actor=s.turn;
  const a=s.agents[actor],b=z.agents[actor];
  let mode;
  if(d===5){
    if(!images(g,s).some(t=>t.from===from&&t.to===to))return;
    mode='image';
  }else if(a===to&&b===from)mode='exchange';
  else if(g.step[d][from]===to){
    if(b===from)mode='ahead';
    else if(a===to)mode='behind';
    else mode='parallel';
  }else return;
  return {actor,from,to,mode,stance:a,arrival:b,d};
}
export function successive(g,s,path){
  const paid=path[0];
  if(!paid||paid.command<1||s.agents.length<2)return [];
  const start=paid.edge.state;
  const transfers=[];
  for(const k of groups){
    const order=movement(g,s,start,paid.command,k);
    if(!order)continue;
    let before=start;
    for(let j=1;j<path.length;j++){
      const cmd=path[j],next=cmd.edge.state;
      if(!next[k].includes(order.to)){
        const take=movement(g,before,next,cmd.command,k);
        if(take&&take.from===order.to&&take.actor!==order.actor){
          transfers.push({kind:k,order,take,at:j,
            parked:before.agents[order.actor],receive:before.agents[take.actor]});
        }
        break;
      }
      // A neighbouring body joining or leaving a uniform run can hide
      // replacement of the apparent occupant.
      if(before[k].join()!==next[k].join())break;
      before=next;
    }
  }
  return transfers;
}
function fixed(s){
  return [s.crates,s.mirrors,s.threats,s.bridges,s.covered??[]].map(t=>t.join()).join('|');
}
function reconstruct(node,final){
  const path=[final];
  for(let it=node;it.edge;it=it.parent)path.push({command:it.d,edge:it.edge});
  return path.reverse();
}
// Require another agent to operate on the same material from the same
// place. Do not use a shorter replacement unless it also reconstructs the
// whole original postcondition. The two tests intentionally differ.
export function interval(g,start,rules,menu,task,target,{fix=false,limit=700}={}){
  const {kind,order,take,at}=task;
  const mobile=new Set([order.actor,take.actor]);
  const queue=[{state:start,cost:0}],seen=new Set([identify(start)]);
  const invariant=fixed(start),end=identify(target);
  let witness,exact,examined=0;
  const roles=menu.includes(6)?[...mobile].map(i=>-1-i):[];
  const steps=menu.filter(d=>d>=1&&d<=4);
  for(const n of queue){
    if(examined>=limit||exact)break;
    const {state:s,cost}=n;
    examined++;
    if(s.turn===take.actor&&menu.includes(take.d)){
      const z=transition(g,s,take.d,rules);
      const op=movement(g,s,z,take.d,kind);
      if(op?.from===take.from&&op.to===take.to&&op.actor===take.actor){
        const landed={command:take.d,edge:{state:z}};
        const record=()=>({path:reconstruct(n,landed),at:s.agents[take.actor],
          clear:s.agents[order.actor],mode:op.mode});
        witness??=record();
        if(identify(z)===end)exact=record();
        if(fix||exact)break;
      }
    }
    if(cost+1>=at)continue;
    for(const d of roles.concat(steps)){
      if(d<0&&-d-1===s.turn)continue;
      if(fix&&s.turn===order.actor&&d>0)continue;
      const z=transition(g,s,d,rules);
      if(!z||fixed(z)!==invariant)continue;
      if(fix&&z.agents[order.actor]!==start.agents[order.actor])continue;
      if(z.agents.some((p,i)=>!mobile.has(i)&&p!==start.agents[i]))continue;
      const stamp=identify(z);
      if(seen.has(stamp))continue;
      seen.add(stamp);
      queue.push({state:z,parent:n,edge:{state:z},d,cost:cost+1});
    }
  }
  return {examined,complete:examined===queue.length,witness,exact};
}
function describe(g,s,result){
  const w=result.exact??result.witness;
  if(!w)return {status:result.complete?'absent':'limit',examined:result.examined};
  const commands=w.path.map(({command:d,edge})=>{
    const p=d<0?g.cells[s.agents[-1-d]].source:d;
    s=edge.state;return p;
  });
  return {status:result.exact?'equivalent':'possible',at:w.at,clear:w.clear,
    mode:w.mode,commands,examined:result.examined};
}
// Relax precisely the assumptions that the first experiment fixed.
// A different receiver, intermediate depot, assisting actor or change of
// access is admissible. The original suffix still requires the exact state.
export function network(g,first,rules,menu,task,target,{limit=850}={}){
  const {kind,order,take,at}=task;
  const horizon=at;
  const recipients=first.agents.map((_,i)=>i);
  const commands=menu.filter(d=>d>=1&&d<=5);
  if(menu.includes(6))commands.push(...recipients.map(i=>-i-1));
  const ops=commands.map(command=>({command,project(state){
    const next=transition(g,state,command,rules);
    return next&&{state:next};
  }}));
  const name=identify(target);
  const result=relays(first,{from:order.actor,site:order.to,recipients,remaining:horizon,limit,
    operators:()=>ops,identify,accept:(s,site)=>site===take.to&&identify(s)===name,
    advance(s,p,d,{state:n}){
      if(!s[kind].includes(p))return;
      if(s[kind].join()===n[kind].join()){
        // A change of turn is not a transfer. A common displacement of
        // indistinguishable objects can leave their support unchanged.
        if(d===5&&images(g,s).some(t=>t.from===p))return;
        return {site:p};
      }
      const change=movement(g,s,n,d,kind);
      if(!change||change.from!==p)return;
      return {site:change.to,by:change.actor};
    }});
  const best=result.plans[0];
  return {expanded:result.expanded,cut:result.cut,best,options:result.plans.map(p=>({
    receiver:p.receiver,chain:p.chain,cost:p.cost,
    commands:describe(g,first,{exact:p}).commands
  }))};
}

export function handovers(g,s,path,rules,menu,{expand=false}={}){
  const tasks=successive(g,s,path);
  if(!tasks.length)return;
  const first=path[0].edge.state;
  const trials=[];
  let plan=path;
  for(const task of tasks){
    const target=path[task.at].edge.state;
    const fixed=interval(g,first,rules,menu,task,target,{fix:true});
    const open=interval(g,first,rules,menu,task,target);
    const stable=describe(g,first,fixed),free=describe(g,first,open);
    const broader=expand?network(g,first,rules,menu,task,target):undefined;
    const candidate=broader?.best&&broader.best.cost<(open.exact?.path.length??Infinity)?
      broader.best.path:open.exact?.path;
    const drop=task.order.to;
    const needed=!!open.witness&&!fixed.witness&&fixed.complete;
    if(candidate&&candidate.length<task.at){
      const revised=[path[0],...candidate,...path.slice(task.at+1)];
      if(revised.length<plan.length)plan=revised;
    }
    const trial={...task,drop,stable,free,needed};
    if(broader){
      const {best,...search}=broader;
      trial.network={...search,chosen:!!best&&best.path===candidate&&candidate.length<task.at};
    }
    trials.push(trial);
  }
  return {plan,report:{trials,shorter:path.length-plan.length}};
}
