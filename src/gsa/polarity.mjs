import { relaySingleSteps, relayPlatformAvailable } from '../sic/observed-relay-plan.ts';
import { bestFirst } from './best-first.ts';
import { walks } from './crossing.mjs';
import { stepsUsed } from './conditional-surfaces.mjs';
import { serializeGoals } from './serial-planning.mjs';

const dist=(a,b)=>Math.abs(a%64-b%64)+Math.abs((a>>6)-(b>>6));
const key=({s:x,who})=>[x.actors,x.loads,x.reflectors,x.supports,who].join('/');
const weighted=(s,p)=>s.loads.includes(p)||s.reflectors.includes(p);
const status=(m,s)=>m.platforms.map(g=>+relayPlatformAvailable(g,s)).join('');

// Repeated marks have opposing polarities. Leaving the control occupied
// for the entire crossing can never be sufficient. Seek a reversible
// release that preserves the neighboring surfaces, then simulate the walk.
export function oscillate(m,s,who,left,guard,limit=16000){
  const controls=[...new Set(m.platforms.map(t=>t.control))];
  const change=controls.filter(p=>new Set(m.platforms.filter(g=>g.control===p).map(t=>t.activeWhenPressed)).size>1);
  if(change.length!==1)return;
  const focus=change[0],stable=controls.filter(p=>p!==focus);
  const flip=v=>relaySingleSteps(m,v).find(t=>t.action===m.trigger&&guard(t));
  const fits=v=>stable.every(p=>weighted(v,p));
  const reversible=v=>{
    if(!fits(v))return false;
    const next=flip(v)?.after;
    if(!next||!fits(next)||status(m,v)===status(m,next))return false;
    const ret=flip(next)?.after;
    return ret&&fits(ret)&&status(m,ret)===status(m,v);
  };
  function seats(v,p){
    const towards=[p];
    for(const [i,r]of v.reflectors.entries()){
      const [a,b]=m.arms[i];
      for(const [from,to]of [[a,b],[b,a]]){
        const n=(p-r)/from;
        if(!(n>0&&n<64&&Number.isInteger(n)))continue;
        const q=r+n*to;
        if(m.floor.has(q))towards.push(q);
      }
    }
    return towards;
  }
  const reach=(v,p)=>Math.min(24,...seats(v,p).flatMap((t,i)=>v.loads.map(q=>dist(t,q)+Number(i>0))));
  const rank=({s:v})=>{
    let value=0;
    for(const p of controls){
      if(!weighted(v,p))value+=(p===focus?13:24)+reach(v,p)*4;
    }
    if(!fits(v))return value;
    if(seats(v,focus).length===1)value+=14;
    const next=flip(v)?.after;
    if(next){
      if(!fits(next))value+=18;
      if(status(m,v)!==status(m,next))value-=10;
    }
    return value;
  };
  let nodes=0;
  const expand=walks(m,guard);
  const prefix=bestFirst({s,who},key,rank,x=>reversible(x.s),
    x=>{nodes++;return expand(x);},left,limit)?.flat();
  if(!prefix)return {nodes};
  // A grouped walk may pass a suitable stance before its end.
  // Return the unused suffix to the final crossing budget.
  const first=prefix.findIndex(t=>reversible(t.after));
  if(first>=0)prefix.length=first+1;
  const pose=prefix.at(-1)?.after??s;
  const active=prefix.at(-1)?.actor??who;
  const tail=serializeGoals(m,pose,active,left-stepsUsed(prefix,who),t=>guard(t)&&fits(t.after),{cap:6000});
  return {nodes,focus,stable,prefix,path:tail&&prefix.concat(tail)};
}

// A filled site and open outlines sharing a mark are two competing
// states of a surface. Treat the minority state as inverted only where
// the two appearances interleave and are distinguishable after contact.
const location=p=>[p%64,p>>6].join();
const cell=k=>{const [x,y]=k.split(',').map(Number);return x+y*64;};
export function mixedField(m,s,f){
  const elements=[];
  for(const k of f.scene.plates){
    const tile=f.scene.tiles.get(k);
    if(tile?.plateAccent==null)continue;
    const accent=tile.plateAccent;
    const rim=f.shape.mask.map(i=>tile.pixels[i]).filter(v=>v!==accent);
    if(!rim.length||!rim.every(v=>v===rim[0]))continue;
    for(const [q,t] of f.scene.tiles){
      if(t.uniform||t.plate||t.mirror||t.gate)continue;
      const a=t.pixels,mid=a.length>>1;
      if(a[mid]!==accent)continue;
      const filled=a.map((_,i)=>i===mid?accent:rim[0]).join('.');
      const visible=a.join('.');
      const on=visible===filled;
      if(!on&&(m.floor.has(cell(q))||a[0]!==rim[0]))continue;
      elements.push({cell:cell(q),control:cell(k),activeWhenPressed:!on,filled,visible});
    }
  }
  const marks=elements.filter(t=>elements.some(v=>[1,64].includes(Math.abs(v.cell-t.cell))));
  if(!marks.length||new Set(marks.map(t=>t.cell)).size!==marks.length)return;
  const keys=[...new Set(marks.map(t=>t.control))];
  if(!keys.some(p=>new Set(marks.filter(t=>t.control===p).map(t=>t.activeWhenPressed)).size===2))return;
  if(keys.some(p=>!marks.some(t=>t.control===p&&t.activeWhenPressed)))return;
  for(const t of marks){
    m.water.add(t.cell);
    m.floor.delete(t.cell);
    s.loads=s.loads.filter(p=>p!==t.cell);
    t.empty=marks.find(v=>v.control===t.control&&v.activeWhenPressed).visible;
  }
  m.platforms=marks.map(({cell,control,activeWhenPressed})=>({cell,control,activeWhenPressed}));
  return marks;
}

export function compareSites(marks,f,bodies,after){
  const unseen=[],conflict=[];
  for(const t of marks){
    const sample=f.scene.tiles.get(location(t.cell))?.pixels.join('.');
    if(sample!==t.filled&&sample!==t.empty){unseen.push(t.cell);continue;}
    const i=bodies.indexOf(t.cell);
    if(i>=0)bodies.splice(i,1);
    if((sample===t.filled)!==relayPlatformAvailable(t,after))conflict.push(t.cell);
  }
  return {unseen,conflict};
}
