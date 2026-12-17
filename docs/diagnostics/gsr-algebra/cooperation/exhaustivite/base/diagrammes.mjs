// B4. Construire une phrase caractéristique par classe d'isomorphisme
// et comparer son interprétation avec un étiquetage canonique indépendant.
import assert from 'node:assert/strict'
import {atom,eq,not,and,or,all,some,model} from './noyau.mjs'
const range=n=>Array.from({length:n},(_,i)=>i)
function permutations(xs) {
  if (!xs.length) return [[]]
  return xs.flatMap(x=>permutations(xs.filter(y=>x!==y)).map(t=>[x,...t]))
}
function graph(n,mask) {
  const D=range(n)
  const rows=D.flatMap(i=>D.filter(j=>mask & (1<<(n*i+j))).map(j=>[i,j]))
  const codes=permutations(D).map(p=>rows.reduce((s,[a,b])=>s+(1<<(n*p[a]+p[b])),0))
  return {n,mask,D,rows,key:n+'-'+Math.min(...codes)}
}
function diagram({D,rows}) {
  const vars=D.map(i=>Symbol(String(i)))
  const y=Symbol()
  const distinct=vars.flatMap((a,i)=>vars.slice(i+1).map(b=>not(eq(a,b))))
  const exhaustive=all(y,vars.map(a=>eq(a,y)).reduce(or))
  const atoms=D.flatMap(i=>D.map(j=>{
    const edge=atom('edge',vars[i],vars[j])
    return rows.some(([a,b])=>a===i && b===j) ? edge : not(edge)
  }))
  // Court-circuiter dès que deux témoins sont identiques, avant les contrôles d'arêtes.
  const body=[...distinct,...atoms,exhaustive].reduce(and)
  return vars.reduceRight((f,x)=>some(x,f),body)
}
export function checkDiagrams() {
  const graphs=[1,2,3].flatMap(n=>range(2**(n*n)).map(mask=>graph(n,mask)))
  const representatives=new Map()
  for (const g of graphs) if (!representatives.has(g.key)) representatives.set(g.key,g)
  const sentences=[...representatives.values()].map(g=>[g.key,diagram(g)])
  const orbits=[1,2,3].map(n=>[...representatives.values()].filter(g=>g.n===n).length)
  assert.deepEqual(orbits,[2,10,104])
  let checks=0
  for (const g of graphs) {
    const evaluate=model(g.D,{edge:{arity:2,rows:g.rows}})
    let recognized=0
    for (const [key,formula] of sentences) {
      const yes=evaluate(formula)
      assert.equal(yes,key===g.key,g.n+'/'+g.mask+' → '+key)
      recognized+=Number(yes)
      checks++
    }
    assert.equal(recognized,1)
  }
  return {graphs:graphs.length,orbits,sentences:sentences.length,checks}
}
if (process.argv.includes('--diagrammes')) console.log(checkDiagrams())
