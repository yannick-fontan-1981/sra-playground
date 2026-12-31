// Can a sign have the physical role we are assigning to it? The
// premises name assumptions, not facts about the particular episode.
// A negative result applies only under these premises.
import {publicOperation} from '../../factors/role-dynamics.mjs';
import {identify} from '../../factors/processes.mjs';

export function admissibleOrigins(rows,q,need,source,settings={}){
  const supported=i=>need.length+2*i,role=i=>supported(i)+1;
  const premises=need.map((_,i)=>i);
  const rejected=q.ask('inference.rejected',{
    'inference.premises':premises,
    'inference.implications':rows.map((_,i)=>[supported(i),...premises,role(i)]),
    'inference.excluded':settings.dropFooting?[]:rows.flatMap((r,i)=>r.floor==='gap'?[supported(i)]:[])
  },source);
  if(!rejected.value)return;
  const choices=rows.map((r,i)=>({...r,excluded:rejected.value.includes(role(i))}));
  const live=choices.filter((r,i)=>!r.excluded&&(i===0||settings.dropGeometry||r.reciprocal));
  const selected=live.length===1&&live[0].floor==='ground'?choices.indexOf(live[0]):-1;
  return {premises:need.slice(),choices,selected};
}

const carry=['the material and its displayed counterpart obey the same placement rule',
  'no unobserved initial support at either site'];
const ordered=(a,b)=>a-b;
function transferred(state,from,to,role){
  const crates=state.crates.filter(x=>x!==from),bridges=state.bridges.slice();
  const additions=role==='loose'?crates:bridges;
  additions.push(to);
  additions.sort(ordered);
  return {...state,crates,bridges};
}
export function transferEffect(state,live,from,to){
  if(!live.length||!state.crates.includes(from)||from===to||
      ['agents','crates','bridges','mirrors','threats'].some(k=>state[k].includes(to)))return;
  for(const role of ['loose','installed']){
    const expected=identify(transferred(state,from,to,role));
    if(live.every(s=>identify(s)===expected))return role;
  }
}

// Try every currently available command for a reciprocal transformation.
// No request for a specific operation, motion or ordering enters here.
// The two simulations may use different colours, never different actors,
// goals or control dependencies.
export function trialOrigins(a,b,pair,menu,q,budget,limit,settings){
  const {from,to,i}=pair;
  const candidates=[];
  for(const d of new Set(menu)){
    const readings=[];
    for(const x of [a,b]){
      const op=publicOperation(x.g,x.state,{d});
      if(op==null)break;
      const width=op>=1&&op<=4?x.candidates[x.state.turn].length:1;
      if(!width||budget.edges<width||budget.tests<2*width||q.cost.branches+7>limit)return;
      q.cost.branches++;
      budget.edges-=width;
      budget.tests-=2*width;
      const f=x.forecast(x.state,op);
      if(!f.indices.length||f.indices.some(k=>f.projections[k].risk))break;
      const start=x===a?from:to,finish=x===a?to:from;
      const role=transferEffect(x.state,f.indices.map(k=>f.projections[k].state),start,finish);
      if(!role)break;
      readings.push({start,finish,role,material:x.g.ink,laws:f.indices.slice()});
    }
    if(readings.length===2)candidates.push({command:d,readings});
  }
  if(!candidates.length)return;
  // Each reading at a source is tested with an independent account of
  // reception at exactly that location. Disagreement keeps the tie.
  const rows=[from,to].map((site,k)=>{
    const inbound=new Set(candidates.map(v=>v.readings[1-k].role));
    const floor=inbound.size!==1?'unknown':inbound.has('loose')?'ground':'gap';
    return {source:site,reciprocal:true,material:k?b.g.ink:a.g.ink,floor};
  });
  const answer=admissibleOrigins(rows,q,carry,'retention-of-role',{dropFooting:settings.noMaterialPremise});
  if(!answer)return;
  return {...answer,via:i,candidates,expires:'changed material, interaction, or concealed support'};
}

export function preferTransfer(study,menu,q,budget,limit,settings){
  const {primary,alternatives}=study??{};
  if(alternatives?.length!==1||!primary.surface?.distinction)return;
  const second=alternatives[0],rows=primary.surface.distinction.candidates;
  const one=rows.find(t=>t.material===primary.g.ink),two=rows.find(t=>t.material===second.g.ink);
  if(!one||!two||one===two||!one.stable||!two.stable)return;
  const pairs=one.tests.filter(p=>two.tests.some(r=>p.from===r.to&&p.to===r.from&&p.i===r.i));
  if(pairs.length!==1)return;
  const decision=trialOrigins(primary,second,pairs[0],menu,q,budget,limit,settings);
  if(!decision)return;
  const apply=decision.selected===1&&!settings.observeOrigins;
  const chosen=apply?second:primary,other=apply?primary:second;
  const proof={...decision,switched:apply};
  chosen.surface={...primary.surface,reception:proof};
  return {primary:chosen,alternatives:[other],proof};
}
