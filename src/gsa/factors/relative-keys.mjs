// A legend may give the same pigment different meanings depending
// on the selected body. Infer the key separately from its application.
// The relative position of two samples is an orientation cue. It does
// not establish whether anything can move.
import {distinct as orderedUnique} from './collections.mjs';
import {by,unit} from './scene.mjs';
import {tiles} from './tiling.mjs';
import {parts} from './facets.mjs';

// Segment a visual key into repeated cards. A card links a pair of
// swatches and two sets of surfaces. Infer its axes from the bands.
const peak=items=>[...by(items,v=>v)].sort((a,b)=>b[1].length-a[1].length)[0][0];
function panels(s,background){
  const {w,h,rows}=s,seen=new Uint8Array(w*h),rects=[];
  for(let t=0;t<seen.length;t++){
    if(seen[t]||rows[Math.floor(t/w)][t%w]===background)continue;
    const stack=[t];seen[t]=1;
    let l=w,r=0,u=h,b=0;
    const xs=new Map(),ys=new Map();
    for(const i of stack){
      const x=i%w,y=Math.floor(i/w);
      l=Math.min(l,x);u=Math.min(u,y);r=Math.max(r,x);b=Math.max(b,y);
      xs.set(x,(xs.get(x)??0)+1);ys.set(y,(ys.get(y)??0)+1);
      for(let k=1;k<=4;k++){
        const a=x+unit[k][0],v=y+unit[k][1],j=v*w+a;
        if(a>=0&&v>=0&&a<w&&v<h&&!seen[j]&&rows[v][a]!==background){
          seen[j]=1;stack.push(j);
        }
      }
    }
    if(stack.length<(b-u+1)*(r-l+1)*.6)continue;
    while(l<r&&xs.get(l)*2<b-u+1)l++;
    while(l<r&&xs.get(r)*2<b-u+1)r--;
    while(u<b&&ys.get(u)*2<r-l+1)u++;
    while(u<b&&ys.get(b)*2<r-l+1)b--;
    if(r-l<3||b-u<3)continue;
    rects.push({l,r,u,b,w:r-l+1,h:b-u+1});
  }
  return rects;
}
function readPanel(s,box,horizontal,sx,sy){
  const {l,r,u,b,w,h}=box;
  const p=(x,y)=>horizontal?[sx>0?l+x:r-x,sy>0?u+y:b-y]:[sy>0?l+y:r-y,sx>0?u+x:b-x];
  const at=(x,y)=>{const [i,j]=p(x,y);return s.rows[j][i]};
  const major=horizontal?w:h,minor=horizontal?h:w;
  let offset=0;
  while(offset<major&&Array.from({length:minor},(_,y)=>at(offset,y)).every(v=>v===at(offset,0)))offset++;
  const side=(major-offset)/2;
  if(!offset||side!==Math.floor(side)||side<2||side>=minor)return;
  const walls=orderedUnique(Array.from({length:offset},(_,x)=>at(x,0)));
  const walk=[];
  for(let y=side;y<minor;y++){
    const c=at(offset,y);
    for(let x=offset+1;x<major;x++)if(at(x,y)!==c)return;
    if(!walk.includes(c))walk.push(c);
  }
  const pair=[],selectors=[];
  let selected,mark;
  for(let j=0;j<2;j++){
    const ink=[];
    for(let y=0;y<side;y++)for(let x=0;x<side;x++)ink.push(at(offset+j*side+x,y));
    const color=peak(ink),other=orderedUnique(ink.filter(v=>v!==color));
    if(other.length){
      if(other.length!==1||selected!=null||ink.filter(v=>v!==color).length*3>ink.length)return;
      selected=j;mark=other[0];
    }
    pair.push(color);
    selectors.push(p(offset+j*side+Math.floor(side/2),Math.floor(side/2)));
  }
  if(orderedUnique(pair.concat(walls,walk)).length!==pair.length+walls.length+walk.length)return;
  return {pair,walls,walk,selected,mark,selectors,box};
}
export function readKey(s){
  const {rows:r,w,h}=s;
  const background=peak([r[0][0],r[0][w-1],r[h-1][0],r[h-1][w-1]]);
  const boxes=panels(s,background);
  for(const group of by(boxes,b=>[b.w,b.h,b.w>b.h?b.l:b.u].join()).values()){
    if(group.length<2)continue;
    const horizontal=group[0].w>group[0].h;
    for(let sx of [1,-1])for(let sy of [1,-1]){
      const cards=group.map(b=>readPanel(s,b,horizontal,sx,sy));
      if(cards.some(c=>!c)||cards.filter(c=>c.selected!=null).length!==1)continue;
      if(sy<0)cards.reverse();
      const turn=cards.findIndex(c=>c.selected!=null);
      const {mark,pair,selected}=cards[turn];
      return {cards,turn,mark,selected:pair[selected],background,horizontal,sx,sy};
    }
  }
}

