// Experimental consumer in an isolated room. Only the need, stock,
// previous receipts and current instruments cross the boundary. Service
// names and antecedents are internal. The fact that a conditional offer
// requires a valid receipt is supplied. Its proof is not.
import {generation} from './generation.mjs';
import {profile,indexServices,seek} from './service-properties.mjs';
import {resolveEffects} from './effect-methods.mjs';
import {realize} from './realize-services.mjs';
import {recall} from './induce-services.mjs';
import {provenance,representations,restrictions} from './support-channels.mjs';

const natural=n=>Number.isSafeInteger(n)&&n>=0;
const type=f=>f.kind;
const name=f=>f.type;
const role=q=>({type:type(q),role:name(q)});
const analog=(method,effect,requires=[],price=1,value=null)=>({
  id:method,effect,requires,assumptions:[],exceptions:[],price,value
});
const leaf=(kind,type)=>({kind,type,meaning:'received',space:'here',phase:'current',select:'whole'});
const op=p=>({
  output:type(p.effect),roles:[name(p.effect)],
  *offer(fact,meter){
    if(!meter.spend('inspected',p.requires.length+1))return;
    yield {requires:p.requires.map(role),observation:p.id,estimate:p.price??1};
  }
});

// Distinct prior contracts may become equivalent here. A common
// witness suffices for a relay. This implication may be revoked when
// the population changes. Never resolve a tie by insertion order.
export function equivalentHere(terms,population){
  if(!terms?.length)return;
  if(terms.length===1)return {law:terms[0],why:'unique'};
  const a=terms[0];
  if(!a.handover||!terms.every(t=>t.interval===a.interval&&t.identity===a.identity&&t.strength===a.strength))return;
  const anchored=a.identity==='initial';
  const majority=(a.strength==='joint'?4:2)>population;
  if(!anchored&&!majority)return;
  const law=terms.find(t=>t.handover==='open')??a;
  return {law,why:anchored?'same-original':'attendees-must-overlap'};
}

function declaration(family,bindings,options){
  const p=profile(family,bindings.law,{inherited:!!options.inherited});
  if(!options.direct)return p;
  // Direct control. Same implications expressed as ordinary local
  // conditions with neither the index nor the proof search.
  const t=p.terms;
  const needs=[];
  if(t.count==='origins'||t.sharing==='single')needs.push(leaf('origins','classes'));
  if(t.identity==='initial')needs.push(leaf('initial-role','identity'));
  if(t.handover==='delegated')needs.push(leaf('authorization','arcs'));
  return {...p,requires:[...p.requires.filter(r=>p.inherits.roles.includes(r.kind)),...needs]};
}

function readings(claim,ready){
  const flags=Object.fromEntries(claim.invariant.map(k=>[k,'established']));
  for(const t of claim.precise){
    if(t.uses.every(v=>ready.has(v)))flags[t.condition]='established';
  }
  return flags;
}

