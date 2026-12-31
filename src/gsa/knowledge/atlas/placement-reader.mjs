// The first touch is an experiment about control. Acquire a binding
// only on observed selection. The second touch tests an exchange, a
// retained source and no delivery, with both complete shapes at risk.
import {scan,key,taxicab} from '../../factors/scene.mjs';
import {interpretations,project} from './complementary-roles.mjs';
import {focus} from './conditional-argument.mjs';
import {challenge,inspectStart,orient,witness} from './reading-order.mjs';
import {directAccount} from './direct.mjs';
import {measure,timed} from './address-effort.mjs';
import {initialEffort} from './projects.mjs';

const at=(a,p)=>a.findIndex(t=>key(t.p)===key(p));
const identical=(s,t,p)=>s.kinds.get(t.kind)?.some(v=>key(v.p)===key(p))??false;
const point=p=>({d:6,p});
const fits=(a,b)=>a.length===b.length&&a[0]?.length===b[0]?.length;
const tests=['exchange','retain','unchanged'];

function path(m){
  const {e,axis,expanded,anchor,aperture,matches,solutions}=m;
  return {axis,expanded,anchor,aperture,matches,program:e.problem,
    supply:e.members.map(v=>v.p),slots:e.holes.map(v=>v.p),
    ...m.reading&&{reverse:m.backward,reading:m.reading},
    models:solutions.map(t=>({bindings:t.bindings,root:t.root,cycle:t.cycle,...t.sign&&{sign:t.sign}}))};
}

function optionsFor(model,holding,cost,policy){
  const {solutions,placed,e}=model;
  const n=e.members.length;
  if(!cost.assess(1,solutions.length*n))return;
  const votes=new Map();
  const choices=policy.first?[solutions[0]]:solutions;
  for(const t of choices){
    for(let i=0;i<n;i++){
      const j=t.bindings[i];
      if(placed.has(i)||holding&&(holding.side==='source'?holding.i!==i:holding.j!==j))continue;
      const id=i*n+j;
      if(!votes.has(id))votes.set(id,{i,j,count:0,t,
        distance:taxicab(e.members[i].p,e.holes[j].p)});
      votes.get(id).count++;
    }
  }
  const alternatives=[...votes.values()];
  if(policy.first)return alternatives[0];
  // Preserve the largest set of carrier/slot explanations at each step.
  // Proximity is only a tie-breaker. No successful order is inherited.
  alternatives.sort((a,b)=>b.count-a.count||a.distance-b.distance||a.i-b.i||a.j-b.j);
  return alternatives[0];
}

// Equal instances carry no transferable identity beyond their visible
// type. Renumber equivalent unplaced instances after a third party acts.
function align(model,t,i,j){
  if(t.bindings[i]===j)return t;
  const other=t.bindings.indexOf(j),items=model.e.members;
  if(other<0||model.placed.has(other)||items[other].kind!==items[i].kind)return;
  const bindings=t.bindings.slice();
  [bindings[other],bindings[i]]=[bindings[i],bindings[other]];
  return {...t,bindings};
}
function forecast(model,holding,command){
  const {e,placed}=model;
  if(!command.p&&model.reading?.status==='pending'&&!model.placed.size&&!model.challenged)
    return challenge(model);
  if(!command.p)return {kind:'test-completion',complete:placed.size===e.members.length};
  const i=at(e.members,command.p),j=at(e.holes,command.p);
  if(!holding){
    if(i>=0&&!placed.has(i))return {kind:'test-control',side:'source',i,p:command.p};
    if(j>=0&&![...placed.values()].includes(j))return {kind:'test-control',side:'target',j,p:command.p};
    return;
  }
  const a=holding.side==='source'?holding.i:i,b=holding.side==='target'?holding.j:j;
  if(i<0&&j<0||a<0||b<0||placed.has(a)||[...placed.values()].includes(b))return;
  const from=e.members[a],to=e.holes[b];
  return {kind:'test-transfer',i:a,j:b,from:from.p,to:to.p,
    item:from.kind,vacancy:to.kind,
    cases:tests,expected:model.law,possible:model.solutions.some(t=>align(model,t,a,b))};
}

function observe(model,receipt,prior,frame,cost,options){
  if(!receipt)return {lack:'unbound-action'};
  if(receipt.kind==='test-start')return inspectStart(model,receipt,prior,frame,cost);
  if(receipt.kind==='test-completion')return {lack:'no-credit'};
  if(options.openLoop){
    if(receipt.kind==='test-control')return {holding:receipt,assumed:true};
    const {i,j}=receipt;
    const rest=model.solutions.map(t=>align(model,t,i,j)).filter(Boolean);
    if(!rest.length)return {lack:'off-program'};
    model.placed.set(i,j);
    model.solutions=rest;
    return {assumed:true};
  }
  const s=timed(options,'sensors',()=>scan(frame));
  if(receipt.kind==='test-control'){
    const cue=focus(prior,receipt.p,s,cost,options);
    const confirmed=!!cue.holder;
    if(!confirmed&&!options.unguarded)return {lack:cue.lack,measured:true};
    return {holding:{...receipt,witness:cue.holder},measured:true,confirmed};
  }
  const {i,j,from,to}=receipt,{e}=model;
  if(!cost.assess(1,4*s.objects.length+model.solutions.length))return {lack:'return-budget'};
  const item=e.members[i],vacancy=e.holes[j];
  const positions=[identical(s,item,to),identical(s,vacancy,from),
    identical(s,item,from),identical(s,vacancy,to)].map(Number);
  const refuted=(cost.q??directAccount({limit:1})).ask('evidence.counterexample',{
    'evidence.forecasts':[[1,1,0,0],[1,0,1,0],[0,0,1,1]],
    'evidence.return':positions,'evidence.measured':[0,1,2,3]
  },'observe-both-ends').value;
  if(!refuted)return {lack:'missing-verification'};
  const law=tests[refuted.findIndex(x=>x===-1)];
  const answer={measured:true,positions,law,rejected:tests.filter((_,n)=>refuted[n]>=0)};
  if(!['retain','exchange'].includes(law))return {...answer,lack:'delivery-refuted'};
  const rest=model.solutions.map(t=>align(model,t,i,j)).filter(Boolean);
  if(!rest.length)return {...answer,displaced:true,lack:'unexplained-assignment'};
  model.placed.set(i,j);
  model.solutions=rest;
  model.law=model.law&&model.law!==law?'variable':law;
  return {...answer,displaced:true,scope:{remaining:rest.length,placed:model.placed.size}};
}

