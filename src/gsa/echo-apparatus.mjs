import {readIntentions} from './strategy.mjs';
import {timetable} from './schedule-lab.mjs';
import {directions} from './law-program.mjs';

function square(r,{x,y},n){
  const h=n>>1;
  return r.slice(y-h,y+h+1).flatMap(row=>row.slice(x-h,x+h+1));
}
const mass=(r,v,c)=>square(r,v,v.n).filter(k=>k===c).length;
function panel(m){
  const r=m.rows,wall=r[0][0],ink=m.actor.ink;
  const candidates=[];
  for(let y=1;y<m.pitch;y++)for(let x=1;x<m.pitch;x++){
    if(r[y][x]!==ink||r[y-1][x]!==wall||r[y][x-1]!==wall)continue;
    let u=x;
    while(u<r[0].length&&r[y][u]===ink)u++;
    const n=u-x,h=n>>1;
    if(n<3||!(n%2)||n>m.pitch)continue;
    const first=square(r,{x:x+h,y:y+h},n);
    if(first.filter(t=>t===ink).length!==4*(n-1)||r[y+h][x+h]!==wall)continue;
    const slots=[{x:x+h,y:y+h,n}],idle=r[y][u+1];
    if(idle===wall||idle===ink)continue;
    while(u+n<r[0].length){
      const t={x:u+1+h,y:y+h,n};
      if(mass(r,t,idle)!==n*n)break;
      slots.push(t);u+=n+1;
    }
    if(slots.length>=2&&slots.length<=5)candidates.push({slots,idle,wall});
  }
  if(candidates.length===1)return candidates[0];
}
export function readEchoes(rows){
  const choices=readIntentions(rows).filter(t=>t.kind==='delegate');
  if(choices.length!==1)return;
  const m=choices[0],hud=panel(m);
  if(!hud||rows.at(-1)[0]!==m.actor.ink)return;
  const n=m.actor.w,rail=timetable(m),adj=new Map();
  if(!rail)m.floor=rows[m.actor.y+(n>>1)][m.actor.x+(n>>1)];
  const steps=({x,y})=>directions.map(([dx,dy])=>[x+m.pitch*dx,y+m.pitch*dy].join());
  for(const [k,p]of m.nodes)adj.set(k,steps(p).map(k=>m.nodes.has(k)?k:null));
  const doors=[],portals=[];
  for(const [k,v]of m.actions){
    if(!v.requires)continue;
    if(v.exit){
      if(!portals.some(t=>t.pad===v.requires))portals.push({a:k,b:v.exit,pad:v.requires});
      continue;
    }
    const p=m.nodes.get(k),ink=rows[p.y][p.x];
    const possible=steps(p).slice(1).filter(t=>!m.nodes.has(t)).map(t=>{
      const [x,y]=t.split(',').map(Number);
      return {x,y,n,k:t};
    }).filter(t=>t.x>=(n>>1)&&t.x+(n>>1)<rows[0].length&&t.y>=(n>>1)&&
      t.y+(n>>1)<rows.length&&mass(rows,t,ink)>=n);
    if(possible.length!==1)return;
    const latch=!!m.actions.get(v.requires)?.touch;
    doors.push({home:k,pad:v.requires,ink,away:possible[0],latch});
  }
  if(!doors.length||doors.length>12)return;
  const holds=[...doors.filter(t=>!t.latch).map(t=>t.pad),...portals.map(t=>t.pad)]
    .filter(k=>!rail?.rail.has(k));
  return {...m,hud,adj,doors,holds,portals,other:rail?.other,rail:rail?.rail,
    width:rows[0].length,bar:rows.at(-1).filter(t=>t===m.actor.ink).length};
}
export function decodeChronology(g,r){
  const {slots,wall}=g.hud;
  const phase=slots.findIndex(t=>r[t.y][t.x]===wall&&r[t.y][t.x-(t.n>>1)]===g.actor.ink);
  if(phase<0)return;
  const past=phase?r[slots[0].y][slots[0].x-(slots[0].n>>1)]:undefined;
  const bodies=[],echoes=[],others=[];
  const n=g.actor.w;
  for(const [k,p]of g.nodes){
    const v=square(r,p,n),c=v[0];
    if(v[v.length>>1]!==g.floor||v.filter(t=>t===c).length!==n*n-1)continue;
    if(c===g.actor.ink)bodies.push(k);
    else if(c===past)echoes.push(k);
    else if(c===g.otherInk)others.push(k);
  }
  return {phase,echoes:echoes.sort(),actor:bodies.length===1?bodies[0]:undefined,
    other:others.length===1?others[0]:g.other&&!r.some(a=>a.includes(g.otherInk))?'absent':undefined,
    moved:g.doors.map(t=>mass(r,t.away,t.ink)>n*n/2),
    shown:r.at(-1).filter(t=>t===g.actor.ink).length};
}
