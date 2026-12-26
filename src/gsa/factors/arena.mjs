// Correlate a distinctive outlined body with a miniature in a strip.
// Other symbols on its line suggest peers. Different bodies may share
// the same material. Their changing state is not their identity.
import {at,unit,key,grain,scan,midpoint} from './scene.mjs';
import {tiles} from './tiling.mjs';
import {annotate} from './facets.mjs';
import {basis} from './basis.mjs';
import {hollow,strips,tally} from './readouts.mjs';
const intersects=(a,b)=>a[0]<=b[2]&&b[0]<=a[2]&&a[1]<=b[3]&&b[1]<=a[3];
function related(s,panel,t){
 const inside=s.rows[t.p[1]][t.p[0]],axis=panel.axis;
 const members=panel.marks.filter(m=>m.color===t.color);
 const peers=new Set(),pointers=[];
 for(const m of members){
   const offset=n=>at(m.p,unit[axis?4:2],n*(axis?m.a:m.b));
   const color=([x,y])=>s.rows[y]?.[x];
   const sign=[-1,1].find(k=>color(offset(k))===inside);
   if(!sign)continue;
   const a=offset(-sign),b=offset(2*sign);
   if(color(a)!=null&&color(a)!==panel.color&&color(a)===color(b))
     pointers.push({a,b,ink:color(a)});
   for(const other of panel.marks)if(other!==m&&
       other.bbox[1-axis]<=m.p[1-axis]&&other.bbox[3-axis]>=m.p[1-axis])peers.add(other.color);
 }
 return {peers,pointer:pointers.length===1?pointers[0]:undefined};
}
const covering=grid=>[0,1].map(k=>[Math.min(...grid.map(t=>t.p[k])),Math.max(...grid.map(t=>t.p[k]))]);
const isSelf=(t,actor)=>t.enclosed&&t.rim===actor&&t.center!==actor;
function projection(s,g){
 const layout=annotate(tiles(s,g.stride,g.phase));
 const cells=layout.cells.filter(t=>!intersects(g.panel.box,t.bbox));
 const active=cells.filter(t=>isSelf(t,g.actor));
 if(active.length!==1)return;
 const [body]=active,peers=[],walls=[],floor=[],other=[];
 for(const t of cells)if(t!==body){
   if(t.flat&&t.center===g.ground)floor.push(t);
   else if(g.peers.has(t.rim)&&t.enclosed)peers.push(t);
   else if(t.flat)walls.push(t);
   else other.push(t);
 }
 return {layout,body,peers,walls,floor,other,cells};
}
export function arena(s){
 const step=grain(s);
 const shrink=rows=>step===1?rows:rows.filter((_,j)=>!(j%step)).map(r=>r.filter((_,x)=>!(x%step)));
 if(step>1)s=scan(shrink(s.rows));
 const frames=s.objects.filter(t=>t.a===t.b&&hollow(t));
 if(!frames.length)return;
 const possible=[];
 for(const panel of strips(s)){
   const {groups}=panel;
   if(groups.length<2)continue;
   for(const t of frames){
     if(intersects(panel.box,t.bbox)||t.a*3>Math.min(s.h,s.w))continue;
     const {peers,pointer}=related(s,panel,t);
     if(!peers.size||peers.has(t.color))continue;
     const outside=s.all.filter(u=>!intersects(u.bbox,panel.box)).sort((a,b)=>b.area-a.area);
     const ground=outside[0]?.color;
     if(ground===undefined||peers.has(ground)||ground===t.color)continue;
     const base={stride:t.a,phase:[t.x%t.a,t.y%t.a],actor:t.color,peers,pointer,ground,panel};
     const view=projection(s,base);
     if(!view||!view.peers.length||!view.floor.length)continue;
     const matter=[...view.peers,...view.walls,view.body,...view.other];
     const clocks=groups.filter(line=>!peers.has(line.base)&&!view.walls.some(w=>w.center===line.base));
     clocks.sort((a,b)=>b.size-a.size||a.area-b.area);
     const reserves=groups.filter(line=>line.area>1&&line.items.every(t=>!t.rectangular));
     const time=clocks[0];
     if(!time||time.size<3)continue;
     // Let the strip and its increasing separation from the miniature
     // break directional ties, never the ordering of ink values.
     const j=panel.axis,mid=midpoint(panel.box);
     const along=pointer&&pointer.a[j]-time.items.reduce((n,t)=>n+t.p[j],0)/time.size;
     const outward=mid[1-j]-view.body.source[1-j];
     const axes=along&&outward?{facing:(j?1:3)+Number(along>0),cross:(j?3:1)+Number(outward>0)}:undefined;
     const frame=basis(axes,s.w,s.h);
     const directions=[1,2,3,4].map(d=>frame?.command({d}).d??d);
     possible.push({...base,time,store:reserves.length===1?reserves[0]:undefined,
       hull:covering(matter),shrink,step,directions,axes});
   }
 }
 if(possible.length===1)return possible[0];
}
export function field(g,s){
 if(g.step>1)s=scan(g.shrink(s.rows));
 const view=projection(s,g);
 if(!view)return;
 const {body,peers,other}=view;
 return {...view,self:body.p,mode:body.center,time:tally(g.time,s.rows),
   stock:g.store&&tally(g.store,s.rows),positions:new Set(peers.map(t=>key(t.p))),
   exceptional:new Set(other.map(t=>key(t.p)))};
}