function choose(model,holding,menu,remaining,cost,policy){
  const {placed,e}=model;
  const needed=(e.members.length-placed.size)*2-Number(!!holding);
  if(needed>remaining)return {lack:'insufficient-horizon'};
  if(!needed){
    const keys=menu.filter(d=>d!==6&&d!==7);
    if(policy.noConfirmation||keys.length!==1)return {lack:'no-unambiguous-test'};
    return {command:{d:keys[0]},reason:'no-open-slot',terminal:true};
  }
  if(!menu.includes(6))return {lack:'no-public-address'};
  if(policy.challenge&&model.reading?.status==='pending'&&!model.challenged&&
    !placed.size&&!holding&&remaining>=needed+2&&challenge(model)){
    const keys=menu.filter(d=>d!==6&&d!==7);
    if(keys.length===1)return {command:{d:keys[0]},reason:'test-order'};
  }
  const oriented=orient(model,holding,cost,policy);
  if(oriented.lack)return oriented;
  const goal=oriented.goal??optionsFor(model,holding,cost,policy);
  if(!goal)return {lack:'no-binding'};
  const {i,j,count,t,other,joint}=goal;
  const result=model.baseline?undefined:project(t.sign===-1?model.backward:e.problem,t,cost);
  const alternative=other&&project(model.backward,other,cost);
  if(!model.baseline&&!result||other&&!alternative)return {lack:'unverified-result'};
  const source=holding?holding.side==='target':!policy.reverse;
  const p=source?e.members[i].p:e.holes[j].p;
  return {command:point(p),reason:holding?'try-application':'find-control',
    ...joint?{joint,alternative,pairs:count}:{support:count,rivals:model.solutions.length-count},i,j,result};
}

export function createPlacementReader(options={}){
  let model,holding,cost,budget,rows,last,halt,atStep;
  function boundary(change){
    if(!change?.host||!budget)budget=initialEffort();
    model=holding=rows=last=halt=undefined;
    atStep=0;
  }
  function consider({frame,menu,remaining},shared){
    if(shared)budget=shared.budget;
    cost=measure(budget,options,shared);
    atStep++;
    rows=frame;
    const stop=(lack,stats)=>{
      halt=lack;
      options.trace?.({at:atStep,lack,stats,cost:cost.report()});
    };
    if(halt)return stop(halt);
    if(last&&(last.remaining!==remaining+1||!fits(last.frame,frame)||
      !cost.assess(0,frame.length*frame[0].length)||
      !frame.every((row,y)=>row.every((t,x)=>t===last.frame[y][x]))))return stop('discontinuity');
    last={remaining};
    let opening;
    if(!model){
      if(!menu.includes(6)||remaining<2)return stop('no-pair-available');
      const s=timed(options,'sensors',()=>scan(frame));
      const {plan,stats,lack}=timed(options,'search',()=>interpretations(s,cost,options));
      if(!plan)return stop(lack,stats);
      model={...plan,placed:new Map()};
      opening=path(model);
    }
    const answer=timed(options,'search',()=>choose(model,holding,menu,remaining,cost,options));
    if(!answer.command)return stop(answer.lack,model.reading);
    const experiment=!model.placed.size||answer.terminal;
    if(experiment&&!cost.budget.probes)return stop('probe-budget');
    const {command,terminal,...details}=answer;
    const proof={at:atStep,remaining,experiment:!!experiment,...details,path:opening,consumed:[...model.placed],
      holding,...model.reading&&{reading:model.reading},receipt:forecast(model,holding,command),cost:cost.report()};
    options.trace?.(proof);
    return {command,terminal,proof};
  }
  function commit({command}){
    let receipt=!halt&&model?forecast(model,holding,command):undefined;
    if(receipt&&(!model.placed.size||receipt.kind==='test-completion')){
      if(cost.budget.probes)cost.budget.probes--;
      else receipt=undefined;
    }
    last={...last,receipt};
    return {at:atStep,command,receipt,cost:cost.report()};
  }
  function receive({frame,credit}){
    let answer;
    if(!credit&&!halt){
      if(!fits(rows,frame))halt='shape-change';
      else{
        answer=observe(model,last.receipt,rows,frame,cost,options);
        halt=answer.lack;
        if(model.reading&&answer.displaced)answer.axisEvidence=witness(model,frame,cost);
        holding=answer.holding;
        last.frame=frame;
      }
    }
    rows=undefined;
    return {at:atStep,credit,...answer,cost:cost.report()};
  }
  boundary();
  return {consider,commit,receive,boundary};
}
