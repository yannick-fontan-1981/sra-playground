// Back-chain across disconnected components. Look for several launch
// sites that must be occupied in the same state. Test the serial walks
// first, then actually apply the shared projection and solve its suffix.
import { bestFirst } from './best-first.ts';
import { walks } from './crossing.mjs';
import { relayAxes, relaySingleSteps } from '../sic/observed-relay-plan.ts';
import { serializeGoals,attend } from './serial-planning.mjs';
import { stepsUsed } from './conditional-surfaces.mjs';

const cell=k=>{const [x,y]=k.split(',').map(Number);return x+y*64;};
const key=p=>[p%64,p>>6].join();
const at=(f,p)=>f.scene.tiles.get(key(p));
const weighted=(s,p)=>s.loads.includes(p)||s.reflectors.includes(p);
const occupied=(s,p)=>weighted(s,p)||s.actors.includes(p);
const edges=(s,t)=>s.loads.join()===t.loads.join()&&s.reflectors.join()===t.reflectors.join();

export function partitions(m,s){
  const group=new Set(m.goals);
  for(const p of group)for(const d of relayAxes){
    const q=p+d;
    if(m.floor.has(q)||s.supports.includes(q))group.add(q);
  }
  return group;
}

export function sharedLocks(m,f) {
  const groups=new Map();
  for(const g of m.gates){
    const gate=at(f,g.cell)?.gate;
    if(!gate||gate.open)continue;
    const controls=f.scene.plates.filter(k=>f.scene.tiles.get(k)?.plateAccent===gate.accent).map(cell);
    if(controls.length<2)continue;
    if(!groups.has(gate.accent))groups.set(gate.accent,{controls,doors:[]});
    groups.get(gate.accent).doors.push(g.cell);
  }
  return [...groups.values()];
}
// A position in the goal component need not be reachable by walking.
// Work backwards through a reflector, respecting its orientation and range.
export function origins(m,s,landing) {
  const controls=new Map();
  for(const [i,r] of s.reflectors.entries()){
    const arms=m.arms[i];
    for(const [a,b] of [arms,arms.slice().reverse()]) {
      for(let span=1;span<64;span++){
        const p=r+a*span,q=r+b*span;
        const solid=t=>!m.floor.has(t)&&!m.water.has(t);
        if(solid(p)||solid(q))break;
        if(!landing.has(q)||!m.floor.has(p)||landing.has(p))continue;
        if(!controls.has(p))controls.set(p,[]);
        controls.get(p).push({via:r,at:q,span});
      }
    }
  }
  return controls;
}

export function meeting(m,s,who,left,guard,locks) {
  const arrival=partitions(m,s);
  if(!s.reflectors.length||s.actors.some(x=>arrival.has(x)))return;
  const sites=origins(m,s,arrival);
  for(const {controls} of locks) {
    const launch=controls.filter(p=>!weighted(s,p));
    if(launch.length!==s.actors.length||launch.some(p=>!sites.has(p)))continue;
    const hold=controls.filter(p=>!launch.includes(p));
    const valid=t=>guard(t)&&hold.every(p=>weighted(t.after,p));
    const setup=serializeGoals({...m,goals:launch,trigger:''},s,who,left-1,valid,{cap:2000});
    if(!setup)continue;
    const active=setup.at(-1)?.actor??who;
    const pose=setup.at(-1)?.after??s;
    const event=relaySingleSteps(m,pose).find(t=>t.actor===active&&t.action===m.trigger&&
      guard(t)&&t.after.actors.every(p=>arrival.has(p)));
    if(!event)continue;
    const prefix=setup.concat(event);
    const end=serializeGoals({...m,trigger:''},event.after,active,left-stepsUsed(prefix,who),guard,{cap:1500});
    if(end)return {launch,hold,event:stepsUsed(prefix,who),via:launch.map(p=>sites.get(p)),path:prefix.concat(end)};
  }
}

// Sacrifice a short action for a return that distinguishes two meanings
// of a control. Prefer a load as a persistent holder. Do not disturb the
// other holders to visit an unrevealed site.
export function investigate(m,s,who,left,guard,locks,plates,excluded,questions){
  const required=locks.flatMap(t=>t.controls);
  const unbound=plates.filter(p=>!required.includes(p)&&!m.gates.some(g=>g.control===p));
  const loaded=required.filter(p=>weighted(s,p));
  const keep=t=>guard(t)&&loaded.every(p=>weighted(t.after,p));
  const candidates=[];
  if(required.length>s.actors.length||questions.hidden){
    for(const t of relaySingleSteps(m,s)){
      if(!keep(t)||t.action===m.trigger)continue;
      for(const p of plates){
        if(excluded.has(p)||occupied(s,p)||!t.after.loads.includes(p))continue;
        const demand=required.includes(p)&&required.length-loaded.length>s.actors.length;
        if(!demand&&!(questions.hidden&&unbound.includes(p)))continue;
        candidates.push({purpose:'weight',at:p,path:[t],rank:demand?3:1});
      }
    }
  }
  if(questions.body)for(const p of unbound){
    if(excluded.has(p)||occupied(s,p))continue;
    for(const i of s.actors.keys()) {
      const path=attend({...m,trigger:''},s,i,p,Math.min(left,12),t=>keep(t)&&edges(s,t.after),500);
      if(path?.length)candidates.push({purpose:'response',at:p,path,rank:2});
    }
  }
  const cost=q=>stepsUsed(q.path,who);
  return candidates.filter(q=>cost(q)<=left).sort((a,b)=>b.rank-a.rank||cost(a)-cost(b))[0];
}

// A patterned occupant can mask an active control. Match the invariant
// cross to a visible specimen, leaving the corners to identify the site.
export function coveredButtons(m,s,f) {
  const glyph=p=>f.shape.mask.map(i=>at(f,p)?.pixels[i]).join();
  const marks=new Set((s.subjects??[]).map(glyph));
  const covered=[];
  for(const k of f.scene.plates) {
    const p=cell(k);
    if(!marks.has(glyph(p))||s.subjects.includes(p)||m.floor.has(p))continue;
    const gates=m.gates.filter(g=>g.control===p&&at(f,g.cell)?.gate);
    if(!gates.length)continue;
    for(const g of gates)g.closedWhenPressed=!at(f,g.cell).gate.open;
    covered.push(p);
  }
  return covered.sort((a,b)=>a-b);
}

// Look for an interaction which removes a tentative blocker from each
// occupied control. Proximity is one candidate explanation of the paired
// disappearance. The very next observation may disprove that explanation.
export function release(m,s,who,left,guard,sites,limit=2800){
  const expand=walks(m,guard);
  const key=({s:x,who})=>[x.actors,x.loads,x.reflectors,x.supports,x.subjects,who].join('/');
  let nodes=0;
  const prepare=bestFirst({s,who},key,
    ({s:x})=>x.subjects.length*7+sites.filter(p=>x.subjects.includes(p)).length*6,
    ({s:x})=>!sites.some(p=>x.subjects.includes(p)),
    x=>{nodes++;return expand(x);},left,limit);
  const prefix=prepare?.flat();
  if(!prefix?.length)return;
  const end=prefix.at(-1);
  const tail=serializeGoals(m,end.after,end.actor,left-stepsUsed(prefix,who),guard,{cap:1800});
  if(tail)return {path:prefix.concat(tail),nodes,tests:prefix.filter(t=>t.after.subjects?.length<t.before.subjects?.length)
    .map(t=>({before:t.before.subjects,expected:t.after.subjects,projected:t.projected}))};
}
