// Turn one anonymous role into a relation to another. Sources are
// generated for every candidate before the demonstrated choice is read.
// No absolute coordinate or colour survives the comparison.
import {move,unit,locus,scan,displacements} from './scene.mjs';
import {recentlyMoved} from './credited-relations.mjs';
const names=['aim','singular','multiple','likeAim','mobile','change'];
const times=['prior','now'];
const single=['exists','aligned','diagonal','coincide','sameHue','sameShape','sameKind',
  'inside','otherHue','closer','farther','nearest','farthest','uniqueNearest','uniqueFarthest'];
const pair=['approach','withdraw','steady','present','missing','arrived','left'];
const relative=['straight','turn','opposite','sameChannel','crossChannel'];
export const relationWords=Object.freeze([
  ...relative.map(k=>'aim/'+k),
  ...names.flatMap(k=>[...times.flatMap(t=>single.map(g=>k+'/'+t+'/'+g)),...pair.map(g=>k+'/between/'+g)])
]);
const slots=new Map(relationWords.map((k,i)=>[k,i]));
export function axisGroup(i){
  const key=relationWords[i].split('/')[0];
  if(['singular','multiple','likeAim'].includes(key))return 'groups';
  if(key==='mobile')return 'motion';
  return key;
}
const centre=t=>({x:t.x+t.r,y:t.y+t.s,t});
const distance=(p,q)=>Math.abs(p.x-q.x)+Math.abs(p.y-q.y);
const location=(s,x,y)=>({x:2*x,y:2*y,t:locus(s,[x,y])});
function recipient(s,c,m){
  if(c.p)return [location(s,...c.p)];
  if(!move(c.d)||!m)return [];
  const [dx,dy]=unit[c.d];
  return m.members.map(t=>{
    const [x,y]=t.p;
    const u=x+dx*m.step,v=y+dy*m.step;
    if(u<0||u>=s.w||v<0||v>=s.h)return;
    return {...location(s,u,v),from:centre(t)};
  }).filter(Boolean);
}
function changed(s,n){
  if(s.h!==n.h||s.w!==n.w)return [];
  const mask=s.rows.map((row,y)=>Array.from(row,(v,x)=>Number(v!==n.rows[y][x])));
  return scan(mask).all.filter(t=>t.color===1).map(t=>({x:t.x+t.r,y:t.y+t.s}));
}
function anchors(s,a,m,parts,patches){
  const aim=recipient(s,a,m),tones=new Set(aim.flatMap(p=>p.t?[p.t.color]:[]));
  const singular=[],multiple=[],likeAim=[];
  for(const t of s.objects){
    const p=centre(t);
    if(tones.has(t.color))likeAim.push(p);
    if(t.count===1)singular.push(p);
    if(t.copies>1)multiple.push(p);
  }
  return {aim,singular,multiple,likeAim,mobile:parts.map(centre),change:patches};
}
function readGroup(q,anchors,prefix,add){
  if(!anchors.length||!q.length)return;
  let best=Infinity,aligned=false,diagonal=false,inside=false,hue=false,shape=false,kind=false,other=false;
  let closer=false,farther=false;
  for(const p of q){
    let here=Infinity,was=Infinity;
    for(const v of anchors){
      const dx=Math.abs(p.x-v.x),dy=Math.abs(p.y-v.y);
      here=Math.min(here,dx+dy);
      if(p.from)was=Math.min(was,distance(p.from,v));
      if(!(dx&&dy))aligned=true;
      if(dx&&dx===dy)diagonal=true;
      if(v.t){
        if(dx<v.t.a&&dy<v.t.b)inside=true;
        if(p.t){
          if(p.t.color===v.t.color)hue=true;else other=true;
          if(p.t.shape===v.t.shape)shape=true;
          if(p.t.kind===v.t.kind)kind=true;
        }
      }
    }
    if(p.from){if(here<was)closer=true;if(here>was)farther=true}
    best=Math.min(best,here);
  }
  for(const [k,v]of Object.entries({exists:true,aligned,diagonal,coincide:best===0,
    sameHue:hue,sameShape:shape,sameKind:kind,otherHue:other,inside,closer,farther}))
    if(v)add(prefix+k);
  return best;
}
function extremes(values,prefix,mark){
  const valid=values.filter(Number.isFinite);
  if(valid.length<2)return;
  const min=Math.min(...valid),max=Math.max(...valid);
  if(min===max)return;
  const soleMin=valid.filter(v=>v===min).length===1,soleMax=valid.filter(v=>v===max).length===1;
  for(const [i,x]of values.entries()){
    if(x===min){mark(i,prefix+'nearest');if(soleMin)mark(i,prefix+'uniqueNearest')}
    if(x===max){mark(i,prefix+'farthest');if(soleMax)mark(i,prefix+'uniqueFarthest')}
  }
}
const type=t=>t.p?'point':move(t.d)?'move':'button';
export function liftRoles(s,a,n,motion,proposals){
  const moved=displacements(s,n).pairs,patches=changed(s,n);
  const after=recentlyMoved(s,a,n,motion);
  const records=proposals.map(()=>new Set());
  const mark=(i,key)=>{
    const k=slots.get(key);
    if(k===undefined)throw Error('Unknown relational predicate');
    records[i].add(k);
  };
  for(const [i,b]of proposals.entries()){
    mark(i,'aim/'+(type(a)===type(b)?'sameChannel':'crossChannel'));
    if(move(a.d)&&move(b.d)){
      const [x,y]=unit[a.d],[u,v]=unit[b.d];
      mark(i,'aim/'+(x===u&&y===v?'straight':x===-u&&y===-v?'opposite':'turn'));
    }
  }
  const studies=[];
  for(const [t,scene,m,parts]of [['prior',s,motion,moved.map(t=>t.old)],['now',n,after,moved.map(t=>t.now)]]){
    const groups=anchors(scene,a,m,parts,patches);
    const targets=proposals.map(c=>recipient(scene,c,m));
    const study={};
    for(const k of names){
      const prefix=k+'/'+t+'/';
      const values=targets.map((q,i)=>readGroup(q,groups[k],prefix,v=>mark(i,v)));
      extremes(values,prefix,mark);
      study[k]=values;
    }
    studies.push(study);
  }
  for(const k of names)for(let i=0;i<proposals.length;i++){
    const x=studies[0][k][i],y=studies[1][k][i];
    if(x===undefined&&y===undefined)continue;
    const add=v=>mark(i,k+'/between/'+v);
    if(x===undefined)add('present');
    else if(y===undefined)add('missing');
    else {
      add(x>y?'approach':x<y?'withdraw':'steady');
      if(x>0&&y===0)add('arrived');
      if(x===0&&y>0)add('left');
    }
  }
  return records.map(t=>[...t].sort((a,b)=>a-b));
}
