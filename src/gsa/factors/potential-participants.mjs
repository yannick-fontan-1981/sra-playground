// A visible part may acquire a role before it has ever moved. Expose
// the same alternatives for every stable recipient, and bind effects
// of a preparation separately from the local record of responses.
import {at,key,move,unit,descriptive} from './scene.mjs';

const unique=(s,t)=>s.kinds.get(t.kind)?.length===1?s.kinds.get(t.kind)[0]:undefined;
const projected=(x,y,d)=>x*unit[d][0]+y*unit[d][1];
const add=(s,k,condition)=>{if(condition)s.push(k)};
const point=(t,[x,y])=>[t.x+x,t.y+y];
function changes(s,n){
  const sites=[];
  for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++)if(s.rows[y][x]!==n.rows[y][x]){
    sites.push({x,y,from:s.label([x,y]),to:n.label([x,y])});
  }
  return sites;
}
function describeChange(s,n,c,t,prior,marks){
  let distance=Infinity,removed=false,added=false,shape=false,related=false,remote=false;
  const nearest=[];
  for(const {x,y,from,to}of marks){
    const value=Math.max(t.x-x,x-t.r,t.y-y,y-t.s,0);
    if(value<distance){distance=value;nearest.length=0}
    if(value===distance)nearest.push([x,y]);
    if(from?.color===t.color)removed=true;
    if(to?.color===t.color)added=true;
    if(from?.shape===t.shape||to?.shape===t.shape)shape=true;
    if(from?.bounded&&to?.bounded)related=true;
    if(value>t.scale)remote=true;
  }
  const r=[];
  add(r,'activation',c.d===5);add(r,'pointed',!!c.p);add(r,'translated',move(c.d));
  add(r,'silent',!marks.length);add(r,'partial',marks.length>0&&marks.length<=t.area);
  add(r,'touch',distance<=1);add(r,'near',distance<=t.scale);
  add(r,'distant',remote);add(r,'isolated change',!remote&&marks.length);
  add(r,'appearance lost',removed);add(r,'appearance gained',added);
  add(r,'shape involved',shape);add(r,'both bounded',related);
  add(r,'more copies',prior.count<t.count);add(r,'fewer copies',prior.count>t.count);
  add(r,'adjacency gained',prior.neighbors.size<t.neighbors.size);
  add(r,'adjacency lost',prior.neighbors.size>t.neighbors.size);
  if(c.p){
    const hit=s.label(c.p);
    add(r,'selected',hit===prior);add(r,'related selection',hit?.color===t.color);
    add(r,'selected peer',hit?.shape===t.shape);
    add(r,'selected neighbor',prior.neighbors.has(hit?.i));
    add(r,'visible selection',s.label(c.p)?.color!==n.label(c.p)?.color);
  }
  return {r,distance,nearest};
}
function directions(n,t,d,context,c,base){
  const s=base.slice();
  const r=context.r.slice(),unitDir=unit[d],forward=new Set(),back=new Set();
  let edge=false,behind=false;
  for(const p of t.mask){
    const q=point(t,p);
    const x=n.label(at(q,unitDir)),y=n.label(at(q,unitDir,-1));
    if(!x)edge=true;else if(x!==t)forward.add(x);
    if(!y)behind=true;else if(y!==t)back.add(y);
  }
  const front=[...forward],opposite=[...back];
  add(s,'edge ahead',edge);add(s,'edge behind',behind);
  add(s,'single front',front.length===1);
  add(s,'free span',!!front.length&&front.every(u=>!u.bounded));
  add(s,'small front',front.some(u=>u.area<t.area));
  add(s,'shape ahead',front.some(u=>u.shape===t.shape));
  add(s,'wider',front.some(u=>u.area>t.area));
  add(s,'similar sides',front.some(x=>opposite.some(y=>x.color===y.color)));
  add(s,'along',unitDir[0]?t.a>t.b:t.a<t.b);
  if(move(c.d)){
    const k=projected(...unit[c.d],d);
    add(r,'same command',k>0);add(r,'opposed command',k<0);
  }
  let ahead=false,after=false,alignment=false;
  for(const [x,y]of context.nearest){
    const v=projected(2*x-t.x-t.r,2*y-t.y-t.s,d);
    if(v>0)ahead=true;
    if(v<0)after=true;
    if(unitDir[0]?y>=t.y&&y<=t.s:x>=t.x&&x<=t.r)alignment=true;
  }
  add(r,'ahead',ahead);add(r,'behind',after);add(r,'in line',alignment);
  if(c.p){
    const k=projected(2*c.p[0]-t.x-t.r,2*c.p[1]-t.y-t.s,d);
    add(r,'toward selection',k>0);add(r,'away from selection',k<0);
  }
  return {s,r};
}
function experience(t,d,history){
  const self=history.get(t.kind),h=[];
  if(self){
    add(h,'moved',self.moves);add(h,'repeated',self.moves>1);
    add(h,'known command',self.used.has(d));add(h,'static',self.still.has(d));
    add(h,'denial',self.last===false);add(h,'earlier',self.last===true);
    add(h,'variable',self.used.has(d)&&self.still.has(d));
  }
  for(const [k,record]of history){
    if(k===t.kind||!record.moves)continue;
    add(h,'same form',record.shape===t.shape);
    add(h,'same appearance',record.color===t.color);
    add(h,'another mobile part',record.used.has(d));
  }
  return [...new Set(h)];
}
export class PotentialParticipants{
  constructor(){this.clear()}
  clear(){this.history=new Map();this.scene=undefined}
  observe(s,c,n){
    if(!s||!n||!Number.isInteger(c?.d)||s.h!==n.h||s.w!==n.w){this.clear();return}
    if(move(c.d))for(const t of s.objects){
      if(t.copies!==1)continue;
      const later=unique(n,t);
      if(!later)continue;
      let record=this.history.get(t.kind);
      if(!record){
        record={shape:t.shape,color:t.color,used:new Set(),still:new Set(),moves:0};
        this.history.set(t.kind,record);
      }
      record.last=key(t.p)!==key(later.p);
      if(record.last){record.moves++;record.used.add(c.d)}else record.still.add(c.d);
    }
    this.scene={s,c,n};
  }
  propose(menu){
    if(!this.scene)return [];
    const {s,c,n}=this.scene,marks=changes(s,n),directionsOffered=[...new Set(menu.filter(move))],all=[];
    for(const t of n.objects){
      if(t.copies!==1)continue;
      const prior=unique(s,t);
      if(prior?.signature!==t.signature)continue;
      const context=describeChange(s,n,c,t,prior,marks);
      const base=Object.entries(descriptive(t)).filter(([,v])=>v).map(([k])=>k);
      for(const d of directionsOffered){
        const {s:shape,r:effect}=directions(n,t,d,context,c,base);
        all.push({d,id:prior.i,recipient:t.i,shape,effect,history:experience(t,d,this.history),
          proximity:1/(1+context.distance)});
      }
    }
    return all;
  }
}
export function terms(claim,include){
  const facts=claim.shape.map(k=>'shape/'+k);
  if(include.includes('R'))for(const k of claim.effect)facts.push('effect/'+k);
  if(include.includes('H'))for(const k of claim.history)facts.push('history/'+k);
  return facts;
}
