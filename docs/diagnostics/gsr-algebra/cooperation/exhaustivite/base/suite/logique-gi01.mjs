// B186. Masques et mondes sont deux axes indépendants.
import {program} from './strates.mjs'
import {worlds,theories} from './clauses-ga03.mjs'
import {tuples} from './motifs-gi06.mjs'
import {names} from './archive.mjs'

export const interrupted={status:'interrupted'}
export const bits={Zero:[[0]],One:[[1]]}
export function masks(items,budget){
  const m=worlds(items,budget)
  return m&&{Case:m.World,Mask:m.Bit,...bits}
}
export const order=[
  'In h x,Mask h x b,One b','Out h x b,Mask h x b,Zero b',
  'Outside h k,In h x,Out k x z'
]
export const strict='Strict h k,Outside k h,!Outside h k'

// Les groupes sont présents pour Conflict et Explanation, retirés pour Repair.
const explain=program([[
  ...order,
  'BaseFail q,Hard t,Fails t q','Mismatch q,Observed t,Fails t q',
  'Failed h q x,In h x,Fails x q,Group x',
  'KeptFail h q x,Out h x z,Fails x q,Group x',
  'Block h q,Failed h q x','KeptBlock h q,KeptFail h q x'
],[
  strict,
  'Model h q,Case h,World q,!Block h q,!BaseFail q',
  'Joint h q,Model h q,!Mismatch q',
  'After h q,Case h,World q,!BaseFail q,!KeptBlock h q,!Mismatch q',
  'Counter h q,Model h q,Mismatch q',
  'Possible h,Model h q','Compatible h,Joint h q',
  'Disproved h,Counter h q','Repair h,After h q'
],[
  'Conflict h,Case h,!Compatible h',
  'Explains h,Possible h,!Disproved h',
  'Larger h,Conflict h,Strict k h,Conflict k',
  'Waste h,Explains h,Strict k h,Explains k',
  'Excess h,Repair h,Strict k h,Repair k'
],[
  'Core h,Conflict h,!Larger h',
  'Diagnostic h,Repair h,!Excess h',
  'Explanation h,Explains h,!Waste h',
  'Hit h k x,Diagnostic h,Core k,In h x,In k x',
  'Restore h k q,Core h,Strict k h,Joint k q',
  'Insufficient h k q,Explanation h,Strict k h,Counter k q'
]])
export function diagnose({variables,base=[],observations=[],groups},budget=4096){
  const ids=groups.map(g=>g.id),m=masks(ids,budget)
  if(!m)return interrupted
  const w=theories(variables,[{id:'#base',clauses:base},{id:'#obs',clauses:observations},...groups],budget)
  if(!w)return interrupted
  if(groups.some(g=>g.parent!==undefined))throw Error('groupes indépendants requis')
  const proof=explain({...m,World:w.World,Fails:w.db('Fails'),Hard:[['#base']],Observed:[['#obs']],Group:names(ids)})
  return {status:'complete',proof,worlds:w}
}
// Abductibles littéraux sans reprise des variables observées.
export function abduce({variables,base=[],observations,candidates},budget=4096){
  const reserved=new Set(observations.flat().map(([x])=>x))
  if(candidates.some(([x])=>reserved.has(x)))throw Error('prémisse circulaire')
  return diagnose({variables,base,observations,groups:candidates.map((l,i)=>({id:String(i),clauses:[[l]]}))},budget)
}

const preferred=program([[
  ...order,'Clash h,In h x,In h y,Attack x y',
  'DefendedAgainst h y,Attack z y,In h z'
],[
  strict,'Threat h x y,In h x,Attack y x,!DefendedAgainst h y',
  'Unsafe h,Threat h x y'
],[
  'Admissible h,Case h,!Clash h,!Unsafe h',
  'Dominated h,Admissible h,Admissible k,Strict h k'
],[
  'Preferred h,Admissible h,!Dominated h',
  'Support x h,Preferred h,In h x','Omission x h,Preferred h,Out h x z',
  'Credulous x,Support x h','Missing x,Omission x h'
],[
  'Skeptical x,Credulous x,!Missing x'
]])
export function extensions(nodes,attacks,budget=4096){
  if(attacks.some(([x,y])=>!nodes.includes(x)||!nodes.includes(y)))throw Error('attaque')
  const m=masks(nodes,budget)
  return m?{status:'complete',proof:preferred({...m,Attack:attacks})}:interrupted
}

// Q06. Un état par affectation partielle. La branche morte apprend sa négation.
const search=program([[
  'Set h x b,Digit h j v,Var j x,Code v b',
  'Free h x,Digit h j v,Var j x,Star v',
  'Open h,Free h x',
  'LiteralTrue h c,Set h x b,Lit c x b',
  'Pending h c,Free h x,Lit c x b',
],[
  'Disagree h,Assume x b,Row h,!Set h x b',
  'Extra h,Set h x b,!Assume x b',
  'Equal h k j,Digit h j v,Digit k j v',
  'Prefix h k z,Row h,Row k,Zero z',
  'Prefix h k j,Prefix h k i,Step i j,Equal h k j',
  'Suffix h k n,Row h,Row k,End n',
  'Suffix h k i,Suffix h k j,Step i j,Equal h k j',
  'Child h x b k,Free h x,Set k x b,Var j x,Step i j,Prefix h k i,Suffix h k j'
],[
  'Scope h,Row h,!Disagree h,!Extra h',
  'FalseClause h c,Row h,Clause c,!LiteralTrue h c,!Pending h c',
  'Dead h,FalseClause h c',
  'Conflict h x b,Child h x b k,Dead k',
  'Split h x,Conflict h x b,Zero b,Conflict h x d,One d',
  'Dead h,Split h x',
  'Smaller k,Child h x b k,Dead h',
  'Total h,Row h,!Open h'
],[
  'Minimal h,Dead h,!Smaller h',
  'Learned h x d,Minimal h,Set h x b,Flip b d',
  'Use h h,Minimal h','Use h k,Use h i,Child i x b k',
  'Pruned k,Use h k'
],[
  'Forced h x b,Conflict h x d,Flip b d,!Pruned h',
  'Branch h x b k,Child h x b k,!Pruned k',
  'Sat h,Scope h,!Dead h','Unsat h,Scope h,Dead h',
  'Reject h k,Scope k,Use h k',
  'Visit h,Sat h','Visit k,Visit h,Branch h x b k',
  'Model h,Visit h,Total h'
]])
export function solve({variables,clauses,assumptions=[]},budget=4096){
  names(variables);names(assumptions.map(([x])=>x))
  function check([x,b]){
    if(!variables.includes(x)||(b!==0&&b!==1))throw Error('littéral')
  }
  assumptions.forEach(check)
  const Lit=[]
  clauses.forEach((r,i)=>r.forEach(l=>{check(l);Lit.push([i,...l])}))
  const n=variables.length,w=tuples(['*','0','1'],n,budget)
  if(!w)return interrupted
  return {status:'complete',proof:search({...w,...bits,Star:[['*']],Code:[['0',0],['1',1]],Flip:[[0,1],[1,0]],
    Var:variables.map((x,i)=>[i+1,x]),Step:variables.map((_,i)=>[i,i+1]),End:[[n]],
    Assume:assumptions,Lit,Clause:clauses.map((_,i)=>[i])})}
}
