// Future use of a presently missing transition needs an explanation.
// Observations, analogical extensions and projected changes have separate
// witnesses. Nothing here chooses an action or consults a chosen plan.
import {anchors,anticipateParts,verifyParts} from './projected-parts.mjs';
import {renewRoutes} from './distributed-contact.mjs';
import {offers} from '../atlas/address-space.mjs';
import {canonical} from './knowledge.mjs';

const distinct=a=>[...new Set(a)].sort((a,b)=>a-b);
const key=(a,b)=>a+'>'+b;
const minus=(a,b)=>a.filter(t=>!b.includes(t));
const intersects=(a,b)=>a.some(t=>b.includes(t));
const sum=(a,f)=>a.reduce((n,t)=>n+f(t),0);
const area=([a,b,u,v])=>(u-a+1)*(v-b+1);
const ordinary=(field,k)=>k===field.base||k===field.condition.tone;

// A compound mark is a candidate cause when it contains a distinctive
// part of each of two competing appearances. The signature is invariant
// to a bijection of pigments. It is not a proof of function.
export function families(field,cost){
  const {points,start,goals}=field;
  if(field.base==null||field.condition.tone==null||field.base===field.condition.tone)return [];
  if(!cost.assess(0,sum(points,p=>p.tones.length+1)))return [];
  const groups=new Map();
  for(const [i,t]of points.entries()){
    if(i===start||goals.includes(i))continue;
    const colors=distinct(t.tones.filter(k=>!ordinary(field,k)));
    if(!colors.length)continue;
    const surface=t.tones.some(k=>ordinary(field,k));
    const id=canonical([surface,colors]);
    if(!groups.has(id))groups.set(id,{surface,colors,sites:[]});
    groups.get(id).sites.push(i);
  }
  return [...groups.values()];
}

export function bind(groups,cost){
  if(!groups.some(g=>!g.surface&&g.sites.length>1))return [];
  const possibilities=[];
  for(const a of groups){
    if(a.surface||a.sites.length<2)continue;
    for(const b of groups){
      if(!b.surface||b.sites.length<2)continue;
      if(!cost.assess(0,2*a.colors.length*b.colors.length))return [];
      const left=minus(a.colors,b.colors),right=minus(b.colors,a.colors);
      if(!left.length||!right.length)continue;
      const handles=[];
      for(const c of groups){
        if(c===a||c===b)continue;
        if(!cost.assess(0,c.colors.length*(left.length+right.length)))return [];
        if(intersects(c.colors,left)&&intersects(c.colors,right))handles.push(...c.sites);
      }
      if(handles.length){
        if(cost.available<5||!cost.assess(1,handles.length))return [];
        possibilities.push({closed:a.sites,opened:b.sites,controls:distinct(handles)});
      }
    }
  }
  return possibilities;
}

function witness(scene,x,sites,hidden,cost){
  const {field}=x;
  const seen=sites.filter(i=>!hidden.includes(i));
  if(!seen.length||!cost.assess(0,sum(seen,i=>area(field.points[i].bbox))))return null;
  const values=new Set();
  for(const i of seen){
    const [a,b,u,v]=field.points[i].bbox;
    let visible=false;
    for(let y=b;y<=v;y++)for(let z=a;z<=u;z++){
      if(ordinary(field,scene.rows[y][z]))visible=true;
    }
    values.add(visible);
  }
  return values.size===1?[...values][0]:null;
}

// This is a falsifiable proposal. A terminal credit with no board
// cannot corroborate it. Failure need not invalidate the movement.
export function reviewShift(expected,seen){
  if(seen.some((v,i)=>v!==null&&v!==expected[i]))return 'contradicted';
  if(seen.includes(null))return 'unmeasured';
  return 'confirmed';
}

// A cause that lies behind the very obstacle it is meant to release
// needs another cause first. Preserve it as a rival rather than declaring
// it false. All bindings of the same closed set share one connectivity test.
// A search proves the full set of reachable vertices in this *assumed*
// graph. It proves neither a physical law nor a command. A second origin
// can share this result iff it can also get back to a certified origin.
// Refuse to use the result after a change of any effective outgoing edge.
const usable=(x,i,list,blocked)=>list.filter(e=>!e.barrier&&!blocked.has(e.to)&&
  !x.forbidden.get(i)?.has(e.to)).map(e=>e.to);
