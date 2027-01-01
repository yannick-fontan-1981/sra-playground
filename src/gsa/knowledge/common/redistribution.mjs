// A local operation carries the occupants of a set of sites in cyclic
// order. The operation and the final alignment do not say which vacancies
// or changes of identity can be tolerated on the way. Keep these separate.
import {canonical} from './knowledge.mjs';
import {service,directService} from './service.mjs';
import {compose} from './compose.mjs';

const key=v=>v.join(',');
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
export function rotate(values,members,reverse=false){
  const out=values.slice(),n=members.length;
  for(const [i,site] of members.entries())
    out[site]=values[members[(i+(reverse?1:n-1))%n]];
  return out;
}

function qualify(x,terms,direct){
  const {guards,vacant}=x.incidence,target=x.alternatives[0];
  const bearer=v=>v===vacant?[]:[String(v)];
  const records=new Map();
  function admits(a,b,due){
    for(const [i,j]of guards.entries()){
      const k=[a[j],b[j],+due,i].join('/');
      let covered=records.get(k);
      if(covered==null){
        const evidence=[bearer(a[j]),bearer(b[j])];
        // Each site has at most one witness. Equality on all consecutive
        // pairs suffices for a single witness over this entire path.
        const result=direct?directService(evidence,terms[i],due):service(evidence,terms[i],due).status;
        covered=result==='covered'||result==='pending';
        records.set(k,covered);
      }
      if(!covered)return false;
    }
    return true;
  }
  return (a,b)=>admits(a,b,same(b,target));
}

export function projectChange(x,command,direct){
  const control=x.incidence.controls.find(t=>same(t.at,command.p));
  if(!control)return;
  const before=x.values,next=rotate(before,control.members);
  return x.incidence.live.map(terms=>{
    const allowed=qualify(x,terms,direct)(before,next);
    return {terms,values:allowed?next:before};
  });
}

// One backward wave through the joint space (assignment, obligation).
// Each queue entry and each tested arc is paid. A refused operation is
// excluded only at its measured assignment. That exclusion is not a law.
function potentials(x,requests,{memo,cost},options){
  const {controls,guards,vacant,failures}=x.incidence,target=x.alternatives[0];
  const stamp=canonical({controls,guards,vacant,target,failures});
  const prior=memo.potentials;
  const store=!options.recompute&&prior?.stamp===stamp?prior.tables:new Map();
  const queue=[],tables=[],unknown=[];
  const rejected=new Set(failures.map(t=>key(t.state)+'/'+key(t.at)));
  const rejectedAt=(values,op)=>rejected.has(key(values)+'/'+key(op.at));
  const {budget}=cost;
  for(const r of requests){
    const terms=r.law.terms,id=key(terms);
    const admit=qualify(x,terms,options.direct);
    let lookup=store.get(id);
    if(!lookup){
      lookup=new Map();
      unknown.push(id);
      if(admit(target,target)){
        const end={state:target,length:0};
        lookup.set(key(target),end);
        queue.push({to:end,admit,lookup});
      }
    }
    tables.push({lookup,admit,id});
  }
  if(unknown.length){
    if(!budget.walks||!cost.assess(unknown.length,unknown.length))return;
    budget.walks--;
  }
  for(let head=0;head<queue.length;head++){
    const {to,admit,lookup}=queue[head];
    if(!budget.search||!cost.assess(0,controls.length))return;
    budget.search--;
    for(const op of controls){
      const state=rotate(to.state,op.members,true),k=key(state);
      if(lookup.has(k)||rejectedAt(state,op)||!admit(state,to.state))continue;
      const node={state,length:to.length+1,via:op.at,then:to};
      lookup.set(k,node);queue.push({to:node,admit,lookup});
    }
  }
  for(const {id,lookup}of tables)store.set(id,lookup);
  if(!options.recompute)memo.potentials={stamp,tables:store};
  return {tables,rejectedAt,reused:tables.length-unknown.length,developed:queue.length};
}

const click=p=>({d:6,p});
function propose(x,world,op,node,informative){
  const steps=[click(op.at)],read=[],done=[],target=x.alternatives[0];
  while(node){
    read.push(node.then?node.state:null);
    done.push(node.state.flatMap((v,i)=>v===target[i]?[i]:[]));
    if(node.then)steps.push(click(node.via));
    node=node.then;
  }
  return {steps,world,done,read,basis:{sites:done.at(-1)},
    info:informative?[{test:'occupancy-after-rotation',in:1}]:[],
    sideEffects:['intermediate-reassignment']};
}

export function rearrange(requests,context,options){
  const x=requests[0].relation,{cost,remaining}=context;
  const {controls}=x.incidence,before=x.values;
  const result=potentials(x,requests,context,options);
  if(!result)return {offers:[],cut:'joint-projection',attempts:[]};
  const {tables,rejectedAt,reused,developed}=result;
  const args=[],origin=key(before);
  for(const op of controls){
    if(!cost.assess(0,tables.length))return {offers:[],cut:'first-effects'};
    if(rejectedAt(before,op))continue;
    const next=rotate(before,op.members);
    const moves=tables.map(t=>t.admit(before,next));
    if(!moves.some(Boolean))continue;
    const split=moves.includes(false);
    const continuations=tables.flatMap(({lookup},world)=>{
      const node=lookup.get(moves[world]?key(next):origin);
      return node&&node.length<remaining?[{world,node,best:lookup.get(origin)?.length}]:[];
    });
    // A common first step can cost more than the shortest continuation
    // in one hypothesis. Reject a pure detour benefiting none of them.
    if(!split&&!continuations.some(a=>a.node.length+1===a.best))continue;
    for(const {world,node}of continuations)args.push(propose(x,world,op,node,split));
  }
  // Control: rely on one cheapest individual witness from the very
  // same projections, without weaving the different assumptions.
  const usable=options.independent?
    args.slice().sort((a,b)=>a.steps.length-b.steps.length).slice(0,1):args;
  const outcome=compose(requests,usable,context,{visible:true,singleRank:true,permitRisk:true});
  outcome.attempts.unshift({reused,developed,distances:tables.map(t=>t.lookup.get(origin)?.length??null)});
  return outcome;
}