export function compose(memory,task,cost,options={}){
  const g=generation(cost,'compose-conditions');
  const trace={work:g.stats,learned:[],queried:[],withheld:[],published:[],order:[]};
  const decline=reason=>({state:'unknown',reason,trace});
  const {offers,need,budget,hold}=task;
  const facts=recall(memory);
  if(!Array.isArray(offers)||!offers.length||offers.length>16||!Array.isArray(need)||!need.length||need.length>8||
    !natural(budget)||!offers.every(a=>Array.isArray(a)&&a.length<=64&&a.every(k=>natural(k)&&k<need.length))||
    !need.every(natural))return decline('invalid-stock');
  if(hold&&(!Array.isArray(hold.affected)||!hold.affected.length||hold.affected.length>offers.length||
    !hold.affected.every(k=>natural(k)&&k<offers.length)))return decline('unbound-carrier');
  if(!g.spend('links',offers.length*3+need.length+Object.values(facts).flat().length*5))return decline('budget');
  const library=[];
  for(const [key,values]of Object.entries(facts)){
    const selection=equivalentHere(values,hold?.people);
    if(!selection)continue;
    const claim=declaration(key,selection,options);
    library.push(claim);
    trace.learned.push({key,distinct:values.length,why:selection.why,id:claim.id});
  }
  // Derive the service roles from observed kinds. Do not require an
  // observed receipt to use a particular candidate in the catalogue.
  const root=library.find(t=>t.effect.type==='plans');
  const warrant=library.find(t=>t.effect.type==='truth');
  if(!root)return decline('open-count');
  if(hold&&!warrant)return decline('open-time');
  const channels=provenance(offers.length,options.trustLabels&&task.labels?
    {stamps:task.labels}:task,g);
  if(channels.stop)return decline(channels.stop);
  const assembly=[root];
  const raw=new Set(['requirements','allowance','window']);
  const outlet=(claim,key)=>claim.requires.find(t=>t.kind===key);
  const sources=[];
  const inspected=new Set();
  function add(key,claim,items){
    const port=outlet(claim,key);
    if(!port)return;
    for(const provider of items.proposals){
      sources.push(analog(provider.method,port,[],provider.price,provider.value));
      if(provider.certificate)trace.certificate=provider.certificate;
    }
    trace.withheld.push(...items.declined);
    if(items.proposals.length)inspected.add(key);
  }
  add('origins',root,channels);
  if(hold){
    const rights=restrictions(warrant,options);
    trace.used=rights;
    const providers=representations(hold,rights,g,options);
    if(providers.stop)return decline(providers.stop);
    add('observed-bearers',warrant,providers);
    for(const [key,known]of [['initial-role',natural(hold.original)],['authorization',Array.isArray(hold.authority)]])
      if(known){raw.add(key);inspected.add(key)}
    assembly.push(warrant);
  }
  // This is a generic conditional release. A positive predicate
  // unlocks the guarded contributions. It has no authority to choose
  // the destination of any contribution.
  const transfer=analog('eligible',outlet(root,'incidences'),hold?[warrant.effect]:[]);
  const providers=assembly.concat(transfer,sources);
  if(options.reverse)providers.reverse();
  const conditions=Object.assign({},...assembly.map(c=>readings(c,inspected)));
  // A connection is a warrant to calculate. The actual availability
  // of a conditional input stays unsettled until its premise returns.
  if(hold)delete conditions['known-availability'];
  if(!g.spend('links',providers.length*5))return decline('budget');
  trace.published=providers.map(v=>({id:v.id,result:v.effect.kind,inputs:v.requires.map(type)}));
  let chosen;
  if(options.direct){
    chosen=assembly.concat(transfer);
    for(const k of ['origins','observed-bearers']){
      const linked=sources.filter(t=>t.effect.kind===k).sort((a,b)=>a.price-b.price);
      if(linked.length)chosen.push(linked[0]);
    }
    if(assembly.some(t=>t.requires.some(k=>!raw.has(type(k))&&
      !chosen.some(s=>type(s.effect)===type(k)))))return decline('unavailable-input');
  }else{
    const {index}=indexServices(providers,cost);
    if(!index)return decline('budget');
    for(const c of assembly){
      const result=seek(index,{need:c.effect,context:conditions},cost);
      trace.queried.push(...result.offers);
      if(!result.complete)return decline('budget');
      const pending=hold&&c===root&&result.offers.some(t=>t.state==='conditional'&&
        t.premises.every(v=>v.state==='established'||v.key==='known-availability'));
      if(!pending&&!result.supported.length)return decline('unsupported-guard');
    }
    if(hold){
      const reverse=seek(index,{ability:warrant.id,context:conditions},cost);
      trace.reverse=reverse.offers;
      if(!reverse.complete)return decline('budget');
      if(!reverse.supported.some(t=>t.consumer===transfer.id))return decline('invalid-link');
    }
    const path=resolveEffects({goal:role(root.effect),providers:providers.map(op),
      evident:f=>raw.has(f.type),capacity:budget,remaining:1,cost,reverse:options.reverse});
    trace.reason=path.proof.stop??null;
    trace.requests=path.proof.queries.map(t=>[t.fact.type,t.typed,t.feasible]);
    if(!path.selected)return decline(path.proof.stop);
    chosen=path.selected.map(t=>index.claim(t.observation));
  }
  trace.selected=chosen.map(t=>t.id);
  if(!g.spend('links',chosen.length+offers.length))return decline('budget');
  const observed=new Map([['requirements',need],['allowance',budget]]);
  if(hold){
    observed.set('initial-role',hold.original);
    observed.set('window',hold.frames?.length??hold.totals?.length);
    if(hold.authority)observed.set('authorization',hold.authority);
  }
  const {order,...result}=realize({task,components:chosen,ports:observed,
    sources:channels.proposals,goal:root.effect,cost,g});
  trace.order=order;
  trace.availability=hold?(result.warrant==='yes'||result.warrant==='no'?'settled':
    result.state==='unknown'?'undetermined':'invariant-under-both'):'unconditional';
  trace.licensed=!!result.plan;
  return {...result,trace};
}
