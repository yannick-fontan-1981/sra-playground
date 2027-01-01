// Symbolic facts and implications, never menu entries. An operator declares
// what would support its conclusion. It sees neither the other operators
// nor the intended order. All claims in this consultation concern one
// aligned population or one uncertain bearer.
import {resolveEffects} from './effect-methods.mjs';
import {generation} from './generation.mjs';

const effect=(role,subject)=>({type:'inference',role,subject});
function primitive(label,parents){
  return {output:'inference',roles:[label],*offer(f,m){
    if(!m.spend('comparisons')||f.role!==label)return;
    if(!m.spend('links',parents.length))return;
    yield {requires:parents.map(p=>effect(p,f.subject))};
  }};
}
// Vocabulary of possible relations. The graph search is shared with
// physical preconditions. Shape regularity is evidence, not a theorem
// of actual responsiveness. Sources can be falsified after a command.
const implications=[
  ['same-series','spacing','parallel'],
  ['same-series','repeat','spacing'],
  ['detached','outside','thin'],
  ['detached','periphery','parallel'],
  ['reported','detached','same-series'],
  ['reported','readout-observed'],
  ['reported','icon-counter'],
  ['separable','reported','different-cohort'],
  ['separable','previous-refusal','different-cohort'],
  ['separable','independent-contrast'],
  ['recurring','other-event','equivalent-change'],
  ['recurring','serial-exchange'],
  ['possible-bearer','origin-displaced','uncontested'],
  ['possible-bearer','marked-consequence'],
  ['addressable','possible-bearer','recurring'],
  ['addressable','repeat-demonstrated'],
  ['addressable','stable-source','uncontested']
];
export function compileQuestion(scheme){
  const capabilities=scheme.map(([k,...v])=>primitive(k,v));
  return (question,cost,control,keep=2)=>solve(question,cost,control,keep,scheme,capabilities);
}
export const answerQuestion=compileQuestion(implications);

// A prior path can license a cheaper proof attempt, never a conclusion.
// Check each step against current premises and the actual implication
// library. The rebinding is paid even when a premise has disappeared.
export function verifyPath(question,prior,cost,keep=0){
  const path=prior?.path;
  if(!path?.length||prior.relation!==question.relation||prior.subject!==question.subject||
    question.remaining<path.length||cost.available<keep+path.length)return;
  const g=generation(cost,'verify-reasoning-path');
  if(!g.spend('inspected',question.known.length+path.length))return;
  const present=new Set(question.known),applied=[];
  for(const label of path){
    if(!g.spend('formed',1,1))return;
    let found;
    for(const [conclusion,...premises]of implications){
      if(!g.spend('comparisons',1+premises.length))return;
      if(conclusion===label&&premises.every(t=>present.has(t))){
        found={conclusion,premises};break;
      }
    }
    if(!found)return;
    applied.push(found);
    present.add(label);
  }
  if(path.at(-1)!==question.relation||!present.has(question.relation))return;
  return {work:g.stats,proof:{applied},path:path.slice(),permission:true,way:'joined',revalidated:true};
}

function direct(target,atoms,g,single,implications){
  // Fixed point at equal hypotheses, or a single round on the same facts.
  const at=new Map([...atoms].map(v=>[v,[]]));
  for(let round=0;round<implications.length;round++){
    const fresh=new Map();
    if(!g.spend('inspected',implications.length))return;
    for(const [key,...predicates]of implications){
      if(at.has(key)||fresh.has(key))continue;
      if(!g.spend('comparisons',predicates.length))return;
      if(!predicates.every(t=>at.has(t)))continue;
      if(!g.spend('formed',1,1))return;
      fresh.set(key,[...new Set([...predicates.flatMap(t=>at.get(t)),key])]);
    }
    for(const [k,v]of fresh)at.set(k,v);
    g.held(at.size+fresh.size);
    if(single||at.has(target)||!fresh.size)break;
  }
  return at.get(target);
}
function solve(question,cost,control,keep,scheme,capabilities){
  const {relation,subject,known}=question;
  const atoms=new Set(known);
  const g=generation(cost,'reason-from-question');
  if(!g.spend('inspected',known.length))return {work:g.stats,stop:'missing-facts'};
  if(control.equipped||!control.join){
    const path=direct(relation,atoms,g,!control.equipped,scheme);
    return {work:g.stats,path:path??null,permission:!!path,way:control.equipped?'equipped':'single'};
  }
  const {proof,selected}=resolveEffects({goal:effect(relation,subject),providers:capabilities,
    capacity:0,remaining:question.remaining,cost,keep,
    reverse:control.reverse,loose:control.flat,
    evident:t=>t.subject===subject&&atoms.has(t.role)});
  return {work:g.stats,proof,way:'joined',permission:!!selected,
    path:selected?.map(t=>t.effect.role)??null};
}
