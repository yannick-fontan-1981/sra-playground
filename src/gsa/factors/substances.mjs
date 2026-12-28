// A displacement explains a gain in access only after two observations.
// Something stopped being counted at a boundary, then the actor occupied
// the changed site. An irreversible loss is otherwise only an alternative.
import {samePoint as equal} from './geometry.mjs';
import {at,unit,move} from './scene.mjs';
import {offset} from './couplings.mjs';
import {id} from './marks.mjs';

function disappearance(r,z){
  if(!move(r.c.d)||!equal(at(r.a.p,unit[r.c.d]),r.b.p))return;
  const v=unit[r.c.d],m=r.m,q=r.q;
  const before=m.cells.filter(z.applies),after=q.cells.filter(z.applies);
  const source=m.at(at(r.a.p,offset(z.h,v)));
  if(!source||!before.includes(source)||before.length!==after.length+1)return;
  if(!before.every(t=>t===source?!z.applies(q.at(t.p)):z.applies(q.at(t.p))))return;
  const delta=offset([z.k[0]-z.h[0],z.k[1]-z.h[1]],v);
  if(!delta.some(Boolean))return;
  let end=source;
  do{end=m.at(at(end.p,delta))}while(end&&before.includes(end));
  if(!end||[id(r.a),id(r.b)].includes(id(end)))return;
  const result=q.at(end.p);
  if(end.code===result.code||z.applies(result))return;
  if(m.cells.some(t=>![r.a,source,end].includes(t)&&id(t)!==id(r.b)&&t.code!==q.at(t.p).code))return;
  return {p:end.p,ref:r.ref,before:end.code,after:result.code};
}
export function conversion(records,z){
  const pending=[],acquired=[];
  for(const r of records){
    for(const t of pending){
      if(t.done||equal(r.b.p,r.a.p))continue;
      if(equal(r.b.p,t.p)){t.entered=r.ref;continue}
      if(!t.entered||!equal(r.a.p,t.p))continue;
      t.done=true;
      if(r.q.at(t.p).code!==t.after)continue;
      const {ref,before,after}=t;
      if(!acquired.some(t=>t.before===before&&t.after===after))acquired.push({ref,before,after,entered:t.entered,used:r.ref});
    }
    const loss=disappearance(r,z);
    if(loss)pending.push(loss);
  }
  return acquired;
}
// A distant switch is only an access hypothesis if the actor later
// stepped onto the changed surface en route to an announced success.
export function episodeAfter(z,junctions,ref,confirmed=false){
  const used=junctions?.extension||confirmed?[...junctions.values()].filter(t=>t.crossed):[];
  if(used.length!==1)return z.conversions?.length?{episode:ref,conversions:z.conversions}:undefined;
  const {ref:change,old,now,crossed,acceptsActor}=used[0];
  return {episode:ref,change,old,now,crossed,acceptsActor,conversions:z.conversions??[]};
}

export function impose(contract,memory,options,free,vacant){
  const link=memory?.restriction;
  if(!link||link.episode!==memory.episode||!contract.contact||contract.contact!==memory.contact||
     contract.tag!==memory.tag||memory.d!==contract.initial.stride)return;
  const m=contract.initial;
  const marks=m.signs.get(memory.goal)??[];
  const channels=m.cells.filter(t=>t.code===link.old);
  const types=options.noConversion?[]:link.conversions.filter(x=>m.cells.some(t=>t.code===x.before));
  const joint=link.old&&!options.noRequirement&&marks.length>0&&channels.length>0;
  if(!joint&&!types.length)return;
  if(joint&&(marks.length>contract.n+Number(link.acceptsActor)||
    marks.some(t=>contract.applies(t)||channels.includes(t)||contract.goal.includes(id(t)))))return;
  const clauses={episode:link.episode,types};
  if(joint){
    Object.assign(clauses,{mark:memory.goal,change:link.change,crossed:link.crossed,old:link.old,now:link.now,
      acceptsActor:link.acceptsActor,sites:marks.map(id),passages:channels.map(id)});
    for(const z of marks)free.add(id(z));
  }
  for(const t of types)vacant.add(t.after);
  contract.clauses=clauses;
  contract.search={noSegments:options.noSegments,approaches:[...!options.noBypass?[false]:[],...!options.noClearing?[true]:[]]};
}
export function groundConditions(m,ids,q){
  if(!q)return;
  const sites=(q.sites??[]).map(k=>ids.get(k)),passages=new Set((q.passages??[]).map(k=>ids.get(k)));
  const mutable=new Set(m.cells.flatMap((t,i)=>q.types.some(z=>z.before===t.code)?[i]:[]));
  return {sites,passages,mutable,acceptsActor:!!q.acceptsActor};
}
export function changes(model,path){
  const q=model.contract.clauses;
  if(!q)return;
  const {sites,passages,mutable}=model.requirement,m=model.m;
  const locate=indices=>Array.from(indices,i=>m.cells[i].source);
  const state=path[0].edge.state;
  const converted=state.changed.map(i=>({p:m.cells[i].source,expected:q.types.find(t=>t.before===m.cells[i].code).after}));
  const open=sites.every(i=>state.items.includes(i)||q.acceptsActor&&i===state.actor);
  const remote=[...passages].flatMap(i=>state.actor===i||state.items.includes(i)?[]:[{p:m.cells[i].source,expected:open?q.now:q.old}]);
  const distinguishing=remote.length>0&&sites.includes(state.actor)&&
    sites.every(i=>state.items.includes(i)||state.actor===i);
  return {episode:q.episode,types:q.types,mutable:locate(mutable),converted,remote,
    ...distinguishing&&{rival:remote.map(()=>open?q.old:q.now)},
    ...q.revision&&{revision:q.revision},
    ...sites.length&&{sites:locate(sites),passages:locate(passages),mark:q.mark,change:q.change,crossed:q.crossed,
       old:q.old,now:q.now,acceptsActor:q.acceptsActor}};
}
export function actual(m,tests){
  if(!m||!tests?.length)return;
  return tests.map(t=>m.hit(t.p)?.code??null);
}

