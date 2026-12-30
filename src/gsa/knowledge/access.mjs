// Structural questions about a motion model. No pixels, fixture metadata,
// held-out labels or action authority. A forecast is valid only for this state.
import {motionKey,motionPath} from '../factors/participant-plans.mjs';
import {satisfied,gatesFor} from '../factors/participant-motion.mjs';
import {indexForms} from './catalog.mjs';

const signatures={
  path:['reasoning','at',['actor','site'],'Which first edge approaches the required location?'],
  passage:['world','enter',['actor','site','input'],'What blocks entry or would be lost in this movement?'],
  departure:['world','vacant',['site'],'Which occupant could depart?'],
  support:['world','occupied',['site'],'Who could hold this site?'],
  address:['mobilization','move',['actor','input'],'Does the current control address this participant?']
};
export const accessForms=Object.freeze(Object.entries(signatures).map(([operator,[family,effect,roles,question]])=>
  Object.freeze({id:'access.'+operator,version:1,family,effect,operator,roles:Object.freeze(roles),
    question,scope:'transition',guards:Object.freeze(['model']),verify:'shift'})));

export function accessCatalog(forms=accessForms){
  const valid=[],ids=new Set();
  for(const r of forms){
    const def=accessForms.find(x=>x.id===r.id);
    if(!def||ids.has(r.id)||Object.keys(r).length!==Object.keys(def).length||
      Object.keys(def).some(k=>JSON.stringify(def[k])!==JSON.stringify(r[k])))
      throw Error('Invalid access form');
    ids.add(r.id);valid.push(def);
  }
  return {find:indexForms(valid),size:valid.length};
}
const standard=accessCatalog();
const cut=Symbol('relation budget');

