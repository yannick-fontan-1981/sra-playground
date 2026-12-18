// B231. Q07. Termes aplatis en applications typées, entiers à domaine fini.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {assign} from './contraintes-gi04.mjs'
import {calculus} from './calcul-ga02.mjs'
import {minimize} from './contraintes-ga01.mjs'

const combine=program([[
  'Clash h x y,Value h x a,Must x y,!Value h y a',
  'Clash h x y,Value h x a,Apart x y,Value h y a',
  'Different h i j,Arg i k x,Arg j k y,Value h x a,!Value h y a',
  'Violation h i,Test h i q,Lower i,!Less q',
  'Violation h i,Test h i q,AtMost i,More q',
  'Violation h i,Test h i q,Exact i,!Equal q'
],[
  'Bad h,Clash h x y','Bad h,Violation h i',
  'Bad h,App i f x,App j f y,Value h x a,!Different h i j,!Value h y a'
],[
  'Feasible h,Solution h,!Bad h'
]])
const int=x=>{if(!Number.isSafeInteger(x))throw Error('entier');return x}
export function mixed({sorts,variables,tables=[],same=[],distinct=[],applications=[],tests=[],cost=[]},budget=4096){
  const vars=variables.map(([x])=>x),types=new Map(variables)
  names(vars);names(sorts.map(([s])=>s))
  const alphabet=[],domains=new Map(),decode=new Map()
  for(const [s,values] of sorts){
    if(!values.length)throw Error('domaine')
    if(s==='int')values.forEach(int)
    else names(values)
    const map=new Map()
    for(const v of values){
      const id=String(alphabet.length)
      if(map.has(v))throw Error('doublon')
      map.set(v,id);alphabet.push(id);decode.set(id,v)
    }
    domains.set(s,map)
  }
  function type(x){
    if(!types.has(x)||!domains.has(types.get(x)))throw Error('sorte')
    return types.get(x)
  }
  const domain=x=>domains.get(type(x))
  const restrictions=vars.map(x=>({scope:[x],rows:[...domain(x).values()].map(v=>[v])}))
  for(const {scope,rows} of tables){
    scope.forEach(type)
    restrictions.push({scope,rows:rows.map(row=>{
      if(row.length!==scope.length)throw Error('arité')
      return row.map((v,i)=>{
        if(!domain(scope[i]).has(v))throw Error('valeur')
        return domain(scope[i]).get(v)
      })
    })})
  }
  for(const [x,y] of [...same,...distinct])if(type(x)!==type(y))throw Error('sorte')
  const signatures=new Map(),App=[],Arg=[]
  for(const [i,[f,args,y]] of applications.entries()){
    names([f])
    const signature=JSON.stringify([args.map(type),type(y)])
    if(signatures.has(f)&&signatures.get(f)!==signature)throw Error('signature')
    signatures.set(f,signature)
    App.push([i,f,y]);args.forEach((x,k)=>Arg.push([i,k,x]))
  }
  const comparisons={Lower:[],AtMost:[],Exact:[]}
  for(const [i,[,op,rhs]] of tests.entries()){
    if(!Object.hasOwn(comparisons,op))throw Error('comparaison')
    comparisons[op].push([i]);int(rhs)
  }
  for(const terms of [cost,...tests.map(([t])=>t)])for(const [x,w] of terms){
    if(type(x)!=='int')throw Error('sorte')
    int(w)
  }
  const t=assign(vars,alphabet,restrictions,false,budget)
  if(!t.proof)return t
  const Solution=t.proof('Solution'),Value=t.proof('Value'),Test=[],c=calculus(),scores=new Map()
  const values=Value.map(([h,x,k])=>[h,x,decode.get(k)])
  for(const [h] of Solution){
    const env=new Map(values.filter(([j])=>j===h).map(([,x,v])=>[x,v]))
    const total=terms=>c.sum(terms.map(([x,w])=>c.mul(c.scalar(w),c.scalar(env.get(x)))))
    tests.forEach(([terms,,rhs],i)=>Test.push([h,i,c.cmp(total(terms),c.scalar(rhs))]))
    scores.set(h,total(cost))
  }
  const proof=combine({Solution,Value,App,Arg,Must:same,Apart:distinct,Test,...comparisons,...c.solve().tests})
  const opt=minimize(c,proof('Feasible').map(([h])=>[h,scores.get(h)]))
  const feasible=new Set(proof('Feasible').flat())
  return {status:'complete',proof,values:values.filter(([h])=>feasible.has(h)),opt}
}
