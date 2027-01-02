// Unit services. A citation is an address, not necessarily a new origin.
// Each window is a single epoch. No partial releases inside an epoch.
import {match,reserve} from '../../exclusive-resources.ts';
import {retrieve,needs} from './situated-profiles.mjs';
import {generation} from './generation.mjs';

const named='established';
const context={'named-roles':named,'same-scope':named,'dated-roles':named,
  'role-relation':named,'complete-roles':named,'named-origins':named};

function binding(frame,g,options,lookup){
  const {duties,offers,rights}=frame;
  const origins=lookup.required.includes(needs.independence.kind)&&!options.uniform;
  const dated=lookup.required.includes(needs.occupancy.kind)&&!options.permanent;
  const relational=lookup.required.includes(needs.incidence.kind);
  const slots=new Map(),keys=[],yes=[],maybe=[],requests=[],exclusions={};
  const order=offers.map((_,i)=>i);
  if(options.reverseOffers)order.reverse();
  for(const [i,d]of duties.entries()){
    const sure=new Map(),upper=new Map();
    for(const j of order){
      const offer=offers[j];
      if(!g.spend('inspected',5+offer.causes.length*duties.length+offer.links.length*7))return;
      const service=offer.links.filter(t=>t.effect===d.effect&&t.to===d.to&&t.scope===d.scope);
      const live=service.filter(t=>t.before<=d.at&&d.at<=t.until);
      const warranted=live.some(t=>t.observed===true),denied=live.some(t=>t.observed===false);
      const invalid=!service.length?'other-service':!live.length?'out-of-window':
        offer.causes.some(c=>duties.some(x=>x.id===c))?'not-grounded':
        denied&&!warranted?'refuted':null;
      if(invalid){exclusions[invalid]=(exclusions[invalid]??0)+1;continue}
      const key=JSON.stringify([origins?offer.origin:offer.id,
        !relational||options.exclusive?null:rights==='shared'?i:
          rights==='released'&&dated?d.at:null]);
      if(!slots.has(key)){slots.set(key,slots.size);keys.push(JSON.parse(key))}
      const k=slots.get(key);
      if(!upper.has(k))upper.set(k,j);
      if(warranted&&!denied){if(!sure.has(k))sure.set(k,j)}
      else requests.push({duty:i,offer:j,slot:k});
    }
    yes.push(sure);maybe.push(upper);
  }
  return {yes,maybe,keys,origins,dated,relational,requests,exclusions};
}

// Pay a conservative polynomial bound before invoking an uninstrumented
// augmenting-path kernel, including validation, witness and residual scans.
function allocate(rows,size,g,how,metrics){
  const edges=rows.reduce((s,r)=>s+r.length,0);
  const bound=2+(rows.length+5)*(edges+size+rows.length);
  if(!g.spend('constraints',bound,1))return;
  metrics.calls++;metrics.debits+=bound;
  return how==='reserve'?reserve(rows,size):match(rows,size);
}

function candidates(maps,used,g){
  if(!g.spend('links',1+maps.reduce((s,v)=>s+1+v.size,0)))return;
  return maps.map(m=>[...m.keys()].filter(j=>!used.has(j)));
}
function residual(rows,j,size,g,metrics){
  if(!g.spend('comparisons',1+rows.reduce((s,r)=>s+r.length,0)))return;
  const rest=rows.slice(1).map(r=>r.filter(k=>k!==j));
  const result=allocate(rest,size,g,'matching',metrics);
  if(!result)return;
  return result.size===rest.length;
}