// Realizations are local, even the operator that will be called next.
// A relation is charged per scanned edge, rule target, group member or site test.
export function accessPlan(d,start,{remaining,limit=32,relations=250000,catalog=standard,
  strategy='indexed',maxDepth=64}={}){
  if(![remaining,limit,relations,maxDepth].every(k=>Number.isSafeInteger(k)&&k>=0)||
    !['indexed','scan','direct'].includes(strategy))throw Error('Invalid access budget');
  const meter={expanded:0,work:0,shifts:0,questions:0,peak:0};
  const log=[];
  const charge=(n=1)=>{
    if(meter.work+n>relations)throw cut;
    meter.work+=n;
  };
  const result=(status,node)=>({status,meter,log,steps:node&&motionPath(node)});
  if(d.accepts(start))return result('found',{state:start});
  if(!d.goals.every(g=>g.assignments?.length))return result('missing');
  try{
    charge(d.count+d.rules.reduce((n,r)=>n+r.targets.length,0));
    const gates=gatesFor(d.count,d.rules),controls=new Map();
    for(const [mode,actors] of d.groups.entries())for(const i of actors){
      charge();
      if(!controls.has(i))controls.set(i,[]);
      controls.get(i).push(mode);
    }
    // A possible arrival requires an incoming edge. This temporary index
    // says nothing about reachability or about permission to use that edge.
    let arrivals,depthCut=false;
    function possibleHolders(x){
      if(!arrivals){
        arrivals=new Map();
        for(const actor of controls.keys())for(const a of d.actions){
          charge();
          const edges=d.steps[actor][a];
          if(!edges)continue;
          for(const k in edges){
            charge();
            const y=edges[k];
            if(y==null||y<0||y>=d.count||+k===y)continue;
            if(!arrivals.has(y))arrivals.set(y,new Set());
            arrivals.get(y).add(actor);
          }
        }
      }
      return arrivals.get(x)??[];
    }
    const key=motionKey(d,start.places.length),best=new Map();
    const queue=[{state:start,depth:0}];
    best.set(key(start),0);
    for(const node of queue){
      const {state,depth}=node,{places,mode}=state;
      if(depth>=remaining)continue;
      if(meter.expanded>=limit)return result('budget');
      meter.expanded++;
      const options=new Map(),asked=new Set();
      const offer=op=>options.set(JSON.stringify(op),op);
      const targets=d.goals.flatMap(g=>g.assignments);
      function visit(effect,args,level=0){
        if(level>maxDepth){depthCut=true;return}
        const id=JSON.stringify([effect,args]);
        if(asked.has(id))return;
        asked.add(id);meter.questions++;charge();
        const ask=(name,...roles)=>visit(name,roles,level+1);

        if(log.length<96)log.push({depth,level,effect,args});
        function path(){
          const [actor,site]=args;
          if(places[actor]===site)return;
          const seen=new Set([places[actor]]),pending=[{at:places[actor]}];
          for(const t of pending)for(const a of d.actions){
            charge();
            const x=d.steps[actor][a]?.[t.at];
            if(x==null||x<0||x>=d.count||seen.has(x))continue;
            seen.add(x);
            const first=t.first??[actor,x,a];
            if(x===site)return ask('enter',...first);
            pending.push({at:x,first});
          }
        }
        function passage(){
          const [actor,site,input]=args;
          let blocked=false;
          for(const {rule,when} of gates[site]){
            charge(1+rule.sources.length*(rule.participants?.length??places.length));
            if(satisfied(places,rule)===when)continue;
            blocked=true;
            for(const x of rule.sources){
              charge(places.length);
              ask(places.includes(x)?'vacant':'occupied',x);
            }
          }
          charge(places.length);
          if(places.includes(site)){
            blocked=true;
            ask('vacant',site);
          }
          if(blocked)return;
          // Under a shared input a participant already at its target may
          // overshoot it. A stationary holder can become a means of stopping.
          for(const [i,allowed] of targets){
            const modes=controls.get(actor)??[];
            charge(1+modes.length+allowed.length);
            if(i===actor||!modes.some(m=>d.groups[m].includes(i))||
              !allowed.includes(places[i]))continue;
            const beyond=d.steps[i][input]?.[places[i]];
            if(beyond!=null&&beyond>=0&&!allowed.includes(beyond)){
              charge(places.length);
              if(!places.includes(beyond))ask('occupied',beyond);
            }
          }
          ask('move',actor,input);
        }
        function departure(){
          const [location]=args;
          for(const [i,x] of places.entries()){
            charge();
            if(x!==location)continue;
            for(const a of d.actions){
              charge();
              const y=d.steps[i][a]?.[x];
              if(y!=null&&y>=0&&y!==x)ask('enter',i,y,a);
            }
          }
        }
        function support(){
          const [location]=args;
          for(const i of possibleHolders(location)){
            charge();
            ask('at',i,location);
          }
        }
        function address(){
          const [actor,input]=args;
          for(const m of controls.get(actor)??[]){
            charge();
            offer(m===mode?{input}:{select:m});
          }
        }
        const operators={path,passage,departure,support,address};
        if(strategy==='direct'){
          // Strong direct control: same recursive policy, no declarative lookup.
          return ({at:path,enter:passage,vacant:departure,occupied:support,move:address})[effect]();
        }
        const producers=strategy==='scan'?accessForms.filter(x=>x.effect===effect):catalog.find('effect',effect);
        for(const form of producers){
          if(args.length!==form.roles.length||!args.every(n=>Number.isSafeInteger(n)&&n>=0))
            throw Error('Unbound access role');
          operators[form.operator]();
        }
      }
      for(const [i,sites] of targets){
        charge(sites.length);
        if(!sites.includes(places[i]))for(const x of sites)visit('at',[i,x]);
      }
      for(const op of options.values()){
        charge();
        meter.shifts++;
        const t=d.shift(state,op);
        if(!t||best.has(key(t)))continue;
        const next={state:t,op,parent:node,depth:depth+1};
        if(d.accepts(t))return result('found',next);
        if(best.size>=limit*2)return result('budget');
        best.set(key(t),depth+1);queue.push(next);
        meter.peak=Math.max(meter.peak,best.size);
      }
    }
    return result(depthCut?'budget':'open');
  }catch(e){
    if(e===cut)return result('budget');
    throw e;
  }
}
