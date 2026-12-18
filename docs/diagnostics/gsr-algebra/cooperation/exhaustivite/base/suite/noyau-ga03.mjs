// B234. Noyau de rejeu affine. Les termes n'ont aucune règle d'extension implicite.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {timeline} from './prefixe.mjs'

const kernel=program([[
  'Before a b,Next a b','Before a c,Before a b,Next b c',
  'Available x t,Issued x t','Available x t,Issued x s,Before s t',
  'Recorded t,Presented p,Log p t',
  'OnTime x t,Available x t,Read x t,Recorded u,Before t u,Before u d,Cut d',
  'Has i f,Leaf i x,Axiom x f',
  'Has i f,Assume i h f',
  'Has i g,Apply i l r,Has l f,Imp f a g,Has r a',
  'Has i f,Pair i l r f,Tensor f a b,Has l a,Has r b',
  'Has i f,Intro i h j f,Imp f a b,Has j b',
  'Branch i l r,Pair i l r f','Branch i l r,Apply i l r',
  'Part i l,Branch i l r','Part i r,Branch i l r','Part i j,Intro i h j f',
  'Origin i x,Leaf i x','Origin i x,Part i j,Origin j x',
  'Consumed i x,Origin i x,Linear x',
  'Twice i x,Branch i l r,Consumed l x,Consumed r x',
  'Open i h f,Assume i h f',
  'Open i h f,Branch i j k,Open j h f','Open i h f,Branch i j k,Open k h f',
  'Open i h f,Intro i u j b,Open j h f,!Binds i h',
  'DoubleHyp i h,Branch i l r,Open l h f,Open r h g',
  'Discharge i h a,Intro i h j f,Imp f a b',
  'Source i x t,Origin i x,OnTime x t',
  'Seen x,OnTime x t','Used x,Root i,Consumed i x',
  'AcceptedLog,Recorded t,Before t d,Cut d',
  'AcceptedLog,Untimed'
],[
  'Bad,Root i,Open i h f','Bad,Expected i f,!Has i f',
  'Bad,Intro i h j b,Open j h a,!Discharge i h a',
  'Bad,Twice i x','Bad,DoubleHyp i h',
  'Bad,Timed,Leaf i x,!Seen x','Bad,Root i,!AcceptedLog',
  'Frame x,Linear x,!Used x'
],[
  'Verified,Root i,!Bad'
]])
const code=JSON.stringify
function symbol(x){names([x]);return x}
function tuple(x,n){
  if(!Array.isArray(x)||x.length!==n)throw Error('syntaxe')
}
const arities={fact:1,hyp:2,intro:3,mp:2,pair:3,call:2,slot:1}
function shape(t){
  if(!Array.isArray(t)||typeof t[0]!=='string'||!Object.hasOwn(arities,t[0]))throw Error('opérateur')
  tuple(t,arities[t[0]]+1)
  return t
}
// A et B sont des atomes ou des arbres ['->',A,B], ['*',A,B].
function verify({facts,term,goal,trace},expected=new Map()){
  names(facts.map(f=>f.id))
  const Imp=[],Tensor=[],Axiom=[],Linear=[],Issued=[],Read=[],Log=[]
  const Leaf=[],Assume=[],Intro=[],Binds=[],Apply=[],Pair=[],Expected=[]
  const syntax=new Set()
  function formula(f){
    if(typeof f==='string')return code(symbol(f))
    tuple(f,3)
    if(!['->','*'].includes(f[0]))throw Error('formule')
    const k=code(f)
    if(!syntax.has(k)){
      syntax.add(k)
      const row=[k,formula(f[1]),formula(f[2])]
      if(f[0]==='->')Imp.push(row)
      else Tensor.push(row)
    }
    return k
  }
  const time=trace?timeline(trace.ticks,trace.decision):{Next:[],Cut:[]}
  function tick(t){if(!time.times.has(t))throw Error('date');return t}
  for(const {id,type,linear=false,issued} of facts){
    if(typeof linear!=='boolean')throw Error('ressource')
    Axiom.push([id,formula(type)])
    if(linear)Linear.push([id])
    if(trace)Issued.push([id,tick(issued)])
  }
  if(trace){
    for(const [id,t] of trace.reads)Read.push([symbol(id),tick(t)])
    // L'événement de lecture porte l'arbre complet effectivement présenté.
    for(const [proof,t] of trace.records)Log.push([code(proof),tick(t)])
  }
  const nodes=[],binders=[]
  function visit(t){
    const [op,a,b,c]=shape(t),i=nodes.length
    nodes.push(t)
    for(const f of expected.get(t)??[])Expected.push([i,formula(f)])
    if(op==='fact')Leaf.push([i,symbol(a)])
    else if(op==='hyp')Assume.push([i,symbol(a),formula(b)])
    else if(op==='intro'){
      binders.push(symbol(a));Binds.push([i,a]);Intro.push([i,a,visit(c),formula(b)])
    }else if(op==='mp')Apply.push([i,visit(a),visit(b)])
    else if(op==='pair')Pair.push([i,visit(b),visit(c),formula(a)])
    else throw Error('hors noyau')
    return i
  }
  const root=visit(term)
  names(binders)
  Expected.push([root,formula(goal)])
  const proof=kernel({Axiom,Linear,Imp,Tensor,Expected,Leaf,Assume,Intro,Binds,Apply,Pair,
    Next:time.Next,Cut:time.Cut,Issued,Read,Log,Presented:[[code(term)]],Timed:trace?[[]]:[],Untimed:trace?[]:[[]],Root:[[root]]})
  return {proof,nodes,valid:proof('Verified').length===1}
}
export function replay(spec){return verify(spec)}

