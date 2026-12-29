// A destination unreachable on fixed surfaces suggests a temporary
// crossing. The same relation that allows an actor to ride a neighbour
// might let its load travel over that neighbour. This stronger rule
// predicts both the intermediate layer and what it uncovers on leaving.
import { movableSupports } from './movable-supports.mjs';
import { advance } from '../sic/context-board.ts';
import { permitted } from '../sic/context-material.ts';
import { relayAxes as axes } from '../sic/observed-relay-plan.ts';
import { move } from './contact-motion.mjs';
import { transport } from './static-transport.mjs';

function reached(floor,start) {
  const seen=new Set([start]);
  for(const p of seen)for(const d of axes)if(floor.has(p+d))seen.add(p+d);
  return seen;
}
const focus=(b,i)=>Array((i-b.active+b.positions.length)%b.positions.length).fill(0);
const same=(a,b)=>a===b||Object.keys(a).every(p=>a[p]===b[p]);
function* places(board,actor,base){
  const moves=new Map([[board.positions[actor],{b:board,steps:[]}]]);
  for(const [p,r] of moves){
    if(!base.has(p))yield r;
    for(const axis of axes){
      const q=p+axis;
      if(moves.has(q)||r.b.positions.includes(q))continue;
      const b=advance(r.b,{actor,axis});
      if(b&&same(b.cells,board.cells))moves.set(q,{b,steps:r.steps.concat(axis)});
    }
  }
}

function layouts(b,i,base,targets,supporters,budget){
  const designs=new Map();
  let work=0;
  function enter(s,unused,steps,held){
    if(++work>8000||steps.length>=budget)return;
    const start=b.positions[i];
    const floor=new Set([...base,...held.map(h=>h.at)]);
    const area=reached(floor,start);
    if(targets.every(x=>area.has(x))){
      const suffix=focus(s,i);
      const price=steps.length+suffix.length;
      const key=s.positions.join();
      if((designs.get(key)?.steps.length??budget)>price){
        const essential=held.filter(({at})=>{
          const stripped=new Set(floor);
          stripped.delete(at);
          const partial=reached(stripped,start);
          return targets.some(g=>!partial.has(g));
        });
        if(essential.length===held.length)
          designs.set(key,{held,floor,steps:steps.concat(suffix)});
      }
      return;
    }
    for(const u of unused){
      const switched=focus(s,u);
      for(const next of places(s,u,base)){
        const t=next.b;
        const fresh=next.steps.length>0;
        enter(fresh?t:s,unused.filter(x=>x!==u),fresh?steps.concat(switched,next.steps):steps,
          held.concat({actor:u,at:t.positions[u]}));
      }
    }
  }
  enter(b,supporters,[],[]);
  return [...designs.values()].sort((a,b)=>a.steps.length-b.steps.length);
}

export function project(b,steps){
  let state=b;
  const contacts=[];
  for(const [j,d]of steps.entries()){
    const t=d?move(state,{actor:state.active,axis:d}):{...state,active:(state.active+1)%state.positions.length};
    if(!t)return;
    for(const [p,host]of Object.entries(t.aboard??{}))
      if(state.aboard?.[p]===undefined)contacts.push({n:j+1,p:Number(p),host});
    state=t;
  }
  return {state,contacts};
}

export function deckPlan(b,budget,ref,world){
  const d=b.delivery;
  if(!d?.support||d.arrivals.length||d.links||d.pulls?.length||d.layers&&Object.keys(d.layers).length)return;
  const active=d.targets.flatMap((t,i)=>t.length?[i]:[]);
  if(active.length!==1)return;
  const i=active[0],targets=d.targets[i],r=b.grid.roles[i];
  const helpers=d.support.pairs.filter(([j])=>j===i).map(([,c])=>c);
  if(!helpers.length||helpers.length>3)return;
  const cells=Object.keys(b.cells).map(Number);
  const loads=cells.filter(p=>b.cells[p]===r.load);
  if(loads.length<targets.length||loads.length>10)return;
  const base=new Set(cells.filter(p=>permitted(r,b.cells[p])||loads.includes(p)));
  const at=b.positions[i],zone=reached(base,at);
  const isolated=targets.filter(p=>!zone.has(p));
  if(!isolated.length)return;
  const report=world.diagnosis.investigate('premise',ref,{carrier:i,isolated,helpers});
  if(!world.options.carry)return;
  const arrangements=layouts(b,i,base,targets,helpers,budget);
  const tests=[];
  const model={...b,deck:i};
  for(const a of arrangements.slice(0,20)){
    const left=budget-a.steps.length;
    for(const method of [2,4,'portfolio']){
      const portfolio=method==='portfolio',weight=portfolio?3:method;
      const {path,bound,expanded}=transport(a.floor,at,loads,targets,left,24000,weight,{portfolio});
      const cost=path?a.steps.length+path.length:null;
      tests.push({method:portfolio?'load-crossing-portfolio':'load-crossing',cost,bound:Number.isFinite(bound)?bound:null,expanded,weight});
      if(!Number.isFinite(bound)||bound>left)break;
      if(!path)continue;
      const steps=a.steps.concat(path);
      const run=project(model,steps);
      if(!run||!targets.every(g=>run.state.cells[g]===r.load)||
        !a.held.every(h=>run.contacts.some(z=>z.host===h.actor&&z.p===h.at)))continue;
      const claim=world.knowledge.expect({scope:ref,subject:{actor:i},relation:'supports-cargo',
        object:a.held,when:{load:r.load},alternative:'only the actor can board'});
      return {board:model,steps,claim,evidence:{method:'load-crossing',from:ref,reason:report.reason,
        isolated,arrangements:arrangements.length,tests,held:a.held,contacts:run.contacts,claim}};
    }
  }
  if(!world.options.relocate)return;
  const domains=new Map(helpers.map(u=>[u,[...places(b,u,base)].map(x=>x.b.positions[u])]));
  if([...domains].some(([u,x])=>!x.includes(b.positions[u])))return;
  for(const weight of [4,6]){
    const {path,bound,expanded}=movableSupports(base,at,loads,targets,b.positions,domains,i,
      b.active,budget,weight);
    tests.push({method:'relocate-support',cost:path?.length??null,expanded,weight,
      bound:Number.isFinite(bound)?bound:null});
    if(!Number.isFinite(bound)||bound>budget)break;
    if(!path)continue;
    const run=project(model,path);
    if(!run?.contacts.length||!targets.every(g=>run.state.cells[g]===r.load))continue;
    const claim=world.knowledge.expect({scope:ref,subject:{actor:i},relation:'supports-cargo',
      object:helpers,when:{load:r.load,relocate:true},alternative:'requires a permanent bridge'});
    return {board:model,steps:path,claim,evidence:{method:'relocate-support',from:ref,
      reason:report.reason,isolated,arrangements:arrangements.length,tests,
      moves:helpers.map(u=>({actor:u,initial:b.positions[u],final:run.state.positions[u]})),
      contacts:run.contacts,claim}};
  }
}
