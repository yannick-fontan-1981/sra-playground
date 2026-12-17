import assert from 'node:assert/strict'
import {program} from './strates.mjs'
import {range} from './reductions.mjs'
import {compare} from './cardinalites.mjs'

const count=program(compare())
let tests=0
function test(groups){
  const Member=[],Less=[],Ask=[]
  for(const [g,xs] of groups.entries()){
    for(const [i,x] of xs.entries()){
      Member.push(['c',g,x],['c',g,x])
      for(const y of xs.slice(i+1))Less.push(['c',g,x,y])
    }
    for(const h of groups.keys())Ask.push(['c',g,h])
  }
  const result=count({Ask,Member:Member.reverse(),Less:Less.reverse()})
  const expected={Equal:[],More:[],Fewer:[],Rank:[]}
  for(const [c,g,h] of Ask){
    const a=groups[g],b=groups[h]
    expected[a.length===b.length?'Equal':a.length<b.length?'Fewer':'More'].push([c,g,h])
    for(let i=0;i<Math.min(a.length,b.length);i++)expected.Rank.push([c,g,h,a[i],b[i]])
  }
  for(const name of Object.keys(expected))
    assert.deepEqual(result(name).sort(),expected[name].sort())
  tests+=Ask.length
}
// Toutes les paires de sous-ensembles jusqu'à six éléments, recouvrements inclus.
for(const n of range(7)){
  test(range(2**n).map(mask=>{
    const xs=range(n).filter(i=>mask&(1<<i)).map(i=>'u'+(n-i))
    return mask%2?xs.reverse():xs
  }))
}
test([0,1,8,13,21,34].map(n=>range(n).map(i=>'id'+(n-i))))
assert.equal(tests,5497)
// Lire le rang du dernier sur un étalon fini. Zéro et dépassement
// sont distincts. Seule la vérification utilise des longueurs numériques.
const measure=program([...compare(),[
  'Value c g y,Rank c g h x y,Last c g x',
  'Value c g z,Ask c g h,Zero z,!Nonempty c g',
  'Overflow c g,More c g h'
]])
const sample=range(12),Member=[],Less=[],Ask=[]
for(const n of sample){
  const chain=range(n).map(i=>n===8?'barre'+(i+1):'opaque'+(100-i))
  for(const [i,x] of chain.entries()){
    Member.push([0,n,x])
    for(const y of chain.slice(i+1))Less.push([0,n,x,y])
  }
  Ask.push([0,n,8])
}
const read=measure({Ask,Member,Less,Zero:[['origine']]})
assert.deepEqual(read('Value').sort(),range(9).map(n=>[0,n,n?'barre'+n:'origine']).sort())
assert.deepEqual(read('Overflow').sort(),[9,10,11].map(n=>[0,n]).sort())
console.log({tests,readings:sample.length})
