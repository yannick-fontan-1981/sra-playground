import {Versions} from './versions.mjs';
import {at,key,vector} from './scene.mjs';
import {orbit,shapeOf} from './site-roles.mjs';
import {siteId,contract,permits,transition,rights} from './completion.mjs';

// A command may be addressed to a place shared by several visible carriers.
// Infer membership from public geometry before identifying who responded.
export function addressed(area,form){
  if(!area.byHue||area.cells.length>256)return [];
  const actors=new Map(),offers=[];
  for(const x of area.cells){
    const origin=x.pattern&&form(x);
    if(!origin)continue;
    if(!actors.has(origin))actors.set(origin,[]);
    actors.get(origin).push(x);
  }
  for(const [origin,group] of actors){
    if(group.length<2||group.length>6)continue;
    for(const list of area.byHue.values()){
      if(!list[0]?.contrast||list.length<2||list.length>16||list.some(t=>group.includes(t)))continue;
      for(const id of new Set(group.map(x=>key(shapeOf(vector(x.p,list[0].p)))))){
        const shape=id.split(',').map(Number),rays=orbit(shape);
        const reach=new Map(group.map(x=>[x,rays.map(d=>area.get(at(x.p,d))).filter(Boolean)]));
        const owners=new Map(list.map(t=>[t,group.filter(x=>reach.get(x).includes(t))]));
        if([...owners.values()].some(a=>!a.length))continue;
        const active=group.filter(x=>list.some(t=>owners.get(t).includes(x)));
        if(active.length<2)continue;
        const possible=new Set(active.flatMap(x=>reach.get(x)));
        for(const x of active)offers.push({x,origin,shape,list:list.filter(t=>owners.get(t).includes(x)),
          group,owners,coverage:list.length/possible.size});
        if(offers.length>=12)return offers;
      }
    }
  }
  return offers;
}

export function attribute(h,cell,next,bears){
  if(!next||!h.owners)return;
  const old=new Set(h.group.map(x=>key(x.source)));
  const now=next.cells.filter(x=>bears(x,h.origin));
  const here=new Set(now.map(x=>key(x.source)));
  const missing=h.group.filter(x=>!here.has(key(x.source)));
  const fresh=now.filter(x=>!old.has(key(x.source)));
  const triggered=h.owners.get(cell);
  if(!triggered?.length)return;
  const cue=h.list[0].base,after=next.cells.filter(x=>x.base===cue);
  const support=after.filter(t=>now.some(x=>key(shapeOf(vector(x.p,t.p)))===key(h.shape))).length;
  const common={changed:missing.length,arrivals:fresh.length,offered:after.length,support};
  if(missing.length===1&&fresh.length===1&&triggered.includes(missing[0]))
    return {...common,kind:'single',owner:missing[0].source,arrival:fresh[0].source};
  if(missing.length>1&&missing.length===fresh.length&&missing.some(x=>triggered.includes(x)))
    return {...common,kind:'collective'};
  if(!fresh.length&&!missing.length&&after.length&&!after.some(x=>key(x.source)===key(cell.source)))
    return {...common,kind:'site'};
  return {...common,kind:'ambiguous'};
}

// Keep incompatible receipts apart even when returning to a familiar layout.
// Source, ink, public orientation and configuration are separate bindings.
export function ledger(){
  return {links:new Versions(),changed:new Map(),serial:0,issuers:new Map(),parts:new Map()};
}
const context=(h,cell,mode)=>[mode,h.origin,cell.pattern??null,cell.base??null,cell.label??null,cell.core?.vector??null];
const slot=(x,t)=>[x.source,t.source];
export function situation(h,exchanges){
  const places=a=>a.map(t=>key(t.source)).sort();
  return [h.area.space?.size??null,h.area.space?.step??null,
    exchanges.map(x=>[x.id,places(x.on),places(x.off)]),
    h.reading?.related.map(t=>[t.source,t.label,t.core?.vector??null])??[]];
}
export function noteStep(history,h,cell,mode,actual){
  if(!actual||!history)return;
  const source=h.x,slotKey=slot(source,cell);
  const to=key(actual),id=key(cell.source),direct=to===id;
  const index=key(source.source)+'>'+id;
  if(direct&&!history.changed.has(index))return;
  history.changed.set(index,slotKey);
  return history.links.observe({slot:slotKey,context:context(h,cell,mode),
    ref:++history.serial,visible:true,value:{at:actual,blocked:to===key(source.source)}});
}
export function edgesFor(history,h,mode,laws,relays,changed=0n){
  const conditions=new Map();
  if(!history?.changed.size)return conditions;
  const by=new Map(h.area.cells.map(t=>[key(t.source),t]));
  for(const [index,[from,to]] of history.changed){
    const x=by.get(key(from)),t=by.get(key(to));
    if(!x||!t)continue;
    const seen=history.links.read(slot(x,t),context(h,t,mode));
    if(!seen)continue;
    const target=by.get(key(seen.value.at));
    if(!target)continue;
    const guard=flags=>!(flags&changed);
    const record={target,guard,blocked:seen.value.blocked,versions:seen.versions};
    conditions.set(index,record);
    if(record.blocked)continue;
    const c=contract(laws,siteId(t));
    // A directed local observation supersedes the symmetric guess only here.
    c.effects.push({redirect:siteId(target),origins:[siteId(x)],exclude:changed});
    if(x===h.x){
      if(t!==target)relays.set(t,target);
      else relays.delete(t);
    }
  }
  return conditions;
}

