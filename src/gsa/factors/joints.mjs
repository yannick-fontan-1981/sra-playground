// Perpendicular sections of adjoining marks. A plug occupies part
// of the neighbour. A complementary recess sits on its own boundary.
// Store the two in the same frame so reflections preserve compatibility.
import {tiles} from './tiling.mjs';
import {parts} from './facets.mjs';
import {at,by,unit} from './scene.mjs';
export const reverse=[0,2,1,4,3];
export const spin=[0,4,3,1,2];
export const sides=[1,2,3,4];
export const slot=(packed,d)=>(packed>>(4*(d-1)))&15;
export const put=(packed,d,v)=>(packed&~(15<<(4*(d-1))))|(v<<(4*(d-1)));
export function turnPorts(packed,clockwise=true){
 let q=0;
 for(let d of sides)q=put(q,clockwise?spin[d]:reverse[spin[d]],slot(packed,d));
 return q;
}
const common=a=>[...by(a,x=>x)].sort(([,a],[,b])=>b.length-a.length)[0]?.[0];
function sample(c,d){
 const [u,v]=unit[d],m=c.lines.length>>1,a=[];
 for(let y=0;y<2;y++)for(let x=-1;x<=1;x++)
   a.push(c.lines[m+v*(m-y)-x*u][m+u*(m-y)+x*v]);
 return a;
}
const edges=c=>sides.map(d=>sample(c,d));
const tally=(a,x)=>a.reduce((s,y)=>s+(y===x),0);
// Quantise a two-deep cross-section. Leading and recessed marks
// use the same shape with opposite polarity. The last two classes
// differ by the side of the overhang in contact coordinates.
function profile(mark,partial=false){
 const [a,b,c,d,e,f]=mark;
 if(a&&c&&!b)return 2;
 if(b&&!a&&!c)return (partial?d||f:d&&f)?3:1;
 if(a&&!b&&!c&&d&&e&&!f)return 4;
 if(c&&!b&&!a&&f&&e&&!d)return 5;
 return 0;
}
function contour(t,hue,inside){
 let code=0;
 for(let [j,row]of edges(t).entries()){
   const bits=row.map(c=>c===hue);
   const p=profile(bits);
   if(p)code=put(code,j+1,p+(inside?8:0));
 }
 return code;
}

