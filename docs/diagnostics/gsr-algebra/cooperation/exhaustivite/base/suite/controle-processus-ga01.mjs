import assert from 'node:assert/strict'
import {aggregate,residual,race,encounters} from './processus-ga01.mjs'
import {seq,rows} from './juge-gi03.mjs'
import {ratio,bin} from './juge-ga01.mjs'

let exact=0
const states=['a','b','c'],blocks=['X','X','Y']
for(const i of seq(7))for(const j of seq(7)){
  const w=[i+1,j+1,4].map(m=>seq(3).map(k=>m>>k&1)),total=row=>row.reduce((s,x)=>s+x)
  const ok=w[0][2]*total(w[1])===w[1][2]*total(w[0])
  const r=aggregate({states,blocks,weights:w.map(row=>row.map(bin))})
  rows(r.proof,'Exact',ok?[[]]:[])
  assert.equal(r.proof('Witness').length,ok?0:2)
  assert.equal(r.quotient.length,ok?4:0)
  if(ok){
    exact++
    for(const [a,b,p] of r.quotient){
      const v=w[a==='X'?0:2]
      ratio(p,b==='X'?v[0]+v[1]:v[2],total(v))
    }
  }
}
const mismatch=aggregate({states,blocks,weights:[[4,0,1],[1,0,4],[0,0,1]].map(v=>v.map(bin))})
rows(mismatch.proof,'Witness',[['b','a','X'],['b','a','Y']])
assert.throws(()=>aggregate({states:['x'],blocks:['X'],weights:[['0']]}),/vide/)
for(const age of seq(5))for(const delay of seq(6)){
  const u=residual({law:'uniform',parameter:4,age,delay})
  const e=residual({law:'exponential',parameter:2,age,delay})
  ratio(e.survival.exp,-2*delay,1);assert(e.memoryless)
  assert(!u.memoryless)
  if(age===4)assert.equal(u.status,'impossible')
  else{
    ratio(u.survival,Math.max(0,4-age-delay),4-age)
    ratio(u.fresh,Math.max(0,4-delay),4)
    assert.equal(u.order,age&&delay&&delay<4?'Less':'Equal')
  }
}
const clocks=['x','y']
const simple=race({clocks,shocks:[[['x'],2],[['y'],3]]})
ratio(simple.mean,1,5);ratio(simple.law[0][1],2,5);ratio(simple.law[1][1],3,5)
const shared=race({clocks,shocks:[[clocks,2],[['y'],1]]})
ratio(shared.mean,1,3);ratio(shared.law[0][1],2,3)
assert.equal(race({clocks}).status,'underdetermined')
assert.throws(()=>race({clocks,shocks:[[clocks,0]]}),/taux/)
const domain=['p','q'],relation=domain.map(x=>[x,x]),axis=a=>[['p',bin(a)],['q',bin(4-a)]]
let pairs=0
for(const a of seq(5))for(const b of seq(5)){
  const r=encounters({domain,left:axis(a),right:axis(b),relation})
  const {proof,ids,laws}=r.family
  for(const [key,n] of [['Min',Math.abs(4-a-b)],['Max',4-Math.abs(a-b)]]){
    assert(r.proof(key).length)
    for(const [i] of r.proof(key)){
      ratio(r.probabilities[i],n,4)
      const {weights,total}=laws[i]
      const read=s=>BigInt('0b'+s)
      const points=ids.map(h=>Object.fromEntries(proof('Value').filter(([g])=>g===h).map(([,x,y])=>[x,y])))
      const mass=f=>points.reduce((s,x,k)=>s+(f(x)?read(weights[k]):0n),0n)
      for(const [f,t] of [[v=>v.x==='p',a],[v=>v.y==='p',b],[v=>v.x===v.y,n]])
        assert.equal(4n*mass(f),BigInt(t)*read(total))
    }
  }
  pairs++
}
assert.equal(encounters({domain,left:axis(2),right:axis(2),relation},1).status,'interrupted')
const asymmetric=encounters({domain,left:axis(1),right:axis(3),relation:[['q','p']]})
for(const [key,n] of [['Min',2],['Max',3]])for(const [i] of asymmetric.proof(key))
  ratio(asymmetric.probabilities[i],n,4)
const half=residual({law:'uniform',parameter:2,age:['1','10'],delay:['1','10']})
ratio(half.survival,2,3)
const scaled=race({clocks,shocks:[[['x'],['1','10']],[['y'],['1','11']]]})
ratio(scaled.mean,6,5);ratio(scaled.law[0][1],3,5)
console.log(JSON.stringify({chains:49,exact,ages:30,races:2,pairs}))
