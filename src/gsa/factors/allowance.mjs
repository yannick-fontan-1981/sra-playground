import {at,contains} from './scene.mjs';
import {meters} from './glyphs.mjs';

// Orient a changing display from the first difference with the opening.
// A unit may be a whole detached mark, or one cross section of a bar.
// All pixels in a mark must agree. Ignore the gaps between marks.
export function* points(g,i){
  const start=at(g.first,g.d,i);
  for(let j=0;j<g.thickness;j++)
    for(let k=0;k<g.width;k++)yield at(at(start,g.across,j),g.along,k);
}
export function readStrip(g,frame){
  const rows=frame.rows??frame;
  let gone=0;
  for(let i=0;i<g.length;i++){
    const [a,b]=at(g.first,g.d,i),q=rows[b]?.[a];
    if(q===g.spent&&i===gone)gone++;
    else if(q!==g.fill)return;
    for(const [x,y]of points(g,i))if(rows[y]?.[x]!==q)return;
  }
  return gone;
}
export function strips(s,n,boxes=[]){
  const found=[];
  function inspect(axis,length,order){
    const t=order[0],segmented=order.length>1;
    const thickness=axis===0?t.b:t.a,width=segmented?(axis===0?t.a:t.b):1;
    const margin=axis===0?Math.min(t.y,s.h-1-t.s):Math.min(t.x,s.w-1-t.r);
    if(margin>Math.max(thickness*2,Math.min(s.h,s.w)/16))return;
    if(boxes.some(b=>order.some(u=>contains(b,u.p))))return;
    const stride=segmented?order[1].p[axis]-t.p[axis]:1;
    if(segmented&&(stride<=width||order.some(u=>u.color!==t.color)))return;
    const along=axis===0?[1,0]:[0,1],across=axis===0?[0,1]:[1,0];
    for(const direction of [1,-1]){
      const first=direction>0?[t.x,t.y]:at([t.x,t.y],along,stride*(length-1));
      const spent=n.rows[first[1]][first[0]];
      if(spent===t.color)continue;
      const g={length,width,thickness,fill:t.color,spent,first,
        d:along.map(v=>v?direction*stride:0),along,across,segmented};
      const gone=readStrip(g,n);
      if(!gone||gone*2>=length)continue;
      found.push({...g,unit:gone});
    }
  }
  for(const t of s.all)if(t.rectangular&&t.a!==t.b&&t.scale>=3)inspect(t.a>t.b?0:1,t.scale,[t]);
  for(const {axis,order}of meters(s,false,1))inspect(axis,order.length,order);
  return found;
}

// Competing discretisations. The same picture can correspond to many
// durations. The bound limits search and does not imply an actual deadline.
const modes=['late','nearest','early'];
export function consumed(model,n){
  if(n>=model.duration)return model.length;
  const {length,duration,mode}=model,v=n*length/duration;
  return mode==='late'?Math.floor(v):mode==='early'?Math.ceil(v):Math.round(v);
}
export function clocks(length,ticks,value){
  const hypotheses=[];
  for(let duration=ticks+1;duration<=Math.max(64,4*length);duration++){
    const uniform=length%duration===0;
    const rate=length===duration?'unit':uniform?'multiple':length>duration?'fast':'slow';
    for(const mode of uniform?['exact']:modes){
      const item={length,duration,mode,rate};
      if(consumed(item,ticks)===value&&(ticks===1||consumed(item,ticks-1)===0))hypotheses.push(item);
    }
  }
  return hypotheses;
}
const category=g=>g.segmented?'discrete':g.spanning?'spanning':'gauge';
const term=q=>q.rate+'/'+q.mode;
function families(models){
  const map=new Map();
  for(const m of models){
    const id=term(m);
    if(!map.has(id))map.set(id,[]);
    map.get(id).push(m);
  }
  return map;
}
// Donors have one vote per fitted strip shared among compatible families.
// Learn presentation -> encoding, never a position, pigment, exact length,
// action sequence, level, product name or a duration from another world.
export function learnClocks(examples){
  const votes={};
  for(const {g,models,hits} of examples){
    if(hits<3||!models.length)continue;
    const groups=families(models),k=category(g),entry=votes[k]??={};
    for(const key of groups.keys())entry[key]=(entry[key]??0)+1/groups.size;
  }
  return votes;
}
function choose(mass){
  return [...mass].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0]?.[0];
}
export function anticipate(t,steps=1,prior){
  const {g,models,ticks}=t,options=new Map(),times=new Map();
  const experience=prior?.[category(g)];
  let total=0;
  for(const [key,group] of families(models)){
    const simple=group[0].mode==='exact';
    const weight=((simple?4:1)+(experience?.[key]??0))/group.length;
    for(const q of group){
      const remaining=q.duration-ticks,amount=consumed(q,ticks+steps);
      options.set(amount,(options.get(amount)??0)+weight);
      times.set(remaining,(times.get(remaining)??0)+weight);
      total+=weight;
    }
  }
  if(!total)return;
  const amount=choose(options),remaining=choose(times);
  return {amount,probability:options.get(amount)/total,unanimous:options.size===1,
    remaining,minimum:Math.min(...times.keys()),maximum:Math.max(...times.keys()),
    due:[...times].filter(([n])=>n<=steps).reduce((v,[,w])=>v+w,0)/total};
}

// An independent observer receives every transition, whatever proposed the
// action. A return to full need not be a loss. The board and the public
// outcome are needed to tell a refill from a restart or a change of scene.
export class Allowance{
  constructor(prior){this.prior=prior;this.clear()}
  clear(){
    this.active=[];this.elapsed=0;this.seen=new Set();this.opening=undefined;this.earlier=[];
  }
  get best(){return this.active[0]}
  forecast(steps=1){if(this.best)return anticipate(this.best,steps,this.prior)}
  observe(s,n,boxes=[]){
    if(!s||!n||s.w!==n.w||s.h!==n.h){this.clear();return []}
    const events=[];
    this.elapsed++;
    const keep=[];
    for(const track of this.active){
      const {g,models,ticks,value}=track,actual=readStrip(g,n);
      const predicted=anticipate(track,1,this.prior);
      const revived=actual===0&&value>0;
      const rest=revived?models:models.filter(m=>consumed(m,ticks+1)===actual);
      const event=actual==null?'lost':revived?'restored':!rest.length?'rejected':
        actual===g.length?'empty':'progress';
      events.push({g,predicted,actual,event,hit:predicted.amount===actual});
      if(event==='progress'||revived){
        keep.push({g,models:rest,ticks:revived?0:ticks+1,value:actual,
          hits:track.hits+Number(!revived),restored:track.restored+Number(revived)});
      }
    }
    if(this.elapsed<=4){
      this.opening??=s;
      for(const v of strips(this.opening,n,boxes)){
        const key=[v.first,v.d,v.length].join('/');
        if(this.seen.has(key))continue;
        this.seen.add(key);
        if(this.earlier.some(x=>readStrip(v,x)!==0))continue;
        const models=clocks(v.length,this.elapsed,v.unit);
        if(!models.length)continue;
        const spanning=v.length===(v.d[0]?s.w:s.h);
        const g={...v,spanning};
        keep.push({g,models,value:v.unit,ticks:this.elapsed,hits:0,restored:0});
      }
      if(this.elapsed===4){this.opening=undefined;this.earlier=[]}
      else this.earlier.push(n.rows);
    }
    this.active=keep.sort((a,b)=>b.hits-a.hits||b.g.length-a.g.length);
    return events;
  }
}
