// Infer one writable support and its reductions from a shared boundary
// and relative row/column addresses. Units and gutters need not scale
// together. A transcription carries no semantic action.
import {inside,mode} from '../../factors/scene.mjs';

const sorted=n=>[...new Set(n)].sort((a,b)=>a-b);
function regular(list,unit){
  return list.length>1&&list[1]-list[0]>unit&&list.every((v,i)=>v===list[0]+i*(list[1]-list[0]));
}
function field(frame,g){
  const a=frame.encloses;
  if(!a?.length||a.length<4||!g.spend('inspected',a.length*4))return;
  const {shape,rectangular,a:w,b:h}=a[0];
  if(!rectangular||a.some(o=>o.shape!==shape))return;
  const xs=sorted(a.map(o=>o.x)),ys=sorted(a.map(o=>o.y));
  if(!regular(xs,w)||!regular(ys,h)||xs.length*ys.length!==a.length||
      frame.area+w*h*a.length!==frame.a*frame.b)return;
  const slots=a.toSorted((p,q)=>p.y-q.y||p.x-q.x);
  return {width:xs.length,height:ys.length,points:slots.map(t=>t.p),
    ink:slots.map(t=>t.color),bounds:frame.bbox};
}

function reduction(scene,t,grid,g){
  const {width,height}=grid;
  if(!g.spend('inspected',scene.objects.length+2*t.a*t.b))return;
  // A solid rectangular outline with one predominant inner colour.
  const interior=scene.objects.filter(o=>inside(o.bbox,t.bbox));
  if(interior.length<2)return;
  const ground=interior.reduce((u,v)=>u.area>=v.area?u:v);
  if(t.area+ground.a*ground.b!==t.a*t.b||
     ground.x-t.x!==t.r-ground.r||ground.y-t.y!==t.s-ground.s)return;
  const parts=interior.filter(v=>v!==ground);
  if(!parts.every(v=>v.rectangular&&v.shape===parts[0].shape&&v.color!==ground.color)||
     ground.area+parts.length*parts[0].area!==ground.a*ground.b)return;
  const {a,b}=parts[0];
  const dx=(ground.a-a)/(width-1),dy=(ground.b-b)/(height-1);
  if(!Number.isInteger(dx)||!Number.isInteger(dy)||dx<=a||dy<=b)return;
  const addresses=[];
  for(const v of parts){
    const x=(v.x-ground.x)/dx,y=(v.y-ground.y)/dy;
    if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>=width||y>=height)return;
    addresses.push({at:y*width+x,color:v.color});
  }
  addresses.sort((u,v)=>u.at-v.at);
  const inks=[...new Set(addresses.map(q=>q.color))];
  const positions=addresses.map(q=>q.at);
  const signature=JSON.stringify([width,height,addresses.map(q=>[q.at,inks.indexOf(q.color)])]);
  return {signature,positions,inks,bounds:t.bbox,pitch:[dx,dy],ground:ground.color};
}
export function examples(s,g){
  if(!g.spend('inspected',s.objects.length))return;
  const rims=s.objects.filter(o=>!o.rectangular&&o.encloses?.length);
  if(!g.spend('comparisons',rims.length*rims.length))return;
  const readings=[];
  for(const t of rims){
    const smaller=rims.filter(o=>o.color===t.color&&o.a<t.a&&o.b<t.b&&!inside(o.bbox,t.bbox));
    if(!smaller.length)continue;
    const grid=field(t,g);
    if(!grid)continue;
    const signs=smaller.map(o=>reduction(s,o,grid,g)).filter(Boolean);
    if(!signs.length||new Set(signs.map(s=>s.signature)).size!==signs.length)continue;
    const base=mode(signs.map(v=>v.ground));
    if(!grid.ink.includes(base))continue;
    const cues=grid.ink.flatMap((v,i)=>v===base?[]:[i]);
    const hint=cues.length&&signs.find(q=>String(q.positions)===String(cues));
    if(cues.length&&!hint)continue;
    readings.push({grid,signs,base,highlight:hint?.signature??null,
      masks:[t.bbox,...signs.map(o=>o.bounds)]});
  }
  if(readings.length===1&&g.spend('formed',1,1))return readings[0];
}
export const read=(s,grid)=>grid.points.map(([x,y])=>s.rows[y][x]);
