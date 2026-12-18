// B237. E5-11. Le compteur de rang est le premier. Une garde est un intervalle entier fermé.
import {calculus} from './calcul-ga02.mjs'
import {program} from './strates.mjs'
import {natural} from './echelle-ga06.mjs'
import {names} from './archive.mjs'
import {fixed,key} from './fixes-gi02.mjs'
import {interrupted} from './logique-gi01.mjs'

const cover=program([[
  'Start k,Positive k q,More q',
  'Unsafe i,Loss i q,Less q',
  'Unsafe i,Cost i q,!Less q',
  'Unsafe i,Change i q,!Equal q',
  'Outside k i,Underflow k i q,Less q',
  'Outside k i,Low k i q,Less q','Outside k i,High k i q,More q'
],[
  'Use k i,Start k,Move i,!Outside k i,!Unsafe i',
  'Covered k,Use k i'
],[
  'Gap k,Start k,!Covered k','Miss,Gap k'
],[
  'Universal,Ready,!Miss'
]])
export function transfer({weights,moves}){
  const c=calculus(),n=weights.length
  if(n<2)throw Error('compteurs')
  const w=weights.map(x=>c.positive(c.scalar(x))),Move=names(moves.map(m=>m.id))
  const Loss=[],Cost=[],Change=[],Underflow=[],Low=[],High=[],points=[c.one]
  const guards=moves.map(({id,min=1,max=null,delta})=>{
    const l=c.positive(c.scalar(natural(min))),h=max===null?null:c.requireSign(c.scalar(natural(max)),undefined,l)
    points.push(l)
    if(h)points.push(c.add(h,c.one))
    if(!delta.every(Number.isSafeInteger))throw Error('variation')
    const d=c.vec(delta,n)
    Cost.push([id,c.cmp(d[0],c.zero)])
    Change.push([id,c.cmp(c.dot(w,d),c.zero)])
    const needed=c.neg(d[0])
    points.push(needed)
    for(const g of d.slice(1))Loss.push([id,c.cmp(g,c.zero)])
    return [id,l,h,needed]
  })
  const Positive=points.map((x,k)=>[k,c.cmp(x,c.zero)])
  points.forEach((x,k)=>{
    for(const [id,l,h,needed] of guards){
      Underflow.push([k,id,c.cmp(x,needed)])
      Low.push([k,id,c.cmp(x,l)])
      if(h)High.push([k,id,c.cmp(x,h)])
    }
  })
  const r=c.solve()
  const proof=cover({Move,Loss,Cost,Change,Underflow,Low,High,Positive,Ready:[[]],...r.tests})
  return {proof,points:points.map(r.value)}
}

// E15-11. Même phase par saturation, phase suivante par implication retardée.
const phase=program([[
  'Holds x,Atom x g,Least g','Seed x,Delay g x,Least g'
],[
  'Missing x,Goal x,!Holds x'
]])
export function guarantees({atoms,base,rules,goals},budget=4096){
  names(atoms);names(base);names(goals);natural(budget)
  const known=new Set(atoms)
  function check(xs){if(xs.some(x=>!known.has(x)))throw Error('atome')}
  check(base);check(goals)
  const offers=new Map(atoms.map(x=>[x,[]])),next=[],gates=[]
  for(const [i,{head,body,delay=0}] of rules.entries()){
    check([head,...body])
    if(![0,1].includes(delay))throw Error('délai')
    const gate=key('rule',i)
    gates.push([gate,'and',body.map(x=>key('atom',x))])
    if(delay)next.push([gate,head])
    else offers.get(head).push(gate)
  }
  const seen=new Map(),phases=[],Atom=atoms.map(x=>[x,key('atom',x)])
  let seed=new Set(base)
  for(;;){
    const id=key(...atoms.filter(x=>seed.has(x)))
    if(seen.has(id))return {status:'proved',cycle:seen.get(id),phases}
    if(phases.length>=budget)return interrupted
    seen.set(id,phases.length)
    const proof=fixed([...gates,...atoms.map(x=>[key('atom',x),seed.has(x)?'and':'or',seed.has(x)?[]:offers.get(x)])],{ranked:true})
    const view=phase({Atom,Delay:next,Least:proof('Least'),Goal:goals.map(x=>[x])})
    const holds=view('Holds').flat()
    phases.push({seed:[...seed],holds,ranks:proof('Rank'),choices:proof('Choice')})
    const missing=view('Missing').flat()
    if(missing.length)return {status:'refuted',missing,phases}
    seed=new Set(view('Seed').flat())
  }
}
