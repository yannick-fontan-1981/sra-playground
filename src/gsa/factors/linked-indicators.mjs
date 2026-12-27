// Match repeated compartments at different scales. A displaced glyph
// describes a signed relation to a neighbour. One small illustration may
// refer to many different occurrences and directions on the work surface.
import {by,inside} from './scene.mjs';

const pose=(r,t)=>[Math.sign(t.x+t.r-r.x-r.r),Math.sign(t.y+t.s-r.y-r.s)];
const code=(a,b)=>a<b?a+'/'+b:b+'/'+a;
const frame=(s,t)=>{
 if(t.a<5||t.b<5||t.rectangular)return false;
 for(let i=t.x;i<=t.r;i++)if(s.rows[t.y][i]!==t.color||s.rows[t.s][i]!==t.color)return false;
 for(let j=t.y;j<=t.s;j++)if(s.rows[j][t.x]!==t.color||s.rows[j][t.r]!==t.color)return false;
 return true;
};

function panel(s,t){
 const items=s.all.filter(q=>inside(q.bbox,t.bbox)&&q.a===q.b&&q.a>1);
 const groups=[...by(items.filter(q=>!q.rectangular),q=>[q.a,q.color].join()).values()]
   .filter(a=>a.length>=2).sort((a,b)=>b[0].a-a[0].a);
 for(const group of groups){
   const xs=[...new Set(group.map(r=>r.x))].sort((a,b)=>a-b);
   const ys=[...new Set(group.map(r=>r.y))].sort((a,b)=>a-b);
   const stride=group[0].a+1;
   if(group.length!==xs.length*ys.length||xs.length*stride!==t.a-1||ys.length*stride!==t.b-1)continue;
   if(!xs.every((x,i)=>x===t.x+1+stride*i)||!ys.every((y,j)=>y===t.y+1+stride*j))continue;
   const rooms=group.map((r,index)=>{
     const bodies=items.filter(q=>q.rectangular&&q.color!==r.color&&q.color!==t.color&&
       q.x>=r.x&&q.r<=r.r&&q.y>=r.y&&q.s<=r.s);
     if(bodies.length!==1)return;
     const body=bodies[0];
     return {index,r,body,ink:body.color,position:pose(r,body)};
   });
   if(rooms.every(Boolean))return {rooms,t,stride};
 }
}
function links({rooms,stride}){
 const result=[];
 for(const a of rooms)for(const b of rooms){
   if(a.index===b.index)continue;
   const x=b.r.x-a.r.x,y=b.r.y-a.r.y;
   if(!(x===stride&&y===0||x===0&&y===stride))continue;
   const axis=x?0:1,mid=a.r.p.map((p,i)=>(p+b.r.p[i])/2);
   result.push({a,b,axis,mid,key:code(a.ink,b.ink)});
 }
 return result;
}
function endpoint(s,room,size){
 const {r,body}=room;
 const targets=[];
 for(const t of s.objects){
   if(t.a!==t.b||t.a<=size||t.x<r.x||t.r>r.r||t.y<r.y||t.s>r.s||t.color===r.color)continue;
   if(t===body&&t.rectangular){targets.push(pose(r,t));continue}
   const rim=4*(t.a-1);
   if(t.area<rim-size)continue;
   const count=t.mask.filter(([x,y])=>!x||!y||x===t.a-1||y===t.b-1).length;
   if(count>=rim-size)targets.push(pose(r,t));
 }
 if(targets.length===1)return targets[0];
}
function readBodies(s,rooms){
 const poses=[];
 for(const {r,ink}of rooms){
   const items=s.inks.get(ink)?.filter(t=>t.rectangular&&t.a===t.b&&t.a>1&&
     t.x>=r.x&&t.r<=r.r&&t.y>=r.y&&t.s<=r.s);
   if(items?.length!==1)return;
   poses.push(pose(r,items[0]));
 }
 return poses;
}
function correspond(s,main,keys){
 const variables=[],id=new Map();
 const markers=[];
 for(const g of keys){
   const offset=markers.length;
   markers.push(...g.rooms);
   for(const {a,b,mid,axis,key}of links(g)){
     const sign=a.position[axis];
     if(!sign||b.position[axis]!==-sign||s.rows[mid[1]][mid[0]]===g.t.color)continue;
     if(id.has(key))return;
     id.set(key,variables.length);
     variables.push({start:offset+a.index,end:offset+b.index,axis,mid});
   }
 }
 if(!variables.length)return;
 const {rooms}=main;
 const size=Math.min(...rooms.map(t=>t.body.a));
 const target=rooms.flatMap(t=>endpoint(s,t,size)??[null,null]);
 if(!target.some(t=>t!=null))return;
 const effects=variables.map(()=>target.map(()=>0));
 for(const {key,axis,a,b}of links(main)){
   const vector=effects[id.get(key)];
   if(!vector)return;
   vector[2*a.index+axis]++;
   vector[2*b.index+axis]--;
 }
 const table=effects.map(v=>[v.map(t=>-t),v]);
 const controls=variables.map(({mid},i)=>({command:{d:6,p:mid},delta:variables.map((_,j)=>+(i===j))}));
 function read(n){
   const local=readBodies(n,markers),work=readBodies(n,rooms);
   if(!local||!work)return;
   const values=[];
   for(const {start,end,axis}of variables){
     const sign=local[start][axis];
     if(!sign||local[end][axis]!==-sign)return;
     values.push(+(sign>0));
   }
   return {values,measures:work.flat()};
 }
 return {kind:'relations',target,table,controls,read};
}

export function indicators(s,menu){
 if(!menu.includes(6))return;
 const grids=s.all.filter(t=>frame(s,t)).map(t=>panel(s,t)).filter(Boolean);
 for(const main of grids){
   const keys=grids.filter(q=>q.t.color===main.t.color&&q.stride<main.stride);
   if(!keys.length)continue;
   const g=correspond(s,main,keys);
   if(g?.read(s))return g;
 }
}
