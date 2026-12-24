import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {range} from './law-program.mjs';

const all=(r,x,y,w,h,color)=>{
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(r[j]?.[i]!==color)return false;
  return true;
};
const solid=(r,x,y,n)=>all(r,x,y,n,n,r[y]?.[x]);
const middle=(box,i,j,n)=>[box.x+(i+0.5)*n,box.y+(j+0.5)*n];
export const connection=(a,b)=>Math.min(a,b)+'/'+Math.max(a,b);
function boxes(r){
  return geometricComponents(r).map(({color,bbox:[x,y,x2,y2]})=>({x,y,color,w:x2-x,h:y2-y}))
    .filter(t=>t.w>=6&&t.h>=6&&all(r,t.x,t.y,t.w+1,1,t.color)&&all(r,t.x,t.y+t.h,t.w+1,1,t.color)
      &&all(r,t.x,t.y,1,t.h+1,t.color)&&all(r,t.x+t.w,t.y,1,t.h+1,t.color));
}
function divisions(r,t){
  const x=range(t.w+1).filter(i=>all(r,t.x+i,t.y,1,t.h+1,t.color));
  const y=range(t.h+1).filter(i=>all(r,t.x,t.y+i,t.w+1,1,t.color));
  const pitch=x[1];
  if(pitch<4||pitch!==y[1]||!x.every((v,i)=>v===i*pitch)||!y.every((v,i)=>v===i*pitch))return;
  return {pitch,nx:x.length-1,ny:y.length-1};
}

function occupant(r,room,compact=false){
  const {cx,cy,n}=room;
  const margin=(n-1)/2,step=compact?(n+1)/2:n;
  const positions=compact?[-1,1]:[-1,0,1];
  const bodies=[],targets=[];
  for(const dx of positions)for(const dy of positions){
    const x=cx+dx*step-margin,y=cy+dy*step-margin;
    if(!Number.isInteger(x)||!Number.isInteger(y))continue;
    if(solid(r,x,y,n))bodies.push({ink:r[y][x],pose:[dx,dy]});
    // The target may be partly covered by a passing object. Use
    // the visible perimeter without demanding a closed component.
    if(!compact){
      const rim=[];
      for(let i=0;i<n;i++)rim.push(r[y+i][x-1],r[y+i][x+n],r[y+n][x+i],r[y-1][x+i]);
      const corners=[r[y-1][x-1],r[y-1][x+n],r[y+n][x-1],r[y+n][x+n]];
      const values=[...rim,...corners];
      const colors=[...new Set(values)];
      for(const k of colors){
        if(k===room.space||k===room.wall)continue;
        if(values.filter(t=>t===k).length>=values.length-n&&corners.filter(t=>t===k).length>=3)
          targets.push({ink:k,required:[dx,dy]});
      }
    }
  }
  if(bodies.length!==1||targets.length>1)return;
  return {...bodies[0],target:targets[0]?.required};
}

function readRooms(t,shape,r,compact){
  const {pitch,nx,ny}=shape;
  const n=pitch/4;
  if(!Number.isInteger(n)||n<2)return;
  const population=[];
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const [cx,cy]=middle(t,i,j,pitch);
    const histogram=new Map();
    for(let y=cy-pitch/2+1;y<cy+pitch/2;y++)for(let x=cx-pitch/2+1;x<cx+pitch/2;x++){
      const c=r[y][x];histogram.set(c,(histogram.get(c)??0)+1);
    }
    const field=[...histogram].sort((a,b)=>b[1]-a[1])[0][0];
    const id=population.length;
    const room={cx,cy,n,id,i,j,wall:t.color,space:field};
    const found=occupant(r,room,compact);
    if(!found)return;
    population.push({...room,...found});
  }
  return population;
}
function* pairs(cells,nx){
  for(const a of cells)for(const axis of [0,1]){
    const b=cells[a.id+(axis?nx:1)];
    if(!b||!axis&&a.j!==b.j)continue;
    yield {a,b,axis,key:connection(a.ink,b.ink)};
  }
}
export function chambers(r){
  const panels=boxes(r);
  for(const map of panels){
    const geometry=divisions(r,map);
    if(!geometry||geometry.nx<2||geometry.ny<2)continue;
    const rooms=readRooms(map,geometry,r,false);
    if(!rooms||!rooms.some(t=>t.target))continue;
    const controls=[],demos=[];
    for(const p of panels){
      if(p===map||p.color!==map.color||p.w!==p.h||p.w>=map.w||p.h>=map.h)continue;
      const cells=readRooms(p,{pitch:p.w/2,nx:2,ny:2},r,true);
      if(!cells)continue;
      for(const {a,b,key,axis} of pairs(cells,2)){
        const x=(a.cx+b.cx)/2,y=(a.cy+b.cy)/2,color=r[y][x],sign=a.pose[axis];
        if(color===map.color||sign!==-b.pose[axis])continue;
        controls.push({key,x,y,color,sign,a,b,axis,id:controls.length});
      }
      demos.push(...cells);
    }
    if(!controls.length||new Set(controls.map(t=>t.key)).size!==controls.length)continue;
    const variables=new Map(controls.map(t=>[t.key,t.id]));
    const effects=rooms.map(()=>[[],[]]);
    let complete=true;
    for(const {a,b,key,axis} of pairs(rooms,geometry.nx)){
      const id=variables.get(key);
      if(id==null){complete=false;break}
      effects[a.id][axis].push([id,1]);
      effects[b.id][axis].push([id,-1]);
    }
    if(!complete)continue;
    const signs=controls.map(t=>t.sign);
    const m={rooms,effects,controls,demos,signs,geometry};
    if(positions(m,signs).every((p,i)=>p.every((v,d)=>v===rooms[i].pose[d])))return m;
  }
}
export function remeasure(m,rows){
  const observed=cells=>cells.map(t=>{
    const {cx,cy,n,ink}=t,small=cells===m.demos;
    const step=small?(n+1)/2:n;
    const choices=small?[-1,1]:[-1,0,1];
    for(const a of choices)for(const b of choices){
      const x=cx+a*step-(n-1)/2,y=cy+b*step-(n-1)/2;
      if(all(rows,x,y,n,n,ink))return [a,b];
    }
  });
  const pose=observed(m.rooms),demo=observed(m.demos);
  if(pose.some(t=>!t)||demo.some(t=>!t))return;
  const signs=m.controls.map(t=>demo[m.demos.indexOf(t.a)][t.axis]);
  return {pose,signs};
}

export const force=(terms,signs)=>Math.sign(terms.reduce((n,[id,d])=>n+d*signs[id],0))||0;
export const positions=(m,signs)=>m.effects.map(axis=>axis.map(t=>force(t,signs)));
export const matches=(m,pose)=>m.rooms.every(({target},i)=>!target||target.every((t,k)=>pose[i][k]===t));
