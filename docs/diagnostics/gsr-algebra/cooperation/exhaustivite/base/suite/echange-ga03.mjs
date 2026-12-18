// B237. E15-03. Les entiers nommés dans les applications sont des décalages depuis l'origine.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {calculus} from './calcul-ga02.mjs'
import {natural} from './echelle-ga06.mjs'
import {interrupted} from './logique-gi01.mjs'

const combine=program([[
  'Branch i,Position i','Branch h,Fresh h,Real,Step i j',
  'Point i i,Position i','Argument i a k,Branch i,Constant a k',
  'Argument i a i,Branch i,Variable a',
  'Eq i a a,Branch i,App a f',
  'Eq i a b,Branch i,Same a b',
  'Eq i a b,App a f,App b f,Argument i a k,Argument i b k',
  'Eq i b a,Eq i a b','Eq i a c,Eq i a b,Eq i b c',
  'Conflict i a b,Eq i a b,Apart a b','Bad i,Conflict i a b',
  'Extra,Fresh h,Branch h'
],[
  'Feasible i,Branch i,!Bad i','Some,Feasible i',
  'ExhaustiveIntegers,Ready,!Extra'
],[
  'Incompatible,Ready,!Some'
]])
export function exchange({domain,origin=0,width,applications,same=[],apart=[]},budget=4096){
  if(!['integer','real'].includes(domain)||!Number.isSafeInteger(origin))throw Error('domaine')
  if(natural(width)>=natural(budget))return interrupted
  const ids=applications.map(([id])=>id)
  names(ids)
  const App=[],Variable=[],Constant=[]
  for(const [a,f,x] of applications){
    names([f]);App.push([a,f])
    if(x==='x')Variable.push([a])
    else if(Number.isSafeInteger(x))Constant.push([a,x])
    else throw Error('argument')
  }
  for(const [a,b] of [...same,...apart])if(!ids.includes(a)||!ids.includes(b))throw Error('valeur')
  const Position=Array.from({length:width+1},(_,i)=>[i])
  const proof=combine({Position,Step:Position.slice(1).map(([i])=>[i-1,i]),Real:domain==='real'?[[]]:[],
    Fresh:[['fresh']],Ready:[[]],App,Variable,Constant,Same:same,Apart:apart})
  const c=calculus(),start=c.scalar(origin)
  const reps=proof('Branch').map(([i])=>[i,c.add(start,c.scalar(i==='fresh'?['1','10']:i))])
  const r=c.solve()
  return {status:'complete',proof,representatives:reps.map(([i,x])=>[i,r.value(x)])}
}