// This is a proposal to spend effort. The service checks the public
// obligations again before it releases anything, even for a greedy plan.
export function proposeServices(frame,cost,options={}){
  const g=generation(cost,'support-commitment');
  const {duties,offers,rights}=frame;
  const work={calls:0,debits:0,tested:0};
  const out={orders:[],work,allocation:g.stats};
  const end=(status,reason)=>({...out,status,reason});
  const cut=()=>end('unknown','budget');
  if(!g.spend('inspected',1+duties.length+offers.length))return cut();
  if(!frame.complete||!['shared','released','single'].includes(rights)||
    !duties.length||duties.length>12||offers.length>128||
    new Set(duties.map(d=>d.id)).size!==duties.length||
    new Set(offers.map(o=>o.id)).size!==offers.length||
    duties.some(d=>d.units!==1||!Number.isSafeInteger(d.at))||
    offers.some(o=>o.origin==null||o.capacity!==1))
    return end('unknown','domain');
  const lookup=options.guided?{complete:true,required:[
    needs.incidence.kind,needs.occupancy.kind,needs.independence.kind]}:
    retrieve({need:needs.available},context,cost,options);
  if(!lookup.complete)return cut();
  out.lookup={requirements:lookup.required,selected:lookup.maximum?.map(x=>x.id),
    inspected:lookup.inquiry?.offers.length};
  const domain=binding(frame,g,options,lookup);
  if(!domain)return cut();
  const {yes,maybe,keys,requests}=domain;
  const size=keys.length,used=new Set();
  const upper=candidates(maybe,used,g),lower=candidates(yes,used,g);
  if(!upper||!lower)return cut();
  out.graph={upper,lower,keys,excluded:domain.exclusions,requests,
    origins:domain.origins,dated:domain.dated};
  out.simple={presence:offers.length>0,count:offers.length>=duties.length,
    individual:lower.every(x=>x.length>0)};
  const algorithm=options.procedure??'reserve';
  const consult=algorithm!=='first';
  let answer,diagnostic;
  if(consult){
    const how=algorithm==='reserve'?'reserve':'matching';
    answer=allocate(lower,size,g,how,work);
    if(!answer)return cut();
    if(answer.size!==yes.length){
      const bound=upper.some((r,i)=>lower[i].length!==r.length)?
        allocate(upper,size,g,'matching',work):answer;
      if(!bound)return cut();
      if(bound.size<yes.length){
        const {rows,slots}=bound.witness();
        diagnostic={status:'shortage',proof:{rows,slots,deficit:rows.length-slots.length}};
      }else{
        const missing=new Set(answer.witness().rows);
        diagnostic={status:'observe',missing:requests.filter(
          t=>missing.has(t.duty)&&!yes[t.duty].has(t.slot))};
      }
      out.diagnostic=diagnostic;
      if(!options.silent)return end(diagnostic.status,'supply');
    }
  }
  out.considered=[];
  for(let i=0;i<yes.length;i++){
    const guarded=consult&&!diagnostic&&algorithm!=='joint';
    const rows=i&&guarded?candidates(yes.slice(i),used,g):lower.slice(i);
    if(!rows)return cut();
    const current=guarded&&algorithm==='reserve'&&i?
      allocate(rows,size,g,'reserve',work):answer;
    if(guarded&&!current)return cut();
    let first,preferred;
    for(const j of rows[0]){
      if(!g.spend('comparisons',2))return cut();
      if(used.has(j))continue;
      first??=j;
      // The hypothetical residual must never introduce an ineligible edge.
      const admitted=!consult||!!diagnostic?true:algorithm==='joint'?
        current.slotOf[i]===j:algorithm==='direct'?
        residual(rows,j,size,g,work):current.allowed(0,j);
      if(admitted===undefined)return cut();
      if(consult&&!diagnostic)work.tested++;
      out.considered.push({duty:i,slot:j,offer:yes[i].get(j),admitted});
      if(admitted){preferred=j;break}
    }
    const chosen=options.silent?first:preferred;
    if(chosen==null)return end('incomplete','no-current-service');
    if(!g.spend('formed',3,1))return cut();
    used.add(chosen);
    out.orders.push({duty:i,offer:yes[i].get(chosen)});
    // A paid withdrawal follows the same prefix up to its first
    // disagreement. Only the local rule has authority from then on.
    if(options.silent&&first!==preferred)diagnostic={status:'withdrawn'};
  }
  return end('offered','candidate');
}
