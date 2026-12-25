// A shape can be decomposed into a stable marker, variable paint and
// orientation. Changing the paint leaves positions and holes intact.
// A third component the colour of the enclosing surface is ambiguous.
import {key,contains,taxicab} from './scene.mjs';
import {reduce,figures} from './figures.mjs';
import {changes,form,shapeChange} from './orbits.mjs';
const field=new WeakMap();
export function readings(s){
  if(field.has(s))return field.get(s);
  const values=figures(s).slice();
  const seen=new Set(values.map(t=>key(t.p)+'/'+t.identity));
  for(const u of s.objects){
    if(!u.bounded||u.rectangular||u.scale*3>Math.min(s.w,s.h))continue;
    const inside=s.objects.filter(x=>x.color!==u.color&&
      contains(u.bbox,[x.x,x.y])&&contains(u.bbox,[x.r,x.s]));
    if(!inside.length||inside.length>48)continue;
    const t=reduce(inside);
    if(t&&!seen.has(key(t.p)+'/'+t.identity)){
      values.push(t);
      seen.add(key(t.p)+'/'+t.identity);
    }
  }
  field.set(s,values);
  return values;
}
export function extend(s,list,held){
  const all=readings(s);
  const pairs=new Map(list.map(v=>[key(v.display.p)+'/'+key(v.target.p),v]));
  for(const a of all)for(const b of all){
    if(a===b||a.scale===b.scale||a.a!==b.a||a.b!==b.b||
       taxicab(a.p,b.p)<=Math.max(a.scale,b.scale)*Math.max(a.a,a.b))continue;
    const k=key(a.p)+'/'+key(b.p);
    if(held.has(k))continue;
    const prior=pairs.get(k);
    if(prior){
      const exact=prior.display.a===prior.target.a&&prior.display.b===prior.target.b&&
        palette(prior.display).length===palette(prior.target).length;
      if(exact&&prior.display.mass>=a.mass)continue;
    }
    if(palette(a).length!==palette(b).length)continue;
    pairs.set(k,{display:a,target:b,ops:changes(a,b),alike:a.identity===b.identity,
      unique:false,scaled:true,uncertain:true});
  }
  return [...pairs.values()];
}
const palette=a=>[...new Set(a.tokens.filter(x=>x>=0))];
export function difference(a,b){
  const p=palette(a),q=palette(b);
  if(p.length!==q.length)return;
  const x=p.filter(t=>!q.includes(t)),y=q.filter(t=>!p.includes(t));
  if(x.length===1&&y.length===1)return [x[0],y[0]];
}
export function replace(a,change){
  return shapeChange(a,{d:0,palette:[change]});
}
export function variation(a,b){
  const change=difference(a,b);
  const r=change?replace(a,change):a;
  if(change&&form(r)===form(b))return {mode:'paint',change};
  if(changes(a,b).some(t=>t.fixed&&t.d!==0))return {mode:'orient'};
  const p=palette(a),q=palette(b);
  if(p.length===q.length&&p.every(t=>q.includes(t)))return {mode:'rewrite'};
  return {mode:'other'};
}
export function traceChange(rule,a,b){
  const {mode,change}=variation(a,b);
  if(rule.mode===undefined)rule.mode=mode;
  else if(rule.mode!==mode)rule.mode='other';
  if(change){
    rule.paint??=new Map();
    const [x,y]=change;
    const answers=rule.paint.get(x)??new Set();
    answers.add(y);
    rule.paint.set(x,answers);
  }
}
export function projectChange(rule,x,target,memory){
  if(rule.mode==='paint'){
    const differenceFromGoal=difference(x,target);
    if(!differenceFromGoal)return memory.predict(rule,x);
    const hues=rule.paint?.get(differenceFromGoal[0]);
    if(!hues)return [];
    return [...hues].map(y=>replace(x,[differenceFromGoal[0],y]));
  }
  return memory.predict(rule,x);
}