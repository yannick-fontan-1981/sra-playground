// One external impulse can have several internal effects with different
// periods. First predict the space available at the event. Within that
// space repeatedly apply the same displacement, resolving dependencies
// between objects before moving any of them.
import {unit} from '../../factors/scene.mjs';
import {shift} from './receiving-sites.mjs';
import {connect} from './priced-continuations.mjs';

export function occupied(q,w){
  const i=q.left+w*q.top,a=[];
  for(let y=0;y<q.height;y++)for(let x=0;x<q.width;x++)a.push(i+x+w*y);
  return a;
}
function advance(x,q,reflect){
  if(!q.dx&&!q.dy)return q;
  for(const sign of reflect?[1,-1]:[1]){
    const dx=sign*q.dx,dy=sign*q.dy,left=q.left+dx,top=q.top+dy;
    if(left<0||top<0||left+q.width>x.w||top+q.height>x.h)continue;
    const next={...q,left,top,dx,dy};
    if(!occupied(next,x.w).some(p=>x.solid.has(p)))return next;
  }
  return q;
}
export function id(s){
  const roles=s.roles.map(v=>v.at+':'+v.type).sort();
  return roles.join(',')+'/'+s.obstructions.map(q=>[q.left,q.top,q.dx,q.dy].join(':')).join(',');
}
export function accepts(x,v,law){
  const seat=x.seats.get(v.at);
  return !!seat&&(law.any||seat.type===null||seat.type===v.type);
}
export const satisfied=(x,s,law)=>s.roles.every(v=>accepts(x,v,law));

// A chain can leave as a group only when its head can leave. Cycles
// with no vacancy do not justify moving. Opposing simultaneous claims
// cannot occur under a common translation.
export function released(now,next){
  const occupancy=new Map(now.map((p,j)=>[p,j]));
  const admitted=new Set();
  for(let before=-1;before<admitted.size;){
    before=admitted.size;
    for(const [j,p]of next.entries()){
      const k=occupancy.get(p);
      if(p>=0&&(k==null||admitted.has(k)))admitted.add(j);
    }
  }
  return admitted;
}
export function transport(x,state,d,law,record){
  if(!unit[d]||d===0)return;
  const [u,v]=unit[d];
  const obstructions=law.drift?state.obstructions.map(q=>advance(x,q,law.reflect)):state.obstructions;
  const taken=new Set(obstructions.flatMap(q=>occupied(q,x.w)));
  const roles=state.roles.map(q=>({...q}));
  if(roles.some(t=>taken.has(t.at)))return;
  const origins=roles.map(t=>t.at);
  const span=u?x.w:x.h;
  for(let n=1;n<=(law.rest?span:1);n++){
    const now=roles.map(t=>t.at);
    const next=roles.map((t,j)=>{
      if(law.lock&&accepts(x,t,law)||!law.group&&j)return -1;
      const p=shift(x,t.at,u,v,law.cyclic);
      if(p<0||p===origins[j]||x.solid.has(p))return -1;
      return p;
    });
    const moving=roles.length===1?(next[0]>=0?[0]:[]):[...released(now,next)];
    if(!moving.length)break;
    for(const j of moving){
      const at=next[j];
      if(taken.has(at))return;
      const t=roles[j],before=t.type;
      t.at=at;
      if(law.transmit&&x.change.has(at))t.type=x.change.get(at);
      if(record)record.push({j,from:now[j],at,before,type:t.type,wrapped:
        Math.abs((now[j]%x.w)-(at%x.w))>1||Math.abs(Math.floor(now[j]/x.w)-Math.floor(at/x.w))>1});
    }
  }
  return {roles,obstructions};
}

export function search(x,state,law,ctx,g){
  const {remaining,cost}=ctx;
  if(!g.spend('formed',x.directions.length,1))return;
  const operations=x.directions.map(d=>({price:1,action:d,apply(s){
    const next=transport(x,s,d,law);
    if(next)return {state:next};
  }}));
  return connect(state,operations,{id,remaining,cost,reserve:x.inks.length*4,
    complete:s=>satisfied(x,s,law)});
}
