// Distinguish a displacement, a change of occupied extent, and the
// disappearance of a marked condition. No mapping from mark to law is
// provided. Carry only the normalized form and its measured relation.
import {matches} from './correlated-sites.mjs';
import {contains} from '../../factors/scene.mjs';

export function exchange(){
  let archive=new Map(),pending;
  return {
    boundary(revoked){
      archive=revoked||!pending?new Map():pending;
      pending=undefined;
    },
    load:()=>structuredClone(archive),
    settle(x,cost){
      if(!x.projection?.finish||x.failed||!cost.assess(0,1+x.terms.size*4))return;
      pending=structuredClone(x.terms);
      return {forms:[...pending],local:x.acquired,carry:x.carried};
    }
  };
}

export function insideGoal(p,box){
  return contains(box,[p.x,p.y])&&contains(box,[p.x+p.a-1,p.y+p.b-1]);
}
export function centered(p,seat){
  const x=seat.center[0]-(p.a-1)/2,y=seat.center[1]-(p.b-1)/2;
  if(Number.isInteger(x)&&Number.isInteger(y))
    return {...p,x,y,origin:[x,y],last:seat.center};
}
export function stateKey(p){
  return [p.x,p.y,p.a,p.b,p.d,p.free,p.origin.join('.'),p.last?.join('.')].join('/');
}
export function resized(p,change,options){
  const [w,h]=change.before,[u,v]=change.after;
  const inverse=p.a===u&&p.b===v;
  if(inverse?options.oneWayExtent:p.a!==w||p.b!==h)return;
  const [a,b]=inverse?change.before:change.after;
  const anchor=(q,o,n)=>options.noResidual?q:o+Math.floor((q-o)/n)*n;
  const x=p.a>=a?p.x:anchor(p.x,p.origin[0],a);
  const y=p.b>=b?p.y:anchor(p.y,p.origin[1],b);
  return {...p,x,y,a,b,origin:[x,y]};
}

function differentSize(scene,{role},body,g){
  const front=scene.label([body.x,body.y]);
  if(!front?.rectangular||![role.front,role.tail].includes(front.color))return;
  const {d}=body;
  const side=front.color===role.front?d:d%2?d+1:d-1;
  const x=front.x-(side===4?front.a:0),y=front.y-(side===2?front.b:0);
  const u={...body,x,y,a:front.a*(d>2?2:1),b:front.b*(d>2?1:2)};
  if(!g.spend('comparisons',u.a*u.b)||u.a===body.a&&u.b===body.b||!matches(scene,role,u))return;
  u.origin=[u.x,u.y];
  return u;
}
export function unlatched(s,v){
  return s.rows[v.core[1]][v.core[0]]!==v.tag&&
    v.gates.every(([x,y,u,w])=>s.rows[y][x]!==v.tag&&s.rows[w][u]!==v.tag);
}
export function identifyEffect(s,x,sign,g){
  const {state:p,role,barriers,seats}=x;
  if(!g.spend('comparisons',(1+seats.length)*p.a*p.b+barriers.length*3))return;
  if(matches(s,role,p)){
    const passed=barriers.flatMap((v,i)=>p.free&(1<<i)||!unlatched(s,v)?[]:[i]);
    if(passed.length!==1||!sign.inks.includes(barriers[passed[0]].ink))return;
    return {state:{...p,free:p.free|(1<<passed[0])},change:{kind:'release'}};
  }
  const resized=differentSize(s,x,p,g);
  if(resized)return {state:resized,change:{kind:'extent',before:[p.a,p.b],after:[resized.a,resized.b]}};
  const candidates=seats.filter(t=>sign.inks.includes(t.ink)).map(t=>centered(p,t)).filter(q=>q&&matches(s,role,q));
  if(candidates.length===1)return {state:candidates[0],change:{kind:'displacement'}};
}

export function update(x,sign,found,g){
  const before=x.terms.get(sign.signature),change=found.change;
  const equivalent=before?.kind===change.kind&&
    (change.kind!=='extent'||[before.before,before.after].every(v=>
      String(v)===String(change.after)||String(v)===String(change.before)));
  if(!g.spend('links',1+sign.positions.length))return;
  if(equivalent)return {change,reused:true};
  if(before){
    x.terms.delete(sign.signature);
    return {change,withdrawn:before};
  }
  x.terms.set(sign.signature,change);
  x.acquired.push(sign.signature);
  return {change,learned:sign.signature};
}
