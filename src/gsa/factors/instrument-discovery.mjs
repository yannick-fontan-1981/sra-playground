// When the goal is currently unreachable, ask whether visiting an
// unexplained mark could change the repertoire of available actions.
// Reuse the actor's measured sampling unit and the existing path search.
// Never convert a contemplated visit into evidence of a new capability.
import {contains,key,taxicab,by} from './scene.mjs';
import {reach} from './intervention-field.mjs';

export const acquisitionCounts=()=>({sought:0,inscriptions:0,investigations:0,approaches:0,
  visits:0,novelties:0,unchanged:0,adopted:0,measured:0,subsequent:0,unsure:0,expanded:0});
export function markedPlaces(field,background,visited){
  const {items,start,target}=field;
  const unknown=[...items.values()].filter(t=>!t.open&&!t.samples.includes(background)&&
    !visited.has(t.id)&&t.id!==start&&t.id!==target);
  // A colour is not the identity of an inscription. Keep multiplicity
  // and relative arrangements for future matching at a different place.
  const groups=by(unknown,t=>[...new Set(t.samples)].sort((a,b)=>a-b).join(','));
  const a=items.get(start).p,b=items.get(target).p;
  return unknown.map(t=>{
    const inks=[...new Set(t.samples)].sort((a,b)=>a-b);
    const peers=groups.get(inks.join(','));
    const cost=(taxicab(a,t.p)+taxicab(t.p,b))/field.stride;
    return {id:t.id,inks,peers:peers.length,cost};
  }).sort((t,u)=>t.cost-u.cost||t.peers-u.peers);
}
export function investigateVisit(field,background,menu,links,blocked,left,visited,prior,m){
  const candidates=markedPlaces(field,background,visited);
  if(!candidates.length)return;
  m.sought++;m.inscriptions+=candidates.length;
  // Keep a reachable question through the intervening transitions.
  // If its public cue disappears, search again from the current image.
  const focus=candidates.find(t=>t.id===prior);
  if(focus)candidates.unshift(...candidates.splice(candidates.indexOf(focus),1));
  let effort=4096,best;
  for(const q of candidates){
    if(effort<1){m.unsure++;break}
    const items=new Map(field.items);
    items.set(q.id,{...items.get(q.id),open:true});
    const plan=reach({...field,target:q.id,items},menu,links,blocked,Math.max(0,left-1),effort);
    m.investigations++;m.expanded+=plan.expanded;effort-=plan.expanded;
    if(plan.status!=='found'||!plan.steps.length)continue;
    const remaining=taxicab(field.items.get(q.id).p,items.get(field.target).p)/field.stride;
    const cost=plan.steps.length+remaining;
    if(!best||cost<best.cost)best={...q,cost,steps:plan.steps};
    if(q===focus||cost===q.cost)break;
  }
  return best;
}

export function newAlternatives(previous,now,binding){
  const types=new Set(binding.signatures.map(t=>t.subject.shape));
  const prior=new Set(previous.objects.map(t=>t.signature));
  const existing=new Set(binding.signatures.map(t=>t.role));
  return now.objects.filter(t=>types.has(t.shape)&&!contains(binding.field.bbox,t.point)&&
    !prior.has(t.signature)&&!existing.has(key(t.point)))
    .map(subject=>({subject,role:key(subject.point),acquired:true}));
}
function previousMark(s,binding,end){
  const [x,y]=end.split(',').map(Number),t=binding.actor;
  if(key(t.p)===end)return false;
  const cells=t.mask.map(([dx,dy])=>s.rows[y+t.y-t.p[1]+dy]?.[x+t.x-t.p[0]+dx]);
  return !cells.includes(undefined)&&!cells.includes(binding.field.color)&&new Set(cells).size>1;
}
export class Acquisition{
  constructor(counts=acquisitionCounts(),detect=newAlternatives){this.counts=counts;this.detect=detect;this.boundary()}
  boundary(){this.focus=undefined;this.visited=new Set();this.acquired=new Set();this.tested=new Set();this.extensions=new Set()}
  choose(field,binding,menu,links,blocked,left){
    const q=investigateVisit(field,binding.field.color,menu,links,blocked,left,this.visited,this.focus,this.counts);
    this.focus=q?.id;
    return q;
  }
  after(s,n,current,binding,end,asked){
    if(asked?.proof?.visit)this.counts.approaches++;
    const mark=previousMark(s,current,end);
    if(end===this.focus||mark&&!this.visited.has(end)){
      this.visited.add(end);this.focus=undefined;this.counts.visits++;
      const added=this.detect(s,n,current,binding);
      if(added.length){
        this.counts.novelties+=added.length;
        for(const item of added){
          this.acquired.add(item.role);
          if(item.revision?.length)this.extensions.add(item.role);
        }
        return {...binding,channels:binding.channels+added.length,signatures:[...binding.signatures,...added]};
      }
      this.counts.unchanged++;
    }
    return binding;
  }
  measured(role,positive){
    if(!this.acquired.has(role))return;
    if(!this.tested.has(role)){
      this.tested.add(role);this.counts.adopted++;
      if(positive)this.counts.measured++;
    }else if(positive)this.counts.subsequent++;
  }
}
