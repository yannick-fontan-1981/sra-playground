// Reconsider an apparent contact when the conserved objects do not
// follow the unit, local forecast. Distances are measured, never supplied
// by the device. The rank matching assumes no overtaking on a ray.
import { bestFirst } from './best-first.ts';
import { contactChoice, theories } from './contact-choice.mjs';

const offsets=[[0,-1],[0,1],[-1,0],[1,0]];
const point=p=>p.split(',').map(Number);
const add=(p,d)=>{
  const [x,y]=point(p),[dx,dy]=offsets[d];
  return [x+dx,y+dy].join();
};
const signature=s=>s.at+'/'+s.boxes.join('|');
const same=(a,b)=>a&&b&&signature(a)===signature(b);
function coordinates(p,d){
  const [x,y]=point(p),[dx,dy]=offsets[d];
  return [x*dy-y*dx,x*dx+y*dy];
}
export function movement(before,after,d){
  const near=add(before.at,d);
  if(!before.boxes.includes(near)||before.boxes.length!==after.boxes.length||
     after.at!==near||after.boxes.includes(near))return;
  const order=items=>items.map(p=>({p,line:coordinates(p,d)}))
    .sort((a,b)=>a.line[0]-b.line[0]||a.line[1]-b.line[1]);
  const old=order(before.boxes),next=order(after.boxes),deltas=[];
  for(const [i,{p,line}]of old.entries()){
    const steps=next[i].line[1]-line[1];
    if(line[0]!==next[i].line[0]||steps<0||!Number.isSafeInteger(steps))return;
    if(steps)deltas.push({p,steps,direct:p===near});
  }
  if(!deltas.some(t=>t.direct))return;
  return deltas;
}

function topology(floor){
  const links=new Map();
  return (p,d)=>{
    if(!links.has(p))links.set(p,offsets.map((_,i)=>{
      const q=add(p,i);
      return floor.has(q)?q:null;
    }));
    return links.get(p)[d];
  };
}
// Compare different couplings and rules of exclusion. A site vacated
// earlier in the same impulse need not be immediately available.
function advance(before,d,neighbor,model){
  const near=neighbor(before.at,d);
  if(!near)return;
  const j=before.boxes.indexOf(near);
  if(j===-1)return {...before,at:near};
  let boxes=before.boxes.slice();
  const members=boxes.map((_,i)=>i).filter(i=>i===j||model.spread);
  if(model.vacate)members.sort((a,b)=>coordinates(boxes[b],d)[1]-coordinates(boxes[a],d)[1]);
  for(let t=0;t<model.reach;t++){
    const next=boxes.slice();
    for(const k of members){
      const dest=neighbor(boxes[k],d);
      if(!dest||dest===near||dest===before.at||(model.vacate?next:boxes).includes(dest))continue;
      next[k]=dest;
    }
    if(t===0&&next[j]===near)return;
    if(next[j]===boxes[j]&&model.follow)break;
    boxes=next;
  }
  return {...before,at:near,boxes:boxes.sort()};
}
export function simulate(before,d,floor,model){
  return advance(before,d,topology(floor),model);
}

function fit(trials,options){
  const active=trials.flatMap(t=>t.deltas);
  if(!active.length)return [];
  const reach=Math.max(...active.map(e=>e.steps));
  const spread=active.some(e=>!e.direct);
  if((reach>1&&!options.reach)||(spread&&!options.spread))return [];
  const candidates=[];
  for(const vacate of spread?[false,true]:[false])
    for(const follow of spread&&reach>1?[false,true]:[false]){
      const model={reach,spread,vacate,follow};
      if(trials.every(t=>same(advance(t.start,t.d,t.neighbor,model)??t.start,t.actual)))
        candidates.push(model);
    }
  return candidates;
}
function plan(field,start,budget,model,avoid){
  const neighbor=topology(field.floor);
  const item=([...field.targets]).map(point);
  if(!item.length||item.length!==start.boxes.length)return;
  const estimate=s=>Math.max(...s.boxes.map(p=>{
    const [x,y]=point(p);
    return Math.ceil(Math.min(...item.map(([u,v])=>Math.abs(x-u)+Math.abs(y-v)))/model.reach);
  }));
  const goal=s=>s.boxes.every(p=>field.targets.has(p));
  const next=s=>offsets.flatMap((_,d)=>{
    if(avoid.has(signature(s)+'/'+d))return [];
    const after=advance(s,d,neighbor,model);
    if(!after)return [];
    const contact=after.boxes!==s.boxes;
    return [{pose:after,step:{d,after,...(contact?{interaction:'push'}:{})},price:1}];
  });
  return bestFirst(start,signature,estimate,goal,next,budget,26000);
}
export class ReactionStudy {
  constructor(world){
    this.k=world.knowledge;
    this.options=world.options.reactions;
    this.models=theories(this.options.anticipate?world.options.displacements??[]:[]);
    this.boundary();
  }
  boundary(){
    this.trials=[];
    this.evaluated=false;
    this.possible=[];
    this.avoid=new Set();
    this.revision=false;
    this.choice=undefined;
    this.active=undefined;
  }
  preview(field,start,budget,original){
    if(!this.models.length||this.trials.length||this.evaluated)return;
    this.evaluated=true;
    const neighbor=topology(field.floor);
    return contactChoice(field,start,budget,original,this.models,(s,d,m)=>advance(s,d,neighbor,m));
  }
  observe(start,d,actual,field,expected,source,ref){
    if(!start.boxes.includes(add(start.at,d)))return;
    const deltas=movement(start,actual,d);
    const zero=same(start,actual);
    if(!deltas&&!zero){this.possible=[];this.active=undefined;return}
    if(this.active&&this.choice){
      const id=this.k.expect({subject:'transport',relation:'causes-displacement',object:this.active.model,
        scope:this.active.birth,when:{type:'contact'},alternative:'isolated-unit-motion'});
      this.k.justify(id,!!same(actual,expected),{kind:'observed-displacement',source,ref});
    }
    if(zero)this.avoid.add(signature(start)+'/'+d);
    this.trials.push({start,d,actual,neighbor:topology(field.floor),deltas:deltas??[],ref});
    if(deltas&&!same(actual,expected))this.revision=true;
    if(!this.revision)return;
    if(this.options.reach||this.options.spread)this.possible=fit(this.trials,this.options);
    if(!this.possible.some(m=>equal(m,this.active?.model)))this.active=undefined;
  }
  propose(field,start,budget){
    this.choice=undefined;
    if(!this.revision||!this.possible.length)return;
    for(const model of this.possible){
      const path=plan(field,start,budget,model,this.avoid);
      if(!path?.length)continue;
      if(!equal(model,this.active?.model))this.active={model,birth:this.trials.at(-1).ref};
      this.choice={...this.active,contacts:this.trials.map(t=>t.ref),alternatives:this.possible.length};
      return path;
    }
  }
  explanation(path){
    if(!this.choice||!this.active||!equal(this.choice.model,this.active.model))return;
    return {...this.choice,length:path.length,first:path[0].after,last:path.at(-1).after};
  }
}
const equal=(m,q)=>q&&m.reach===q.reach&&m.spread===q.spread&&m.follow===q.follow&&m.vacate===q.vacate;
export function reactionStudy(world){
  if(world?.options?.reactions&&world.knowledge)return new ReactionStudy(world);
}
