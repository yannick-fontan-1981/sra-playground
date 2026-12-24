// A reciprocal relocation is evidence for a different transition law
// from pushing, pulling or walking. Test the line of sight against the
// *previous* scene. Never give a remote disappearance credit for a swap.
import { relaySingleSteps } from '../sic/observed-relay-plan.ts';
import { coordinated } from './stations.mjs';
import { crossing } from './crossing.mjs';

const name=p=>[p%64,p>>6].join();
const index=k=>{const [x,y]=k.split(',').map(Number);return x+64*y;};
const tile=(f,p)=>f.scene.tiles.get(name(p));
const core=(f,p)=>f.shape.mask.map(i=>tile(f,p)?.pixels[i]).join();
const axes=[1,-1,64,-64];

// Use the common transition geometry for both the factual and the
// counterfactual reading. A bend is necessary only if the straight ray
// fails and the routed one reaches the observed reciprocal endpoint.
export function remoteTarget(m,s,i,d,bent){
  const control=m.controls[i]?.find(t=>t.axis===d);
  if(!control)return;
  const exchanges=[];
  exchanges[i]={actor:'test',cargo:'test',bent};
  const controls=m.controls.map((_,j)=>i===j?[control]:[]);
  const options={...m,controls,exchanges,trigger:''};
  for(const t of relaySingleSteps(options,s)){
    const origin=s.actors[i],p=t.after.actors[i];
    if(t.actor!==i||p===origin||p===origin+d)continue;
    const j=s.actors.indexOf(p);
    if(j>=0&&t.after.actors[j]===origin)return {p,type:'actor'};
    if(s.loads.includes(p)&&t.after.loads.includes(origin))return {p,type:'cargo'};
  }
}

export class Reciprocity {
  constructor(k){this.k=k;this.index=new Map();}
  observe({model:m,before:s,after:r,role,actor:i,axis:d,prior,field,ref,source}){
    if(!axes.includes(d))return;
    const p=s.actors[i],q=r.actors[i],j=s.actors.indexOf(q);
    const has=this.index.has(role);
    if(!has&&(p===q||p+d===q||j<0&&!s.loads.includes(q)))return;
    const direct=remoteTarget(m,s,i,d,false);
    const target=direct??remoteTarget(m,s,i,d,true);
    if(!target)return;
    const {type}=target,bent=!direct;
    const reached=q===target.p;
    // An occupied control may occlude the background of a load.
    const returned=reached&&(type==='actor'?r.actors[j]===p:
      !r.loads.includes(q)&&(r.loads.includes(p)||tile(field,p)&&core(prior,q)===core(field,p)));
    const refusal=!reached&&q===p+d&&
      (type==='actor'?r.actors.includes(target.p):r.loads.includes(target.p));
    if(!returned&&!refusal||!returned&&!has)return;
    const id=this.k.expect({subject:role,relation:'exchanges-position',object:type,
      scope:'universe',when:{bent},alternative:'walk towards or push the nearest body'});
    this.k.justify(id,!!returned,{ref,source,kind:'reciprocal-endpoints',origin:p,
      direction:d,target:target.p,arrival:q,bent});
    if(!this.index.has(role))this.index.set(role,new Map());
    this.index.get(role).set(type+'/'+bent,{id,type,bent});
    return {id,type,bent,confirmed:!!returned};
  }
  retrieve(roles,allowBends=true){
    const results=[];
    for(const [i,role] of roles.entries()){
      const all=[...(this.index.get(role)?.values()??[])];
      const hits=all.filter(x=>(!x.bent||allowBends)&&this.k.status(x.id).state==='supported');
      if(!hits.length)continue;
      const first=hits[0].id;
      // Extend to an untried class of bodies only as a prediction.
      const trial=type=>hits.find(x=>x.type===type)?.id??
        (all.some(x=>x.type===type&&this.k.status(x.id).no)?undefined:'by-analogy/'+first);
      results[i]={actor:trial('actor'),cargo:trial('cargo'),bent:hits.find(x=>x.bent)?.id};
    }
    return results;
  }
}

// A cross indistinguishable from a participant in isolation can be a
// pressure site. A single trapped load and a single possible landing
// make a falsifiable detour. Keep the new surface conditional on contact.
export function displacedSite(m,s,f,known,shared){
  const marks=[...f.scene.tiles].filter(([,t])=>t.preview&&t.passable&&!t.object&&!t.mirror)
    .map(([k])=>index(k)).filter(p=>m.floor.has(p)&&!m.goals.includes(p)&&
      ![...s.actors,...s.loads,...s.reflectors].includes(p));
  const unlinked=f.scene.plates.map(index).filter(p=>!m.gates.some(g=>g.control===p)&&
    !m.platforms?.some(g=>g.control===p));
  const controls=[...new Set([...marks,...unlinked,...(shared!=null?[shared]:[])])];
  if(controls.length!==1)return;
  const openings=s.loads.flatMap(q=>{
    if(m.gates.some(g=>g.cell===q)||axes.some(d=>m.floor.has(q+d)))return [];
    const choices=axes.filter(d=>m.water.has(q+d)&&!s.supports.includes(q+d)
      &&!m.platforms?.some(g=>g.cell===q+d));
    return choices.length===1?[{q,d:choices[0]}]:[];
  });
  if(openings.length!==1)return;
  const [{q,d}]=openings;
  const [control]=controls;
  m.gates.push({cell:q,control,closedWhenPressed:true});
  m.observedPistons={...m.observedPistons,[q]:d};
  return {control,origin:q,target:q+d,grounding:known??'forced landing'};
}

// First look for an entire solution which never exceeds demonstrated
// strength. If it fails, disclose any extrapolation to the caller.
export function reciprocalPlan(m,s,who,left,guard,bounds,conservative,staged){
  const capacity=m.capacity.map((n,i)=>m.exchanges[i]?0:Math.min(n,bounds[i]?.min??0));
  const attempts=[];
  const models=conservative&&capacity.some((n,i)=>n!==m.capacity[i])?[{...m,capacity},m]:[m];
  for(const test of models){
    const prepared=staged&&coordinated(test,s,who,left,guard);
    if(prepared){
      m.capacity=test.capacity;
      return prepared;
    }
    const rates=staged&&m.water.size>m.floor.size?[1,4]:[4];
    for(const wet of rates){
      const result=crossing(test,s,who,left,guard,{cap:wet===1?13000:20000,wet});
      attempts.push({wet,capacity:test.capacity.slice(),nodes:result.nodes});
      if(result.path?.length){
        m.capacity=test.capacity;
        return {result,method:'reciprocal-route',provenance:{attempts}};
      }
    }
  }
  return {failed:true};
}
