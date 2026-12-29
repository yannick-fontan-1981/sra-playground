// Search for a reversible observation of the dependency on a blocked
// path. Keep the action prefix in the cost. The old rule need only
// project movement on safe ground, never the outcome under test.
import {returningQuestion} from './condition-return.mjs';
import {activationQuestion} from './condition-question.mjs';
import {conditionFamily} from './condition-branches.mjs';
import {subjects,counts} from './condition-readings.mjs';
import {closed,identify,transition,wins} from './processes.mjs';
import {opposite} from './geometry.mjs';
import {move} from './scene.mjs';
import {encoded} from './collections.mjs';

export const testCounts=()=>({opportunities:0,blocked:0,expanded:0,guarded:0,candidates:0,
  questions:0,conflicts:0,separated:0,proposals:0,selected:0,cycles:0,expected:0,adverse:0,credited:0});

import {circuits,exposed,uniqueCircuits} from './condition-circuit.mjs';
// In this adapter, a return must be simulated, with every involved
// body back in place. No route is allowed to use the disputed doors.
export function roundTrips(g,s,menu,rules,avoid,left,stats=testCounts(),{limit=128,depth=7}={}){
  if(exposed(g,s)||left<3)return [];
  const commands=menu.filter(move);
  const queue=[{state:s,path:[]}],seen=new Set([identify(s)]),out=[];
  const max=Math.min(depth,Math.floor((left-1)/2));
  for(const {state,path}of queue){
    if(path.length>=max)continue;
    if(stats.expanded>=limit)break;
    stats.expanded++;
    for(const d of commands){
      if(!path.length&&avoid?.has(d)||!commands.includes(opposite(d)))continue;
      const watch={},next=transition(g,state,d,rules,watch);
      if(!next||watch.risk||wins(g,next)||exposed(g,next))continue;
      const id=identify(next);
      if(seen.has(id))continue;
      const undo={},back=transition(g,next,opposite(d),rules,undo);
      if(!back||undo.risk||identify(back)!==identify(state)){stats.guarded++;continue}
      // An exchange can leap over a disputed barrier without occupying
      // it. Restrict this proof to a single ordinary step per body.
      const a=state.agents[state.turn];
      if(g.step[d][a]!==next.agents[state.turn]||
        ['crates','threats','mirrors','bridges'].some(k=>encoded(state[k])!==encoded(next[k]))||
        state.agents.some((p,i)=>i!==state.turn&&next.agents[i]!==p)){stats.guarded++;continue}
      seen.add(id);
      const steps=path.concat({command:d,edge:{state:next}});
      queue.push({state:next,path:steps});out.push(steps);
    }
  }
  return out;
}
export function askToOpen(g,s,menu,rules,avoid,left,study,stats,returning,routeCounts){
  stats.opportunities++;
  const relevant=g.conditions.filter(c=>c.plates.length&&c.plates.length<=16&&
    c.linked.some(t=>closed(s,t)&&!t.submerged));
  if(!relevant.length)return;
  stats.blocked++;
  const local=testCounts();
  const routes=roundTrips(g,s,menu,rules,avoid,left,local);
  stats.expanded+=local.expanded;stats.guarded+=local.guarded;
  const other=returning&&routeCounts?circuits(g,s,rules,routes,left,routeCounts):[];
  let best;
  for(const c of relevant){
    const entry=study?.memo.get(c);
    const existing=entry?.record.key===c.plates.join(',')?entry:undefined;
    const who=existing?.record.who??subjects(s);
    const prefix=existing?.record.prefix??[counts(c,s,who)];
    const scope=existing?.scope??study?.scopeFor?.({k:c.plates.length,who},g.relation.op)??
      conditionFamily(c.plates.length,
      {op:g.relation.op,subjects:Object.keys(who)});
    const records=existing?.record.rows??[],choices=[],seen=new Set();
    for(const path of routes){
      const input=path.map(t=>counts(c,t.edge.state,who));
      if(input.every(v=>encoded(v)===encoded(prefix.at(-1))))continue;
      const key=encoded(input);
      if(seen.has(key))continue;
      seen.add(key);
      choices.push({path,commands:path.map(t=>t.command),input,cost:path.length,restore:path.length});
    }
    if(!choices.length)continue;
    stats.candidates+=choices.length;stats.questions++;
    if(returning){
      returning.considered++;
      const more=uniqueCircuits(other,v=>counts(c,v,who));
      if(routeCounts)routeCounts.offered+=more.length;
      const candidate=returningQuestion(scope,records,prefix,choices,s,left,more);
      if(candidate&&(!best||candidate.value>best.value)){
        candidate.outputs=c.linked.filter(t=>closed(s,t)).map(t=>t.i);
        best=candidate;
      }
      continue;
    }
    const {test}=activationQuestion(scope,records,prefix,choices,{remaining:left,reserve:1});
    if(!test)continue;
    stats.conflicts+=test.total;stats.separated+=test.separated;
    const value=test.value/test.total;
    if(!best||value>best.value){
      const {cost,separated,total,worst,outcomes}=test;
      best={value,path:test.choice.path,proof:{cost,separated,total,worst,outcomes}};
    }
  }
  if(best?.proof.circuit)routeCounts.preferred++;
  if(best){stats.proposals++;if(returning)returning.proposed++}
  return best;
}
