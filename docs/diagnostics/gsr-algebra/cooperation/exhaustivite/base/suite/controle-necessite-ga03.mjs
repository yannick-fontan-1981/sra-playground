// B235. Trois retraits à codage constant. Les preuves paramétriques figurent dans B235.md.
import assert from 'node:assert/strict'
import {reductions} from './reseaux-ga03.mjs'
import {normalize} from './mots-ga03.mjs'
import {seq,rows} from './juge-gi03.mjs'

const ids=['a','b','c','d']
const chain=reductions(ids,[['a','b'],['b','c']])
const broken=reductions(ids,[['a','b'],['d','c']])
assert(chain('Star').some(([x,y])=>x==='a'&&y==='c'))
assert(!broken('Star').some(([x,y])=>x==='a'&&y==='c'))
rows(reductions(ids,[['a','b']]),'Confluence',[[]])
rows(reductions(ids,[['a','b'],['a','c']]),'Confluence',[])
const counts=[]
for(const n of seq(5)){
  const z=normalize({states:['s'],labels:[0],alphabet:['a','b','c','#'],delta:[['s','s','s','s']],
    rules:[[['a','a'],['b']],[['a','a'],['c']]],word:Array(n).fill(['a','a','#']).flat()})
  assert.equal(z.status,'complete')
  const expected=seq(2**n).map(i=>seq(n).map(j=>i>>j&1?'b#':'c#').join(''))
  assert.deepEqual(z.normal.map(w=>w.join('')).sort(),expected.sort())
  counts.push(z.normal.length)
}
console.log(JSON.stringify({counts,reachabilityPair:true,confluencePair:true}))
