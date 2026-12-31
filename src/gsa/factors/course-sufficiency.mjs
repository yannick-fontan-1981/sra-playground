// A succession is sufficient only if the goal holds in every surviving
// model. Carry the restriction on a participant forward, including after
// a change of control. No Cartesian product at the opening.
import {move} from './scene.mjs';
import {identify,wins} from './processes.mjs';
import {projection,commandOf} from './role-dynamics.mjs';
import {agrees} from './public-learner.mjs';

export const ceiling=Object.freeze({branches:32,transitions:2048,commands:256});
const bounded=(k,n)=>Number.isSafeInteger(n)&&n>=0&&n<=ceiling[k];
export function coverSequence({start,domains,ops,read,apply,goal,key},options={}){
  const cap={...ceiling,...options};
  for(const k of Object.keys(cap))if(!bounded(k,cap[k]))throw Error('Invalid projection limit');
  const meter={transitions:0,branches:1,peak:1,joined:0};
  let won=0,missed=0,first,last,split,variable;
  const report=status=>({status,meter,won,missed,first,last,split,variable});
  if(!Array.isArray(ops)||!ops.length||!cap.branches)return report('outside');
  if(goal(start))return report('already');
  let wave=[{s:start,domains}];
  for(let j=0;j<ops.length&&wave.length;j++){
    if(j>=cap.commands)return report('limited');
    const following=[];
    for(const {s,domains:live}of wave){
      const role=read(s,ops[j]);
      const laws=role==null?[undefined]:live[role];
      if(!laws?.length)return report('outside');
      if(meter.transitions+laws.length>cap.transitions)return report('limited');
      const variants=new Map();
      for(const law of laws){
        meter.transitions++;
        const next=apply(s,ops[j],law);
        if(!next)return report('outside');
        const code=key(next);
        if(!variants.has(code))variants.set(code,{s:next,laws:[]});
        else meter.joined++;
        variants.get(code).laws.push(law);
      }
      if(variants.size>1){
        if(!split){split=j+1;variable=role}
        if(meter.branches+variants.size-1>cap.branches)return report('limited');
        meter.branches+=variants.size-1;
      }
      for(const {s:next,laws:allowed}of variants.values()){
        if(goal(next)){
          won++;first??=j+1;last=j+1;
        }else if(j+1===ops.length)missed++;
        else{
          const restricted=variants.size===1?live:live.slice();
          if(restricted!==live)restricted[role]=allowed;
          following.push({s:next,domains:restricted});
        }
      }
    }
    wave=following;
    meter.peak=Math.max(meter.peak,wave.length);
  }
  return report(won?missed?'conditional':'common':'miss');
}

// A click selects an identity at its projected location, not a fixed
// coordinate in a different grid. Translate only uniquely matched anchors.
export function translateSequence(trajectory,m){
  if(!trajectory||!m||!Array.isArray(trajectory.ops)||!trajectory.ops.length)return;
  const {ops,agents,centers,turn}=trajectory;
  if(ops.some(d=>!Number.isSafeInteger(d)||!d||d>5))return;
  if(ops.every(d=>d>0))return ops.slice();
  if(!Array.isArray(agents)||!Array.isArray(centers)||!m.g.cells)return;
  const mapped=[];
  for(const id of agents){
    const p=centers[id];
    if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))return;
    const hits=m.state.agents.flatMap((cell,i)=>{
      const q=m.g.cells[cell]?.source;
      return q&&q[0]===p[0]&&q[1]===p[1]?[i]:[];
    });
    if(hits.length!==1||mapped.includes(hits[0]))return;
    mapped.push(hits[0]);
  }
  if(mapped[turn]!==m.state.turn||ops.some(d=>d<0&&mapped[-d-1]==null))return;
  return ops.map(d=>d<0?-mapped[-d-1]-1:d);
}

export function checkCourse(m,ops,menu,remaining,transitions=ceiling.transitions){
  const empty=status=>({status,meter:{transitions:0,branches:0,peak:0,joined:0}});
  if(!m||!ops?.length)return empty('unavailable');
  if(ops.length>remaining)return empty('overlong');
  if(!Array.isArray(ops)||ops.some(d=>!Number.isSafeInteger(d)||!d||d>5||
     d<0&&-d>m.state.agents.length||!menu.includes(d<0?6:d)))return empty('outside');
  const {g,state,live}=m;
  return coverSequence({start:state,domains:live,ops,key:identify,goal:s=>wins(g,s),
    read:(s,d)=>move(d)?s.turn:undefined,
    apply:(s,d,rule)=>{
      const next=projection(g,s,d,rule??{});
      if(!next.risk)return next.state;
    }
  },{transitions});
}

// An inquiry can be postponed when a route to completion no longer
// depends on its answer. Price both plans from the same public origin.
export function chooseCourse({ordinary,candidate,menu,remaining,model,path,allowance},mode){
  const report=(status,prefer=false,data={})=>({status,prefer,cost:0,...data});
  if(!candidate)return report('no offer');
  if(!ordinary)return report('available',true);
  if(agrees(ordinary.command,candidate.command))return report('same');
  if(ordinary.terminal)return report('preserve completion');
  const inquiry=ordinary.proof.phase==='approach'||ordinary.proof.phase==='experiment';
  if(candidate.proof.project.intent!=='complete')return report('no completion');
  if(!model||!path?.length)return report('no common origin');
  const second=translateSequence(candidate.proof.trajectory,model);
  if(!second||!agrees(commandOf(model.g,model.state,second[0]),candidate.command))
    return report('unbound');
  const n=Math.min(ceiling.transitions,Math.floor(allowance/2));
  const incumbent=checkCourse(model,path,menu,remaining,n);
  const alternative=checkCourse(model,second,menu,remaining,n);
  const data={incumbent,alternative,inquiry,oldLength:path.length,newLength:second.length,
    cost:incumbent.meter.transitions+alternative.meter.transitions};
  // Missing projections do not refute a plan. Retain the incumbent when
  // the alternative would only substitute a different unproved hope.
  const endorsed=alternative.status==='common';
  const faster=incumbent.status==='common'&&endorsed&&alternative.last<incumbent.last;
  const stronger=endorsed&&(incumbent.status==='miss'||incumbent.status==='conditional');
  const reason=faster?'shorter':stronger?'stronger':!endorsed?'not endorsed':'inconclusive';
  const accept=mode==='declared'?inquiry:mode==='stronger'?stronger:mode==='certified'&&(stronger||faster);
  return report(reason,accept,data);
}
