// Recognise extents on a common scale and a succession of marked
// alternatives. Filled area can be occluded by the very graduations
// that constrain it. The unit and the axes belong to the observation.
import {by,grain,scan,unit,move} from './scene.mjs';
import {hollow} from './readouts.mjs';
import {basis} from './basis.mjs';
import {glyph} from './glyph-effects.mjs';

const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a);
const row=(g,y,x,r)=>g[y].slice(x,r+1);
export function extent(rows,m){
 const {x,r,y,b,ink}=m;
 for(let j=y;j<=b;j++)for(let i=x;i<=r;i++)
   if(rows[j]?.[i]===ink)return b-j+1;
 return 0;
}
export function measures(s,base){
 const candidates=[];
 for(const t of s.all){
   if(t.s!==base||t.a<2||t.b<2)continue;
   const empty=s.all.find(o=>o.s+1===t.y&&o.x===t.x&&o.r===t.r);
   if(!empty)continue;
   const marks=[];
   const {x,r}=t;
   let invalid=false;
   for(let y=empty.y;y<=base;y++){
     const a=row(s.rows,y,x,r),ground=y<t.y?empty.color:t.color;
     if(!a.includes(ground)){invalid=true;break}
     const extra=a.flatMap((v,k)=>v===ground?[]:[k]);
     if(extra.length)marks.push({height:base-y+1,extra,tint:a[extra[0]]});
   }
   if(invalid||marks.length!==2||marks[0].tint!==marks[1].tint||
      marks[0].extra.join()!==marks[1].extra.join())continue;
   candidates.push({x,r,y:empty.y,b:base,ink:t.color,air:empty.color,
     min:marks[1].height,max:marks[0].height,value:t.b});
 }
 return [...by(candidates,t=>[t.y,t.air,t.b].join()).values()]
   .filter(ms=>ms.length>1&&new Set(ms.map(t=>t.ink)).size===ms.length);
}

