// Vary an input that previously belonged to a definition. Even an
// unbound setting can be imagined. It does not imply there is a way
// to change it in an environment. Only a shape-preserving substitution
// is proposed directly, and that proposal still has no value or proof.
import {typed} from './prior-possibilities.mjs';
import {catalogue} from './possible-analogies.mjs';

const parameters={
  projection:'matrix bias',
  balance:'changes lower upper',
  visible:'layers',
  path:'edges targets',
  reach:'edges blocked excludeOrigin',
  phase:'step period elapsed bounce',
  order:'events',
  retention:'steps',
  count:'classes',
  partition:'tuples',
  intersection:'sets',
  collection:'sets',
  difference:'remove add',
  product:'constraints',
  chain:'links',
  occupancy:'proposed blocked merge',
  shield:'replies',
  exchange:'swaps',
  cover:'prices',
  selection:'actions exclusive toggle',
  update:'edits',
  closure:'rules'
};
const questions={
  verify:'predicted observed',
  revise:'hypotheses record project',
  separate:'hypotheses project',
  probe:'choices hypotheses project remaining',
  calibrate:'hypotheses record project choices remaining',
  contrast:'left right',
  isolate:'cases',
  decompose:'predicted observed groups',
  reserve:'resources uses cost',
  rebind:'roles occurrences eligible price',
  regress:'goals edges limit',
  simulate:'state steps transition terminal remaining',
  compose:'initial plans goal remaining limit identify',
  restore:'entries undo reset left informative viable',
  robust:'worlds decide',
  minimize:'choices worlds cost remaining'
};
// Conservative subset with directly compatible *representations*.
// A compatible representation is not sufficient for a valid binding.
const accepts={
  'projection.bias':'attribute/quantity',
  'balance.lower':'resource/quantity',
  'balance.upper':'resource/quantity',
  'path.targets':'goal/set',
  'reach.blocked':'access/set',
  'phase.step':'phase/quantity',
  'phase.period':'phase/quantity',
  'difference.remove':'effect/set',
  'difference.add':'effect/set',
  'occupancy.proposed':'pose/tuple',
  'occupancy.blocked':'access/set'
};
const hardLimits=new Set(['remaining','limit','restore/undo','restore/reset','restore/left']);
const immutable=new Set(['verify/observed','revise/record','calibrate/record','isolate/cases',
  'decompose/observed','restore/entries']);
function permission(operator,argument){
  const key=operator+'/'+argument;
  if(hardLimits.has(key)||hardLimits.has(argument))return 'boundary';
  if(immutable.has(key))return 'read-only';
  return 'reasoning';
}
const keys=group=>Object.fromEntries(Object.entries(group).map(([k,v])=>[k,v.split(' ')]));
export function interfaces(){
  return {models:keys(parameters),principles:keys(questions)};
}
const slot=(task,argument,kind)=>({task,argument,kind});
export function register(c,library=[]){
  const [input,output]=typed(c);
  if(!Object.hasOwn(questions,c.method))throw Error('Unknown inquiry');
  const main={...slot('model','input','value'),input};
  const settings=parameters[c.formula].split(' ').map(arg=>{
    const type=accepts[c.formula+'.'+arg];
    const sources=type?library.filter(t=>t.y===type).map(t=>t.law):[];
    return {...slot('model',arg,'setting'),type:type??null,sources};
  });
  const inquiry=questions[c.method].split(' ').map(arg=>slot('principle',arg,permission(c.method,arg)));
  return {contract:c,input,output,main,settings,inquiry};
}
// The operation itself, and the rule by which the agent evaluates it,
// have different counterfactuals. Never treat a change of belief as a
// change of the world. A variable may be promoted again at a later step.
export function pairs(binding){
  const indexes=[];
  const add=list=>{
    for(const [j,end] of list.entries())for(const start of list.slice(0,j)){
      indexes.push({task:end.task,x:start.argument,y:end.argument});
    }
  };
  add([binding.main,...binding.settings]);
  add(binding.inquiry.filter(t=>t.kind==='reasoning'));
  return indexes;
}
export function lift(binding,pair){
  const model=pair.task==='model';
  if(!pairs(binding).some(t=>t.task===pair.task&&t.x===pair.x&&t.y===pair.y))
    throw Error('Invalid or protected counterfactual');
  const keys=(model?[binding.main,...binding.settings]:binding.inquiry).map(t=>t.argument);
  const unchanged=keys.filter(k=>k!==pair.x&&k!==pair.y);
  const operator=model?binding.contract.formula:binding.contract.method;
  const terms=[0,1,2,3].map(i=>({operator,shared:unchanged,
    x:{port:pair.x,version:i&1},y:{port:pair.y,version:(i>>1)&1}}));
  return {domain:pair.task,terms,common:unchanged,operator,
    comparable:model?'same observable and reference frame':'same question and evidence',
    status:'unbound',required:['meaning of changed inputs','independent variation',
      'feasible interventions','comparable answer','causal attribution','relevance']};
}
// An admitted binding in the research space can be supplied by a
// different relation. A circular explanation is never automatic.
export function bindings(contracts){
  const laws=catalogue(contracts);
  return contracts.map(c=>register(c,laws.filter(t=>t.law!==[c.from,c.to,c.formula,c.method].join('/'))));
}
