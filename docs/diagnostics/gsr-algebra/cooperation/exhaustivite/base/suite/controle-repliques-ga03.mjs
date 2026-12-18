import assert from 'node:assert/strict'
import {rows,seq} from './juge-gi03.mjs'
import {reconfigure,replicas} from './repliques-ga03.mjs'
const old=['a','b','c'],next=['c','d','e']
const commits=[{id:'z',acks:old},{id:'w',acks:['a','c']}]
const spec={old,next,commits}
const members=(xs,mask)=>xs.filter((_,j)=>mask>>j&1)
let transitions=0
for(const i of seq(8))for(const j of seq(8)){
  const fenced=members(old,i),installed=next.map(x=>[x,members(next,j).includes(x)?'w':'z'])
  const {proof,a,b}=reconfigure({...spec,fenced,installed})
  assert.equal(proof('Joint').length,16)
  assert.equal(proof('Disjoint').length,7)
  for(const [u,v] of proof('Disjoint')){
    const set=a('Member').filter(([k])=>k===u).map(([,x])=>x)
    assert(!b('Member').some(([k,x])=>k===v&&set.includes(x)))
  }
  assert.equal(proof('Switch').length>0,fenced.length>=2&&members(next,j).length>=2)
  transitions++
}
const cut={...spec,fenced:old,installed:next.map(x=>[x,'w'])}
assert.equal(reconfigure(cut,1).status,'interrupted')
rows(reconfigure({...cut,commits:[commits[0],{id:'w',acks:['a']}]}).proof,'Switch',[])
rows(reconfigure({...cut,next:old,installed:[]}).proof,'DirectIntersection',[[]])
const states=['0','1','2','3']
const table=(xs,fn)=>xs.flatMap(x=>xs.map(y=>[x,y,String(fn(+x,+y))]))
const join=table(states,(x,y)=>x|y),events=['0','2','1','2']
const copies=['p','q'],received=copies.flatMap(x=>events.map((_,i)=>[x,i]))
const run={states,merge:join,replicas:copies,events,received,updates:[['0','1'],['2','3']]}
rows(replicas(run),'Converged',[['3']])
rows(replicas({...run,received:received.slice(1)}),'Converged',[])
rows(replicas({...run,updates:[['1','0']]}),'Conditional',[])
const average=replicas({states:['0','1','2','3','4'],merge:table(['0','1','2','3','4'],(a,b)=>(a+b)/2)
  .filter(([,,z])=>Number.isInteger(+z))})
assert(average('Assoc').some(r=>r.join()==='0,0,4,2,1'))
rows(average,'Semilattice',[])
for(const m of seq(16)){
  const states=['0','1'],op=(x,y)=>m>>(x*2+y)&1
  const merge=table(states,op)
  const ok=seq(2).every(x=>op(x,x)===x&&seq(2).every(y=>op(x,y)===op(y,x)&&
    seq(2).every(z=>op(op(x,y),z)===op(x,op(y,z)))))
  rows(replicas({states,merge}),'Semilattice',ok?[[]]:[])
}
console.log(JSON.stringify({transitions,binaryLaws:16,disjoint:7}))
