// A frame derived from a directed interface, or the line between
// participants, and an independent set of objects. Ties may be genuine
// ambiguities. Never choose a sign from a palette index or screen edge.
import {scan,unit} from './scene.mjs';
import {dot} from './geometry.mjs';
const center=(points,[u,v])=>points.reduce(([a,b],[x,y])=>[a+x-u,b+y-v],[0,0]);
const dir=([x,y])=>Math.abs(x)===Math.abs(y)?undefined:
 Math.abs(x)>Math.abs(y)?x<0?3:4:y<0?1:2;
export function localAxes(origin,directions,peers,objects){
 const toward=center(objects,origin),other=center(peers,origin);
 const facing=directions.length===1?directions[0]:dir(other);
 if(!facing)return;
 const [x,y]=unit[facing];
 const sign=Math.sign(dot([-y,x],toward))||Math.sign(dot([-y,x],other));
 if(!sign)return;
 const cross=dir([-sign*y,sign*x]);
 return {facing,cross,from:directions.length===1?'interface':'participants'};
}
export function basis(axes,width,height){
 if(!axes)return;
 const {facing,cross}=axes;
 const [a,b]=unit[facing],[c,d]=unit[cross];
 if(a*c+b*d||!facing||!cross)return;
 const u=a+c<0?width-1:0,v=b+d<0?height-1:0;
 const w=a?width:height,h=b?width:height;
 const point=([x,y])=>[a*x+c*y+u,b*x+d*y+v];
 const internal=([x,y])=>[a*(x-u)+b*(y-v)+0,c*(x-u)+d*(y-v)+0];
 const moves=unit.map(([x,y])=>dir([a*x+c*y,b*x+d*y]));
 const command=(q,inward=false)=>{
   const {d,p}=q;
   if(d>=1&&d<=4)return {...q,d:inward?moves.indexOf(d):moves[d]};
   if(!p)return q;
   return {...q,p:inward?internal(p):point(p)};
 };
 const cache=new WeakMap();
 function view(s){
   if(!s||a===1&&d===1)return s;
   if(!cache.has(s)){
     const rows=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>
       s.rows[b*x+d*y+v][a*x+c*y+u]));
     cache.set(s,scan(rows));
   }
   return cache.get(s);
 }
 return {axes,w,h,point,internal,view,command};
}
