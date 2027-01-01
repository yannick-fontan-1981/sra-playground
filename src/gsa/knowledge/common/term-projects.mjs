// Resolve a need by revising the consequence or its premises, depending
// on which support is controlled. Candidate operations come from the menu.
import {missingEvidence} from './term-deficits.mjs';
import {allowance,projectTerms} from './term-relations.mjs';
import {equal,reading,sites,position,orders,advance,controls,closure} from './term-effects.mjs';

function read(state,x,n,bill){
  if(!bill.charge(0,x.forms.length*n))return;
  return reading(x,n,state.shapes);
}
function ground(r,bill,state,options){
  const x=r.relation,all=sites(r),at=position(x.focus,all);
  if(at<0||all.length>64||x.words.some(t=>t.symbols.some(k=>k==null)))return;
  const {move,edit}=controls(state.menu,x.axes[0]);
  if(!move.length||!edit.length)return;
  state.orders??=orders(x,all);
  const kind=x.words[x.focus.word].kind;
  const fixed=r.law.fixed;
  const spaces=new Map(),unknown=[];
  const term=(words,i)=>all[i].affected.map(k=>words[all[i].word][k]);
  function reach(i,values,width){
    const a=all[i],tone=x.words[a.word].kind;
    const space=closure(state,width,tone,term(values,i),edit,bill,options,i);
    if(space){
      spaces.set(i,space);
      if(space.open.length)unknown.push(i);
    }
    return space;
  }
  const tested=[];
  const permitted=options.literal?[1]:[1,4,8];
  let widths=state.width?[state.width]:permitted;
  if(fixed&&options.rigid)return {lack:'immutable-examples',tested};
  if(fixed&&!state.width){
    if(permitted.includes(state.inherited))widths=[state.inherited];
    else{
      // A quotient which equates several differently painted instances
      // makes a reuse hypothesis testable even before any editable link
      // has a known transition. It remains a conjecture.
      let count;
      for(const n of permitted){
        const initial=read(state,x,n,bill);
        if(!initial)return;
        const m=new Set(initial.flat()).size;
        if(count!=null&&m<count){widths=[n];break}
        count=m;
      }
      if(widths.length!==1)widths=[1];
    }
  }
  for(const width of widths){
    const values=read(state,x,width,bill);
    if(!values)return;
    const domains=values.map(word=>[{word,path:[],cost:0}]);
    if(fixed)for(const [i,v]of all.entries()){
      const space=reach(i,values,width);
      if(!space)return;
      domains[v.word]=space.active;
    }
    const targetRule=options.directTargets?{...options,noConverse:true}:options;
    const result=projectTerms(r,values,domains,bill,targetRule,state.excluded,state.witness);
    const {length,ambiguous,admissible,routes,rows}=result;
    tested.push({width,length,ambiguous,admissible,routes,retained:rows.length,resumed:result.resumed,cached:result.cached});
    if(bill.used.cut||ambiguous)return {lack:bill.used.cut??'competing-consequences',tested};
    if(!rows.length&&(!fixed||!unknown.length))continue;
    state.width=width;
    let choice,price=Infinity;
    for(const row of result.valued??rows){
      const changes=all.flatMap((_,i)=>equal(term(row.target,i),term(values,i))?[]:[i]);
      let fee=0;
      if(fixed)for(const i of changes)
        fee+=spaces.get(i).active.find(t=>equal(t.word,term(row.target,i))).cost;
      if(!bill.charge(0,all.length))return;
      if(result.eligible&&!result.eligible.has(row))continue;
      if(!choice||!options.firstBinding&&fee<price){choice={...row,changes,edits:fee};price=fee}
    }
    state.witness=fixed&&choice?{target:choice.target,trace:choice.trace,reversible:choice.reversible}:undefined;
    let conjecture;
    if(fixed&&!choice&&options.deficits){
      const questionRule=options.directQuestions?{...options,noConverse:true}:options;
      conjecture=missingEvidence({request:r,values,domains,all,unknown,bill,options:questionRule,
        excluded:state.excluded,investigated:state.investigated},state);
      if(bill.used.cut)return;
    }
    const desired=options.observeDeficit?undefined:conjecture?.question?.sites;
    const need=choice?.changes??desired??unknown;
    if(!need.length)return {lack:'unchanged-equation',tested};
    const active=need.includes(at);
    if(active&&!spaces.has(at)&&!reach(at,values,width))return;
    return {tested,all,at,kind,width,values,move,edit,spaces,unknown,choice,need,active,
      conjecture,wanted:choice&&term(choice.target,at)};
  }
  return {lack:'no-compatible-equation',tested};
}

