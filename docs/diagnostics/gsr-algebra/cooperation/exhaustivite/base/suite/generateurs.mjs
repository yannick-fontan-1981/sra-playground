// B20. Interpréter le noyau avec deux sorties du catalogue B11.
// Construire les tables des deux opérations une seule fois par taille.
import assert from 'node:assert/strict'
import {model} from '../noyau.mjs'
import {witnesses,normalized,queries,derived} from './retraits.mjs'
const range=n=>Array.from({length:n},(_,i)=>i)
const libraries=new Map(),negations=new Map()
export function disjoint(n){
  if(negations.has(n))return negations.get(n)
  const D=range(n)
  const unary=m=>({arity:1,rows:D.filter(i=>m&(1<<i)).map(i=>[i])})
  const sets=range(2**n)
  const absent=sets.map(p=>sets.map(q=>{
    const run=model(D,{Haut:unary(p),Danger:unary(q)})
    return run(queries['E15-13'][1])
  }))
  for(const p of sets)for(const q of sets)assert.equal(absent[p][q],!(p&q))
  negations.set(n,absent)
  return absent
}
export function library(n){
  if(libraries.has(n))return libraries.get(n)
  const D=range(n),full={arity:2,rows:D.flatMap(i=>D.map(j=>[i,j]))}
  const identity=model(D,{R:full,S:full})
  const eq=D.map(u=>D.map(v=>identity(queries.E01[0],new Map(Object.entries({x:u,u,v,z:v})))))
  const absent=disjoint(n)
  for(const i of D)for(const j of D)assert.equal(eq[i][j],i===j)

  const lib={D,eq,absent}
  libraries.set(n,lib)
  return lib
}

export function execute(p,env,lib,read){
  if(p.tag==='R')return read(p.name,p.args.map(x=>env.get(x)))
  if(p.tag==='=')return lib.eq[env.get(p.args[0])][env.get(p.args[1])]
  assert.equal(p.tag,'B')
  function project(formula){
    if(typeof p.x==='symbol')return execute(formula,env,lib,read)?2**lib.D.length-1:0
    const local=new Map(env)
    let m=0
    for(const x of lib.D)if(execute(formula,local.set(p.x,x),lib,read))m|=1<<x
    return m
  }
  const first=project(p.p)
  return lib.absent[first][p.p===p.q?first:project(p.q)]
}

function equalities(p,bound=new Set(),seen=new Set()){
  if(seen.has(p))return []
  seen.add(p)
  if(p.tag==='R')return []
  if(p.tag==='=')return [p.args.filter(x=>!bound.has(x)).length]
  const next=new Set(bound).add(p.x)
  return [...equalities(p.p,next,seen),...equalities(p.q,next,seen)]
}
const withIdentity=Object.keys(queries).filter(k=>queries[k].some(q=>equalities(q).length))
assert.deepEqual(withIdentity,['E01','Q01','E6-04'])
assert.deepEqual(queries['E6-04'].flatMap(q=>equalities(q)),[0])
export function replay(getLib){
let outputs=0
for(const [cases,programs] of [[witnesses,queries],[normalized,derived]]){
  for(const {key,env,left,right,a,b} of cases){
    const n=key==='I04'?3:2
    for(const [data,want] of [[left,a],[right,b]]){
      const read=(name,args)=>{
        assert(Object.hasOwn(data,name))
        return Boolean(data[name]&(1<<args.reduce((i,j)=>i*n+j,0)))
      }
      const answer=programs[key].map(p=>Number(execute(p,new Map(Object.entries(env)),getLib(n),read))).join('')
      assert.equal(answer,want,key)
      outputs+=answer.length
    }
  }
}
assert.equal(outputs,420)
return outputs
}
console.log({withIdentity,outputs:replay(library)})
