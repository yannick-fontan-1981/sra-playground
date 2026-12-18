// B150. B123 engendre les valuations. On ne fige leurs absences qu'après
// le certificat Exhausted. Chaque littéral est [nom, bit exigé].
import {program} from './strates.mjs'
import {searchRules,encodeBooleanCircuit} from './gi01-recherche.mjs'
import {names} from './archive.mjs'

const generate=program([searchRules],{successor:true})
export function worlds(variables,limit){
  names(variables)
  if(!Number.isSafeInteger(limit)||limit<0)throw Error('budget invalide')
  if(!limit)return null
  const data=encodeBooleanCircuit({variables,gates:[{op:'const',value:1,id:0}],output:0})
  const r=generate({...data,Enumerate:[[]],Seek:[]},limit-1)
  if(!r('Exhausted').length)return null
  return {World:r('Seen'),Bit:r('Bit'),Previous:r('Previous')}
}
export const unknown={status:'unknown'}
function literal([x,b,...rest],vars){
  if(rest.length||!vars.includes(x)||(b!==0&&b!==1))throw Error('littéral invalide')
  return [x,b]
}
const semantics=program([[
  'Applies t c,Own t c',
  'Applies t c,Parent t u,Applies u c',
  'True c q,Lit c x b,Bit q x b'
],[
  'Violation t q c,Applies t c,World q,!True c q',
  'Fails t q,Violation t q c'
],[
  'Model t q,Theory t,World q,!Fails t q',
  'Consistent t,Model t q'
]])
// Les numéros des clauses sont leurs positions, y compris les clauses vides.
export function theories(vars,scopes,limit){
  const w=worlds(vars,limit)
  if(!w)return null
  const Theory=names(scopes.map(s=>s.id)),Own=[],Lit=[],Parent=[],seen=new Set()
  for(const {id,parent,clauses} of scopes){
    if(parent!==undefined){
      if(!seen.has(parent))throw Error('parent inconnu ou cycle')
      Parent.push([id,parent])
    }
    seen.add(id)
    for(const clause of clauses){
      const c=Own.length
      Own.push([id,c])
      for(const l of clause)Lit.push([c,...literal(l,vars)])
    }
  }
  return {...w,Theory,Own,Lit,Parent,db:semantics({Theory,Parent,Own,Lit,World:w.World,Bit:w.Bit})}
}

// Une feuille fournit une clause fausse ou un littéral du but vrai.
// Deux enfants résolvent la première variable encore présente dans le bloc.
const resolve=program([[
  'Adjacent i a b,Begin i,Previous a b',
  'Adjacent j a c,Step i j x,Adjacent i a b,Bit a x z,Zero z,Adjacent i b c',
  'Node t i q,Begin i,Leaf t q',
  'Join t i a b,Step i j x,Adjacent i a b,Bit a x z,Zero z,Node t i a,Node t i b',
  'Node t j a,Join t i a b,Step i j x',
  'Proved t,Node t i q,End i,Zero q'
]])
function proof(vars,{Previous,Bit},Leaf){
  return resolve({Previous,Bit,Leaf,Begin:[[0]],End:[[vars.length]],Zero:[[0]],
    Step:vars.map((x,i)=>[i,i+1,x])})
}
const goals=program([[
  'GoalLit q x b,Goal x b,Bit q x b',
  'Met q,GoalLit q x b',
  'CoveredAt t q,Parent u t,Model u q',
  'Split t,Parent u t',
  'Leaf t q,Violation t q c',
  'Leaf t q,Theory t,Met q'
],[
  'Uncovered t q,Split t,Model t q,!CoveredAt t q',
  'Gap t,Uncovered t q',
  'Counter t q,Model t q,!Met q',
  'BadChild t,Parent u t,Counter u q'
],[
  'Covered t,Split t,!Gap t',
  'ByCases t,Covered t,!BadChild t'
]])
const discharge=program([[
  'Conditional t u,Parent u t,Proved u',
  'Vacuous t,Theory t,!Consistent t'
]])
export function reason({variables,scopes,goal,limit=1024}){
  const w=theories(variables,scopes,limit)
  if(!w)return unknown
  const {db,Theory,Parent,Bit}=w
  const facts=goals({Theory,Parent,Bit,Goal:goal.map(l=>literal(l,variables)),
    Model:db('Model'),Violation:db('Violation')})
  const tree=proof(variables,w,facts('Leaf'))
  const result=discharge({Theory,Parent,Proved:tree('Proved'),Consistent:db('Consistent')})
  return {...w,status:'complete',facts,tree,result}
}

const support=program([[
  'Premise k x b,Mask k i o,One o,Candidate i x b',
  'Difference k q x,Premise k x b,World q,!Bit q x b',
  'Missing k q,Difference k q x',
  'Leaf k q,Missing k q',
  'Leaf k q,Selection k,Violation t q c',
  'Leaf k q,Selection k,Goal x b,Bit q x b',
  'Outside j k,Mask j x o,One o,Mask k x z,Zero z'
],[
  'Feasible k,Selection k,Model t q,!Missing k q',
  'Counter k q,Selection k,World q,!Leaf k q',
  'Strict j k,Outside k j,!Outside j k'
]])
const minimal=program([[
  'Valid k,Proved k,Feasible k',
  'Redundant k,Valid k,Strict j k,Valid j'
],[
  'Rule k,Valid k,!Redundant k',
  'Required k x b,Rule k,Premise k x b',
  'Obstruction k j q,Rule k,Strict j k,Counter j q'
]])
export function synthesize({variables,clauses,candidates,goal,limit=1024}){
  const w=theories(variables,[{id:'base',clauses}],limit)
  if(!w)return unknown
  // Les deux signes peuvent être proposés. Un support contradictoire est infaisable.
  const Candidate=candidates.map(l=>literal(l,variables))
  const Goal=goal.map(l=>literal(l,variables))
  if(Candidate.some(([x])=>Goal.some(([y])=>x===y)))throw Error('prémisse circulaire')
  names(Candidate.map(l=>JSON.stringify(l)))
  const mask=worlds(Candidate.map((_,i)=>String(i)),limit)
  if(!mask)return unknown
  const {World,Bit,db}=w
  const facts=support({World,Bit,Violation:db('Violation'),Model:db('Model'),Goal,
    Candidate:Candidate.map(([x,b],i)=>[String(i),x,b]),
    Mask:mask.Bit,Selection:mask.World,Zero:[[0]],One:[[1]]})
  const tree=proof(variables,w,facts('Leaf'))
  const result=minimal({Proved:tree('Proved'),Feasible:facts('Feasible'),Strict:facts('Strict'),
    Counter:facts('Counter'),Premise:facts('Premise')})
  return {...w,status:'complete',mask,facts,tree,result}
}