function movements(frame,order,axis,bill){
  const {at,move,need}=frame;
  const alternatives=[];
  for(const d of move){
    const steps=[];
    for(let next=at;steps.length+1<order.length;){
      if(!bill.charge())return [];
      next=advance(order,next,d,axis);
      steps.push({d});
      if(need.includes(next)){alternatives.push({steps,end:next,kind:'move'});break}
    }
  }
  return alternatives;
}
function changes(frame,options){
  const {spaces,wanted,at}=frame;
  const space=spaces.get(at);
  const solution=wanted&&space.active.find(t=>equal(t.word,wanted));
  if(solution)return [{kind:'adjust',end:at,steps:solution.path.map(({d})=>({d}))}];
  if(options.noDiscovery)return [];
  // Reaching an open end is a subgoal. No exact replacement is claimed
  // for a control with no known successor at that end.
  const candidates=new Map();
  for(const {item,d}of space.open){
    const steps=item.path.map(({d})=>({d})).concat({d});
    if(!candidates.has(steps[0].d))candidates.set(steps[0].d,{steps,end:at,kind:'examine'});
  }
  return [...candidates.values()];
}
export function proposeTerms(requests,{cost,menu,remaining},options,current){
  const offers=[],attempts=[];
  const state=current.terms;
  state.menu=menu;state.pending=undefined;
  if(requests.length!==1)return {offers,lack:'ambiguous-terms'};
  const [r]=requests,bill=allowance(cost);
  const x=r.relation;
  if(!x.focus||!r.law.free)return {offers,lack:'no-controlled-term'};
  const data=ground(r,bill,state,options);
  const evidence={kind:r.law.assumption,effort:bill.used,tested:data?.tested};
  if(options.payConverse)evidence.grounding={...bill.used};
  if(current.partition)evidence.partition=current.partition;
  attempts.push({terms:evidence});
  if(!data||data.lack||bill.used.cut){
    if(bill.used.cut)attempts[0].cut=bill.used.cut;
    return {offers,attempts,lack:bill.used.cut??data?.lack??'unreadable-terms'};
  }
  const {choice,need,all,at,active,kind,width,unknown}=data;
  if(data.conjecture)evidence.conjecture=data.conjecture;
  const routes=active?changes(data,options):movements(data,state.orders[0],x.axes[0],bill);
  Object.assign(evidence,{width,inherited:state.inherited,evidence:state.evidence,
    holder:at,carriers:all,goal:need,open:unknown,coverage:state.orders.length,
    trace:choice?.trace,return:choice?.reversible,edits:r.law.fixed?choice?.edits:undefined});
  if(bill.used.cut){attempts[0].cut=bill.used.cut;return {offers,attempts,lack:bill.used.cut}}
  state.pending=data;
  for(const {steps,end,kind:operation}of routes){
    if(!steps.length||steps.length>remaining)continue;
    const aim=all[end].word;
    const theme=operation==='examine'?'discover-change':operation==='move'?'acquire-focus':'install-value';
    const probes=operation==='examine';
    const inquiry=probes&&!state.investigated.has(kind);
    const sites=[aim];
    const basis=[{id:r.id,remaining:sites,sites,theme,unresolved:need.slice(),focus:end,
      refutable:!choice||operation!=='adjust',condition:choice?.target[aim]??null}];
    offers.push({steps,scope:[r.id],basis,earliest:1,done:steps.map((_,i)=>
      i+1===steps.length&&operation==='adjust'?[aim]:[]),
      exposure:Number(probes),info:probes?[{test:'measure-substitution',in:steps.length}]:[],
      exercise:inquiry,sideEffects:probes?['unknown-result']:[],
      constraint:'term-'+operation,...options.noRight&&{measureOnly:true}});
  }
  return {offers,attempts,lack:offers.length?undefined:'no-reachable-change'};
}