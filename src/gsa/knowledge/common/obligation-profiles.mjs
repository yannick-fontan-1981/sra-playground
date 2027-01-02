// Projections are conditional possibilities. A supported connection
// establishes that an operation is available under the supplied premises.
// It never proves that a future movement or a transfer will take place.
import {immutable} from './knowledge.mjs';
import {indexServices,seek} from './service-properties.mjs';

function port(kind,phase='rest'){
  const unit=kind==='clearance'?'cell':kind==='capacity'?'role':'site';
  return {kind,phase,unit,space:'episode@'+unit,type:'feasibility',
    meaning:'admissible',select:'whole'};
}
const finished=port('occupancy'),attribute=port('capacity'),space=port('clearance','crossing');
const specs=[
  ['receive',finished,[attribute,space],['vacancies','places'],4,
    'accommodate distinct roles','simultaneous admission','unfilled after rest','test joint arrival'],
  ['carry',attribute,[],['sufficient-capacity'],1,
    'retain attribute','identity','changed on arrival','compare before and after transit'],
  ['replace',attribute,[],['transmission','matching-medium'],2,
    'acquire in transit','admissibility after departure','temporary overlay','read beyond the contact'],
  ['overlay',port('capacity','crossing'),[],['matching-medium'],1,
    'assume only at contact','admissibility while present','departure','read on both sides'],
  ['stationary',space,[],['stable-footprint'],1,
    'occupancy invariant','same free sites','displaced mark','compare before and after event'],
  ['evolving',space,[],['temporal-coupling','motion-cue'],2,
    'advance at event','one update per impulse','different period','observe without actor displacement']
];

export function profiles({inherited=false}={}){
  const inheritedGuarantees=['same episode','no change of unit','unique role assignment'];
  return specs.map(([id,effect,requires,assumptions,effort,operation,protects,threat,probe])=>{
    const root=id==='receive';
    const parent=effect.kind==='capacity'?'transfer an attribute':
      effect.kind==='clearance'?'project a possible occupancy':'cover requested obligations';
    return immutable({id,parent,subject:'current-role-set',effect:inherited&&!root?
      {...effect,meaning:'unspecialized'}:effect,requires,assumptions:inherited&&!root?[]:assumptions,
      inherits:{guarantees:inheritedGuarantees,unit:effect.unit,roles:['carrier','site']},
      precise:inherited&&!root?[]:[{operation,phase:effect.phase}],
      adds:inherited&&!root?[]:assumptions,invalidates:['new observations','changed role set',threat],
      horizon:'current episode until revised',authority:'projection only',
      hints:inherited&&!root?[]:[operation],protects:[...inheritedGuarantees,protects],threatens:[threat],
      conversion:'identity only',order:'satisfy upstream conditions first, then verify observation',
      complementary:requires,substitutes:'another producer preserving required phase, premises and unit',
      exceptions:[threat],contrast:probe,price:{order:effort,charge:'common search and tests'},
      risk:'model refutation'});
  });
}

// Only requirements enter the recursion. A price ranks eligible proposals,
// it cannot turn an unobserved or contradictory premise into a guarantee.
// With a limited supply of branches, index the explicit reasons a
// connection is already impossible. Open a real inquiry only for rows
// still in scope. Never skip an unknown guard, a conversion or a rival
// on the strength of a guess. Keep the rest pending until a proof fails.
export function assemble(index,request,context,cost,g,policy={}){
  const selected=[],queries=[],pending=new Set();
  const lazy=policy.deferred;
  function find(need){
    const key=[need.kind,need.space,need.phase,need.meaning].join('/');
    if(pending.has(key)||!g.spend('inspected'))return;
    const record={need,complete:true,offers:[]};
    queries.push(record);
    const groups=[];
    if(lazy){
      const all=index.candidates(need);
      record.disqualified=[];
      const n=all.length;
      if(!g.spend('comparisons',n*(1+n)+all.reduce((k,t)=>k+t.assumptions.length,0))){
        record.complete=false;
        return;
      }
      const ready=all.filter(t=>{
        const phase=t.effect.phase!==need.phase;
        const negative=t.assumptions.find(a=>context[a]==='contradicted');
        if(policy.noScreen||!phase&&!negative)return true;
        record.disqualified.push({source:t.id,reason:phase?'phase':'contradicted',...!phase&&{guard:negative}});
        return false;
      }).sort((a,b)=>a.price.order-b.price.order);
      record.unopened=ready.length;
      if(policy.noDelay)groups.push(ready);
      else for(const t of ready)groups.push([t]);
    }else groups.push(null);
    pending.add(key);
    for(const group of groups){
      const subset=group?{...index,candidates:()=>group}:index;
      const r=seek(subset,{need,context},cost);
      if(lazy)record.unopened-=group.length;
      record.offers.push(...r.offers.map(t=>({
        source:t.producer,state:t.state,exception:t.exception,premises:t.premises
      })));
      if(!r.complete||!g.spend('links',r.offers.length+1)){
        record.complete=false;
        pending.delete(key);
        return;
      }
      const eligible=r.supported.map(q=>index.claim(q.producer)).sort((a,b)=>a.price.order-b.price.order);
      for(const v of eligible){
        const before=selected.length;
        if(v.requires.every(find)){
          selected.push(v.id);
          pending.delete(key);
          return true;
        }
        selected.length=before;
      }
    }
    pending.delete(key);
    return false;
  }
  const supported=!!find(request);
  return {supported,selected:supported?selected:[],queries};
}

export function attributeBalance(x,g){
  if(!g.spend('comparisons',x.seats.size+x.state.roles.length+2*x.change.size))return;
  const count=new Map();
  let free=0;
  for(const t of x.seats.values())if(t.type===null)free++;
  else count.set(t.type,(count.get(t.type)??0)+1);
  let lacking=0;
  for(const t of x.state.roles){
    const n=count.get(t.type)??0;
    if(n)count.set(t.type,n-1);
    else lacking++;
  }
  const short=Math.max(0,lacking-free);
  const relevant=[...new Set(x.change.values())].filter(c=>count.has(c));
  // Relax accessibility here. A medium can be encountered more than
  // once. The path itself must still project every crossing in order.
  const possible=relevant.reduce((n,c)=>n+count.get(c),0);
  return {short,possible,relevant};
}

export function forecastServices(x,granted,ctx,g,settings={}){
  const balance=attributeBalance(x,g);
  if(!balance)return;
  const cue=x.state.obstructions.some(q=>q.dx||q.dy);
  const facts={vacancies:x.seats.size>0,places:x.seats.size>=x.state.roles.length,
    'sufficient-capacity':balance.short===0,
    'matching-medium':balance.relevant.length>0&&balance.possible>=balance.short,
    transmission:granted.transmit,'motion-cue':cue,'temporal-coupling':granted.drift,
    'stable-footprint':!cue||!granted.drift};
  const context=Object.fromEntries(Object.entries(facts).map(([k,v])=>[k,v?'established':'contradicted']));
  // "stable" in this vocabulary is the available *projection*, by
  // default if no temporal coupling has been offered. It is falsifiable.
  if(!g.spend('formed',Object.keys(context).length+specs.length))return;
  const candidates=profiles({inherited:settings.inheritedProjection});
  if(settings.reverseProfiles)candidates.reverse();
  const pool=indexServices(candidates,ctx.cost);
  if(!pool.index)return;
  const plan=assemble(pool.index,finished,context,ctx.cost,g);
  if(settings.withholdProjection){
    plan.suppressed=plan.selected;
    plan.selected=[];
    plan.supported=false;
  }
  return {...plan,request:finished,context,balance,indexWork:pool.work};
}
