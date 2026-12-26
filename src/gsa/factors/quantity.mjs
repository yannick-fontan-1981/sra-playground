// Infer a finite sequence from repeated adjacent replacements. No edge,
// direction, colour or pixel scale is prescribed. A finite counter is a
// hypothesis about the image, not yet evidence that it limits activity.
import {at,key,contains} from './scene.mjs';
function increments(s,n,edits){
  const groups=new Map();
  for(const [x,y] of edits.indices){
    const before=s.rows[y][x],after=n.rows[y][x],k=before+'/'+after;
    if(!groups.has(k))groups.set(k,{before,after,pixels:new Set()});
    groups.get(k).pixels.add(y*s.w+x);
  }
  const records=new Map();
  for(const [k,{before,after,pixels}] of groups){
    for(const first of pixels){
      const queue=[first],mask=[];
      const origin=[first%s.w,Math.floor(first/s.w)];
      pixels.delete(first);
      for(const u of queue){
        const x=u%s.w,y=Math.floor(u/s.w);
        mask.push([x-origin[0],y-origin[1]]);
        for(const v of [u+s.w,u-s.w,x?u-1:-1,x<s.w-1?u+1:-1])if(pixels.delete(v))queue.push(v);
      }
      const type=k+'/'+mask;
      if(!records.has(type))records.set(type,[]);
      records.get(type).push({origin,before,after,mask,type});
    }
  }
  return records;
}
const every=(s,t,p,value)=>t.mask.every(([u,v])=>s.rows[p[1]+v]?.[p[0]+u]===value);
function candidate(s,n,first,last,old){
  const d=[last.origin[0]-first.origin[0],last.origin[1]-first.origin[1]];
  if(!!d[0]===!!d[1])return;
  if(!every(n,last,first.origin,last.after))return;
  if(old&&key(old.d)!==key(d))return;
  const previous=old?.first??first.origin;
  const consumed=1+(old?.consumed??1);
  if(!every(n,last,previous,last.after))return;
  let capacity=consumed;
  if(old)capacity=old.capacity;
  else while(every(n,last,at(previous,d,capacity),last.before))capacity++;
  if(capacity<consumed)return;
  if(capacity>consumed&&!every(n,last,at(previous,d,capacity-1),last.before))return;
  return {first:previous,d,consumed,capacity,last};
}
function read(s,x){
  const {first,d,capacity,last}=x;
  let length=0;
  while(length<capacity&&every(s,last,at(first,d,length),last.after))length++;
  for(let i=length;i<capacity;i++)if(!every(s,last,at(first,d,i),last.before))return;
  return capacity-length;
}
export const forecast=x=>({first:x.first,d:x.d,capacity:x.capacity,remaining:x.capacity-x.consumed,
  size:x.last.mask.length,seen:x.consumed,before:x.last.before,after:x.last.after});
export class Quantity{
  constructor(){this.clear()}
  clear(){this.seeds=new Map();this.possible=[];this.leaders=[];this.tests=0;this.inputs=new Set()}
  get best(){return this.leaders[0]}
  get current(){
    if(!this.best)return;
    return {...forecast(this.best),alternatives:this.leaders.length,tests:this.tests,variety:this.inputs.size};
  }
  read(s){
    if(!this.best)return;
    const value=read(s,this.best);
    if(this.leaders.every(x=>read(s,x)===value))return value;
  }
  observe(event,ref){
    if(!event){this.clear();return}
    const {old:s,next:n,edits}=event;
    const before=this.current;
    let judgement,hold=false;
    if(before){
      const actual=this.read(n),predicted=before.remaining-1;
      judgement={...before,predicted,actual,ref,hit:actual==null?null:predicted===actual,
        filled:actual!=null&&actual>before.remaining};
      hold=actual>0&&(actual===predicted||judgement.filled&&actual===before.capacity&&this.tests>=1);
    }
    const signs=increments(s,n,edits),possible=[],found=new Set();
    for(const x of this.possible){
      const p=at(x.last.origin,x.d);
      const item=signs.get(x.last.type)?.find(t=>key(t.origin)===key(p));
      if(!item)continue;
      const value=candidate(s,n,x.last,item,x);
      if(value){
        possible.push(value);
        found.add(item.type+'@'+key(item.origin)+'/'+key(x.d));
      }
    }
    for(const [type,items] of signs){
      const seeds=this.seeds.get(type);
      if(!seeds||seeds.length*items.length>128)continue;
      for(const t of items)for(const u of seeds){
        const v=candidate(s,n,u,t);
        if(!v)continue;
        const signature=type+'@'+key(t.origin)+'/'+key(v.d);
        if(!found.has(signature)){
          possible.push(v);
          found.add(signature);
        }
      }
    }
    this.seeds=signs;
    this.possible=possible;
    const action=event.command;
    const signature=action&&String(action.d)+(action.p?'@'+key(action.p):'');
    if(hold){
      this.leaders=this.leaders.map(x=>({...x,consumed:x.capacity-judgement.actual}));
      if(judgement.hit)this.tests++;
    }else{
      const ranked=possible.filter(x=>x.consumed>=3&&x.capacity>x.consumed&&read(n,x)===x.capacity-x.consumed);
      const comparison=(x,y)=>y.consumed-x.consumed||y.capacity-x.capacity||y.last.mask.length-x.last.mask.length;
      ranked.sort(comparison);
      this.leaders=ranked.filter(x=>!comparison(x,ranked[0]));
      this.tests=0;this.inputs.clear();
    }
    if(this.best&&signature)this.inputs.add(signature);
    return judgement;
  }
}

// One observable can be proposed as an allowance, a residual count or
// a supply. Require an independent mark and freeze the reading before
// the intervention. Its semantic interpretation belongs to the caller.
export function externalScale(counter,s,boxes){
  const meter=counter?.current,rule=counter?.best;
  if(!meter||!rule||meter.alternatives!==1||meter.seen<3||meter.remaining<1||
     counter.read(s)!==meter.remaining)return;
  for(let j=0;j<meter.capacity;j++){
    const p=at(meter.first,meter.d,j);
    for(const shift of rule.last.mask)if(boxes.some(box=>contains(box,at(p,shift))))return;
  }
  const {remaining,capacity,seen}=meter;
  return {remaining,capacity,seen,read:next=>read(next,rule)};
}
