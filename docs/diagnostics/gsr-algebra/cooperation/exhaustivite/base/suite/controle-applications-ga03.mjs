import assert from 'node:assert/strict'
import {pullback,adjunction,lists,homomorphism} from './applications-ga03.mjs'
import {seq,rows} from './juge-gi03.mjs'
const X=['a','b'],Y=['p','q'],Z=['0','1'],T=['t','s']
const maps=ys=>ys.flatMap(x=>ys.map(y=>[x,y]))
const sets=xs=>[[],[xs[0]],[xs[1]],xs]
let cones=0,subsets=0,squares=0,graphs=0
for(const F of maps(Z))for(const G of maps(Z)){
  const pairs=X.flatMap((x,i)=>Y.flatMap((y,j)=>F[i]===G[j]?[[x,y]]:[]))
  for(const U of maps(X))for(const V of maps(Y)){
    const p=pullback({X,Y,Z,T,F,G,U,V})
    rows(p,'Pair',pairs)
    const valid=maps(pairs).filter(f=>f.every(([x,y],i)=>x===U[i]&&y===V[i]))
    rows(p,'Unique',valid.length===1?[[]]:[])
    rows(p,'Factor',valid.length?valid[0].map((pair,i)=>[T[i],...pair]):[])
    const universal=pairs.every(([x,y])=>T.filter((_,i)=>U[i]===x&&V[i]===y).length===1)
    rows(p,'UniversalCone',valid.length&&universal?[[]]:[])
    cones++
  }
}
rows(pullback({X:[],Y:[],Z:[],F:[],G:[]}), 'UniversalCone',[[]])
for(const F of maps(Y)){
  const f=x=>F[X.indexOf(x)]
  for(const A of sets(X))for(const B of sets(Y)){
    const p=adjunction({X,Y,F,A,B})
    const expected=A.every(x=>B.includes(f(x)))?[[]]:[]
    rows(p,'Left',expected);rows(p,'Right',expected)
    const closure=X.filter(x=>A.map(f).includes(f(x)))
    rows(p,'Closure',closure.map(x=>[x]));rows(p,'Strict',closure.length>A.length?[[]]:[])
    subsets++
  }
  for(const input of [[],...maps(X),['a','b','a']]){
    const indices=input.length?[0,0,input.length-1]:[]
    for(const ix of [undefined,indices]){
      const p=lists({X,Y,F,input,indices:ix})
      const expected=(ix?ix.map(i=>input[i]):input.slice().reverse()).map((x,i)=>[i,f(x)])
      rows(p,'ThenReindex',expected);rows(p,'ThenMap',expected)
      rows(p,'SortNatural',F[0]<=F[1]?[[]]:[])
      squares++
    }
  }
}
const edges=(xs,m)=>maps(xs).flatMap(([x,y],i)=>m>>i&1?[[x,'e',y]]:[])
const queries=[[],[X]].map(distinct=>({variables:X,atoms:[['a','e','b']],distinct}))
for(const F of maps(Y))for(const i of seq(16))for(const j of seq(16)){
  const source=edges(X,i),target=edges(Y,j)
  const ok=source.every(([a,,b])=>target.some(([x,,y])=>F[X.indexOf(a)]===x&&F[X.indexOf(b)]===y))
  const {proof,branches}=homomorphism({X,Y,F,source,target,queries})
  rows(proof,'Hom',ok?[[]]:[])
  assert.equal(branches[0]('Preserved').length,ok?source.length:0)
  const different=source.filter(([a,,b])=>a!==b)
  assert.equal(branches[1]('Lost').length,F[0]===F[1]?different.length:0)
  assert.equal(branches[1]('Preserved').length,ok&&F[0]!==F[1]?different.length:0)
  graphs++
}
assert.equal(homomorphism({X,Y,F:Y,source:[],target:[],queries},1).status,'interrupted')
assert.throws(()=>lists({X,Y,F:Y,input:X,indices:[2]}))
console.log(JSON.stringify({cones,subsets,squares,graphs}))