// Distinguish complete simulated access from a credit or a visible indicator.
export function checkAccess(laws,flags,target,indicator,finished){
  const open=permits(flags,laws.get(target));
  return {open,indicator,finished,conflict:indicator!=null&&open!==indicator};
}
export function releaseTests(laws,flags,target,bits){
  return bits.filter(b=>flags&b).map(bit=>{
    const after=flags&~bit;
    return {bit,open:permits(after,laws.get(target)),changes:rights(laws,flags,after)};
  });
}
export function projection(initial,path,laws){
  let s=initial;
  const steps=[];
  for(const edge of path){
    const next=transition(s,edge,laws);
    if(!next)return {valid:false,state:s,steps};
    steps.push({from:s.at,to:next.state.at,cost:next.cost??1,changes:rights(laws,s.flags,next.state.flags)});
    s=next.state;
  }
  return {valid:true,state:s,steps,cost:steps.reduce((n,t)=>n+t.cost,0)};
}

// Geometric coverage is a prediction, not evidence that clicking is a
// displacement. Observe other decisions before promoting a shared offer.
const signature=h=>JSON.stringify([h.origin,h.shape,h.list[0].base]);
export function observeOwnership(history,offers,cell,after,bears){
 if(!after||!cell)return;
 const seen=new Set(),receipts=[];
 for(const h of offers){
   const k=signature(h);
   if(seen.has(k)||!h.owners.has(cell))continue;
   seen.add(k);
   const reading=attribute(h,cell,after,bears);
   if(!reading||reading.kind==='ambiguous')continue;
   const v=history.issuers.get(k)??{yes:0,no:0};
   const directed=reading.kind==='single'&&key(reading.arrival)===key(cell.source);
   if(directed)v.yes++;
   else v.no++;
   history.issuers.set(k,v);
   receipts.push({kind:reading.kind,directed});
 }
 return receipts;
}
export function proposedOwner(history,h){
 if(!history.observedOnly)return true;
 const v=history.issuers.get(signature(h));
 return !!v&&v.yes>v.no;
}

// Do not tax an established plan merely because more laws can be
// imagined. Promote a broader reading only after a relevant contradiction.
// The same edge needs two different witnessed outcomes. A missing
// observation or a single surprise cannot establish a changing link.
function scopeId(h){
  return JSON.stringify([h.origin,h.shape,h.area.space?.size,h.area.space?.step,
    h.reading?.related.map(t=>t.source)]);
}
export function qualification(metrics){
  return {metrics,profile:new Map()};
}
function profile(q,h){
  const key=scopeId(h);
  if(!q.profile.has(key))q.profile.set(key,{outcomes:new Map(),evidence:new Set()});
  return q.profile.get(key);
}
export function permitContext(q,h){
  if(!q)return true;
  const permitted=!!h.owners||profile(q,h).evidence.size>0;
  q.metrics[permitted?'broader':'ordinary']++;
  return permitted;
}
export function recordAccess(q,h,cell,actual,{early,partial}={}){
  if(!q||!actual)return;
  const p=profile(q,h),k=JSON.stringify(slot(h.x,cell)),v=key(actual);
  const previous=p.outcomes.get(k);
  const record=reason=>{
    if(!p.evidence.has(reason))q.metrics[reason]++;
    p.evidence.add(reason);
  };
  if(previous!=null&&previous!==v)record('variable');
  p.outcomes.set(k,v);
  if(v===key(cell.source)){
    if(early)record('early');
    if(partial)record('partial');
  }
  return [...p.evidence];
}
