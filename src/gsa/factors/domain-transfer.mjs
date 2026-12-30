// A visible border can separate two functions without bounding the
// possible effects of either one. Try the smallest extension that
// reconnects an already witnessed kind of destination on the same
// material. A control region is never admitted wholesale.
import {at,displacements,encloses,key,move,taxicab,unit} from './scene.mjs';
import {instruments} from './intervention-field.mjs';
import {revisionsOf,commonDecision} from './revisable-assumptions.mjs';
export const fields='learned considered proposals examined ambiguous rejected revised confirmed wrong cut';
export const boundaryCounts=()=>Object.fromEntries(fields.split(' ').map(k=>[k,0]));
const same=(a,b)=>a.length===b.length&&a.every((t,i)=>t===b[i]);
const union=(a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])];
const sameGrid=(a,b,n)=>!((a.x-b.x)%n||(a.y-b.y)%n);
const surfaces=(scene,goal,example)=>[...goal.neighbors].map(i=>scene.all[i])
  .filter(t=>example.every(x=>x===t.color));
const overlaps=([x,y,u,v],[a,b,c,d])=>x<=c&&y<=d&&u>=a&&v>=b;
const inside=(x,y,[a,b,c,d])=>x>=a&&y>=b&&x<=c&&y<=d;
export function extend(field,goal,regions){
  const extra=new Set();
  let span=field.bbox,overlap=false;
  for(const part of [goal,...regions]){
    if(!overlaps(part.bbox,field.bbox)&&part!==goal)continue;
    span=union(span,part.bbox);
    for(const [dx,dy]of part.mask){
      const x=part.x+dx,y=part.y+dy;
      if(inside(x,y,field.bbox)){
        if(part!==goal)overlap=true;
      }else extra.add(key([x,y]));
    }
  }
  if(overlap&&extra.size)return {...field,span,extra};
}
function* variants(prev,cur,command,memory){
  for(const {old,now,d}of displacements(prev,cur).pairs){
    const stride=taxicab(old.p,now.p);
    if(!stride||!same(at(old.p,unit[command.d],stride),now.p)||
      old.scale>stride||now.copies!==1||old.copies!==1)continue;
    const example=old.mask.map(([i,j])=>cur.rows[old.y+j][old.x+i]);
    const core=instruments(cur,now,now);
    if(!core||!encloses(core.field.bbox,old)||example.includes(core.field.color))continue;
    for(const goal of cur.shapes.get(now.shape)??[]){
      if(goal===now||!sameGrid(goal,now,stride)||prev.label(goal.point)?.signature!==goal.signature)continue;
      const joined=encloses(core.field.bbox,goal);
      const field=joined?core.field:extend(core.field,goal,surfaces(cur,goal,example));
      if(!field)continue;
      const binding={...core,field,actor:now,goal,departure:old.p,stride,example};
      for(const law of memory)yield {binding,law,joined,id:key(now.p)+'>'+key(goal.p)};
    }
  }
}
export class Boundaries{
  constructor(counts=boundaryCounts(),{adopt=true}={}){
    this.counts=counts;this.adopt=adopt;this.memory=new Map();
  }
  learn(binding,command){
    if(!move(command.d)||!binding)return;
    const {actor,goal,stride,signatures,example}=binding;
    if(!same(at(actor.p,unit[command.d],stride),goal.p))return;
    const body=actor.kind,target=goal.kind;
    const signs=signatures.map(t=>t.subject.shape);
    const id=JSON.stringify([body,target,stride,example]);
    const old=this.memory.get(id);
    const inputs=[...new Set([...(old?.inputs??[]),...signs])];
    this.memory.set(id,{body,target,stride,example:[...example],inputs,observations:(old?.observations??0)+1});
    this.counts.learned++;
  }
  recover(prev,cur,command){
    const m=this.counts;
    if(!move(command.d)||!this.memory.size)return;
    m.considered++;
    const result=revisionsOf({candidates:variants(prev,cur,command,[...this.memory.values()]),
      required:[x=>x.binding.actor.kind===x.law.body,x=>x.binding.goal.kind===x.law.target],
      expected:{domain:x=>x.joined,unit:x=>x.binding.stride===x.law.stride,
        material:x=>same(x.binding.example,x.law.example),
        instrument:x=>x.binding.signatures.some(a=>x.law.inputs.includes(a.subject.shape))}});
    m.examined+=result.examined;
    if(result.cut){m.cut++;return}
    const {frontier}=result;
    if(!frontier.length)return;
    m.proposals+=frontier.length;
    if(!commonDecision(frontier,t=>t.id)){m.ambiguous++;return}
    const precise=frontier.find(t=>!t.value.joined&&t.costs.length===1&&t.rejected[0]==='domain');
    if(!precise||!this.adopt){m.rejected++;return}
    m.revised++;
    return {...precise.value.binding,revised:{assumptions:precise.rejected,observations:precise.value.law.observations}};
  }
}
