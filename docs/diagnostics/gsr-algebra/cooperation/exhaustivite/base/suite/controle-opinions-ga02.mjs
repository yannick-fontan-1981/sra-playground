import assert from 'node:assert/strict'
import {opinions} from './opinions-ga02.mjs'
import {seq,rows} from './juge-gi03.mjs'
import {ratio} from './juge-ga01.mjs'
const solve=(initial,radius,budget)=>opinions({agents:initial.map((_,i)=>String(i)),initial,radius},budget)
const input=[0,['1','1010'],1]
const r=solve(input,['1','101'])
ratio(r.values[0],1,20);ratio(r.values[1],1,20);ratio(r.values[2],1,1)
rows(r.proof,'Consensus',[])
for(const v of solve(input,1).values)ratio(v,11,30)
const path=solve([0,1,2,3],1)
assert.equal(path.trace.length,6)
assert.notEqual(path.trace[0].proof('Near').length,path.proof('Near').length)
for(const v of path.values)ratio(v,3,2)
assert.equal(solve([0,1,2,3],1,2).status,'interrupted')
let steps=0
for(const k of seq(27)){
  const x=seq(3).map(i=>Math.floor(k/3**i)%3-1)
  const result=solve(x,1)
  assert.equal(result.status,'complete')
  let v=x
  for(const {proof,values} of result.trace){
    const near=[]
    const next=v.map((a,i)=>{
      const group=v.filter((b,j)=>{
        if(Math.abs(a-b)>1+1e-12)return false
        near.push([String(i),String(j)])
        return true
      })
      return group.reduce((s,t)=>s+t,0)/group.length
    })
    rows(proof,'Near',near)
    values.forEach(([n,d],i)=>assert(Math.abs(parseInt(n,2)/parseInt(d,2)-v[i])<1e-10))
    v=next;steps++
  }
  assert.equal(!!result.proof('Consensus').length,Math.max(...v)-Math.min(...v)<1e-10)
}
assert.throws(()=>solve([0],-1),/domaine/)
console.log(JSON.stringify({populations:27,steps,path:path.trace.length}))