function checkRegion(x,blocked,proof,cost){
  if(!proof||!proof.reached.has(x.where))return false;
  for(const [i,row]of proof.rows){
    const list=x.field.edges[i];
    if(!list)return false;
    if(!cost.assess(0,list.length+row.length+1))return null;
    const now=usable(x,i,list,blocked);
    if(now.length!==row.length||row.some((k,j)=>k!==now[j]))return false;
  }
  const here=proof.rows.get(x.where);
  if(!cost.assess(0,here.length))return null;
  return x.where===proof.at||here.includes(proof.at);
}
export function reachableCauses(x,possibilities,cost,certificates){
  const {field,where}=x;
  const considered=[];
  const live=[];
  const stats=certificates?{reuse:{hits:0,fresh:0,invalidated:0}}:{};
  const limit=()=>({status:'limited',considered,...stats});
  for(const [key,same]of Map.groupBy(possibilities,a=>canonical(a.closed))){
    const blocked=new Set(same[0].closed);
    const saved=certificates?.get(key);
    const reusable=checkRegion(x,blocked,saved,cost);
    if(reusable===null)return limit();
    let reached;
    if(reusable){
      reached=saved.reached;
      saved.at=where;
      stats.reuse.hits++;
    }else{
      if(saved){
        certificates.delete(key);
        stats.reuse.invalidated++;
      }
      if(cost.available<3||!cost.budget.walks||!cost.open())return limit();
      cost.budget.walks--;
      reached=new Set([where]);
      const rows=certificates&&new Map();
      for(const i of reached){
        const list=field.edges[i];
        if(!cost.budget.search||!cost.assess(0,list.length))return limit();
        cost.budget.search--;
        const adj=usable(x,i,list,blocked);
        for(const j of adj)reached.add(j);
        rows?.set(i,adj);
      }
      // A truncated exploration must never turn into negative evidence.
      if(certificates){
        certificates.set(key,{at:where,reached,rows});
        stats.reuse.fresh++;
      }
    }
    for(const rule of same){
      if(!cost.assess(0,rule.controls.length))return limit();
      const available=rule.controls.filter(j=>j!==where&&reached.has(j));
      considered.push({rule,available,count:reached.size});
      if(available.length)live.push(rule);
    }
  }
  return {status:live.length===1?'one':live.length?'several':'deferred',
    considered,...stats,...live.length===1&&{active:live[0]}};
}

// Missing now is a fact about one directed offer. Having seen this
// site offered, occupied and subsequently vacated defeats extrapolation
// from this absence to the entire class. A joint change can still have
// independent evidence. Do not erase the actual missing edge.
export function lossScope(memory,spent,missing,now,cost){
  if(!cost.assess(0,missing.length+now.length))return;
  const current=new Set(now);
  const local=missing.filter(i=>spent.has(i)&&memory.has(i)&&!current.has(i));
  for(const i of now)memory.add(i);
  return local;
}
function refresh(x,scene,cost){
  const m=x.availability;
  if(!m)return;
  const now=offers(scene,x.field,x.where);
  const neighbors=x.field.edges[x.where].filter(e=>!e.barrier).map(e=>e.to);
  const waiting=minus(neighbors,now);
  if(!cost.assess(0,neighbors.length*(now.length+1))){delete x.access;return}
  if(m.temporary)m.absent.clear();
  for(const j of now)m.absent.delete(key(x.where,j));
  for(const j of waiting)m.absent.set(key(x.where,j),[x.where,j]);
  const samples=[...m.absent.values()];
  const missing=distinct(samples.map(t=>t[1]));
  const local=m.offers&&lossScope(m.offers,x.spent,missing,now,cost);
  // An unpriced extension is not evidence of a common state.
  const eligibleMissing=local?minus(missing,local):m.offers?[]:missing;
  const observed=m.active;
  if(!observed&&!m.refuted){
    const eligible=m.bindings.filter(a=>intersects(a.closed,eligibleMissing)||m.anticipate);
    if(eligible.length===1)m.active=eligible[0];
    else if(eligible.length>1&&m.feasible){
      const results=reachableCauses(x,eligible,cost,m.certificates);
      const {active,...diagnostic}=results;
      m.origin=diagnostic;
      if(active)m.active=active;
    }
  }
  let law=m.active;
  if(law&&intersects(law.closed,now)){
    // Positive reachability wins over a projected class prohibition.
    m.active=law=null;
    m.refuted='an-announced-member-is-open';
  }
  let closed=[],opened=[],controls=[];
  if(law){
    closed=law.closed;opened=law.opened;controls=law.controls;
  }else if(m.group&&!m.refuted){
    const candidates=m.groups.filter(g=>intersects(g.sites,eligibleMissing)&&!intersects(g.sites,now));
    closed=candidates.flatMap(t=>t.sites);
  }
  if(m.monitor||!samples.length&&!closed.length){delete x.access;return}
  if(!m.reopen)controls=[];
  // Suppress redundant single-edge exclusions within a reversible class.
  // They cease to be applicable as soon as its observed state changes.
  const bans=samples.filter(t=>!closed.includes(t[1]));
  x.access={bans,closed,opened,controls,observed:samples,confirmations:m.confirmations,
    ...m.origin&&{origin:m.origin},...local?.length&&{local},
    status:law?m.confirmations?'corroborated':'supposed':m.refuted?'revised':'local'};
}

