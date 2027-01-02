// A recipient is a hypothesis about a vacancy in its surroundings.
// The mark behind a vacancy may specify an attribute of what it accepts.
// Coordinates are in the field's own units, independent of the canvas.
import {period,unit} from '../../factors/scene.mjs';

const seq=n=>Array.from({length:n},(_,i)=>i);
export function shift({w,h},p,dx,dy,cyclic=false){
  if(p<0)return -1;
  const x=p%w+dx,y=Math.floor(p/w)+dy;
  if(cyclic)return (x+w)%w+w*((y+h)%h);
  return x<0||y<0||x>=w||y>=h?-1:x+y*w;
}

function surround(s,t,g){
  const {x,y,a,b,r,s:last,color}=t;
  if(x<1||y<1||r+1>=s.w||last+1>=s.h||!g.spend('inspected',2*(a+b)))return;
  const border=s.rows[y-1][x];
  if(border===color)return;
  for(let i=x;i<=r;i++)if(s.rows[y-1][i]!==border||s.rows[last+1][i]!==border)return;
  for(let j=y;j<=last;j++)if(s.rows[j][x-1]!==border||s.rows[j][r+1]!==border)return;
  // A material spanning both sides of the frame is evidence that the
  // apparently empty part of the field is cut out of it.
  if(!g.spend('links',s.all.length))return;
  const weights=new Map();
  for(const z of s.all)if(z.x<x||z.y<y||z.r>r||z.s>last)
    weights.set(z.color,z.area+(weights.get(z.color)??0));
  const sorted=[...weights].sort((a,b)=>b[1]-a[1]);
  const outside=sorted[0]?.[1]> (sorted[1]?.[1]??0)?sorted[0][0]:undefined;
  return {border,outside};
}

export function regions(s,g){
  if(!g.spend('inspected',s.all.length))return;
  const list=[];
  for(const t of s.all){
    if(t.rectangular||t.a<3||t.b<3)continue;
    const edge=surround(s,t,g);
    if(!edge)continue;
    const {x,y,a,b}=t;
    if(!g.spend('comparisons',2*a*b))return;
    const pixel=(u,v)=>s.rows[v+y][x+u];
    const scale=period(a,b,pixel);
    const w=a/scale,h=b/scale;
    if(w<3||h<3||!g.spend('inspected',w*h))continue;
    const inks=seq(w*h).map(i=>pixel(i%w*scale,Math.floor(i/w)*scale));
    list.push({x,y,w,h,scale,...edge,empty:t.color,inks});
  }
  return list;
}

export function sockets(view,g){
  const {inks,empty,outside}=view;
  const seats=new Map(),solid=new Set();
  if(!g.spend('constraints',inks.length*4))return;
  for(const [p,c]of inks.entries()){
    if(c===outside)solid.add(p);
    if(c!==empty)continue;
    for(const [u,v]of unit.slice(1)){
      const back=shift(view,p,u,v),approach=shift(view,p,-u,-v);
      if(back<0||approach<0||inks[back]===empty)continue;
      const sides=[p,back].flatMap(j=>[shift(view,j,v,-u),shift(view,j,-v,u)]);
      if(sides.includes(-1))continue;
      const rim=inks[sides[0]];
      if(rim===empty||rim===outside||inks[approach]===rim||!sides.every(j=>inks[j]===rim))continue;
      // Long guides extend the same opening. A pair of matching
      // flanks still belongs to the receptacle beyond its first cell.
      let mouth=approach,depth=1;
      while(mouth>=0){
        const a=shift(view,mouth,v,-u),b=shift(view,mouth,-v,u);
        if(!g.spend('comparisons',2))return;
        if(inks[a]!==rim||inks[b]!==rim)break;
        sides.push(a,b);
        depth++;
        mouth=shift(view,mouth,-u,-v);
      }
      if(mouth<0||inks[mouth]===rim)continue;
      if(seats.has(p)||solid.has(p))return;
      const type=inks[back]===rim?null:inks[back];
      seats.set(p,{type,approach,mouth,depth,back,sides});
      for(const at of [...sides,back])solid.add(at);
    }
  }
  if(!seats.size)return;
  return {seats,solid};
}

// Separate independent material from ink carrying a local reference.
// An offset mark suggests motion, and a central one suggests rest.
// A strip can be crossed or can block, to be checked on the next view.
export function participants(view,supports,g){
  const {inks,empty,w}=view;
  const {seats,solid}=supports;
  if(!g.spend('inspected',inks.length*6))return;
  const available=new Set(inks.flatMap((c,i)=>c===empty||solid.has(i)?[]:[i]));
  const patches=[];
  for(const p of available){
    const points=[p],type=inks[p];
    available.delete(p);
    let left=Infinity,right=-1,top=Infinity,bottom=-1;
    for(const q of points){
      const x=q%w,y=Math.floor(q/w);
      left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);
      for(const [u,v]of unit.slice(1)){
        const next=shift(view,q,u,v);
        if(inks[next]===type&&available.delete(next))points.push(next);
      }
    }
    patches.push({points,type,left,top,width:right+1-left,height:bottom+1-top});
  }
  const actors=new Map(),change=new Map(),obstructions=[];
  for(const {points,type,left,top,width,height}of patches){
    if(points.length===1)actors.set(points[0],type);
    else if(Math.min(width,height)===1){
      for(const p of points)change.set(p,type);
    }else if(width>=3&&height>=3&&points.length===width*height-1){
      const fields=seq(width*height).map(i=>left+i%width+w*(top+Math.floor(i/width)));
      const at=fields.find(k=>inks[k]!==type);
      const dx=(at%w)-left,dy=Math.floor(at/w)-top;
      const ux=2*dx+1-width,uy=2*dy+1-height;
      obstructions.push({left,top,width,height,type,label:inks[at],at,
        dx:Math.sign(ux),dy:Math.sign(uy),offset:[Math.abs(ux),Math.abs(uy)]});
    }else for(const p of points)solid.add(p);
  }
  for(const q of obstructions)if(!actors.delete(q.at))return;
  if(!actors.size||actors.size>seats.size)return;
  const roles=[...actors].map(([at,type])=>({at,type}));
  const possible=new Set([...actors.values(),...change.values()]);
  if(!g.spend('links',seats.size+roles.length+change.size))return;
  if([...seats.values()].filter(t=>t.type===null||possible.has(t.type)).length<actors.size)return;
  const baseline=inks.slice();
  for(const p of actors.keys())baseline[p]=empty;
  for(const {left,top,width,height}of obstructions)
    for(let y=0;y<height;y++)baseline.fill(empty,left+w*(top+y),left+width+w*(top+y));
  return {...view,...supports,change,baseline,start:{roles,obstructions}};
}

export function readSurface(s,g){
  const views=regions(s,g);
  if(!views)return;
  let found;
  for(const v of views){
    const support=sockets(v,g);
    if(!support)continue;
    const x=participants(v,support,g);
    if(!x)continue;
    if(found||!g.spend('formed',x.seats.size+x.start.roles.length,1))return;
    found=x;
  }
  return found;
}
