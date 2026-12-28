// Transformations are hypotheses about a relationship, not a property
// of a game. Discover the admissible symmetries *and* the substitutions
// for an observed pair. Retain all rivals when the form is ambiguous.
import {margin} from './geometry.mjs';
import {by,key,taxicab,contains} from './scene.mjs';
import {figures,discrepancies} from './figures.mjs';
export function orient(t,d){
  const {a,b,tokens}=t;
  const w=d&1?b:a,h=d&1?a:b;
  const values=Array(tokens.length);
  for(let j=0;j<tokens.length;j++){
    const x=j%a,y=Math.floor(j/a),u=d&1?y:x,v=d&1?x:y;
    values[(d&4?h-1-v:v)*w+(d&2?w-1-u:u)]=tokens[j];
  }
  return {a:w,b:h,tokens:values};
}
export function form(t){
  return t.a+'x'+t.b+'/'+t.tokens.join(',');
}
export const distinctForms=items=>[...new Map(items.map(t=>[form(t),t])).values()];
export const palette=a=>[...new Set(a.tokens.filter(x=>x>=0))];
const fixed=x=>x.every(([a,b])=>a===b);
export function changes(a,b){
  if(a.mass!==b.mass||a.a*a.b!==b.a*b.b)return [];
  const links=[];
  for(let d=0;d<8;d++){
    const rotated=orient(a,d);
    if(rotated.a!==b.a||rotated.b!==b.b)continue;
    const map=new Map(),reverse=new Map();
    let agree=true;
    for(let j=0;j<b.tokens.length;j++){
      const left=rotated.tokens[j],right=b.tokens[j];
      if(left<0&&right<0)continue;
      if(left<0||right<0||(map.has(left)&&map.get(left)!==right)||
          (reverse.has(right)&&reverse.get(right)!==left)){agree=false;break}
      map.set(left,right);reverse.set(right,left);
    }
    if(agree){
      const palette=[...map];
      links.push({d,palette:palette.filter(([a,b])=>a!==b),fixed:fixed(palette)});
    }
  }
  return links;
}
export function shapeChange(x,op){
  const y=orient(x,op.d);
  const palette=new Map(op.palette);
  const tokens=y.tokens.map(t=>palette.get(t)??t);
  return {...y,tokens,mass:x.mass};
}
const family=t=>[Math.min(t.a,t.b),Math.max(t.a,t.b),t.mass].join('/');
export function counterparts(s,options={}){
  const pairs=new Map(),limit=options.maxCopies??8;
  for(const group of by(figures(s),family).values()){
    if(group.length<2||group.length>limit)continue;
    for(const a of group)for(const b of group){
      const p=margin(s,a),q=margin(s,b);
      if(p>=q||taxicab(a.p,b.p)<=Math.max(a.scale,b.scale)*Math.max(a.a,a.b)||
         contains(a.bbox,b.p)||contains(b.bbox,a.p))continue;
      const ops=changes(a,b);
      if(!ops.length)continue;
      const alike=a.identity===b.identity;
      const identity=[key(a.p),key(b.p)].join('/');
      const old=pairs.get(identity);
      if(old&&old.display.mass>=a.mass)continue;
      pairs.set(identity,{display:a,target:b,ops,alike,unique:group.length===2,
        scaled:a.scale!==b.scale,edge:p<Math.min(s.w,s.h)/6});
    }
  }
  if(options.broader){
    for(const {display:a,target:b} of discrepancies(s)){
      const id=[key(a.p),key(b.p)].join('/');
      const old=pairs.get(id);
      if(!old||old.display.mass<a.mass)pairs.set(id,{display:a,target:b,ops:changes(a,b),alike:false,
        unique:true,scaled:a.scale!==b.scale,edge:margin(s,a)<Math.min(s.w,s.h)/6});
    }
  }
  return [...pairs.values()];
}
export function sameSlot(a,b){
  return a.scale===b.scale&&key(a.p)===key(b.p)&&a.a===b.a&&a.b===b.b;
}
