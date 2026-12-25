// A displacement can have an ordinary part and an additional motion.
// Test a visible boundary condition for that residual before propagating
// it to other positions. A contrary landing can withdraw the prediction.
import {move,key,at,taxicab,unit} from './scene.mjs';
import {destination} from './carrier.mjs';

function region(g,q){
  const x=q[0]-Math.floor((g.w-1)/2),y=q[1]-Math.floor((g.h-1)/2);
  return [x,y,x+g.w-1,y+g.h-1];
}
export function borders(s,g,q){
  const rect=region(g,q),marks=[];
  for(let axis=0;axis<2;axis++)for(const sign of [-1,1]){
    const side=axis+(sign<0?2:0),across=+!axis;
    const p=q.slice();
    p[axis]=rect[side]-sign;
    const t=s.label(p);
    if(!t?.rectangular||!t.bounded||g.parts.includes(t))continue;
    if(t.bbox[across]!==rect[across]||t.bbox[across+2]!==rect[across+2])continue;
    if(t.bbox[axis+(sign>0?2:0)]!==p[axis])continue;
    const length=t.bbox[across+2]-t.bbox[across]+1,width=t.bbox[axis+2]-t.bbox[axis]+1;
    if(width>=length)continue;
    marks.push({relation:t.color+'/'+(length/width),normal:axis?[0,sign]:[sign,0]});
  }
  return marks;
}
// Compare free travel with a constant distance. Keep both explanations
// until a different amount of space distinguishes them.
function space(s,g,q,coverage,unknown){
  const [x,y,x1,y1]=region(g,q);
  if(x<0||y<0||x1>=s.w||y1>=s.h)return false;
  let clear=0;
  const passes=t=>t.color===unknown||g.floor.has(t.color)||g.parts.includes(t);
  if(coverage==='center')return passes(s.label(q));
  for(let v=y;v<=y1;v++)for(let u=x;u<=x1;u++)clear+=Number(passes(s.label([u,v])));
  if(coverage==='some')return clear>0;
  return coverage==='all'?clear===g.w*g.h:2*clear>g.w*g.h;
}
function freeDistance(s,g,q,d,coverage,unknown){
  let count=0;
  while(space(s,g,at(q,d,(count+1)*g.rate),coverage,unknown))count++;
  return count;
}
export const proposal=(g,c)=>at(g.center,unit[c.d],g.rate*g.sign[+!!unit[c.d][1]]);
export class Drift {
  rules=new Map();
  constructor(options={}){this.options=options}
  observe(s,groups,c,event,ref,unknown){
    if(!event||!move(c.d))return [];
    const result=[];
    for(const g of groups){
      const q=proposal(g,c),actual=destination(g,event.delta);
      if(!actual||!taxicab(g.center,actual))continue;
      for(const {relation,normal} of borders(s,g,q)){
        const distance=taxicab(q,actual)/g.rate;
        const old=this.rules.get(relation);
        if(!Number.isInteger(distance)||!distance||key(at(q,normal,distance*g.rate))!==key(actual)){
          if(old)old.no++;
          continue;
        }
        const rule=old??{yes:0,no:0,coverage:['most','all','center','some'],distance};
        rule.yes++;
        rule.ref=ref;
        const free=Object.fromEntries(rule.coverage.map(k=>[k,freeDistance(s,g,q,normal,k)]));
        // A strip that is still occluded is not evidence of a wall.
        // Retain hypotheses compatible with either end of the interval.
        const upper=unknown==null?free:Object.fromEntries(rule.coverage.map(k=>
          [k,freeDistance(s,g,q,normal,k,unknown)]));
        rule.coverage=rule.coverage.filter(k=>free[k]<=distance&&distance<=upper[k]);
        if(rule.distance!==distance)rule.distance=null;
        this.rules.set(relation,rule);
        result.push({relation,q,actual,normal,distance,free,...upper!==free&&{upper},ref});
      }
    }
    return result;
  }
  projector(s,g){
    const memo=new Map();
    return q=>{
      if(!this.rules.size)return;
      const k=key(q);
      if(memo.has(k))return memo.get(k);
      const sites=[];
      for(const {relation,normal} of borders(s,g,q)){
        const rule=this.rules.get(relation);
        if(!rule||rule.yes<=rule.no)continue;
        const distances=rule.coverage.map(k=>freeDistance(s,g,q,normal,k));
        // An unexplained residual is still an observation. Transferring
        // a fixed distance, however, requires repetition if none of the
        // support hypotheses fitted the first event.
        const fallback=this.options.single||rule.yes>1?rule.distance:null;
        const count=this.options.constant?rule.distance:distances[0]??fallback;
        if(!count)continue;
        const to=at(q,normal,count*g.rate),r=region(g,to);
        if(r[0]<0||r[1]<0||r[2]>=s.w||r[3]>=s.h)continue;
        const alternatives=[...new Set([...distances,rule.distance].filter(n=>n!=null&&n!==count))];
        sites.push({relation,normal,from:q,to,ref:rule.ref,alternatives,
          discriminating:alternatives.length>0,earlier:rule.yes,contradictions:rule.no});
      }
      const next=sites.length===1?sites[0]:undefined;
      memo.set(k,next);
      return next;
    };
  }
}
