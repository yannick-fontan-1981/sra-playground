// Infer a missing coupling from the demand for an effect. All distances,
// witnesses and role identities are local to the current representation.
import {projection,codeOf} from '../../factors/role-dynamics.mjs';

const dx=(g,k,p)=>Math.abs(k%g.w-p%g.w);
const dy=(g,k,p)=>Math.abs(Math.floor(k/g.w)-Math.floor(p/g.w));
const range=(g,k,p)=>Math.max(dx(g,k,p),dy(g,k,p));
const debt=(g,k,p)=>dx(g,k,p)+dy(g,k,p);
const extend=(from,radius)=>({...from,area:radius});
function prototype(m,i){
  return m.live[i].find(l=>l.translation&&l.from?.[0]>0&&!l.area&&!l.ignore);
}

// The same translation at a second, disconnected place. Treat a shared
// direction as a hypothesis. Actually simulate it, including collateral
// motion of other pieces. A larger radius can introduce new interference.
export function reachWitness(m,who,source,site,menu,budget,members='crates',field){
  const {g,state:s}=m;
  const radius=range(g,source,who.place),base=prototype(m,who.index);
  if(!radius||!base)return;
  const state={...s,turn:who.index};
  const trial=extend(base,radius);
  for(const op of menu){
    if(op<1||op>4)continue;
    const after=g.step[op][source];
    if(after<0||g.wall[after]||(field?field[after]<0||field[after]>=field[source]:
      debt(g,after,site)>=debt(g,source,site)))continue;
    if(budget.tests<2)return;
    budget.tests-=2;
    const shared=projection(g,state,op,trial),local=projection(g,state,op,base);
    if(shared.risk||!shared.state[members].includes(after)||shared.state[members].includes(source)||
        !local.state[members].includes(source))continue;
    return {source,site,op,after,radius,base:codeOf(base),
      ...(members!=='crates'&&{members}),
      preserves:'unit-translation',varies:'extent',refute:{source,after},
      local:local.reading,extended:shared.reading};
  }
}

// Covering one more independent demand with the same parameter
// is a reason to test it, not evidence that the value is true.
export function sharedExtent(witnesses,q){
  const candidates=witnesses.map(t=>t.radius);
  if(new Set(candidates).size===1)return {status:'single',radius:candidates[0]};
  const op=q.lookup('majorityTable:rows',['examples:seq','outcomes:seq']);
  if(!op)return {status:'unretrieved'};
  const v=q.ask(op.output,{[op.inputs[0]]:candidates.map(()=>0),[op.inputs[1]]:candidates},
    'seek-a-common-extent-across-unmet-demands');
  if(!v.value)return {status:v.status};
  if(!v.value[0])return {status:'underdetermined'};
  const [,radius,advantage]=v.value[0];
  return {status:'shared',radius,advantage};
}

// An outline is a possible *reading* of a parameter, never a guarantee
// that the projected effect will happen. Uninformed switching is a control.
export function scopeQuestion(m,items,seen,menu,remaining,avoid,budget,q,components,settings={}){
  const {state:s,g}=m;
  if(!menu.includes(6)||remaining<2||!budget.investigations||!budget.probes||s.agents.length<2)return;
  if(m.live.some(row=>row.some(l=>l.area)))return;
  const next=s.agents.flatMap((place,index)=>index!==s.turn&&!seen.has(index)&&
    !avoid?.has(-index-1)&&!g.areas?.has(g.tones[index])?[{index,place}]:[]);
  if(!next.length)return;
  let query;
  if(settings.tryUnseen){
    query={who:next[0],observe:'unseen'};
  }else{
    const cover=components();
    if(!cover)return;
    const {group}=cover;
    const unmet=items.filter(x=>group[x]>=0&&!s.agents.some(a=>group[a]===group[x]));
    if(!unmet.length)return;
    const coupled=unmet.map(x=>s.crates.filter(a=>group[a]===group[x]));
    const needed=unmet.flatMap((_,i)=>coupled[i].length?[i]:[]);
    if(!needed.length)return;
    const choices=[];
    for(const who of next){
      const witnesses=[],reveals=[];
      for(const i of needed){
        for(const k of coupled[i]){
          const witness=reachWitness(m,who,k,unmet[i],menu,budget);
          if(witness){
            witnesses.push(witness);
            reveals.push(i);
            break;
          }
        }
      }
      if(reveals.length)choices.push({who,witnesses,reveals});
    }
    if(!choices.length)return;
    const question=q.ask('attention.preferred',{
      'attention.reveals':choices.map(x=>x.reveals),'attention.needed':needed,'attention.installed':[]
    },'measure-extent-outside-the-current-component');
    const which=choices[question.value];
    if(!which)return;
    query={unmet,coupled,...which,variants:['local','extended'],observe:'outline',order:question.value};
    if(settings.poolExtent)query.pool=sharedExtent(which.witnesses,q);
    if(settings.minimumExtent)query.pool={status:'minimum',radius:Math.min(...which.witnesses.map(x=>x.radius))};
  }
  budget.probes--;
  budget.investigations--;
  return query;
}

export function evaluateRange(m,result,query,reading,options){
  if(!query)return;
  const {state:s}=m,index=query.who.index;
  if(s.turn!==index||s.agents[index]!==query.who.place)return {status:'unmeasured'};
  const witness=query.pool?query.witnesses.find(x=>x.radius===query.pool.radius):query.witnesses?.[0];
  const measured=reading.outline?.radius;
  const predicted=witness?.radius;
  const installed=m.live[index].find(l=>l.area);
  const report={measured,predicted,registered:!!result.scope,live:installed?.area};
  if(options.rejectExtent&&installed){
    // Keep the public measurement, but withhold the new operation.
    for(const rows of [m.live,m.candidates])rows[index]=rows[index].filter(l=>!l.area);
    return {...report,status:'withheld',live:null};
  }
  if(installed)return {...report,status:!witness?'observed':predicted===measured?'aligned':'revised'};
  if(!options.guessExtent||!witness)return {...report,status:'unmeasured'};
  const prior=prototype(m,index);
  if(!prior||codeOf(prior)!==witness.base)return {...report,status:'expired'};
  // No change to g.areas. Only observations can populate that map.
  // The provisional rule can be refuted on the first distinguishing motion.
  const trial=extend(prior,Math.max(1,predicted+(options.underReach?-1:options.overReach?1:0)));
  m.candidates[index]=m.candidates[index].concat(trial);
  m.live[index]=m.live[index].concat(trial);
  result.revised=true;
  return {...report,status:'conjectured',live:trial.area};
}
