import {at,unit,key} from './scene.mjs';
import {tally} from './readouts.mjs';

function announced(g,rows){
 if(!g.pointer)return;
 const {a:[x,y],b:[u,v],ink}=g.pointer;
 return rows[y]?.[x]===ink&&rows[v]?.[u]===ink;
}
function locate(g,cells,rows){
 // Only count stable, aligned poses. A moving interpolation may have
 // two partial copies or a transiently recoloured interior.
 const matches=cells.filter(({bbox:[x,y,u,v]})=>
   rows[y]?.[x]===g.actor&&rows[v]?.[u]===g.actor&&rows[y]?.[u]===g.actor&&rows[v]?.[x]===g.actor);
 if(matches.length===1){
   const {source:[x,y],p}=matches[0];
   return {p,mode:rows[y][x]};
 }
}
// The marker of departure may appear for a short time before another
// body covers the cell. Persist only a witnessed mask, and exclude
// destinations reached by an external displacement.
export function traces(g,v,moves,film){
 const marks=[];
 let p=v.self;
 for(const step of moves){
   const t=v.layout.at(p);p=step.p;
   if(!t)continue;
   let old;
   for(let j=step.j;j<film.length;j++){
     const rows=g.shrink(film[j]);
     const points=[];
     const tones=new Set();
     for(let y=t.y;y<=t.bbox[3];y++)for(let x=t.x;x<=t.bbox[2];x++){
       const c=rows[y][x];
       if(c!==g.ground){
         tones.add(c);
         points.push((y-t.y)*g.stride+x-t.x);
       }
     }
     const mask=tones.size===1&&points.length<g.stride*g.stride&&
       !tones.has(g.actor)&&![...tones].some(c=>g.peers.has(c))?points.join('.'):undefined;
     if(mask&&mask===old){marks.push({p:t.p,mask,j});break}
     old=mask;
   }
 }
 return marks;
}
export function duration(g,v,d,film,{untilReturn=false}={}){
 if(!film?.length||!v.time)return;
 const moves=[],modes=[],forced=[],ticks=[],charges=[];
 const old=v.time.used,initial=v.stock?.left;
 let position=v.self,last=v.mode,phase=true,min=initial,max=old,initiative,returned=false;
 for(const [j,frame] of film.entries()){
   const rows=g.shrink(frame);
   const [x,y,u,b]=g.panel.box;
   if([rows[y]?.[x],rows[b]?.[x],rows[y]?.[u],rows[b]?.[u]].every(t=>t!==g.panel.color))continue;
   if(max===v.time.size||min===0){
     const resupply=g.store&&tally(g.store,rows);
     const current=tally(g.time,rows);
     if(min===0&&resupply?.used===0&&current?.used===0)returned=true;
     // Continue charging an active gauge after the apparent time goal.
     // A reset of either gauge starts a different episode.
     if(untilReturn&&min>0){
       if(current?.used<max||resupply?.left>min)break;
       if(current?.used===max&&resupply?.left<min){
         charges.push({j,lost:min-resupply.left});
         min=resupply.left;
       }
     }
     continue;
   }
   const shown=announced(g,rows);
   if(phase&&shown===false){phase=false;initiative=j}
   const stock=g.store&&tally(g.store,rows);
   if(stock&&stock.left<min){
     charges.push({j,lost:min-stock.left});
     min=stock.left;
   }
   const clock=tally(g.time,rows);
   if(clock&&clock.used>max){
     ticks.push({j,gain:clock.used-max});
     max=clock.used;
   }
   const actor=locate(g,v.cells,rows);
   if(!actor)continue;
   const {p,mode}=actor;
   if(key(p)!==key(position)){
     const expected=at(position,unit[d]);
     const observed={j,p};
     if(phase&&key(p)===key(expected))moves.push(observed);
     else forced.push(observed);
     position=p;
   }
   if((g.peers.has(mode)||mode===v.mode)&&mode!==last){
     modes.push({j,from:last,to:mode});
     last=mode;
   }
 }
 return {moves,modes,forced,ticks,charges,marks:traces(g,v,moves,film),initiative,returned,progress:max-old,
   lost:initial!=null?initial-min:undefined,spent:min===0,last,position};
}
