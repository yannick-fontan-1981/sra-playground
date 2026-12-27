// Attribute a change only after an identifiable cue and before the
// next one. Installation without quantitative change is not an effect.
import {extent,symbols} from './meters.mjs';
const same=(a,b)=>a.every((v,i)=>v===b[i]);
const indexes=xs=>xs.flatMap((v,i)=>v?[i]:[]);
export function pulses(g,film,signals){
 const evidence=[],other=[];
 if(!film?.length||film.length===1)return {evidence,other};
 let last=g.rows,prev=g.values,pending,final,peak=false;
 function resolve(rows,index){
   const value=g.meters.map(t=>extent(rows,t));
   // A vanished fill censors its height. A later reappearance is
   // not an impulse of a known magnitude. Other pairs can still be
   // measured while this quantity is invisible.
   const hidden=(v,i)=>!v||v>=g.meters[i].b-g.meters[i].y+1;
   final=value.some(hidden)?undefined:value;
   const mark=pending;pending=undefined;
   const censored=j=>hidden(value[j],j)||hidden(prev[j],j);
   if(mark?.roles.some(censored)||value.some((v,i)=>censored(i)&&v!==prev[i])){
     other.push({index,censored:value.flatMap((v,i)=>censored(i)?[i]:[])});
     prev=value;
     return;
   }
   if(same(prev,value))return;
   const delta=value.map((v,i)=>v-prev[i]);
   prev=value;
   // A calibration trial knows the visible source and the actual
   // changes before it knows which quantities its pigments address.
   if(mark&&signals&&!value.some(hidden)&&indexes(delta).length===mark.roles.length)
     signals.push({index,form:mark.form,roles:mark.roles,delta});
   if(!mark||!same(indexes(delta).sort(),mark.roles.slice().sort())||
      indexes(delta).length!==mark.roles.length){
     other.push({index,delta});
     return;
   }
   const matches=t=>t.form===mark.form&&t.roles.join()===mark.roles.join();
   const following=symbols(g,2,mark.change??rows)?.filter(matches);
   if(!following){other.push({index,delta});return}
   const effect=mark.roles.map(j=>delta[j]);
   const kept=following.length>=mark.copies;
   evidence.push({index,roles:mark.roles,form:mark.form,effect,kept,value});
   if(!admissible(value,g.limits))peak=true;
 }
 for(const [i,frame] of film.entries()){
   const rows=g.sample(frame);
   if(!rows)break;
   // A simultaneous change of the fixed caps also changes the
   // reference scale. Do not assign that flash to the last event.
   if(g.meters.every(m=>m.y>0&&rows[m.y-1][m.x]!==g.rows[m.y-1][m.x]))break;
   if(g.regions[2].some(([x,y])=>g.colors.has(rows[y][x])&&!g.colors.has(last[y][x])&&last[y][x]!==g.meters[0].air)){
     const items=symbols(g,2,rows);
     const matches=items?.filter(t=>t.points.every(([x,y])=>!g.colors.has(last[y][x])&&last[y][x]!==g.meters[0].air));
     resolve(last,i);
     if(matches?.length===1){
       const [t]=matches;
       pending={...t,copies:items.filter(v=>v.form===t.form&&v.roles.join()===t.roles.join()).length};
     }
   }
   if(pending&&!pending.change&&g.meters.some((m,j)=>extent(rows,m)!==prev[j]))pending.change=rows;
   last=rows;
 }
 resolve(last,film.length);
 return {evidence,other,final,peak};
}
export function admissible(values,limits){
 return limits.every(([lo,hi],j)=>values[j]>=lo&&values[j]<=hi);
}
