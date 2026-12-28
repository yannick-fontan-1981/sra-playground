// A progression can be counted in decisions, traversed intervals,
// newly obtained properties or batches. Paying and granting a property
// are different events. A return never refunds cost without evidence.
import {alternatives,costGoal} from './search.mjs';
import {distinct} from './collections.mjs';
import {precedents} from './continuations.mjs';
import {reviewModels} from './widen.mjs';

const ordered=xs=>distinct(xs).sort((a,b)=>a-b);
const grant=(edge,law)=>ordered([...(edge.gives??[edge.to]),...law.swept?edge.via??[]:[]]);
const absent=(goal,have)=>goal.filter(k=>!have.includes(k));
const acceptsEntry=(e,prev,at,law)=>{
  if(prev==null)return !e.origins||e.origins.includes(null);
  if(e.origins&&!e.origins.includes(prev))return false;
  if(law.entry==='no-reverse'&&e.to===prev)return false;
  if(!law.sites||!['forward','across','turn'].includes(law.entry))return true;
  const [x,y]=law.sites[at],a=law.sites[prev],b=law.sites[e.to];
  const u=x-a[0],v=y-a[1],r=b[0]-x,s=b[1]-y;
  const dot=u*r+v*s;
  return law.entry==='across'?dot===0:law.entry==='turn'?u*s!==v*r:dot>0&&u*s===v*r;
};
export function debit(law,{distance=1,effects=1,duration=1,fresh=1}={}){
  const value={distance,effects,duration,fresh,decision:1}[law.unit??'decision'];
  const {width=1,fee=0,rate=1}=law;
  if(![value,width,fee,rate].every(n=>Number.isSafeInteger(n)&&n>=0)||width<1)throw Error('Invalid price');
  return fee+rate*Math.ceil(value/width);
}
// Enumerate before using any readout. Retain ambiguity when counts
// agree on a prefix. Unknown readings do not provide positive evidence.
export function prices(history){
  const choices=[];
  for(const unit of ['decision','distance','effects','duration','fresh']){
    for(const width of unit==='decision'?[1]:[1,2,3,4])for(const fee of [0,1])choices.push({unit,width,fee});
  }
  const r=reviewModels({seeds:[{}],alternatives:()=>[{key:'tariff',values:choices}],
    initial:()=>0,history,transition:(_,x,m)=>debit(m.tariff,x),
    compare:(cost,h)=>h.paid==null?undefined:h.paid===cost,keep:choices.length,work:2048});
  return {choices:r.accepted.map(q=>q.model.tariff),stats:r.stats};
}
export function ceiling(laws,steps){
  const costs=laws.map(law=>steps.reduce((n,e)=>n+debit(law,e),0));
  if(costs.length)return {min:Math.min(...costs),max:Math.max(...costs)};
}