export function install(x,scene,cost,options){
  const {field}=x;
  if(options.distributed)x.distributed={bind:options.bind,inverse:options.inverse,observe:options.observe,cover:options.cover};
  if(options.parts){
    x.parts=anchors(x,scene,cost);
    x.selective=options.selective;
  }
  if(field.condition.tone==null)return;
  const groups=families(field,cost);
  x.availability={groups,bindings:options.infer?bind(groups,cost):[],absent:new Map(),
    confirmations:0,...options,...options.scoped&&{offers:new Set()},...options.regions&&{certificates:new Map()}};
  refresh(x,scene,cost);
}

// A single transparent contact. Record a forecast of remote changes
// BEFORE seeing their values. Also run when another controller acts.
function expect(x,scene,command,cost,ordinary){
  const parts=anticipateParts(x,scene,command,cost);
  let receipt=ordinary(x,scene,command,cost,parts);
  if(parts&&receipt)receipt={...receipt,parts,view:{...receipt.view,parts:parts.view}};
  const law=x.availability?.active;
  if(!receipt||!law)return receipt;
  const changed=law.controls.includes(receipt.facts.target);
  if(cost.available<2||!cost.assess(1,law.controls.length))return receipt;
  const shift={affected:[law.closed,law.opened],expected:[changed,!changed],
    alternate:[!changed,changed],intervention:changed};
  return {...receipt,shift,view:{...receipt.view,shift}};
}
function revise(x,before,after,receipt,cost,ordinary){
  const test=receipt.parts&&verifyParts(receipt.parts,after,cost);
  const parts=test&&{...test,claims:receipt.parts.claims};
  const from=x.where,out=ordinary(x,before,after,receipt,cost,parts),m=x.availability;
  if(test)out.material=test.checks;
  // After an actual merge the next departure also needs the part.
  if(x.selective)x.recovering=out.continuity==='predicted-material';
  if(x.distributed&&!out.stop)renewRoutes(x,after,cost);
  if(!m||out.stop)return out;
  const f=receipt.shift;
  if(f&&out.status==='confirmed'){
    const seen=f.affected.map(t=>witness(after,x,t,[from,x.where],cost));
    const status=reviewShift(f.expected,seen);
    out.access={status,seen,intervention:f.intervention};
    if(status==='confirmed'&&f.intervention){
      const a=m.active;
      m.active={closed:a.opened,opened:a.closed,controls:a.controls};
      m.confirmations++;
      for(const [id,[,to]]of m.absent)if(a.closed.includes(to))m.absent.delete(id);
    }
    if(status==='contradicted'||status==='unmeasured'&&f.intervention){
      m.active=null;
      m.refuted=status==='contradicted'?'unsupported-transition':'unmeasured-change';
    }
  }else if(!f&&m.active&&m.active.controls.includes(x.where)){
    m.active=null;m.refuted='unpriced-forecast';
  }
  refresh(x,after,cost);
  return out;
}

export function availability(options){
  return {activate(state,menu,cost){
    const x=state.available.get('contact');
    if(x)install(x,state.scene,cost,options);
  },measurements:{contact:[expect,revise]}};
}