function carriers(m,known){
 const options=by(m.cells.filter(c=>!c.flat&&c.width*5>=2*c.lines.length**2&&
     c.vertices.every(x=>x!==c.dominant)),c=>c.dominant);
 const valid=[...options].filter(([color,items])=>known?color===known.actor:
    items.filter(c=>c.center!==color).length===1);
 return valid.sort(([,a],[,b])=>b.length-a.length||b[0].width-a[0].width)[0];
}
function solids(m,shells,background){
 return m.cells.filter(c=>shells.has(c.dominant)&&c.center!==background&&
   c.vertices.every(x=>x===c.dominant));
}
function addresses(m){
 const cells=m.cells;
 for(let [i,c]of cells.entries()){parts(c);c.i=i}
 return unit.map(delta=>Int16Array.from(cells,c=>m.at(at(c.p,delta))?.i??-1));
}
function shapes(m,known){
 const steps=addresses(m);
 const heads=carriers(m,known);
 if(!heads)return;
 const [actor,agents]=heads;
 const active=agents.find(t=>t.center!==(known?.actor??actor)&&(!known||t.center===known.mark))??agents.find(t=>t.center!==actor);
 if(!active)return;
 const flat=by(m.cells.filter(c=>c.flat),c=>c.center);
 const shells=m.cells.filter(t=>!t.flat&&t.corners&&t.rim===t.dominant&&t.center!==t.rim);
 const floor=known?.floor??common(shells.filter(t=>flat.has(t.center)&&
    tally(t.lines.flat(),t.center)>=((m.stride-2)**2-2)).map(t=>t.center))??
    common(agents.flatMap(t=>t.vertices).filter(x=>flat.has(x)));
 if(floor==null||actor===floor)return;
 const docks=shells.filter(c=>c.center===floor&&c.rim!==actor&&c.enclosed);
 if(!docks.length)return;
 const colors=new Set(docks.map(t=>t.rim));
 for(let x of known?.colors??[])if(flat.get(x)?.length)colors.add(x);
 let bodies=solids(m,colors,floor);
 if(!bodies.length||bodies.length<docks.length/2)return;
 const mark=active.center;
 const n=m.cells.length;
 const blank=[...flat].filter(([x])=>x!==floor&&!colors.has(x)&&x!==actor);
 const wall=Uint8Array.from(m.cells,t=>blank.some(([c])=>c===t.dominant));
 const forward=Array(n).fill(0),hollow=Array(n).fill(0);
 const headsAt=new Set(agents.map(a=>a.i));
 const partsAt=new Set(bodies.map(b=>b.i));
 const stations=new Map(),plates=new Map(),locks=new Map(),swaps=[];
 const core=t=>{
   const a=t.lines,h=a.length>>1;
   return [-1,0,1].flatMap(y=>a[h+y].slice(h-1,h+2));
 };
 const masks=[];
 for(const t of m.cells){
   if(t.flat)continue;
   const i=t.i,v=core(t),b=t.dominant,h=t.lines.length-1;
   const u=t.vertices[0];
   const belt=[t.lines[0][1],t.lines[0][h-1],t.lines[h][1],t.lines[h][h-1]];
   const rim=common(belt);
   if(t.corners&&rim!==u&&tally(belt,rim)>=3&&t.ends.filter(x=>x===u).length>=3){
     locks.set(i,{key:u,rim,open:t.center===floor});
     wall[i]=0;continue;
   }
   const pin=[v[0],v[2],v[6],v[8]],plus=[v[1],v[3],v[4],v[5],v[7]];
   const cross=common(plus),j=common(pin);
   if(cross!==j&&tally(plus,cross)>=4&&tally(pin,j)>=2&&cross!==b&&j!==b){
     for(let key of new Set(pin))if(tally(pin,key)>=2&&key!==cross)masks.push({i,key,rim:cross});
   }
   if(headsAt.has(i))continue;
   const white=v.map(x=>x===mark),weight=tally(white,true);
   if(weight===8&&!white[4]){swaps.push(i);continue}
   if(weight>=2&&weight<=6){
     const stencil=white.reduce((w,v,i)=>w+(v<<i),0);
     stations.set(i,{color:b,stencil,under:partsAt.has(i)});
     continue;
   }
 }
 for(let q of masks)if([...locks.values()].some(t=>t.key===q.key&&t.rim===q.rim))plates.set(q.i,q.key);
 for(let i of plates.keys())stations.delete(i);
 // A trigger can sit inside a receiving ring. Four exposed corners
 // of the ring may also be all that survives under a controller.
 for(let c of agents)if(c.corners&&colors.has(c.rim))docks.push({...c,rim:c.rim});
 bodies=bodies.filter(c=>{
    if(!plates.has(c.i))return true;
    docks.push(c);partsAt.delete(c.i);return false;
 });
 const activeColors=new Set([floor,actor,mark,...colors,...blank.map(([x])=>x)]);
 for(const c of bodies){
   const {i,dominant:hue}=c;
   for(let d of sides){
     const v=m.cells[steps[d][i]];
     if(!v)continue;
     const edge=sample(v,reverse[d]);
     let kind=0;
     if(headsAt.has(v.i)){
       const other=edge.filter(x=>!activeColors.has(x)&&x!==v.vertices[0]);
       const ink=common(other);
       if(ink!=null)kind=profile(edge.map(x=>x===ink));
     }else if(!partsAt.has(v.i)&&v.dominant!==hue){
       kind=profile(edge.map(x=>x===hue),true);
     }else if(docks.includes(v)){
       const [l,m,r]=edge.slice(-3).map(x=>x===hue);
       if(l||m||r)kind=m?l&&r?3:1:2;
     }
     if(kind)forward[i]=put(forward[i],d,kind);
   }
   const dyes=c.ink.filter(x=>x!==hue&&x!==mark&&x!==floor&&!colors.has(x));
   if(!plates.has(i))for(let color of dyes){
     const cuts=contour(c,color,true);
     for(let d of sides)if(slot(cuts,d))hollow[i]=put(hollow[i],d,slot(cuts,d));
   }
 }
 for(const c of agents){
   const i=c.i;
   for(let d of sides){
     const v=m.cells[steps[d][i]];
     if(!v||headsAt.has(v.i))continue;
     const p=profile(sample(v,reverse[d]).map(x=>x===actor));
     if(p)forward[i]=put(forward[i],d,p);
   }
   const cuts=contour(c,common(c.vertices),true);
   for(let d of sides)if(slot(cuts,d))hollow[i]=put(hollow[i],d,slot(cuts,d));
 }
 const grip=bodies.map(x=>forward[x.i]|hollow[x.i]);
 const hands=agents.map(x=>forward[x.i]|hollow[x.i]);
 if(!grip.some(Boolean)&&!hands.some(Boolean)||!bodies.length)return;
 const w=m.cells.filter(t=>!t.p[1]).length;
 const start={a:agents.map(c=>c.i),b:bodies.map(c=>c.i),turn:agents.indexOf(active),grip,hands};
 return {m,start,hues:bodies.map(t=>t.dominant),sockets:docks.map(t=>({i:t.i,color:t.rim})),
   mark,actor,colors:[...colors],floor,w,h:n/w,n,wall,steps,stations,plates,locks,swaps};
}

export function joints(s,known){
 const span=known?[known.stride]:[...by(s.objects.filter(o=>o.a===o.b&&o.a>=5&&o.a%2&&o.a*3<=Math.min(s.w,s.h)),o=>o.a)]
    .filter(([,l])=>l.length>=2).sort(([,a],[,b])=>b.length-a.length).slice(0,3).map(([d])=>d);
 for(let d of span){
   const m=tiles(s,d,known?.phase);
   if(!m)continue;
   const g=shapes(m,known);
   if(g)return g;
 }
}
export const style=g=>({stride:g.m.stride,phase:g.m.phase,floor:g.floor,actor:g.actor,mark:g.mark,colors:g.colors});
