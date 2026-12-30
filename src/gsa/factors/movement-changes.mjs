// Learn permission at both ends of a change, even before a plan exists.
// Only actual observations can update a recipient's local statistics.
// A whole template is discarded when continuity is lost. A refusal,
// on the other hand, is evidence about one set of circumstances.
import {move,unit,at,key,vector} from './scene.mjs';
import {estimate} from './learn-circumstances.mjs';
import {Evidence} from './evidence.mjs';

const only=(s,t)=>s.kinds.get(t.kind)?.length===1?s.kinds.get(t.kind)[0]:undefined;
const dot=([x,y],[a,b])=>x*a+y*b;
const cross=([x,y],[a,b])=>x*b-y*a;
const absolute=(t,[x,y])=>[t.x+x,t.y+y];
export function transfer(observed,d,target){
  if(!move(d)||!move(target))throw Error('Expected direction');
  const [x,y]=unit[target],a=dot(unit[d],observed),b=cross(unit[d],observed);
  return [x*a-y*b,y*a+x*b];
}
function layer(s,t,shift){
  const samples=[];
  for(const p of t.mask){
    const q=at(absolute(t,p),shift);
    const label=s.label(q);
    if(label!==t)samples.push({p:q,label});
  }
  return samples;
}
const tones=sites=>[...new Set(sites.map(t=>t.label?.color??null))].sort((x,y)=>(x??-1)-(y??-1));
const subset=(a,b)=>a.every(x=>b.includes(x));
const size=n=>!n?'none':n===1?'one':'many';
function inspect(s,t,role,d){
  const shift=transfer(role.vector,role.action,d),sites=layer(s,t,shift);
  const surface=tones(sites);
  const incoming=[...new Set(sites.map(t=>t.label).filter(Boolean))];
  const outside=surface.includes(null);
  const floor=!outside&&subset(surface,role.floor),crossed=!outside&&subset(surface,role.crossed);
  const facts=['surface/'+size(surface.length),'sources/'+size(incoming.length)];
  const add=(k,v)=>{if(v)facts.push(k)};
  add('outside',outside);
  add('exposed',floor);add('crossed',crossed);
  add('some floor',!outside&&surface.some(x=>role.floor.includes(x)));
  add('some crossed',!outside&&surface.some(x=>role.crossed.includes(x)));
  add('same appearance',surface.includes(t.color));
  add('whole',sites.length===t.area);
  add('separate',incoming.some(x=>x.bounded));
  add('isolated',incoming.some(x=>x.count===1));
  add('large',incoming.some(x=>x.area>t.area));
  add('small',incoming.some(x=>x.area<t.area));
  add('irregular',incoming.some(x=>!x.rectangular));
  add('similar',incoming.some(x=>x.shape===t.shape));
  add('many copies',incoming.some(x=>x.copies>1));
  add('ahead',d===role.action);add('return',dot(unit[d],unit[role.action])<0);
  add('following',role.forward);add('multiple',role.moves>1);add('control',role.tested.has(d));
  add('carried',role.current);add('denied',role.denied);add('ready',role.moved);
  const index=JSON.stringify(surface),{yes,no}=role.evidence.estimate(index,.5);
  add('positive',yes);add('negative',no);
  return {target:at(t.p,shift),shift,index,yes,no,permitted:floor||crossed,facts:facts.sort()};
}
function update(model,before,after,old,now,action){
  const delta=vector(old.p,now.p),moved=delta.some(Boolean);
  if(!move(action))return moved?undefined:{...model,current:false};
  let role=model;
  const same=model&&key(transfer(model.vector,model.action,action))===key(delta);
  if(!model||moved&&!same){
    if(!moved)return;
    role={moves:0,action,vector:delta,forward:dot(unit[action],delta)>0,
      floor:[],crossed:[],tested:new Set(),evidence:new Evidence()};
  }
  if(moved){
    role.floor=tones(layer(after,now,delta.map(x=>-x))).filter(t=>t!=null);
    role.crossed=tones(layer(before,old,delta)).filter(t=>t!=null);
    role.action=action;role.vector=delta;role.moves++;
  }
  const entry=inspect(before,old,role,action);
  role.evidence.resolve(role.evidence.estimate(entry.index,.5),moved,role.moves);
  role.moved=moved;role.denied=!moved;role.current=moved;role.tested.add(action);
  return role;
}
export function probability(q,prior){
  if(!Number.isFinite(prior)||prior<0||prior>1)throw Error('Invalid prior');
  return (prior+q.yes)/(1+q.yes+q.no);
}
export function margins(q,tree){
  const prior=estimate(tree,q.facts);
  if(prior===undefined)throw Error('Missing prior');
  return {constant:1,previous:+q.facts.includes('ready'),geometry:+q.permitted,
    static:prior,local:probability(q,.5),mixed:probability(q,prior)};
}
const local=t=>({target:t.target,shift:t.shift,yes:t.yes,no:t.no,permitted:t.permitted,facts:t.facts});
export function pairedTerms(left,right,mode){
  const before=new Set(left.facts),after=new Set(right.facts),facts=[];
  for(const k of before)facts.push((after.has(k)?'same/':'lost/')+k);
  for(const k of after)if(!before.has(k))facts.push('new/'+k);
  facts.push('preparation/'+mode);
  if(left.index!==right.index)facts.push('other material');
  if(left.permitted!==right.permitted)facts.push('other permission');
  if(left.yes&&right.no||left.no&&right.yes)facts.push('opposing testimony');
  return facts.sort();
}
export class MotionChanges{
  constructor(){this.clear()}
  clear(){this.known=new Map();this.transition=undefined}
  observe(before,action,after){
    if(!before||!after||!Number.isInteger(action)||before.h!==after.h||before.w!==after.w){
      this.clear();return;
    }
    const next=new Map(),subjects=[];
    for(const old of before.objects){
      if(old.copies!==1)continue;
      const now=only(after,old);
      if(!now)continue;
      const previous=this.known.get(old.kind);
      const model=previous?.pose===old.signature?previous.role:undefined;
      if(!model&&(!move(action)||old.signature===now.signature))continue;
      const role=update(model,before,after,old,now,action);
      if(!role)continue;
      next.set(now.kind,{pose:now.signature,role});
      subjects.push({old,now,role});
    }
    this.known=next;
    this.transition={before,after,action,subjects};
  }
  proposals(menu){
    const t=this.transition;
    if(!t)return [];
    const {before,after,action,subjects}=t;
    const mode=move(action)?'move':action===6?'point':'press';
    return subjects.flatMap(({old,now,role})=>menu.filter(move).map(d=>{
      const left=inspect(before,old,role,d),right=inspect(after,now,role,d);
      return {id:old.i,recipient:now.i,d,mode,repeat:d===action,transport:role.current,
        left:local(left),right:local(right),facts:pairedTerms(left,right,mode)};
    }));
  }
}
export function actualMotion(input,id,reached,expected){
  const t=input.all[id],recipient=t&&only(reached,t);
  if(!recipient)return 'untracked';
  if(recipient.signature===t.signature)return 'stayed';
  if(key(expected)===key(recipient.p))return 'predicted';
  return 'elsewhere';
}
export const confirmed=state=>state==='predicted'?true:state==='stayed'?false:undefined;
