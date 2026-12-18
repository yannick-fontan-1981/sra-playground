import assert from 'node:assert/strict'
import {rows,seq} from './juge-gi03.mjs'
import {repeat,explore} from './experiences-ga11.mjs'

function channel(read){
  return {session:'unit',start:'s',mode:'live',send:q=>({...q,executed:q.action,reading:read(q)})}
}
const spec={probe:'try',low:['10','1'],high:['1','10'],A:'100',B:'100',limit:4}
let high=0,low=0,open=0,falseHigh=0,falseLow=0
for(const m of seq(16)){
  const bits=seq(4).map(i=>m>>i&1)
  const run=repeat(channel(q=>{assert(q.reset);return bits[q.index-1]}),spec)
  let diff=0,i=0
  while(i<4&&Math.abs(diff)<2)diff+=2*bits[i++]-1
  assert.equal(run.log.length,i)
  rows(run.proof,'High',diff===2?[[]]:[])
  rows(run.proof,'Low',diff===-2?[[]]:[])
  const ones=bits.reduce((x,y)=>x+y)
  if(diff===2){high++;falseHigh+=2**(4-ones)}
  else if(diff===-2){low++;falseLow+=2**ones}
  else {open++;assert.equal(run.status,'budget')}
}
assert(falseHigh*4<=81&&falseLow*4<=81)
assert.throws(()=>repeat(channel(()=>1),{...spec,A:'1'}),/bornes/)
const invalid=repeat(channel(()=>2),spec)
rows(invalid.proof,'Invalid',[[]]);rows(invalid.proof,'High',[])
const asymmetric=repeat(channel(()=>1),{...spec,low:['11','1'],high:['1','11'],A:'11'})
assert.equal(asymmetric.log.length,1);rows(asymmetric.proof,'High',[[]])
const policy={methods:['a','b'],favorites:['a','b'],bonus:1,limit:4}
const val=w=>parseInt(w,2)
let paths=0,unseen=0
for(const m of seq(16)){
  const totals=[0,0]
  for(const u of seq(3))for(const v of seq(3)){
    const chosen=[u===2?0:u,v===2?1:v]
    const result=(i,a)=>m>>(2*i+a)&1
    const r=explore(channel(q=>{
      const i=Math.floor((q.index-1)/2)
      if(q.index%2){assert.equal(q.action,'@draw');assert.deepEqual(q.payload,[0,1,2]);return [u,v][i]}
      assert.equal(q.action,policy.methods[chosen[i]])
      return result(i,chosen[i])
    }),policy)
    rows(r.proof,'Complete',[[]])
    unseen+=r.proof('Unseen').length
    assert.equal(r.propensities.length,2)
    for(const [j,a,num,den] of r.propensities){
      const i=(j-1)/2
      assert.equal(a,policy.methods[chosen[i]])
      assert.equal(3*val(num),val(den)*(i===chosen[i]?2:1))
    }
    for(const a of seq(2)){
      const [,n,d]=r.estimates.find(([x])=>x===policy.methods[a])
      const expected=chosen.reduce((s,b,i)=>s+(b===a?result(i,a)*(i===a?3:6):0),0)
      assert.equal(4*val(n),expected*val(d))
      totals[a]+=4*val(n)/val(d)
    }
    paths++
  }
  for(const a of seq(2))assert.equal(totals[a],18*((m>>a&1)+(m>>(a+2)&1)))
}
const short=explore(channel(()=>0),{...policy,limit:3})
assert.equal(short.status,'budget');assert.deepEqual(short.estimates,[])
for(const f of [()=>3,q=>q.index%2?0:3]){
  const bad=explore(channel(f),policy)
  rows(bad.proof,'Invalid',[[]]);assert.deepEqual(bad.estimates,[])
}
console.log(JSON.stringify({high,low,open,falseHigh,falseLow,denominator:81,paths,unseen}))