// E25-09. Une abréviation a des prémisses typées et un trou par prémisse.
// Les noms locaux sont qualifiés par l'occurrence d'appel, y compris pendant l'imbrication.
function expand(term,library,formals){
  const expected=new Map(),uses=[]
  let serial=0
  function requireType(t,f){
    if(!expected.has(t))expected.set(t,[])
    expected.get(t).push(f)
    return t
  }
  function walk(t,scope,actual){
    const [op,a,b,c]=shape(t)
    if(op==='slot'){
      if(!Number.isSafeInteger(a)||a<0||a>=actual.length)throw Error('trou')
      if(scope===0)uses.push(a)
      return actual[a]
    }
    if(op==='fact'){
      if(scope!==0||formals)throw Error('axiome ajouté')
      return [op,symbol(a)]
    }
    const rec=x=>walk(x,scope,actual)
    if(op==='call'){
      const rule=library.get(symbol(a))
      if(!rule)throw Error('règle absente ou récursive')
      tuple(b,rule.premises.length)
      const args=b.map((arg,i)=>requireType(rec(arg),rule.premises[i]))
      return requireType(walk(rule.body,++serial,args),rule.goal)
    }
    if(op==='hyp'||op==='intro'){
      const h=code([scope,symbol(a)])
      return op==='hyp'?[op,h,b]:[op,h,b,rec(c)]
    }
    return op==='pair'?[op,a,rec(b),rec(c)]:[op,rec(a),rec(b)]
  }
  const slots=(formals??[]).map((_,i)=>['fact',String(i)])
  const base=walk(term,0,slots)
  if(uses.length!==slots.length||new Set(uses).size!==uses.length)throw Error('multiplicité')
  return {base,expected}
}
export function eliminate({rules,facts,term,goal}){
  names(rules.map(x=>x.id))
  const library=new Map()
  for(const rule of rules){
    const {id,premises,body,goal}=rule
    const {base,expected}=expand(body,library,premises)
    const facts=premises.map((type,i)=>({id:String(i),type,linear:true}))
    if(!verify({facts,term:base,goal},expected).valid)throw Error('schéma invalide')
    library.set(id,rule)
  }
  const {base,expected}=expand(term,library)
  const checked=verify({facts,term:base,goal},expected)
  if(!checked.valid)return {valid:false,checked}
  // Relecture publique sans notation dérivée ni contraintes auxiliaires.
  return {base,...replay({facts,term:base,goal})}
}
