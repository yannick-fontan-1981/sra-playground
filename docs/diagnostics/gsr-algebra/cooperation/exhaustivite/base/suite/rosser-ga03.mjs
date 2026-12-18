// B243. Application conditionnelle du premier théorème, version de Rosser.
// Les variables libres des axiomes sont universellement closes.
import {program} from './strates.mjs'
import {description} from './piles.mjs'
import {positions} from './termes.mjs'

const S=x=>['S',x],eq=(a,b)=>['=',a,b],not=a=>['not',a]
const x='x',y='y',z='0'
export function robinson(){
  return [not(eq(z,S(x))),['implies',eq(S(x),S(y)),eq(x,y)],
    ['implies',not(eq(x,z)),['exists',y,eq(x,S(y))]],
    eq(['+',x,z],x),eq(['+',x,S(y)],S(['+',x,y])),
    eq(['*',x,z],z),eq(['*',x,S(y)],['+',['*',x,y],x])]
}
function sentence(t){
  positions(t)
  const variable=v=>typeof v==='string'&&/^[a-z][a-z0-9]*$/.test(v)
  function check(a,formula){
    if(!Array.isArray(a))return !formula&&(a===z||variable(a))
    const [op,u,v]=a
    if(!formula)return op==='S'&&a.length===2&&check(u,false)||
      ['+','*'].includes(op)&&a.length===3&&check(u,false)&&check(v,false)
    if(op==='not')return a.length===2&&check(u,true)
    if(a.length!==3)return false
    if(op==='=')return check(u,false)&&check(v,false)
    if(op==='exists'||op==='forall')return variable(u)&&check(v,true)
    return ['implies','and','or'].includes(op)&&check(u,true)&&check(v,true)
  }
  if(!check(t,true))throw Error('formule arithmétique')
  return JSON.stringify(t)
}
const apply=program([[
  'Missing i,Needed i a,!Axiom a','Weak,Missing i',
  'Additional,Axiom a,!Standard a','Additional,Recognizer',
  'Clash a,Axiom a,Neg a b,Axiom b','Refuted,Clash a',
  'Effective,Finite','Effective,Recognizer'
],[
  'StandardModel,Finite,!Additional',
  'Assumption,Assumed,!Refuted',
  'ContainsQ,Ready,!Weak'
],[
  'Incomplete,Classical,ContainsQ,Effective,StandardModel',
  'Conditional,Classical,ContainsQ,Effective,Assumption,Additional'
]])
// extension absent => liste finie. Sinon un reconnaisseur B16 sur codes binaires
// étend la liste, ou bien 'unknown' si aucune présentation effective n'est fournie.
export function rosser({axioms,calculus,extension,assumeConsistency=false,question}){
  const required=robinson().map(sentence),finite=extension===undefined
  const machine=description(extension)
  const effective=machine&&['0','1'].every(x=>machine.alphabet.includes(x))&&
    machine.table.every(([,,,s,l,r,out])=>typeof s==='string'&&typeof out==='string'&&[...l].length<=2&&[...r].length<=2)
  const Axiom=axioms.map(a=>[sentence(a)])
  if(question!==undefined)sentence(question)
  const proof=apply({Axiom,Neg:axioms.map((a,i)=>[Axiom[i][0],sentence(not(a))]),
    Needed:required.map((a,i)=>[i+1,a]),Standard:required.map(a=>[a]),Ready:[[]],
    Finite:finite?[[]]:[],Recognizer:effective?[[]]:[],Assumed:assumeConsistency===true?[[]]:[],
    Classical:calculus==='classical-first-order-equality'?[[]]:[]})
  return {proof,particular:question===undefined?undefined:'undetermined'}
}