// Connected marks may refer to multiple quantities together. Choose a
// palette-free order by occupied area and local geometry. Normalising
// a reflection of the scale must not reverse the direction of flow.
function sign(points,structured){
 const l=Math.min(...points.map(p=>p[0])),r=Math.max(...points.map(p=>p[0]));
 const u=Math.min(...points.map(p=>p[1])),b=Math.max(...points.map(p=>p[1]));
 if(structured){
   const t={l,r,u,b,points};
   const reading=glyph(t);
   if(!reading)return;
   t.roles=reading.slots.map(s=>s.address);
   t.form=reading.shape;
   return t;
 }
 const colors=[...by(points,p=>p[2])].sort((a,b)=>b[1].length-a[1].length);
 if(colors.some((t,i)=>i&&t[1].length===colors[i-1][1].length))return;
 const roles=colors.map(t=>t[0]);
 const key=mirror=>points.map(([x,y,c])=>[mirror?r-x:x-l,y-u,roles.indexOf(c)].join('.')).sort().join('/');
 return {l,r,u,b,points,roles,form:[key(true),key(false)].sort()[0]};
}
export function signs(field,get,structured=false){
 const seen=new Set(),out=[];
 for(const p of field){
   const id=p.join();
   if(seen.has(id)||get(...p)===undefined)continue;
   const points=[],queue=[p];seen.add(id);
   for(const [x,y] of queue){
     points.push([x,y,get(x,y)]);
     for(const [dx,dy] of unit.slice(1)){
       const q=[x+dx,y+dy],k=q.join();
       if(!seen.has(k)&&get(...q)!==undefined){queue.push(q);seen.add(k)}
     }
   }
   const t=sign(points,structured);
   if(!t)return;
   out.push(t);
 }
 return out;
}
function bands(marks){
 if(!marks?.length)return;
 const lines=[];
 for(const q of marks.slice().sort((a,b)=>b.b-a.b||a.l-b.l)){
   const last=lines.at(-1);
   if(!last||last.every(t=>t.u>q.b))lines.push([q]);
   else last.push(q);
 }
 return lines;
}
function area(x,r,y,b){
 return range(y,b).flatMap(j=>range(x,r).map(i=>[i,j]));
}
export function symbols(g,field,rows){
 const pick=(x,y)=>{
   const id=g.indices[y*g.w+x];
   if(x>=0&&x<g.w&&y>=0&&y<g.h&&id===field)return g.colors.get(rows[y]?.[x]);
 };
 return signs(g.regions[field],pick,g.structured);
}
function readGroups(s,ms,boxes,structured,allowAliases){
 const [left,right]=boxes;
 let colors=new Map(ms.map((m,i)=>[m.ink,i]));
 if(ms.some(t=>t.x<=left.r||t.r>=right.x||t.ink===left.color||t.ink===right.color))return;
 const regions=boxes.map(t=>area(t.x,t.r,0,t.s));
 regions.push(area(left.r+1,right.x-1,ms[0].y,ms[0].b)
   .filter(([x])=>ms.every(m=>x<m.x||x>m.r)));
 // Infer a provisional vocabulary without assuming that equal colors
 // refer to one another. Keep already observed inks as a partial display
 // loses letters, e.g. after a word has been consumed.
 if(allowAliases&&structured){
   const ground=new Set([left.color,right.color,...ms.map(m=>m.air)]);
   const inks=new Set(regions.slice(0,boxes.length).flat().map(([x,y])=>s.rows[y][x]).filter(k=>!ground.has(k)));
   if(Array.isArray(allowAliases)&&allowAliases.length===ms.length&&
      [...inks].every(k=>allowAliases.includes(k)))
     for(const k of allowAliases)inks.add(k);
   if(inks.size===ms.length&&[...inks].some(k=>!colors.has(k)))
     colors=new Map([...inks].sort((a,b)=>a-b).map((k,j)=>[k,j]));
 }
 const indices=new Int16Array(s.w*s.h).fill(-1);
 regions.forEach((a,k)=>a.forEach(([x,y])=>indices[y*s.w+x]=k));
 const g={meters:ms,w:s.w,h:s.h,regions,indices,colors,boxes,structured};
 const sides=boxes.map((box,i)=>{
   const lines=bands(symbols(g,i,s.rows));
   if(lines?.[0].every(m=>m.u>box.y&&m.b<box.s&&m.l>box.x&&m.r<box.r)&&
      lines.slice(1).every(a=>a.every(m=>m.b<box.y)))return lines;
 });
 if(!sides[0]||sides[0].length!==sides[1]?.length)return;
 const stock=symbols(g,2,s.rows);
 if(!stock)return;
 return {...g,stock,choices:sides[0].map((t,i)=>[t,sides[1][i]]),
   values:ms.map(t=>t.value),limits:ms.map(t=>[t.min,t.max])};
}

export function decant(s,menu,structured=false,allowAliases=false){
 const dirs=menu.filter(move);
 if(dirs.length!==2||Math.abs(dirs[0]-dirs[1])!==1||
    (dirs[0]>2)!==(dirs[1]>2)||menu.includes(6))return;
 const stride=grain(s),facing=Math.max(...dirs);
 const shapes=s.all.filter(t=>t.a>2*stride&&t.b>2*stride);
 if(stride===1&&shapes.filter(hollow).length<2)return;
 const projections=[];
 for(const cross of facing>2?[1,2]:[3,4]){
   const frame=basis({facing,cross},s.w,s.h);
   const w=frame.w/stride,h=frame.h/stride;
   const sample=matrix=>{
     if(matrix?.length!==s.h||matrix[0]?.length!==s.w)return;
     return Array.from({length:h},(_,j)=>Array.from({length:w},(_,i)=>{
       const [x,y]=frame.point([i*stride,j*stride]);
       return matrix[y][x];
     }));
   };
   const flat=stride===1?frame.view(s):scan(sample(s.rows));
   const boxes=[...by(flat.all.filter(hollow),t=>[t.s,t.y].join()).values()].filter(v=>v.length===2);
   for(const pair of boxes){
     const [p,q]=pair.sort((a,b)=>a.x-b.x);
     if(p.r>=q.x)continue;
     for(const ms of measures(flat,p.s)){
       const g=readGroups(flat,ms.sort((a,b)=>a.x-b.x),pair,structured,allowAliases);
       if(g)projections.push({...g,frame,sample,rows:flat.rows,
         directions:[3,4].map(d=>frame.command({d}).d)});
     }
   }
 }
 if(projections.length===1)return projections[0];
}
