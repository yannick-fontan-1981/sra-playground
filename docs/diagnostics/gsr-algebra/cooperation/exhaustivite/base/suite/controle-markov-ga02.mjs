import assert from 'node:assert/strict'
import {longRun,passage} from './markov-ga02.mjs'
import {ratio,bin} from './juge-ga01.mjs'
import {seq,rows} from './juge-gi03.mjs'

const states=['a','b'],words=m=>m.map(v=>v.map(bin))
let runs=0,hits=0
for(const a of seq(3))for(const b of seq(3)){
  const weights=words([[2-a,a],[b,2-b]])
  for(const p of seq(3)){
    const r=longRun({states,weights,initial:[bin(p),bin(2-p)]})
    const stationary=p*a===(2-p)*b,converges=stationary||a!==2||b!==2
    rows(r.proof,'Stationary',stationary?[[]]:[])
    assert.equal(!!r.limit,converges)
    assert.equal(r.components.length,a+b?1:2)
    ratio(r.average[0],a+b?b:p,a+b||2)
    ratio(r.average[1],a+b?a:2-p,a+b||2)
    for(const {members,mass,law} of r.components){
      if(!a&&!b){
        const first=members[0]==='a'
        ratio(mass,first?p:2-p,2);ratio(law[0],+first,1)
      }else ratio(mass,1,1)
    }
    runs++
  }
  const q=passage({states,weights,start:'a',goals:['b'],horizon:3})
  ratio(q.eventual,+!!a,1)
  q.first.forEach((v,i)=>ratio(v,i?a*(2-a)**(i-1):0,2**i))
  ratio(q.byHorizon,8-(2-a)**3,8)
  assert.equal(q.bounded,a===2)
  if(a)ratio(q.mean,2,a)
  else assert.equal(q.mean,'infinite')
  hits++
}
const three=['s',...states]
const phase=entry=>longRun({states:three,initial:['1','0','0'],weights:words([entry,[0,0,1],[0,1,0]])})
assert(phase([0,1,1]).limit)
assert.equal(phase([1,1,0]).limit,null)
const cycle=longRun({states:three,initial:['1','0','0'],weights:words([[0,1,0],[0,0,1],[1,0,0]])})
assert.equal(cycle.limit,null)
for(const p of cycle.average)ratio(p,1,3)
const fork=passage({states:three,start:'s',goals:['b'],horizon:2,weights:words([[1,1,2],[0,1,0],[1,0,0]])})
ratio(fork.eventual,2,3);ratio(fork.byHorizon,10,16);assert.equal(fork.mean,'infinite')
const chain=passage({states:three,start:'s',goals:['b'],horizon:2,weights:words([[0,1,0],[1,0,1],[0,0,1]])})
ratio(chain.mean,4,1);ratio(chain.first[2],1,2)
const spec={states,start:'a',goals:['b'],weights:words([[3,1],[1,0]]),horizon:2}
const example=passage(spec)
ratio(example.byHorizon,7,16);ratio(example.mean,4,1);assert(!example.bounded)
const ready=passage({...spec,start:'b'})
ratio(ready.first[0],1,1);ratio(ready.mean,0,1);assert(ready.bounded)
// Une seule politique possible, même quand les transitions sont aléatoires.
ratio(passage(spec,1).mean,4,1)
ratio(longRun({...spec,initial:['1','0']},1).limit[0],4,5)
console.log(JSON.stringify({runs,hits,periods:[2,3],transientEntries:2}))
