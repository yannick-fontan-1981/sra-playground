// Fit the action alphabet to a goal inferred in the episode. The first
// transformation is a common translation. Only a separation observed on
// the same command licenses a different contribution per participant.
import {application,restrictEffect,allocateInquiry} from './effect-domain.mjs';
import {firstGoal} from '../../factors/search.mjs';
import {sameCommand} from '../../factors/scene.mjs';
import {finance} from './opportunities.mjs';
import {positions,translate,identifyControl,relocate} from './effect-carriers.mjs';

const moved = change=>change.some(([x,y])=>x||y);
const same = (a,b)=>a[0]===b[0]&&a[1]===b[1];
const matches = (state,sites)=>state.every((p,i)=>same(p,sites[i]));
const key = state=>state.flat().join(',');
const flatten = state=>state.flat();
const issued = k=>({command:k.command,rule:k.rule,observations:k.samples??0,
  ...(k.condition&&{condition:k.condition}),...(k.change&&{change:k.change}),...(k.conflict&&{conflict:k.conflict})});

function closure(world,keys,budget,remaining,settings) {
  const known=keys.filter(k=>k.change);
  const state=positions(world);
  const complete=p=>matches(p,world.sites);
  const project=(p,k)=>application(k,p)==='excluded'?undefined:translate(world,p,k.change);
  // Reaffirm a suffix only when its operators are still tokened by
  // the same visible controls, current menu and unrefuted hypotheses.
  const steps=world.suffix;
  if(steps?.length&&steps.length<=remaining&&budget.edges>=steps.length){
    let p=state;
    const path=[];
    for(const step of steps){
      const k=known.find(t=>sameCommand(t.command,step.command));
      if(!k)break;
      budget.edges--;
      p=project(p,k);
      if(!p)break;
      path.push({command:k.command,state:p});
    }
    if(p&&path.length===steps.length&&complete(p))return {path,source:'rechecked'};
  }
  if(!known.length)return {gap:'no-measured-operator'};
  const cap=Math.min(2048,budget.search,Math.floor(budget.edges/known.length));
  if(!cap||!budget.walks)return {gap:'search-limit'};
  budget.walks--;
  let edges=0;
  const result=firstGoal(complete).search(state,known.map(k=>({
    command:k.command,project(p){
      edges++;
      const s=project(p,k);
      return s?{state:s}:undefined;
    }
  })),{identify:key,remaining:settings.oneStepOnly?1:remaining,limit:cap});
  const {expanded,cut}=result;
  budget.edges-=edges;budget.search-=expanded;
  const path=result.paths[0]?.path.map(({command,edge})=>({command,state:edge.state}));
  return {expanded,edges,source:'closure',...(path?{path}:{gap:cut?'search-limit':'no-route-in-horizon'})};
}

function project(world,k){
  const prior=positions(world),domain=application(k,prior);
  const future=k?.change&&domain!=='excluded'&&translate(world,prior,k.change);
  const alternatives=[{law:'unchanged',positions:prior}];
  if(future)alternatives.push({law:k.rule,positions:future});
  return {alternatives,coverage:'partial',unbound:!future,...(k?.condition&&{domain})};
}

export function proposeEffects(world,menu,q,budget,settings,remaining,turn,measured){
  if(world.closed)return {reason:world.closed};
  const state=positions(world);
  const missing=[];
  for(const [i,site] of world.sites.entries()){
    const occupied=q.ask('destination.reached',{
      'team.projected':[state[i]],'destination.sites':[site]
    },'contour-occupancy').value;
    if(!occupied)return {reason:'no-supported-goal'};
    if(!occupied.length)missing.push(i);
  }
  if(!missing.length){
    world.closed='occupancy-not-sufficient';
    return {reason:world.closed};
  }
  const keys=world.keys.filter(k=>menu.includes(k.command.d));
  const result=measured('search',()=>closure(world,keys,budget,remaining,settings));
  const path=result.path;
  let command=path?.[0]?.command,posterior;
  const intent=path?'complete':'investigate';
  if(!command){
    if(settings.noProbe||!budget.probes||result.gap==='search-limit')return {reason:result.gap};
    const options=keys.filter(k=>!k.samples);
    if(!options.length)return {reason:result.gap};
    if(settings.reviseControls)posterior=allocateInquiry(keys,options,q,budget);
    // One uncommitted attempt can discriminate motion versus rest for
    // each unfilled role. Without evidence the options are exchangeable.
    const i=q.ask('attention.preferred',{
      'attention.reveals':options.map(()=>missing),
      'attention.needed':missing,'attention.installed':[]
    },'effect-of-unbound-control').value;
    if(!options[i])return {reason:'no-funded-inquiry'};
    command=options[i].command;
  }
  if(!finance(q,{path:path??[command],intent},remaining))return {reason:'unaffordable'};
  const forecast=measured('projection',()=>project(world,keys.find(k=>sameCommand(k.command,command))));
  const proof={at:turn,goals:[{role:'occupants',sites:world.sites,missing}],
    gap:{kind:'occupancy',missing,reason:result.gap},project:{intent,length:path?.length??1},
    displacement:{positions:state,operators:keys.map(issued),forecast,search:result,
      ...(world.allocation&&{allocation:world.allocation}),...(posterior&&{posterior})},
    effort:{...budget},calculations:q.records.slice(),cost:{...q.cost}};
  return {proposal:{command,proof,terminal:path?.length===1},path};
}

