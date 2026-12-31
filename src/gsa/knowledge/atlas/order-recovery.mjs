// Detect work already done, even if another line of reasoning produced
// the command. A move may discharge a later obligation through reordering.
// A repaired suffix is never borrowed from the source of that command.
import {identify,wins} from '../../factors/processes.mjs';
import {projection} from '../../factors/role-dynamics.mjs';
import {move} from '../../factors/scene.mjs';
import {compareCommitments} from './commitments.mjs';

const same=(a,b)=>identify(a)===identify(b);

// Use only positions whose identities survive the change of control.
function remainingAssignment(m,plan,states,from){
  for(let i=from;i<plan.path.length;i++){
    if(!move(plan.path[i]))continue;
    const actor=states[i-1].turn;
    const law=m.candidates[actor]?.[plan.assumptions[actor]];
    if(!law||!m.live[actor]?.includes(law))return false;
  }
  return true;
}

// Factor a trajectory by the cells the active law can read. A changed
// position outside that support can be substituted without repeating a
// walk. Conservative for directed chains: include even remote positions
// reachable by a closed gate's push. Never extrapolate across a beam,
// area law, reflection, contact threat or an unknown control relation.
export function separateFootprint(m,start,plan,j,budget){
  const {g,state:now}=m,actor=start.turn;
  const source=start.agents[actor],target=now.agents[actor];
  if(!Number.isSafeInteger(target)||source===target||now.turn!==actor||start.threats.length||
    !Array.isArray(g.conditions)||!Array.isArray(g.gates)||!g.step)return;
  const unrelated=s=>{
    const agents=s.agents.slice();agents[actor]=target;
    return {...s,agents};
  };
  if(!same(unrelated(start),now))return;
  const touches=i=>i===source||i===target;
  const initial=budget.tests;
  const reads=new Set();
  const both=i=>{
    if(!budget.tests)return false;
    budget.tests--;
    if(touches(i)||i==null)return false;
    reads.add(i);
    return true;
  };
  // Include the first empty site after every possible contact. Following
  // the whole directed line over-approximates chains of unknown length.
  const line=(i,d)=>{
    if(!g.step[d])return false;
    for(let k=0;k<=g.count;k++){
      if(i===-1)return true;
      if(!both(i))return false;
      if(g.wall[i])return true;
      i=g.step[d][i];
    }
    return false;
  };
  for(const c of g.conditions){
    if(!c.plates.every(both))return;
    for(const gate of c.linked)
      if(!both(gate.i)||gate.dir&&!line(gate.i,gate.dir))return;
  }
  let before=start;
  const states=[];
  for(let i=0;i<j;i++){
    const d=plan.path[i],after=plan.foreseen[i];
    if(after.agents[actor]!==source||after.threats.length||!budget.tests)return;
    budget.tests--;
    if(d<0){
      if(!same({...before,turn:-1-d},after))return;
    }else{
      if(!move(d)||before.turn===actor)return;
      const k=before.turn,law=m.candidates[k]?.[plan.assumptions[k]];
      if(!law||!m.live[k]?.includes(law)||law.permute||law.area)return;
      const site=before.agents[k],next=g.step[d]?.[site];
      if(!both(site)||!both(next))return;
      if(law.translation){
        if(law.from?.[0]>0){
          if(!line(next,d))return;
        }else if(!both(g.step[[0,2,1,4,3][d]]?.[site]))return;
      }
    }
    const s=unrelated(after);
    if(wins(g,s))return;
    states.push(s);
    before=after;
  }
  return {states,support:{source,target,reads:[...reads],cost:initial-budget.tests}};
}

export function recoverOrder(m,start,plan,op,budget,ledger,settings,limit){
  const {state:s,g}=m;
  if(!plan?.foreseen?.length||plan.foreseen.length!==plan.path.length||
      !['complete','stage'].includes(plan.intent)||plan.path.length<2||
      !Array.isArray(plan.assumptions)||plan.assumptions.length!==m.live.length||
      plan.path.length>256||!budget.tests||ledger.cost.branches+2>limit)return;
  const states=plan.foreseen,actor=start.turn;
  const n=Math.min(states.length-1,16,budget.tests);
  let via=-1;
  for(let j=0;j<n;j++){
    budget.tests--;
    if(!same(s,states[j]))continue;
    via=j;
    break;
  }
  const exact=via>=0;
  const portion=[];
  let spent=0,support;
  if(!exact&&!settings.rejoinOnly&&move(op)&&s.turn===actor&&s.agents[actor]!==start.agents[actor]){
    // Locate the first matching displacement by the SAME actor. Compare
    // two orders of that fixed prefix. No enumeration of other commands.
    for(let j=1;j<n&&budget.tests;j++){
      const before=states[j-1],after=states[j];
      budget.tests--;
      if(before.turn!==actor||before.agents[actor]!==start.agents[actor]||
         plan.path[j]!==op||after.agents[actor]!==s.agents[actor])continue;
      via=j;break;
    }
    if(via<1||budget.tests<states.length-via)return;
    const independent=settings.separateReads&&separateFootprint(m,start,plan,via,budget);
    if(independent){
      portion.push(...independent.states);
      support=independent.support;
    }else{
      if(settings.separateOnly||budget.edges<via||budget.search<via||!budget.walks)return;
      budget.walks--;
      let cursor=s;
      for(const d of plan.path.slice(0,via)){
        const i=cursor.turn,law=m.candidates[i]?.[plan.assumptions[i]];
        if(move(d)&&(!law||!m.live[i]?.includes(law)))return;
        budget.edges--;budget.search--;spent++;
        const p=projection(g,cursor,d,law??{});
        if(p.risk||same(p.state,cursor)||wins(g,p.state))return;
        cursor=p.state;
        portion.push(cursor);
      }
    }
  }
  if(via<0)return;
  const destination=portion.at(-1)??s;
  if(budget.tests<states.length-via)return;
  budget.tests-=states.length-via;
  if(!remainingAssignment(m,plan,states,via+1))return;
  const status=compareCommitments([identify(states[via])],[identify(destination)],
    [plan.intent!=='complete'||wins(g,states.at(-1))],ledger);
  const proof={type:exact?'prefix':support?'independence':'permutation',
    old:plan.path.length,at:via,actor,op,spent,...(support&&{support}),
    reference:plan.path.slice(0,via+1),compared:[op,...plan.path.slice(0,portion.length)],
    matched:same(destination,states[via]),approved:status.keep,changes:status.changed};
  if(!status.keep||!proof.matched||settings.auditRecovery)return {proof};
  const path=[...plan.path.slice(0,portion.length),...plan.path.slice(via+1)];
  const foreseen=portion.concat(states.slice(via+1));
  const renewed={path,foreseen,assumptions:plan.assumptions.slice(),intent:plan.intent,
    gap:plan.gap,uncertain:true,intermediate:plan.intermediate,recovery:proof,
    ...(plan.footprint&&{footprint:foreseen.map(identify)})};
  return {proof,renewed};
}