function material(key,t){
 const {mark,background}=key;
 const inks=key.cards.flatMap(c=>c.pair);
 const rim=t.rim,stroke=t.ends[0];
 if(t.flat)return {h:t.center};
 if(t.corners&&inks.includes(rim)&&t.ink.length===2&&t.ink.includes(mark)&&t.shoulders===4&&stroke===mark)
    return {dock:rim};
 if(t.corners&&inks.includes(stroke)&&t.ends.every(x=>x===stroke)&&
   (t.center===mark||t.center===stroke)&&t.width>=t.lines.length**2/2){
   if(t.center===mark&&stroke===key.selected||!t.enclosed&&key.cards.some(c=>c.pair.includes(stroke)&&c.walk.includes(rim)))
     return {actor:stroke,h:rim!==stroke?rim:undefined};
 }
 if(t.enclosed&&inks.includes(rim)&&t.ink.includes(mark)&&t.center!==mark)return {bay:rim};
 if(t.corners&&inks.includes(rim)&&t.ink.includes(background)&&t.center===rim)return {box:rim,h:rim};
 if(t.enclosed&&t.ink.length===3&&t.center===background&&t.ink.includes(mark)){
   return {portal:t.code,h:rim};
 }
 if(t.enclosed&&t.center===mark&&t.ink.length===3){
   return {plate:t.ink.find(v=>v!==rim&&v!==mark),h:rim};
 }
 if(t.corners&&t.enclosed&&t.ink.length===2&&t.center===rim){
   return {gate:rim,pass:t.ink.find(v=>v!==rim),h:rim};
 }
 return {other:true,h:rim};
}
export function register(s,k=readKey(s)){
 if(!k)return;
 const {cards,horizontal}=k;
 const b=cards[0].box;
 const outside=p=>k.independent?cards.every(({box:t})=>p[0]<t.l||p[0]>t.r||p[1]<t.u||p[1]>t.b):
   horizontal?p[0]<b.l||p[0]>b.r:p[1]<b.u||p[1]>b.b;
 const actor=s.objects.filter(o=>o.a===o.b&&o.a>=3&&o.color===k.selected&&outside(o.p)&&
   s.rows[o.p[1]][o.p[0]]===k.mark);
 if(actor.length!==1)return;
 const a=actor[0],d=a.a,phase=[a.x%d,a.y%d],m=tiles(s,d,phase);
 if(!m)return;
 const w=m.cells.filter(t=>t.p[1]===0).length,h=m.cells.length/w;
 const cells=m.cells.map((t,i)=>{
  parts(t);
  let prop=outside(t.source)?material(k,t):{};
  return {...prop,i,p:t.p};
 });
 const actors=cards.map(c=>{
   const choices=cells.filter(t=>c.pair.includes(t.actor));
   if(choices.length===1)return choices[0];
   const single=c.pair.flatMap(h=>{
     const items=cells.filter(t=>t.h===h&&m.cells[t.i].flat);
     return items.length===1?[{i:items[0].i,actor:h}]:[];
   });
   const related=single.filter(m=>cells.some(t=>t.dock===m.actor));
   if(related.length===1)return related[0];
   if(single.length===1)return single[0];
 });
 return {k,cells,m,w,h,actors};
}

export function ground(q){
 if(!q||q.actors.includes(undefined)||new Set(q.actors.map(t=>t.i)).size!==q.actors.length)return;
 const {cells,m,k,actors,w,h}=q;
 if(actors[k.turn].actor!==k.selected)return;
 let roles=actors.map(({actor:a},j)=>({...k.cards[j],a,b:k.cards[j].pair.find(v=>v!==a),cue:a===k.cards[j].pair[0]?1:-1}));
 const floor=(color)=>roles.find(x=>x.b===color)?.walk[0]??roles.find(x=>x.a===color)?.walk[0];
 const bays=cells.filter(t=>t.bay!=null),docks=cells.filter(t=>t.dock!=null);
 const floorAt=(t,j)=>{
   if(actors.some((s,i)=>s.i===j&&s.actor===t.h))return floor(t.h);
   if(t.bay!=null||t.dock!=null)return floor(t.bay??t.dock);
   return t.h??floor(t.actor)??-1;
 };
 const start={turn:k.turn,p:actors.map(x=>x.i),v:cells.map(floorAt)};
 const step=unit.map(([dx,dy])=>cells.map(({p:[x,y]})=>x+dx<0||y+dy<0||x+dx>=w||y+dy>=h?-1:(y+dy)*w+x+dx));
 const homes=cells.map(t=>t.bay??t.dock);
 const portals=[],conditions=[],plates=cells.filter(t=>t.plate!=null);
 for(let a of by(cells.filter(t=>t.portal!=null),t=>t.portal).values()){
   if(a.length!==2)continue;
   portals[a[0].i]=a[1].i;portals[a[1].i]=a[0].i;
 }
 for(let [id,pads]of by(plates,t=>t.plate)){
   const gates=cells.filter(t=>t.gate===id);
   if(!gates.length)continue;
   const group={pads,gates:gates.map(t=>t.i)};
   for(let t of gates){t.group=group;conditions[t.i]=t}
 }
 return {q,k,w,h,m,roles,start,bays,docks,step,homes,portals,conditions,plates,op:'constant'};
}

// Each legend is an independent local view. Neither the direction of its
// floor nor the scale of a drawing has to agree with any other legend.
export function localKeys(s){
 const {w,h,rows}=s;
 const background=peak([rows[0][0],rows[0][w-1],rows[h-1][0],rows[h-1][w-1]]);
 const cards=[];
 for(const box of panels(s,background)){
   const choices=new Map();
   for(const horizontal of [true,false])for(const sx of [1,-1])for(const sy of [1,-1]){
     const card=readPanel(s,box,horizontal,sx,sy);
     if(!card)continue;
     const id=JSON.stringify([card.pair,card.walls,card.walk,card.selectors]);
     choices.set(id,{...card,frame:{horizontal,sx,sy}});
   }
   if(choices.size===1)cards.push([...choices.values()][0]);
 }
 if(cards.length<2||cards.length>12||cards.filter(c=>c.selected!=null).length!==1)return;
 const turn=cards.findIndex(c=>c.selected!=null);
 const {mark,pair,selected}=cards[turn];
 return {cards,turn,mark,selected:pair[selected],background,independent:true};
}
