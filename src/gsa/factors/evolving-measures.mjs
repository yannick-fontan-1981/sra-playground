// Turn measurements into provisional conditions. A public quantity may
// be a remainder, a target for another quantity or a temporary landmark.
// Finding an equality is not evidence that the game rewards it.
import {describeReply,names} from './scene-order.mjs';
const more=(values,k,n=1)=>values.set(k,(values.get(k)??0)+n);
const pair=(a,b)=>a+'='+b;
const categories=['material','units','shape','copies','enclosures','contacts'];
export function quantities(s){
  const scene=describeReply(s);
  const base=new Map();
  for(const [i,group]of scene.entries())for(const [j,n]of group.entries())
    if(Number.isFinite(n))base.set(names[i][j],n);
  return {scene:base,...populations(s)};
}
export function populations(s,keep=()=>true){
  const groups={};
  for(const k of categories)groups[k]=new Map();
  for(const t of s.all)if(keep(t))more(groups.material,t.color,t.area);
  for(const t of s.objects){
    if(!keep(t))continue;
    more(groups.units,t.color);
    more(groups.shape,t.shape);
    more(groups.copies,t.kind);
    if(t.encloses.length)more(groups.enclosures,t.color,t.encloses.length);
    for(const i of t.neighbors){
      const q=s.all[i];
      if(q?.bounded&&q.i>t.i&&keep(q))more(groups.contacts,[q.color,t.color].sort((a,b)=>a-b).join('+'));
    }
  }
  return groups;
}
export function closing(v,d){
  if(!Number.isFinite(d)||v*d>=0)return 0;
  if(v+d===0)return 1;
  if(v+2*d===0)return 2;
  return 0;
}
export class EvolvingMeasures{
  constructor({pairWidths=24,minimum=2}={}){
    this.pairWidths=pairWidths;this.minimum=minimum;
    if(!Number.isInteger(pairWidths)||pairWidths<0||!Number.isInteger(minimum)||minimum<1)
      throw Error('Invalid bounds');
    this.restart();
  }
  restart(){this.series=new Map();this.known=new Map()}
  fork(){
    const copy=new EvolvingMeasures(this);
    for(const [k,t] of this.series)copy.series.set(k,{...t});
    for(const [k,keys] of this.known)copy.known.set(k,new Set(keys));
    return copy;
  }
  update(k,v){
    const t=this.series.get(k)??{origin:v,low:v,high:v,last:v,run:0};
    const delta=v-t.last;
    const changed=delta!==0;
    if(changed){
      t.run=delta===t.step?t.run+1:1;t.step=delta;
    }
    const direction=Math.sign(v-t.origin);
    const record=v<t.low?-1:v>t.high?1:0;
    const eta=changed&&t.run>=this.minimum?closing(v,delta):0;
    t.low=Math.min(t.low,v);t.high=Math.max(t.high,v);t.last=v;
    this.series.set(k,t);
    return {direction,record,delta,eta};
  }
  observe(groups){
    const facts={scene:new Set(),local:new Set(),trend:new Set(),balance:new Set()};
    const near=[],at=[],checks=[];
    const emit=(k,v,a,r)=>{
      const z=this.update(k,v);
      if(a)facts[a].add(k+'@'+v);
      if(v===0&&r)facts.balance.add(k);
      if(z.record)facts.trend.add(k+'!'+z.record);
      if(z.direction)facts.trend.add(k+'~'+z.direction);
      if(z.delta)facts.trend.add(k+'+'+z.delta);
      if(z.eta){
        const note={k,v,increment:z.delta,steps:z.eta};
        near.push(note);facts.trend.add(k+'?'+z.eta);
      }
      if(z.delta&&v===0)at.push(k);
      if(z.delta)checks.push(k);
    };
    for(const [name,values]of Object.entries(groups)){
      const keys=this.known.get(name)??new Set();
      for(const k of values.keys())keys.add(k);
      this.known.set(name,keys);
      const peers=[];
      for(const k of keys){
        const v=values.get(k)??0;
        // A missing geometric measurement is not an observed zero.
        if(name==='scene'&&!values.has(k)){this.series.delete('scene/'+k);continue}
        emit(name+'/'+k,v,name==='scene'?'scene':'local',false);
        if(name==='scene'||peers.length>=this.pairWidths)continue;
        for(const u of peers){
          const w=values.get(u)??0;
          const tag=name+'/'+pair(u,k);
          if(w||v)emit(tag,w-v,undefined,true);
          else this.series.delete(tag);
        }
        peers.push(k);
      }
    }
    return {facts,near,at,changes:checks.length};
  }
}
