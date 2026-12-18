import assert from 'node:assert/strict'
import {seq,rows} from './juge-gi03.mjs'
import {bin,ratio} from './juge-ga01.mjs'
import {information} from './information-ga01.mjs'
const actions=['a','b'],states=['x','y'],signals=['left','right']
const spec={actions,joint:[['x','left','1'],['y','right','1']],
  returns:[['left','0'],['right','0'],['absent','0']],preparation:'0',measurement:'0',
  outcomes:states.flatMap((x,i)=>actions.map((a,j)=>[x,a,bin(i===j?4:0),'0']))}
let invest=0,avoid=0,tie=0
for(const m of seq(16)){
  const prep=m&1,measure=m>>1&1,back=m>>2&1,finish=m>>3&1
  const r=information({...spec,preparation:bin(prep),measurement:bin(measure),
    returns:spec.returns.map(([s])=>[s,bin(s==='right'?back:0)]),
    outcomes:spec.outcomes.map(([x,a,v])=>[x,a,v,bin(a==='b'?finish:0)])})
  rows(r.ctx,'Null',[['absent']])
  rows(r.policy,'Best',[[0,'a'],...(!finish?[[0,'b']]:[]),['left','a'],['right','b']])
  const gain=4-2*(prep+measure)-back-finish
  ratio(r.direct,2,1);ratio(r.adaptive,gain+4,2);ratio(r.value,gain,2)
  rows(r.proof,'Invest',gain>0?[[]]:[])
  rows(r.proof,'Avoid',gain<0?[[]]:[])
  rows(r.proof,'Tie',gain===0?[[]]:[])
  if(gain>0)invest++;else if(gain<0)avoid++;else tie++
}
// Énumérer les quatre politiques possibles au lieu de maximiser par branche.
let noisy=0
for(const w of [[2,1,1,2],[1,1,1,1],[3,1,0,0],[0,0,0,0],[1,2,3,4]]){
  const joint=w.map((n,i)=>[states[i>>1],signals[i&1],bin(n)])
  const r=information({...spec,joint,measurement:'1'})
  const n=w.reduce((x,y)=>x+y)
  if(!n){assert.equal(r.status,'empty');continue}
  const payouts=seq(4).map(policy=>w.reduce((v,p,i)=>v+4*p*Number((policy>>(i&1)&1)===(i>>1)),0))
  const direct=Math.max(payouts[0],payouts[3])
  ratio(r.value,Math.max(...payouts)-direct-n,n)
  noisy++
}
const loss=information({...spec,outcomes:spec.outcomes.map(([x,a])=>[x,a,'-1','1'])})
ratio(loss.direct,-2,1);rows(loss.proof,'Tie',[[]])
assert.throws(()=>information({...spec,outcomes:spec.outcomes.slice(1)}),/loi/)
console.log(JSON.stringify({invest,avoid,tie,noisy}))
