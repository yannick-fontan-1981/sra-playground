// Detect repeated contours and instruments which sample the same axes.
// Identify the sampled columns from the flanking marks on each scale.
// A missing top pixel is tolerated only at an indicated column.
import {indices as range,modulo as wrapped} from './collections.mjs';
import {basis} from './basis.mjs';
import {by} from './scene.mjs';

const mode=a=>[...by(a,t=>t)].sort((u,v)=>v[1].length-u[1].length)[0]?.[0];
function* scales(s,floor){
 const feet=s.objects.filter(t=>t.y>floor&&t.rectangular&&t.b===1&&t.a>2&&t.a%2);
 for(const f of feet){
   const {x,r,y,p:[column]}=f;
   let top=y;
   for(let j=y-1;j>floor;j--){
     const row=s.rows[j];
     if(row[x]!==row[r]||row[x]===row[x-1]&&row[x]===row[column])break;
     top=j;
   }
   if(top>=y-1)continue;
   const marks=[];
   for(let j=top;j<y;j++){
     const row=s.rows[j],ink=row[x-1];
     if(ink==null||ink!==row[r+1]||ink!==row[x-2]||ink!==row[r+2])continue;
     if(s.rows[j-1]?.[x-1]===ink||s.rows[j+1]?.[x-1]===ink)continue;
     marks.push(j);
   }
   if(marks.length===1)yield {column,top,base:y,target:y-marks[0]};
 }
}
function contour(s,base,ink,skip){
 const heights=range(s.w).map(x=>{
   let h=0;
   while(s.rows[base-1-h]?.[x]===ink)h++;
   return h;
 });
 if(Math.max(...heights)<2||new Set(heights).size<2)return;
 for(let period=2;period<=s.w/2;period++){
   const profile=range(period).map(k=>mode(heights.filter((_,x)=>x%period===k&&!skip.has(x))));
   if(profile.includes(undefined)||new Set(profile).size<2)continue;
   if(heights.every((h,i)=>h===profile[i%period]||skip.has(i)&&h+1===profile[i%period]))return profile;
 }
}
function segment(s,t){
 const occupied=s.rows.map(row=>row.includes(t.color));
 let base;
 for(let y=t.s+1;y<=s.h;y++)if(occupied[y-1]&&!occupied[y]){
   const xs=[];
   for(let x=0;x<s.w;x++)if(s.rows[y-1][x]===t.color)xs.push(x);
   if(xs.at(-1)-xs[0]>s.w/2)base??=y;
 }
 if(base!=null)return {base,ink:t.color,tab:t};
}
function selected(s,strips){
 const matches=strips.flatMap(({tab:t},i)=>{
   const k=s.label([t.x-1,t.y]);
   return k&&k.x<t.x&&k.r>t.r&&k.y<t.y&&k.s>t.s&&k.bounded&&
     k.encloses?.some(u=>u.color===t.color&&u.x===t.x&&u.y===t.y)?[i]:[];
 });
 if(matches.length===1)return matches[0];
}
function depth(rows,t,inks){
 let j=t.base;
 while(j>t.top&&inks.has(rows[j-1][t.column]))j--;
 return t.base-j;
}
function channels(s,frame,shared=false){
 const buttons=s.objects.filter(t=>t.rectangular&&t.a>t.b&&t.b>1);
 for(const tabs of by(buttons,t=>[t.y,t.a,t.b].join()).values()){
   if(tabs.length<2||new Set(tabs.map(t=>t.color)).size!==tabs.length)continue;
   const strips=tabs.map(t=>segment(s,t));
   if(strips.some(t=>!t)||new Set(strips.map(t=>t.base)).size!==tabs.length)continue;
   const active=selected(s,strips);
   if(shared?active!=null:active==null)continue;
   const inks=new Set(strips.map(t=>t.ink)),floor=Math.max(...strips.map(t=>t.base));
   const readings=[...scales(s,floor)].sort((a,b)=>a.column-b.column);
   if(!readings.length)continue;
   const skip=new Set(readings.map(t=>t.column));
   for(const t of strips)t.profile=contour(s,t.base,t.ink,skip);
   if(strips.some(t=>!t.profile))continue;
   const table=strips.map(({profile:p})=>range(p.length).map(v=>
     readings.map(t=>p[wrapped(t.column-v,p.length)])));
   const periods=table.map(t=>t.length);
   const controls=shared?[]:strips.map(({tab},i)=>({command:frame.command({d:6,p:tab.point}),select:i}));
   for(const i of shared?[undefined]:strips.keys())for(const sign of [-1,1]){
     const command=frame.command({d:sign<0?3:4});
     controls.push({command,when:i,delta:periods.map((_,j)=>shared||j===i?sign:0)});
   }
   const read=n=>{
     const v=frame.view(n),chosen=selected(v,strips);
     if(shared?chosen!=null:chosen==null)return;
     const values=[];
     for(const t of strips){
       const profile=contour(v,t.base,t.ink,skip);
       if(profile?.length!==t.profile.length)return;
       const i=range(profile.length).find(k=>profile.every((h,j)=>h===t.profile[wrapped(j-k,profile.length)]));
       if(i==null)return;
       values.push(i);
     }
     return {values,selected:chosen,measures:readings.map(t=>depth(v.rows,t,inks))};
   };
   return {kind:'contours',...shared&&{shared:true},table,controls,read,target:readings.map(t=>t.target),axes:frame.axes};
 }
}
export function contours(s,menu,shared=false){
 if(!shared&&!menu.includes(6)||s.objects.filter(t=>t.rectangular&&t.b>=2&&t.a>=2&&t.a!==t.b).length<2)return;
 for(const [facing,opposite]of [[4,3],[2,1]]){
   if(!menu.includes(facing)||!menu.includes(opposite))continue;
   for(const cross of facing===4?[2,1]:[4,3]){
     const frame=basis({facing,cross},s.w,s.h);
     const model=channels(frame.view(s),frame,shared);
     if(model?.read(s))return model;
   }
 }
}
