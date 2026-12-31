// The operational layer contains no raw worlds, episode keys or action
// memories. It imports the contract alone. All fitted effects are read
// from the reduced packet, including their polarity and validity range.
import {record} from '../atlas/catalogue.mjs';
import {buildLineage,applies} from './lineage.mjs';
import {canonical,immutable} from './knowledge.mjs';
import {emptyPacket,validatePacket,retainRule,deduce} from './deposits.mjs';
import {unique,order} from './contrast-terms.mjs';

const goal='predict-remaining-capacity';
const quantity='estimated-balance';
const specific='estimated-local-balance';
const roles={subject:'obligation',stock:'capacity',argument:'relation',time:'horizon'};
const projection=Object.fromEntries(Object.keys(roles).map(v=>[v,v]));
const invariant=['bounded-balance','prepayment','revalidate-before-next-use'];
const active=[['subject','outstanding',true],['stock','available',true],['time','open',true]];
const encode=(sign,clause)=>sign+clause.map(([k,v])=>(v?'+':'-')+k).join(',');
const decode=word=>word.slice(1).split(',').map(t=>[t.slice(1),t[0]==='+']);
const terms=rule=>[
  ...rule.tests.map(s=>encode('?',s)),
  ...(rule.exceptions??[]).map(f=>encode('!',Object.entries(f).filter(([k,v])=>v!=null))),
  'window/'+rule.delay.join('/')
];
const read=operation=>{
  const ts=operation.terms;
  return {tests:ts.filter(s=>s.startsWith('?')).map(decode),
    exceptions:ts.filter(s=>s.startsWith('!')).map(s=>Object.fromEntries(decode(s))),
    delay:ts.find(s=>s.startsWith('window/')).split('/').slice(1).map(Number)};
};
function node(effect,parent,revision,profile={}){
  const {domain,rule}=profile;
  const links=parent?[{kind:'specializes',key:parent.key,revision:parent.revision,roles:projection}]:[];
  const output=parent?[goal,quantity]:[goal];
  return {key:domain?effect+'/'+domain:effect,revision,category:domain?'model':'principle',
    functions:['description','reasoning','mobilization'],roles,links,status:rule?'tested':'admitted',
    origin:rule&&!rule.declared?'induced':'declared',effect,
    conditions:{necessary:[...active,...domain?[['argument','incidence',domain]]:[]],
      sufficient:[],supposed:rule?[['argument','stable',true]]:[],
      unknown:[['stock','other-causes',false]],exclude:[]},
    invariants:invariant,forecast:rule?'conditional net balance at the next observable resolution':
      'a future use may be unaffordable',
    resources:['one-available-unit','remaining-commands'],
    holds:['reserve-until-release'],release:'observed-settlement-or-rejection',
    time:rule?'observed-durations-'+rule.delay.join('-'):'current-horizon',
    sideEffects:['debit','possible-release','intermediate-unavailability'],
    failures:['rejected-operation','no-current-carrier','unobserved-balance','changed-law'],
    operation:{effect,input:Object.values(roles),output:unique(output),
      form:rule?'prediction':'description',limit:1,interrupt:'unknown-premise-or-insufficient-horizon',
      terms:rule?terms(rule):['balance-before-commitment']},
    // Only grouped evidence is transported. The detailed lineage with
    // local before and after observations stays in the examiner archive.
    evidence:rule&&!rule.declared?[{group:'credible',kind:'for',before:'available-before',after:'restored',cost:rule.observedCost[0]},
      {group:'disputed',kind:'against',before:'available-before',after:'lost',cost:rule.observedCost[1]}]:[],
    scope:{verified:rule?['returns-under-observation']:[],assumed:['until-first-disagreement'],
      open:['different-incidence','unknown-earliest-release'],exceptions:rule?.exceptions?.length?
        ['contradictory-observation']:[]},
    revisionRule:'suspend-contradicted-implication-keep-independent-evidence'};
}

// Immutable revision. An upward inference is tentative on an unencountered
// realization. Do not substitute geometric identity for a proof of effect.
export function memoryNodes(packet,revision=1){
  const {ancestor,profiles}=validatePacket(packet);
  const base=node(goal,null,1),result=[base];
  const parent=ancestor?node(quantity,base,revision,{rule:ancestor}):base;
  if(ancestor)result.push(parent);
  for(const t of profiles)result.push(node(specific,parent,revision,{domain:t.domain,rule:retainRule(t,ancestor)}));
  return immutable(result);
}
const closed=reason=>({reason,values:[],kind:'unavailable',offers:0,examined:0});
function interpret(candidates,values,options){
  const matching=candidates.filter(t=>t.effect===specific);
  const wider=candidates.filter(t=>t.effect===quantity);
  const selected=matching.length?matching:wider;
  const schemas=selected.map(read);
  const all=values.map(row=>{
    const f=options.unbind?{}:row;
    const predictions=new Set(schemas.map(t=>deduce(t,f)));
    const signal=predictions.size===1?[...predictions][0]:null;
    return signal==null?null:options.mix?!signal:signal;
  });
  const kind=!selected.length?'unavailable':matching.length?'local':'projected';
  return {values:all,kind,definitions:order(selected.map(t=>t.terms)),offers:selected.length,
    durations:unique(schemas.map(t=>t.delay))};
}

export function makeMemory(input=emptyPacket(),options={}){
  record(options,[],['direct','mix','unbind','flat','reverse','blocked','readOnly','lateral']);
  if(Object.values(options).some(v=>typeof v!=='boolean'))throw Error('Invalid memory condition');
  const cards=memoryNodes(input);
  const ordered=options.reverse?cards.toReversed():cards;
  const graph=options.direct?null:buildLineage(ordered);
  function request(need,projections,cost){
    const {argument,subject,stock,time}=need;
    const values={argument,subject,stock,time};
    if(!cost.assess(0,projections.length+4))return closed('cost-of-demand');
    if(options.blocked)return closed('reading-disabled');
    let eligible,examined,answers,misses;
    if(options.direct){
      examined=ordered.length;
      eligible=ordered.length;
      answers=unique(ordered.filter(c=>applies(c,values).status==='true').map(t=>t.operation));
      misses=examined-answers.length;
    }else{
      const result=graph.request({effect:goal,roles:Object.values(roles),values},
        {flat:options.flat,limit:Math.min(32,cost.available),admit:true});
      if(result.reason)return closed(result.reason);
      ({eligible,examined}=result);answers=result.offers;misses=result.misses.length;
    }
    if(options.lateral&&!answers.some(t=>t.effect===specific))
      answers=unique(ordered.filter(t=>t.effect===specific).map(t=>t.operation));
    const tests=answers.reduce((s,t)=>s+t.terms.length,0);
    if(!cost.assess(answers.length,examined+eligible*4+tests*projections.length*12))
      return closed('calculation-limit');
    const p=interpret(answers,projections,options);
    return {...p,misses,examined,eligible,affects:!options.readOnly,
      terms:tests,profile:canonical([p.kind,p.definitions])};
  }
  return Object.freeze({request,size:ordered.length});
}
