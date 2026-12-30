// A committee of shortest explanations of a requested public effect.
// Templates only describe relations to an operand or a preceding event.
// Rules retain no address, colour, action number or object identity.
import {requirements,testRequirements} from './requirements.mjs';
import {at,move,unit,locus} from './scene.mjs';
import {readings,continuation} from './conditions.mjs';
import {channel} from './case-evidence.mjs';

export const conditionBudget=Object.freeze({history:32,width:3,limit:256});
const known=x=>typeof x==='boolean';
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];

// Observed motion supplies candidates, not a claim of control. Only
// continue a stationary candidate for one missed displacement and only
// while its occupant is still visually compatible.
export function extendPast(past,c,n,observation){
  if(!observation||!n)return [];
  let motion=continuation(n,observation.delta.pairs)
    .map(m=>({...m,kind:n.label(m.p)?.kind}));
  if(!motion.length)motion=(past.at(-1)?.motion??[]).filter(m=>
    !m.retained&&m.kind!=null&&m.kind===n.label(m.p)?.kind).map(m=>({...m,retained:true}));
  return [...past.slice(-1),{c,facts:observation.facts,motion}];
}

function recent(c,past){
  const a=past.at(-1),b=past.at(-2);
  const v={'prior':!!a,'earlier':!!b};
  if(!a)return v;
  v['same-mode']=channel(c)===channel(a.c);
  v.repeat=c.d===a.c.d;
  if(move(c.d)&&move(a.c.d)){
    const d=dot(unit[c.d],unit[a.c.d]);
    v.reverse=d<0;v.turn=d===0;
  }
  if(c.p&&a.c.p){
    v['same-operand-place']=same(c.p,a.c.p);
    v.aligned=c.p[0]===a.c.p[0]||c.p[1]===a.c.p[1];
  }
  if(b){
    v.return=c.d===b.c.d;
    v['repeated-before']=b.c.d===a.c.d;
    if(c.p&&b.c.p)v['back-to-place']=same(c.p,b.c.p);
  }
  for(const k of readings){
    const x=a.facts[k],y=b?.facts[k];
    if(known(x))v['after.'+k]=x;
    if(known(y))v['earlier.'+k]=y;
    if(known(x)&&known(y))v['stable.'+k]=x===y;
  }
  return v;
}

function inspect(t){
  if(!t)return {inside:false};
  const v={inside:true,small:t.bounded,edge:t.margin===0,solid:t.rectangular,
    regular:t.a===t.b,tall:t.a>t.b,isolated:t.neighbors.size<=1};
  if(t.bounded)Object.assign(v,{singleton:t.copies===1,rare:t.count===1,
    repeated:t.repeats>1,contained:!!t.container,contains:!!t.encloses?.length,
    variants:t.repeats>t.copies,neighbors:t.largeNeighbors.length>1});
  return v;
}
function contact(s,m,c){
  const next=at(m.p,unit[c.d],m.step);
  const t=s.label(next),u=s.label(m.p);
  const v={...inspect(t),stationary:!!m.retained};
  if(m.floor!=null&&t)v.vacated=t.color===m.floor;
  if(t&&u)Object.assign(v,{same:t===u,similar:t.shape===u.shape,
    alike:t.color===u.color,larger:t.area>u.area,smaller:t.area<u.area,
    contact:u.neighbors.has(t.i)});
  if(t){
    const after=s.label(at(next,unit[c.d],m.step));
    v.extends=after===t;
    if(after&&m.floor!=null)v['vacated-beyond']=after.color===m.floor;
  }
  return v;
}
function surrounding(s,c,past){
  const a=past.at(-1);
  if(c.p){
    const t=locus(s,c.p)??s.label(c.p),v=inspect(t);
    if(a?.c.p&&t){
      const u=locus(s,a.c.p)??s.label(a.c.p);
      if(u)Object.assign(v,{same:t===u,alike:t.color===u.color,similar:t.shape===u.shape,
        contact:u.neighbors.has(t.i),larger:t.area>u.area,smaller:t.area<u.area});
    }
    return v;
  }
  if(!move(c.d))return {};
  const list=(a?.motion??[]).map(m=>contact(s,m,c));
  const v={moving:list.length>0,several:list.length>1};
  // A single positive witness licenses an existential statement. An
  // unknown operand cannot be counted as evidence of a negative.
  for(const k of new Set(list.flatMap(r=>Object.keys(r)))){
    const x=list.map(t=>t[k]),all=x.every(known);
    if(all||x.includes(true))v['some.'+k]=x.includes(true);
    if(all||x.includes(false))v['every.'+k]=!x.includes(false);
  }
  return v;
}
export function anticipate(s,c,past){
  return {time:recent(c,past),space:surrounding(s,c,past)};
}

function lexicon(rows,fields){
  const keys=[];
  for(const part of fields){
    for(const key of new Set(rows.flatMap(r=>Object.keys(r.view[part]))))
      keys.push([part,key]);
  }
  return keys;
}
const vector=(view,keys)=>keys.map(([part,key])=>view[part][key]);
export function distinguish(records,name,{fields=['time','space'],width=3,limit=256}={}){
  if(width>conditionBudget.width||limit>conditionBudget.limit)throw Error('Condition budget exceeded');
  const seen=new Set(),rows=[];
  for(let i=records.length-1;i>=0&&rows.length<conditionBudget.history;i--){
    const r=records[i];
    if(seen.has(r.ref)||!known(r.facts[name]))continue;
    seen.add(r.ref);rows.push(r);
  }
  const yes=rows.filter(t=>t.facts[name]).length,no=rows.length-yes;
  const base={yes,no,attempts:0,last:rows[0]?.facts[name]};
  base.majority=yes===no?base.last:yes>no;
  if(!yes||!no)return {...base,status:'uniform'};
  if(Math.min(yes,no)<2)return {...base,status:'sparse'};
  const keys=lexicon(rows,fields);
  const examples=rows.map(r=>({facts:vector(r.view,keys),accepted:r.facts[name],ref:r.ref}));
  const choices=[];
  let cut=false;
  for(const positive of [true,false]){
    const model=requirements(positive?examples:examples.map(t=>({...t,accepted:!t.accepted})),{width,limit});
    base.attempts+=model.attempts??0;
    if(model.status==='unfinished')cut=true;
    if(model.status==='proposed')choices.push({positive,model});
  }
  if(cut)return {...base,status:'limited'};
  if(!choices.length)return {...base,status:'unexplained'};
  const cost=Math.min(...choices.map(x=>x.model.width));
  return {...base,status:'fit',width:cost,keys,choices:choices.filter(x=>x.model.width===cost)};
}

export function answerCondition(rule,view){
  if(rule.status!=='fit')return;
  const x=vector(view,rule.keys);
  const votes=rule.choices.map(({positive,model})=>{
    const answer=testRequirements(model,x);
    if(known(answer))return positive===answer;
  });
  if(votes.every(v=>v===votes[0]))return votes[0];
}