// Relax an access condition into a set of places to serve and passages
// that might still require a conversion. Only used to order exploration.
// No route or state is ruled out by these optimistic distances.
export function priorities(model,entries,reverse,source,travel,assign,occupied){
  const {requirement:rules,target,m}=model;
  const {mutable,sites}=rules;
  const width=m.cells.length;
  const forecasts=new Map();
  function relax(changed,blockers){
    const explicit=new Set(changed);
    const needs=i=>mutable.has(i)&&!explicit.has(i);
    const impeded=i=>needs(i)||blockers.has(i);
    // The fewest remaining material changes to approach each landmark,
    // ignoring collisions and the other needs of this plan.
    function distance(root,isSite=false){
      const depth=new Map([[root,0]]),queue=[root];
      for(const i of queue){
        const n=depth.get(i)+Number(impeded(i));
        for(const j of entries[i])if((!isSite||!rules.passages.has(j))&&(depth.get(j)??Infinity)>n){
          depth.set(j,n);queue.push(j);
        }
      }
      return depth;
    }
    function shifts(goals){
      const cost=new Map(goals.map(k=>[k,0])),todo=goals.slice();
      for(const i of todo)for(const j of reverse[i]){
        if(cost.has(j)||needs(j))continue;
        cost.set(j,1+cost.get(i));todo.push(j);
      }
      return cost;
    }
    const reach=sites.map(x=>distance(x,true)).concat(distance(target[0]));
    const coverage=sites.map(i=>shifts([i])),fronts=new Map(),stock=new Map();
    function approaches(items,marks){
      const required=[];
      const n=Math.max(items.length,marks.length);
      const padded=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>j>=marks.length?0:marks[j].get(items[i])??width));
      const map=assign(padded);
      let price=0;
      for(const [i,j]of map.entries()){
        price+=padded[i][j];
        if(j<marks.length&&items[i]!=null&&padded[i][j]>0)required.push(...source[items[i]]);
      }
      return {price,required};
    }
    function approach(j,stage){
      const k=j+'@'+stage;
      if(!fronts.has(k)){
        const front=[...mutable].filter(t=>needs(t)&&reach[j].get(t)===stage-1);
        fronts.set(k,shifts(front));
      }
      return fronts.get(k);
    }
    return ({actor,items})=>{
      const stages=reach.map((t,i)=>items.includes(sites[i])?0:t.get(actor)??width);
      const k=items.join(',')+'@'+stages.join(',');
      let estimate=stock.get(k);
      if(!estimate){
        let stage=0,targets=[];
        const obligations=coverage.filter((_,j)=>!stages[j]);
        // Prefer local work when crossing a cut may become irreversible.
        if(obligations.some(g=>!items.some(x=>g.get(x)===0)))targets=obligations;
        else{
          const candidates=stages.flatMap((v,i)=>v?[i]:[]);
          // The endpoint is useful after the outstanding sites have been served.
          if(candidates.length>1&&candidates.at(-1)===sites.length)candidates.pop();
          if(candidates.length){
            stage=Math.min(...candidates.map(i=>stages[i]));
            const nearest=candidates.filter(i=>stages[i]===stage);
            const options=nearest.map(i=>approach(i,stage));
            const goal=new Map();
            for(const g of options)for(const [p,c]of g)if((goal.get(p)??Infinity)>c)goal.set(p,c);
            targets=obligations.concat(goal);
          }
        }
        const {price,required}=approaches(items,targets);
        estimate={price,required};
        stock.set(k,estimate);
      }
      const {price,required}=estimate;
      let gap=Infinity;
      for(const p of required)gap=Math.min(gap,travel(actor,p));
      return Math.sqrt(width)*stagesCount(items,stages)+price*4+(Number.isFinite(gap)?gap:0);
    };
  }
  function stagesCount(items,stages){
    return sites.filter(x=>!items.includes(x)).length+stages.reduce((a,v)=>a+v,0);
  }
  return x=>{
    // Keep initial, still-unmoved carriers as obstructions.
    const fixed=!occupied?[]:model.places.filter(i=>x.items.includes(i)&&!sites.includes(i)&&entries[i].filter(j=>!mutable.has(j)).length<=2);
    const tag=x.changed.join(',')+'@'+fixed.join(',');
    if(!forecasts.has(tag)){
      if(forecasts.size>=512)forecasts.delete(forecasts.keys().next().value);
      forecasts.set(tag,relax(x.changed,new Set(fixed)));
    }
    return forecasts.get(tag)(x);
  };
}
// One surprise need not invalidate a whole motion model. If both rules
// predicted the same positions but disagreed on a distant effect, the
// fresh observation can select between them. The next plan is recomputed.
export function reviseParticipant(clauses,proposal,surfaces,ref){
  const other=proposal.rival;
  if(!other||!surfaces||clauses.revision)return false;
  const alternative=proposal.converted.map(v=>v.expected).concat(other);
  if(alternative.length!==surfaces.length||!alternative.every((v,i)=>v===surfaces[i]))return false;
  const from=clauses.acceptsActor;
  clauses.acceptsActor=!from;
  clauses.revision={ref,from};
  return true;
}
