// Ask a proposed *continuation* which conditions of the current view
// matter to it. The prefix is either hypothetical, or a public trial
// that has already been paid for. No target, colour or key is named.
import {move,unit,key,at,locus,descriptive,sameCommand} from './scene.mjs';
import {preparation} from './contrast-credit.mjs';
import {recentlyMoved} from './credited-relations.mjs';

const sort=xs=>[...new Set(xs)].sort();
const append=(list,prefix,keys)=>{for(const k of keys)list.push(prefix+'/'+k)};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const axes=(a,b)=>a[0]===b[0]||a[1]===b[1];
const feature=(s,c)=>c?.p&&locus(s,c.p);
function traits(t){
  return t?Object.entries(descriptive(t)).filter(([,v])=>v).map(([k])=>k):[];
}
function relation(s,b,a){
  const facts=[];
  if(sameCommand(a,b))facts.push('same input');
  if(move(a.d)&&move(b.d)){
    const d=dot(unit[a.d],unit[b.d]);
    facts.push(d===0?'across':d<0?'reverse':'forward');
  }
  if(a.p&&b.p){
    if(axes(a.p,b.p))facts.push('aligned');
    const x=feature(s,b),y=feature(s,a);
    if(x&&y){
      if(x===y)facts.push('one entity');
      if(x.kind===y.kind)facts.push('same kind');
      if(x.shape===y.shape)facts.push('same form');
      if(x.color===y.color)facts.push('same appearance');
      if(x.container&&x.container===y.container)facts.push('shared container');
      if(x.neighbors.has(y.i))facts.push('adjacent');
    }
  }
  return facts;
}
// Link B to the sequence as a whole. Do not assume that every
// instruction is a direction or that an intermediate press moves.
function incidence(s,b,word){
  const facts=[];
  const vectors=word.filter(t=>move(t.d)).map(t=>unit[t.d]);
  if(move(b.d)&&vectors.length){
    const direction=unit[b.d];
    const advances=vectors.map(v=>dot(v,direction));
    const total=advances.reduce((n,z)=>n+z,0);
    if(total<0)facts.push('against net motion');
    if(total>0)facts.push('with net motion');
    if(total===0)facts.push('other axis or balanced');
    if(advances.every(x=>x===1))facts.push('single direction');
    if(advances.includes(-1)&&advances.includes(1))facts.push('opposed roles');
  }
  const addressed=word.filter(t=>t.p);
  if(b.p&&addressed.length>=2){
    const seen=new Set(addressed.map(t=>key(t.p)));
    if(seen.has(key(b.p)))facts.push('selected later');
    if(addressed.every(t=>axes(t.p,b.p)))facts.push('common row or column');
    const next=addressed[0],end=addressed.at(-1);
    const v=(u,w)=>w.p.map((z,i)=>z-u.p[i]);
    const d=v(b,next),e=v(next,end);
    if(d[0]===e[0]&&d[1]===e[1])facts.push('extends progression');
    if(dot(d,e)<0)facts.push('inward turn');
    if(dot(d,e)>0)facts.push('outward turn');
  }
  return facts;
}
// Sweep a hypothesized displacement through the public scene. This is
// a request for contacts, not an assertion that an obstacle can be crossed.
export function sweep(s,motion,commands){
  if(!motion?.members?.length||!motion.step||!commands.length)return [];
  const facts=[],{members,step}=motion;
  const seen=new Set(members);
  const mark=(last,items)=>append(facts,last?'end':'through',items);
  for(const t of members){
    let offset=[0,0],clean=true;
    const visited=new Set([key(offset)]);
    for(const [i,c]of commands.entries()){
      const last=i===commands.length-1;
      if(c.p){
        const atPoint=[c.p[0]-offset[0],c.p[1]-offset[1]];
        if(s.label(atPoint)===t)mark(last,['addresses subject']);
        continue;
      }
      if(!move(c.d))continue;
      offset=at(offset,unit[c.d],step);
      const dest=at(t.p,offset);
      if(visited.has(key(offset)))mark(last,['returns']);
      visited.add(key(offset));
      const hits=new Set();
      for(const [x,y]of t.mask){
        const u=s.label([t.x+x+offset[0],t.y+y+offset[1]]);
        if(!seen.has(u))hits.add(u);
      }
      if(hits.delete(undefined)){mark(last,['outside']);clean=false}
      const objects=[...hits].filter(x=>x.bounded);
      if(!objects.length){if(clean)mark(last,['free']);continue}
      if(objects.length>1)mark(last,['several']);
      for(const u of objects){
        mark(last,['contact',...traits(u)]);
        if(clean)mark(last,['first contact']);
        if(u.shape===t.shape)mark(last,['same footprint']);
        if(u.color===t.color)mark(last,['same appearance']);
        if(key(dest)===key(u.p))mark(last,['centered']);
        if(u.area<=t.area)mark(last,['no larger']);
      }
      clean=false;
    }
    if(clean)facts.push('unobstructed');
  }
  return sort(facts);
}
export function change(before,after){
  const diff=[];
  for(const t of after)if(!before.includes(t))diff.push('adds/'+t);
  for(const t of before)if(!after.includes(t))diff.push('removes/'+t);
  return diff;
}
export function requirements(s,motion,word){
  if(!Array.isArray(word)||!word.length)throw Error('Require a continuation');
  const omit=sweep(s,motion,word);
  return (b,next)=>{
    const view=next??s;
    const probe=preparation(s,b,view);
    const per=word.map(a=>sort(probe(a).concat(relation(s,b,a))));
    const first=per[0],chain=first.slice();
    if(word.length>1){
      append(chain,'later',sort(per.slice(1).flat()));
      append(chain,'last',per.at(-1));
      append(chain,'all',first.filter(f=>per.every(q=>q.includes(f))));
      append(chain,'series',incidence(s,b,word));
    }
    const path=next?sweep(next,recentlyMoved(s,b,next,motion),word):sweep(s,motion,[b,...word]);
    const full=chain.slice();
    append(full,'path',path);
    append(full,'relative',change(omit,path));
    return {first,chain:sort(chain),sweep:sort(full)};
  };
}
