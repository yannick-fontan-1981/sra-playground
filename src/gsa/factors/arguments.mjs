// Infer a missing condition or effect from its structural role. Variables,
// predicates and commands are nominal. Equality is meaningful, spelling,
// declaration order, coordinates and measures of total board size are not.
import {balanced,induce,predict,encode,checkTree} from './induction.mjs';

export const vocabulary=['negative','relation','jointAction','several','unguarded','first','last',
  'argument','operand','receiver','applied','shared','aligned','incidental','implicit',
  'sameAtom','opposes','sameRelation','neighbor','replaces','binds',
  'mentioned','fullyBound','coherent','newRole','introduces',
  'initially','desired','opposedGoal','relatedGoal'];

const atom=x=>x.replace(/^!/,'');
const parse=x=>{
  const [head,...args]=atom(x).split('.');
  return {x,positive:x[0]!=='!',head,args};
};
function maskFor(spec,atomText){
  const {op,known,initial,objective,types}=spec;
  const {positive,head,args}=parse(atomText),k=args.length;
  const {args:terms}=parse(op),other=known.map(parse);
  const available=[...new Set([...terms,...other.flatMap(t=>t.args)])];
  const shares=x=>args.filter(a=>x.includes(a)).length;
  const peers=other.filter(t=>t.head===head);
  const named=peers.find(t=>t.args.length===k&&shares(t.args)===k&&t.args.every((v,i)=>v===args[i]));
  const reused=other.filter(t=>shares(t.args)>0);
  const changed=peers.filter(t=>t.args.length===k&&t.args.filter((v,i)=>v!==args[i]).length===1);
  const related=available.map(v=>types[v]);
  return encode({negative:!positive,relation:k>1,jointAction:terms.length>1,
    several:known.length>1,unguarded:!known.length,
    first:args[0]===terms[0],last:args.at(-1)===terms.at(-1),
    argument:shares(terms)>0,operand:terms.includes(args[0]),receiver:terms.includes(args.at(-1)),
    applied:shares(terms)===k,shared:reused.length>0,aligned:reused.some(t=>t.args[0]===args[0]),
    incidental:reused.some(t=>t.args.at(-1)===args.at(-1)),implicit:reused.length>1,
    sameAtom:!!named,opposes:named&&named.positive!==positive,
    sameRelation:peers.length>0,neighbor:!!changed.length,replaces:changed.some(t=>t.positive!==positive),
    binds:reused.some(t=>t.args.some(a=>terms.includes(a))),
    mentioned:shares(available)>0,fullyBound:shares(available)===k,
    coherent:args.every(a=>related.includes(types[a])),newRole:args.some(a=>!related.includes(types[a])),
    introduces:args.some(a=>!available.includes(a)&&related.includes(types[a])),
    initially:initial.has(atom(atomText)),desired:objective.includes(atomText),
    opposedGoal:objective.some(w=>atom(w)===atom(atomText)&&w!==atomText),
    relatedGoal:objective.some(w=>shares(parse(w).args)>0)},vocabulary);
}
// The missing side, its length, rule name and all sibling rules are
// deliberately absent. A known dictionary of propositions is required.
export function possibilities(spec){
  const list=[];
  for(const idea of spec.atoms)for(const literal of [idea,'!'+idea])
    list.push({literal,mask:maskFor(spec,literal)});
  return list;
}
export function contrasts(input,truth){
  const yes=[],no=[];
  for(const {mask,literal} of input)(truth.includes(literal)?yes:no).push(mask);
  return {yes,no};
}
const identify=a=>JSON.stringify([...a].sort());
export function complete(candidates,threshold){
  const best=Math.max(...candidates.map(t=>t.p));
  const guesses=candidates.filter(t=>t.p>=threshold).map(t=>t.literal);
  const conflict=guesses.some(x=>guesses.includes('!'+x));
  return {guesses,conflict,best};
}
export function rank(program,items){
  return items.map(t=>({...t,p:predict(program,t.mask,undefined,vocabulary)}));
}
export function learnClause(examples){
  const rows=examples.map(group=>balanced(group.map(t=>contrasts(t.input,t.truth)).filter(t=>t.yes.length&&t.no.length)));
  const tree=checkTree(induce(rows,{depth:6,vocabulary}),vocabulary);
  const train=examples.map(group=>group.map(t=>({ranked:rank(tree,t.input),label:identify(t.truth)})));
  const variants=new Set(train.flat().flatMap(t=>t.ranked.map(v=>v.p)));
  let best=-1,threshold=1;
  for(const cutoff of [...variants].sort((a,b)=>b-a)){
    const score=train.reduce((s,group)=>s+group.filter(t=>{
      const {guesses,conflict}=complete(t.ranked,cutoff);
      return !conflict&&identify(guesses)===t.label;
    }).length/group.length,0);
    if(score>best){best=score;threshold=cutoff}
  }
  return {tree,threshold};
}
