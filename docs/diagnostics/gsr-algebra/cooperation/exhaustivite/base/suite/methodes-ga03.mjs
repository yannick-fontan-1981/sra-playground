// B243. E7-04 et E25-06.
import {program} from './strates.mjs'
import {theories,unknown} from './clauses-ga03.mjs'
import {names} from './archive.mjs'
import {positions} from './termes.mjs'
import {tuples} from './motifs-gi06.mjs'

const compare=program([[
  'Refute i v c,Case i a b,Model a v,Violation b v c',
  'False i,Refute i v c',
  'Unsound i,False i,Answer i',
  'Wrong,Unsound i'
],[
  'Valid i,Case i a b,!False i',
  'Omitted i,Valid i,Closed,!Answer i',
  'Miss,Omitted i',
  'ObservedSound,Ready,!Wrong','Sound,Closed,!Wrong'
],[
  'Complete,Closed,!Miss'
]])
// L'absence de réponse compte comme omission uniquement sur un relevé clos.
export function method({variables,queries,answers,closed},budget=1024){
  const ids=queries.map(q=>q.id)
  names(ids)
  if(answers.some(x=>!ids.includes(x)))throw Error('réponse hors domaine')
  const scopes=[],Case=[]
  queries.forEach(({id,base=[],goal},i)=>{
    const a='b'+i,b='g'+i
    scopes.push({id:a,clauses:base},{id:b,clauses:goal})
    Case.push([id,a,b])
  })
  const w=theories(variables,scopes,budget)
  if(!w)return unknown
  const proof=compare({Case,Model:w.db('Model'),Violation:w.db('Violation'),Answer:names(answers),
    Ready:[[]],Closed:closed===true?[[]]:[]})
  return {status:'complete',proof,valuations:w.Bit}
}

const rules=program([[
  'Derivable,Goal a,Axiom a','Derivable,Goal a,Assumption a',
  'Fail h i,Instance h i a,!Axiom a',
  'Reject h,Fail h i'
],[
  'Enabled h,Row h,!Reject h',
  'Counter h,Enabled h,Result h a,!Axiom a',
  'Some,Enabled h','Invalid,Counter h',
  'NotDerivable,Ready,!Derivable'
],[
  'Vacuous,Ready,!Some','Admissible,Ready,!Invalid'
]])
// Termes libres B107. La substitution est simultanée, sans substitution dans ses images.
const code=JSON.stringify
export function inert({axioms,premises,conclusion},budget=4096){
  const base=positions(...axioms),syntax=positions(...premises,conclusion)
  if(base.Bind.length||syntax.Bind.length||base.Var.length)throw Error('calcul inerte')
  const vars=[...new Set(syntax.Var.map(([,v])=>v))]
  const alphabet=new Map()
  function collect(t){
    alphabet.set(code(t),t)
    if(Array.isArray(t))t.slice(1).forEach(collect)
  }
  axioms.forEach(collect)
  // Un symbole variable libre suffit à représenter toute image hors sous-termes.
  const other={variable:'*'}
  alphabet.set(code(other),other)
  const words=vars.length?tuples([...alphabet.keys()],vars.length,budget):{Row:[[0]],Digit:[]}
  if(!words)return unknown
  const Instance=[],Result=[],bindings=[]
  const envs=new Map(words.Row.map(([h])=>[h,new Map()]))
  for(const [h,j,k] of words.Digit){
    envs.get(h).set(vars[j-1],alphabet.get(k))
    bindings.push([h,vars[j-1],k])
  }
  for(const [h,env] of envs){
    const replace=t=>typeof t==='string'?t:Array.isArray(t)?[t[0],...t.slice(1).map(replace)]:env.get(t.variable)
    premises.forEach((p,i)=>Instance.push([h,i,code(replace(p))]))
    Result.push([h,code(replace(conclusion))])
  }
  const proof=rules({Axiom:axioms.map(x=>[code(x)]),Assumption:premises.map(x=>[code(x)]),
    Goal:[[code(conclusion)]],Instance,Result,Row:words.Row,Ready:[[]]})
  return {status:'complete',proof,bindings}
}
