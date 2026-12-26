// Look for repeated indications in a strip apart from the action.
// A sequence can be consumed, filled or remain unrelated to progress.
// Test its order by observing replacements from either end.
import {by,contains} from './scene.mjs';
export const hollow=t=>t.a>2&&t.b>2&&t.area===2*(t.a+t.b)-4&&
 t.mask.every(([x,y])=>!x||!y||x===t.a-1||y===t.b-1);

export function sequences(marks,axis){
 const lines=[];
 const candidates=by(marks,t=>[t.bbox[1-axis],t.shape,t.color].join(':'));
 for(const group of candidates.values()){
   const sorted=group.slice().sort((a,b)=>a.bbox[axis]-b.bbox[axis]);
   let first=0;
   for(let i=2;i<=sorted.length;i++){
     const sameStep=i<sorted.length&&sorted[i].bbox[axis]-sorted[i-1].bbox[axis]===
       sorted[i-1].bbox[axis]-sorted[i-2].bbox[axis];
     if(sameStep)continue;
     if(i-first>=2){
       const items=sorted.slice(first,i);
       lines.push({items,size:items.length,area:items[0].area,base:items[0].color});
     }
     first=i-1;
   }
 }
 return lines;
}
export function strips(s){
 const out=[];
 for(const t of s.all){
   const axis=Number(t.b>t.a);
   if(Math.min(t.a,t.b)<2||Math.max(t.a,t.b)<(axis?s.h:s.w)/2||
      Math.min(t.a,t.b)*2>=Math.max(t.a,t.b))continue;
   const marks=s.objects.filter(v=>v!==t&&v.area<t.area&&
     contains(t.bbox,[v.x,v.y])&&contains(t.bbox,[v.r,v.s]));
   const groups=sequences(marks,axis);
   if(groups.length)out.push({axis,box:t.bbox,marks,groups,color:t.color});
 }
 return out;
}
export function tally(line,rows){
 const {items,base}=line;
 const samples=[];
 for(const {x,y,mask} of items){
   const colors=new Set(mask.map(([u,v])=>rows[y+v]?.[x+u]));
   if(colors.size!==1||colors.has(undefined))return;
   samples.push([...colors][0]);
 }
 const spent=samples.filter(v=>v!==base);
 if(new Set(spent).size>1)return;
 const start=samples.slice(0,spent.length).every(v=>v!==base);
 const end=samples.slice(samples.length-spent.length).every(v=>v!==base);
 if(!start&&!end)return;
 return {used:spent.length,left:samples.length-spent.length,size:samples.length,
   from:start===end?undefined:start?1:-1,replacement:spent[0]};
}