export function prepareEffects(world,scene,result,command,turn,budget){
  const index=identifyControl(world,scene,command);
  const aligned=!!result?.proposal&&sameCommand(result.proposal.command,command);
  const planned=aligned&&result.path;
  if(aligned&&!planned)budget.probes--;
  const forecast=project(world,world.keys[index]);
  return {at:turn,index,aligned,forecast,terminal:planned?.length===1};
}

export function receiveEffects(world,prior,current,proposed,pending,ledger,settings,budget,turn){
  const {index,aligned,forecast,terminal}=pending;
  if(!current)return {status:'credit',aligned,predicted:terminal};
  const k=world.keys[index];
  if(world.closed||!budget.tests)return {status:world.closed??'measurement-limit',aligned};
  budget.tests--;
  const reading=relocate(world,prior,current,settings,budget);
  if(!reading){
    world.closed='unmeasured-correspondence';
    return {status:world.closed,aligned};
  }
  const {actors,change}=reading,actual=actors.map(t=>t.p);
  world.actors=actors;
  world.suffix=undefined;
  const expected=forecast.alternatives;
  const witnesses=ledger.ask('evidence.counterexample',{
    'evidence.forecasts':expected.map(t=>flatten(t.positions)),
    'evidence.return':flatten(actual),
    'evidence.measured':flatten(actual).map((_,i)=>i)
  },'measured-positions').value;
  const reappeared=(world.covered??[]).filter(i=>!reading.covered.includes(i));
  world.covered=reading.covered;
  const receipt={aligned,actual,change,witnesses,covered:reading.covered,reappeared,
    estimated:reading.estimated,partial:reading.partial};
  if(k)k.samples=(k.samples??0)+1;
  if(!witnesses||!k||settings.fixedDynamics)
    return {...receipt,status:!k?'unregistered-control':'unbound-effect'};
  const repeated=k.change&&witnesses[1]===-1;
  const split=change.findIndex(d=>!same(d,change[0]));
  const scope=restrictEffect(k,expected[0].positions,change,ledger,settings,budget);
  if(scope)receipt.restriction=scope;
  if(scope?.condition){
    k.condition=scope.condition;
    k.rule='conditional-effect';
  }else if(k.conflict||k.change&&!repeated||k.rule==='silent'&&moved(change)||scope){
    // A rejected stationarity assumption does not explain *why* the
    // response changed. Withdraw only this operator, not all knowledge.
    k.conflict??={at:turn,prior:k.change,actual:change};
    k.change=k.condition=undefined;k.rule='withdrawn';
  }else if(!moved(change)){
    k.rule='silent';
  }else if(split>=0&&settings.uniformControl){
    k.rule='incompatible-common-effect';
  }else{
    k.change=change;
    k.rule=split<0?'common-effect':'participant-effects';
  }
  if(aligned&&repeated&&proposed.path?.length>1)world.suffix=proposed.path.slice(1);
  if(!world.closed&&matches(actual,world.sites))world.closed='occupancy-not-sufficient';
  return {...receipt,status:world.closed??k.rule,operator:issued(k),
    ...(split>=0&&{contrast:{pair:[0,split],distinguished:'common-effect'}}),
    confirmed:!!repeated&&!reading.partial,retained:world.suffix?.length??0};
}
