import assert from 'node:assert/strict'
import {seq} from './juge-gi03.mjs'
import {ratio,bin} from './juge-ga01.mjs'
import {couple} from './marginales-ga01.mjs'
const domain=['0','1'],variables=['x','y','z']
const opp=(a,b)=>({scope:[a,b],rows:[[['0','1'],'1'],[['1','0'],'1']]})
const specs={variables,domain,marginals:[opp('x','y'),opp('y','z'),opp('z','x')]}
const odd=couple(specs)
assert.equal(odd.status,'impossible');assert.equal(odd.reason,'support')
assert.equal(odd.proof('Counter').length,12)
assert.equal(couple(specs,7).status,'interrupted')
const even=couple({...specs,marginals:specs.marginals.slice(0,2)})
assert.equal(even.ids.length,2)
for(const row of even.laws)for(const v of row.weights)ratio([v,row.total],1,2)
const axis=(x,n,d)=>({scope:[x],rows:[[['0'],bin(n)],[['1'],bin(d-n)]]})
let tables=0,witnesses=0
for(const a of seq(3))for(const b of seq(4)){
  const r=couple({variables:['x','y'],domain,marginals:[axis('x',a,2),axis('y',b,3)]})
  assert.equal(r.status,'complete')
  for(const {weights,total} of r.laws){
    const values=r.proof('Value')
    for(const [x,n,d] of [['x',a,2],['y',b,3]]){
      const mass=r.ids.reduce((s,h,i)=>s+(values.some(([k,y,v])=>h===k&&x===y&&v==='0')?BigInt('0b'+weights[i]):0n),0n)
      assert.equal(mass*BigInt(d),BigInt(n)*BigInt('0b'+total))
    }
    witnesses++
  }
  tables++
}
// Même support. La compatibilité ne se réduit pas à l'existence de mondes.
const conflict=couple({variables:['x'],domain,marginals:[axis('x',1,2),axis('x',1,3)]})
assert.equal(conflict.reason,'mass')
assert.equal(conflict.trace.at(-1).proof('Obstruction').length,1)
const many=couple({variables,domain,marginals:[axis('x',1,2)]},8)
assert.equal(many.status,'interrupted')
console.log(JSON.stringify({tables,witnesses,obstructions:2}))
