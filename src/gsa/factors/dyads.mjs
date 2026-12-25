// The relation between two interventions can survive a change of
// origin, rotation, reflection, scale and number of alternatives.
// Compare each endpoint relative to its neighbours in both scenes.
import {analogues,homologous,prototype} from './similarity.mjs';
import {encode} from './induction.mjs';

const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const between=(a,b)=>[b.x+b.r-a.x-a.r,b.y+b.s-a.y-a.s];
const length=v=>Math.abs(v[0])+Math.abs(v[1]);
const near=new WeakMap();
function local(s,x){
  if(near.has(x))return near.get(x);
  let radius=Infinity,vectors=[];
  const group=analogues(s,x);
  for(const y of group)if(x!==y){
    const v=between(x,y),d=length(v);
    if(!d||d>radius)continue;
    if(d<radius){vectors=[];radius=d}
    vectors.push(v);
  }
  const answer={group,radius,vectors,contour:prototype(x).contour};
  near.set(x,answer);
  return answer;
}
function aspect(s,x,axis){
  const {radius,vectors,contour}=local(s,x);
  const span=length(axis);
  let facing=0;
  for(const v of vectors){
    const orientation=dot(v,axis);
    const straight=v[0]*axis[1]===v[1]*axis[0];
    facing|=orientation===0?1:orientation>0?straight?2:4:straight?8:16;
  }
  return {contour,ink:x.color,contact:span===radius,facing,
    side:x.margin<x.scale,uniform:x.rectangular,
    ratio:span/(2*x.scale),size:x.area/(x.a*x.b)};
}
export function dyad(s,a,b){
  if(!a||!b||a===b)return;
  const v=between(a,b);
  if(!length(v))return;
  const first=aspect(s,a,v),last=aspect(s,b,v);
  const count=support=>{
    let inner=0;
    for(const t of support)if(t!==a&&t!==b){
      const u=between(a,t);
      if(u[0]*v[1]===u[1]*v[0]&&dot(u,v)>0&&dot(u,v)<dot(v,v))inner++;
    }
    return inner;
  };
  return {first,last,inner:count(local(s,a).group),other:count(local(s,b).group),aligned:!v[0]||!v[1],diagonal:Math.abs(v[0])===Math.abs(v[1]),
    sameInk:a.color===b.color,sameForm:first.contour===last.contour,peers:homologous(a)===homologous(b),
    peersNear:first.contact&&last.contact,touch:a.neighbors.has(b.i)};
}
export const dyadFacts=['oneMark','otherMark','oneForm','otherForm','shapePair','commonInk','peerPair',
 'oneLike','otherLike','series','compatible','oneRim','otherRim','oneFill','otherFill','oneSolid','otherSolid',
 'oneFacing','otherFacing','oneGap','otherGap','oneNear','otherNear','mutual','sameLine','straight','ordinal','sameRank',
 'separation','adjacent'];
const comparable=(p,q)=>Math.max(p,q)<=1.5*Math.min(p,q);
export function relate(seen,now,blind=false){
  const {first:a,last:b}=seen,{first:x,last:y}=now;
  const flags={oneMark:a.ink===x.ink,otherMark:b.ink===y.ink,
    oneForm:a.contour===x.contour,otherForm:b.contour===y.contour,
    oneRim:a.side===x.side,otherRim:b.side===y.side,oneFill:a.size===x.size,otherFill:b.size===y.size,
    oneSolid:a.uniform===x.uniform,otherSolid:b.uniform===y.uniform};
  if(!blind)Object.assign(flags,{
    shapePair:seen.sameForm&&now.sameForm,commonInk:seen.sameInk&&now.sameInk,peerPair:seen.peers&&now.peers,
    oneLike:seen.sameInk===now.sameInk,otherLike:seen.sameForm===now.sameForm,
    series:seen.peers===now.peers,compatible:seen.aligned===now.aligned&&seen.diagonal===now.diagonal,
    oneFacing:a.facing!==0&&a.facing===x.facing,otherFacing:b.facing!==0&&b.facing===y.facing,
    oneGap:comparable(a.ratio,x.ratio),otherGap:comparable(b.ratio,y.ratio),
    oneNear:a.contact&&x.contact,otherNear:b.contact&&y.contact,mutual:seen.peersNear&&now.peersNear,
    sameLine:seen.aligned&&now.aligned,straight:seen.diagonal&&now.diagonal,
    ordinal:seen.inner===now.inner,sameRank:seen.inner&&seen.inner===now.inner,
    separation:!!seen.inner===!!now.inner,adjacent:seen.touch&&now.touch});
  return encode(flags,dyadFacts);
}
export function resemblance(sources,anchor){
  let best;
  for(const t of sources){
    const p=t.first;
    const score=Number(p.ink===anchor.color)+Number(p.contour===prototype(anchor).contour);
    if(!best||score>=best.score)best={t,score};
  }
  return best?.t;
}
