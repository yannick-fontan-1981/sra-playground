import assert from 'node:assert/strict'
import {maximal,reachable,zeno,hybrid} from './trajectoires-ga02.mjs'
import {ratio,bin} from './juge-ga01.mjs'

let horizons=0,boxes=0,accumulations=0
for(const initial of [-1,0,1])for(const coefficient of [-1,0,1])for(const time of [-2,-1,0,1,2]){
  const z=maximal({initial,coefficient,time,power:2})
  const k=coefficient*initial
  if(k)ratio(z.interval[k>0?1:0],1,k)
  if(time*k>=1)assert.equal(z.status,'outside')
  else ratio(z.value,initial,1-time*k)
  horizons++
}
const cubic=maximal({initial:1,center:2,power:3,coefficient:1,time:['1','100']})
ratio(cubic.interval[1],1,2);ratio(cubic.formula.radicand,1,2)
ratio(cubic.formula.amplitude,-1,1);assert.equal(cubic.formula.degree,2)
assert.throws(()=>maximal({initial:0,power:1,coefficient:1,time:1}))
for(const duration of [0,1,2])for(let i=-5;i<=5;i++){
  const z=reachable({initial:[0],target:[[bin(i),'10']],segments:[{duration,lower:[-1],upper:[1]}]})
  ratio(z.lower[0],-duration,1);ratio(z.upper[0],duration,1)
  if(Math.abs(i)>2*duration)assert.equal(z.status,'outside')
  else if(duration)ratio(z.controls[0][0],i,2*duration)
  else assert.equal(z.status,'reachable')
  boxes++
}
const segments=[{duration:1,lower:[1,-1],upper:[1,3]},{duration:2,lower:[0,1],upper:[2,1]}]
const z=reachable({initial:[0,0],segments,target:[2,4]})
ratio(z.slices[1].time,3,1)
for(const [i,row] of z.controls.entries()){
  ratio(row[0],1,i?2:1);ratio(row[1],i?1:2,1)
}
assert.equal(reachable({initial:[1],target:[1],segments:[]}).status,'reachable')
assert.throws(()=>reachable({initial:[0],target:[0],segments:[{duration:1,lower:[2],upper:[1]}]}))
const geo={block:[['1','10']],ratio:['1','10'],time:1,cycles:2}
for(let cycles=0;cycles<7;cycles++){
  const z=zeno({...geo,cycles})
  assert.equal(z.status,'blocked');ratio(z.limit,1,1)
  ratio(z.elapsed,2**cycles-1,2**cycles);ratio(z.remaining,1,2**cycles)
  accumulations++
}
assert.equal(zeno({...geo,time:2}).status,'blocked')
ratio(zeno({...geo,time:2,continuation:{hold:7}}).value,7,1)
assert.equal(zeno({...geo,time:0}).status,'before')
for(const q of [1,2]){
  const z=zeno({...geo,block:[1,2],ratio:q})
  assert.equal(z.status,'divergent');ratio(z.elapsed,3*(1+q),1)
}
assert.throws(()=>zeno({...geo,block:[0]}))
const guard={normal:[1],bound:1,to:'b',direction:1}
const world={initial:[0],start:'a',horizon:2,modes:[
  {id:'a',velocity:[2],guards:[{...guard,bound:3},guard]},
  {id:'b',velocity:[-1],guards:[{...guard,bound:0,direction:-1,to:'c'}]},
  {id:'c',velocity:[0]}]}
const r=hybrid(world)
assert.equal(r.mode,'c');ratio(r.events[0].time,1,2);ratio(r.events[1].time,3,2)
ratio(r.state[0],0,1);assert.equal(hybrid(world,1).status,'interrupted')
const test=guards=>({...world,modes:[{id:'a',velocity:[2],guards},world.modes[1],world.modes[2]]})
const tie=hybrid(test([guard,{...guard,to:'c'}]))
assert.equal(tie.status,'simultaneous');assert.deepEqual(tie.guards.sort(),[0,1])
const repeat=hybrid(test([{...guard,to:'a',reset:{matrix:[[-1]],offset:[1]}}]))
assert.equal(repeat.events.length,4);ratio(repeat.state[0],0,1)
assert.equal(hybrid(test([{...guard,direction:-1},{...guard,bound:0},{...guard,bound:5}])).events.length,0)
const plane=hybrid({initial:[1,0],horizon:1,start:'m',modes:[{id:'m',velocity:[1,2],
  guards:[{normal:[1,1],bound:2,to:'m'}]}]})
ratio(plane.events[0].time,1,3);ratio(plane.state[1],2,1)
console.log(JSON.stringify({horizons,boxes,accumulations,hybridRuns:6}))
