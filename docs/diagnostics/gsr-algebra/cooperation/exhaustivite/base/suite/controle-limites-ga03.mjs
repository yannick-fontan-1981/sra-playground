import assert from 'node:assert/strict'
import {lamp,finiteLamp,diagonal,stage} from './limites-ga03.mjs'
import {machine,valid,triple,branch} from './piles.mjs'
import {seq} from './juge-gi03.mjs'
let prefixes=0,graphs=0
const loop=machine('a',['q'],'q',()=>['q','','a','1'])
const negative=machine('a',['q'],'q',()=>['non','','','0'])
for(const [run,inputs] of [[valid,['','a','Paa','PPaba','PPa']],[triple,['abc','ac','aabbcc']],
  [branch,['a','Pab','PPaba']],[loop,['a']],[negative,['']]]){
  for(const input of inputs){
    const z=lamp(run,input)
    for(const n of [0,1,2,4,10,30]){
      const raw=run(input,n),reduced=z.target(input,n),out=z.prefix(n)
      assert.equal(reduced.out,raw.state==='budget'?'':'1')
      assert.equal(reduced.steps,raw.steps)
      assert.equal(out.status,raw.state==='budget'?'unknown':'reached')
      assert.equal(out.steps,raw.steps)
      prefixes++
    }
  }
}
for(const mask of seq(512)){
  const responses=seq(3).map(x=>[x,'a',seq(3).filter(y=>mask>>(3*x+y)&1)])
  const spec={size:3,start:0,lit:[2],actions:['a'],responses}
  const p=finiteLamp(spec),seen=new Set([0])
  for(const x of seen)for(const y of responses[x][2])seen.add(y)
  assert.equal(p.method,'decider')
  assert.equal(p.status,seen.has(2)?'reached':'unreachable')
  assert.equal(finiteLamp({...spec,responses:responses.slice(1)}).status,'unknown')
  graphs++
}
const at=i=>({run:i===2?negative:loop,input:''})
assert.deepEqual(stage(at,1),[])
assert.deepEqual(stage(at,3),[[2,1]])
const data=(i,j)=>Number((BigInt('0b'+i)*3n+BigInt('0b'+j)**2n+1n)%7n<3n)
const d=diagonal(data)
for(const i of [...seq(64).map(x=>x.toString(2)),'1'+'0'.repeat(128)]){
  const z=d(i)
  assert.equal(z.source,data(i,i));assert.equal(z.bit,1-data(i,i));assert.equal(z.index,i)
}
assert.equal(diagonal(()=>undefined)('1').status,'unknown')
assert.throws(()=>diagonal(()=>2)('0'))
assert.throws(()=>d('01'))
console.log(JSON.stringify({prefixes,graphs,bits:65}))