export function journey(model,change={}){
  const {edges,start,goal,required=[]}=model;
  if(!edges[start]||goal!=null&&!edges[goal])throw Error('Invalid termini');
  const law={initial:true,visits:'carry',sites:model.sites,...change};
  const edit=law.visits==='edit',fresh=law.visits==='fresh';
  const requiredSet=ordered(required);
  const dependent=!!law.entry||edges.some(row=>row.some(e=>e.origins));
  const single=edges.every(row=>row.every(t=>Number.isInteger(t.to)&&edges[t.to]));
  if(!single)throw Error('Bad successor');
  const initial={at:start,have:law.initial?[start]:[],paid:0,trail:[{to:start,gives:law.initial?[start]:[]}]};
  const done=s=>(goal==null||s.at===goal)&&!absent(requiredSet,s.have).length;
  const key=s=>JSON.stringify([s.at,s.have,dependent?s.prev:null,
    edit?s.trail:fresh?ordered(s.trail.map(t=>t.to)):null]);
  function advance(s,e){
    const saved=s.trail.map(p=>p.to),back=saved.lastIndexOf(e.to);
    const rewind=edit&&e.address&&back>=0;
    if(rewind&&back===saved.length-1)return;
    if(!rewind){
      if(!edges[s.at].includes(e)||!acceptsEntry(e,s.prev,s.at,law))return;
      if((fresh||edit)&&back>=0||e.needs?.some(i=>!s.have.includes(i)))return;
    }
    const gives=grant(e,law);
    const trail=rewind?s.trail.slice(0,back+1):s.trail.concat({to:e.to,gives});
    const have=rewind?ordered(trail.flatMap(t=>t.gives)):ordered(s.have.concat(gives));
    const tariff={effects:rewind?saved.length-trail.length:gives.length,
      distance:e.distance??1+(e.via?.length??0),duration:e.duration,
      fresh:absent(have,s.have).length};
    const charge=debit(law,tariff);
    const state={at:e.to,prev:trail.at(-2)?.to,have,paid:s.paid+charge,trail};
    if(goal===state.at&&law.terminal&&!done(state))return;
    return {state,charge,tariff,rewind};
  }
  function options(s){
    const addresses=edit&&law.address? s.trail.slice(0,-1).map(t=>({to:t.to,address:true,command:law.address(t.to)})):[];
    return [...edges[s.at],...addresses].filter(e=>advance(s,e));
  }
  // Identify necessary connectors without counting them twice.
  // Both estimates are relaxed. Paths can share a movement with a grant.
  const toGoal=goal==null||edit?undefined:precedents(edges,goal).distance;
  function bound(s){
    const missing=absent(requiredSet,s.have);
    const acquired=new Set(s.trail.map(t=>t.to));
    const seen=new Set([s.at]),available=new Set();
    let capacity=0;
    for(const at of seen){
      if(at===goal&&law.terminal)continue;
      for(const e of edges[at]){
        if(fresh&&acquired.has(e.to))continue;
        const gives=grant(e,law).filter(k=>missing.includes(k));
        capacity=Math.max(capacity,gives.length);
        for(const key of gives)available.add(key);
        seen.add(e.to);
      }
    }
    const stranded=!edit&&(goal!=null&&!seen.has(goal)||missing.some(k=>!available.has(k)));
    const acquisition=missing.length?Math.ceil(missing.length/(edit?Math.max(1,missing.length):capacity)):0;
    const finish=toGoal?.[s.at]??0;
    return {lower:stranded?Infinity:Math.max(acquisition,finish),missing:missing.length,capacity,stranded};
  }
  return {initial,key,done,advance,options,bound,law};
}
export function planJourney(world,{state=world.initial,remaining=64,limit=2048,
    funds=Infinity,reserve=0,checkCuts=true}={}){
  if(!Number.isSafeInteger(remaining)||remaining<0||!Number.isSafeInteger(limit)||limit<1||
    reserve<0||Number.isNaN(funds))throw Error('Invalid journey budget');
  const first=world.bound(state),result={...first,expanded:0,cut:false,eliminated:0};
  if(first.lower>remaining||state.paid+reserve>funds)return result;
  if(world.done(state))return {...result,path:[],cost:0};
  const candidate=costGoal(world.done,{risk:1});
  const actions=s=>world.options(s).map(command=>({command,project:()=>{
    const r=world.advance(s,command);
    if(!r||r.state.paid+reserve>funds)return;
    if(checkCuts&&world.law.visits==='fresh'&&world.bound(r.state).stranded){result.eliminated++;return}
    return {state:r.state,risk:r.charge};
  }}));
  const run=alternatives(state,actions,[candidate],{identify:world.key,
    dominates:(a,b)=>a.cost<=b.cost&&a.risk<=b.risk,remaining,limit,estimate:()=>0,complete:world.done});
  const best=run.paths[0]?.path;
  return {...result,expanded:run.expanded,cut:run.cut,...best&&{
    path:best.map(t=>t.command),cost:best.at(-1).edge.state.paid-state.paid}};
}

// A word can be repeated conditionally. Its enabling transitions are
// recomputed at each exit, not inferred from the first successful copy.
export function blocks(world,word,connectors,{state=world.initial,remaining=64,limit=128}={}){
  if(!word.length||!Number.isSafeInteger(remaining)||remaining<0)return;
  const path=[],starts=[],links=[];
  const run=(s,sequence)=>{
    const parts=[];
    for(const step of sequence){
      const row=world.options(s).filter(e=>e.factor===step);
      if(row.length!==1)return;
      parts.push(row[0]);s=world.advance(s,row[0]).state;
    }
    return {parts,s};
  };
  const seen=new Set();
  for(let i=0;i<limit&&path.length<remaining;i++){
    if(seen.has(world.key(state)))return;
    seen.add(world.key(state));
    const choices=i?[[],...connectors]:[[]];
    let made=false;
    for(const link of choices){
      if(path.length+link.length+word.length>remaining)continue;
      const r=run(state,link);
      if(!r)continue;
      const next=run(r.s,word);
      if(!next||seen.has(world.key(next.s))&&!world.done(next.s))continue;
      starts.push(r.s.at);links.push(link);
      path.push(...r.parts,...next.parts);state=next.s;made=true;break;
    }
    if(!made)return;
    if(world.done(state))return {path,starts,links,state};
  }
}
