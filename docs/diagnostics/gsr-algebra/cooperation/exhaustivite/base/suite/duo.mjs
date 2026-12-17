// B22. La règle D(x,x) ← U(x) duplique une valeur en conclusion.
// Arêtes, règles et données utilisent des espaces de noms distincts.
import assert from 'node:assert/strict'
import {disjoint,replay} from './generateurs.mjs'
import {saturate,range} from './reductions.mjs'
const cache=new Map()
export function coupled(n){
  if(cache.has(n))return cache.get(n)
  const D=range(n),absent=disjoint(n)
  const base=D.map(i=>'u'+i)
  const rules=D.map(i=>['d'+i+','+i,'u'+i])
  const out=saturate(base,rules)
  const eq=D.map(i=>D.map(j=>out.has('d'+i+','+j)))
  for(const x of D)for(const y of D)assert.equal(eq[x][y],x===y)
  cache.set(n,{D,eq,absent})
  return cache.get(n)
}
const outputs=replay(coupled)
let graphs=0,negative=0
for(const n of [1,2,3]){
  const {D,eq,absent}=coupled(n)
  const pairs=D.flatMap(x=>D.map(y=>[x,y]))
  const rules=pairs.flatMap(([x,y])=>[
    ['p'+x+y,'e'+x+y],...D.map(z=>['p'+x+z,'p'+x+y,'e'+y+z])])
  for(const mask of range(2**(n*n))){
    const edges=pairs.filter((_,i)=>mask&(1<<i))
    const out=saturate(edges.map(([x,y])=>'e'+x+y),rules)
    for(const s of D){
      const reached=new Set([s])
      for(const v of reached)for(const [i,j] of edges)if(i===v)reached.add(j)
      for(const t of D){
        const p=Number(out.has('p'+s+t)),d=Number(eq[s][t])
        // Ni même sommet ni chemin. Le test de disjonction est réalisé
        // par trois appels au second composant E15-13 sur prédicats constants.
        const full=(1<<n)-1
        const N=(x,y)=>Number(absent[x*full][y*full])
        const or=N(N(p,p),N(d,d))
        assert.equal(N(or,or),Number(!reached.has(t)))
        negative++
      }
    }
    graphs++
  }
}
assert.equal(graphs,530)
console.log({graphs,negative,outputs})
