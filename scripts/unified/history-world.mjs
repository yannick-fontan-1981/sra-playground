// Laboratory. A pending command may register without changing any
// pixel. The action law lives here, never in the reader's input.
import assert from 'node:assert/strict';
import {centers,draw,forward,development} from './indicator-world.mjs';

export function plain(model){
  if(model.places)throw Error('This renderer requires a material carrier');
  return {...model,banks:[[],[]],silent:true,exclusive:false,cause:0};
}
export function openings(){
  const [grid,axial]=development();
  return [plain(grid),plain(axial)];
}

export function links(m){
  return centers(m).map((_,at)=>centers(m).flatMap((_,i)=>{
    const {credit,state}=forward(m,{at,used:[],signal:0},i);
    return credit||state.at!==at?[i]:[];
  }));
}
export function distance(m){
  const network=links(m),q=[{id:m.start,n:0}],seen=new Set([m.start]);
  for(const {id,n}of q){
    if(id===m.goal)return n;
    for(const t of network[id])if(!seen.has(t)){
      q.push({id:t,n:n+1});seen.add(t);
    }
  }
}
export function episode(m,sequence,budget){
  // The same input can stop having the same effect after a displacement.
  const phases=Array.isArray(sequence)?sequence.slice():[sequence];
  assert(phases.length&&phases.every(word=>typeof word==='string'&&/^[12]*2[12]*$/.test(word)&&word.length<=8));
  let phase=0;
  assert(Number.isSafeInteger(budget)&&budget>0);
  const points=centers(m),neighbors=links(m);
  let at=m.start,view=draw(m,{at,signal:0,used:[]}),events=[],won=false;
  function show(){
    return won?{credit:true}:{frame:view.map(r=>r.slice()),menu:[6],remaining:budget,credit:false};
  }
  function send(command){
    assert(!won&&budget>0&&command.d===6&&Array.isArray(command.p));
    budget--;
    const id=points.findIndex(p=>p.every((v,i)=>Math.abs(v-command.p[i])<m.step/2));
    const sequence=phases[phase];
    events=events.concat(id).slice(-sequence.length);
    const destinations=neighbors[at].filter(to=>events.length===sequence.length&&
      events.every((u,i)=>u===(sequence[i]==='1'?at:to)));
    assert(destinations.length<=1);
    if(destinations.length){
      at=destinations[0];
      events=[];
      phase=(phase+1)%phases.length;
      if(at===m.goal)won=true;
      else view=draw(m,{at,signal:0,used:[]});
    }
    return show();
  }
  return {show,send};
}
