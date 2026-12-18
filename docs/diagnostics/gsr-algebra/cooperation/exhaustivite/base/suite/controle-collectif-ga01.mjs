import assert from 'node:assert/strict'
import {diffusion,marginal} from './collectif-ga01.mjs'
import {seq,rows} from './juge-gi03.mjs'
import {ratio} from './juge-ga01.mjs'

let closures=0
function check(spec){
  const {vertices:v,edges,limits,target=v}=spec
  const {proof:p,minimum}=diffusion(spec)
  const select=(name,h)=>p(name).filter(([k])=>k===h).map(([,x])=>x).sort()
  const solutions=[],seeds=[]
  for(const [h] of p('Case')){
    const seed=select('In',h),active=new Set(seed)
    seeds.push(seed.join(''))
    for(const _ of v)for(const [i,x] of v.entries())
      if([...active].filter(y=>edges.some(([a,b])=>y===a&&x===b)).length>=limits[i])active.add(x)
    assert.deepEqual(select('Active',h),[...active].sort())
    if(target.every(x=>active.has(x)))solutions.push([h,seed.length])
    closures++
  }
  assert.equal(new Set(seeds).size,2**v.length)
  const best=Math.min(...solutions.map(([,n])=>n))
  rows(minimum.proof,'Optimal',solutions.filter(([,n])=>n===best).map(([h])=>[h]))
  return minimum.proof('Optimal').map(([h])=>select('In',h).join('')).sort()
}
assert.deepEqual(check({vertices:[],limits:[],edges:[]}),[''])
const vertices=['a','b','c','d']
const ring={vertices,edges:vertices.flatMap((x,i)=>[[x,vertices[(i+1)%4]],[x,vertices[(i+3)%4]]]),limits:[2,2,2,2]}
assert.deepEqual(check(ring),['ac','bd'])
assert.equal(diffusion(ring,2).status,'interrupted')
const v=vertices.slice(0,3),arcs=v.flatMap(x=>v.filter(y=>y!==x).map(y=>[x,y]))
for(const m of seq(64))check({vertices:v,edges:arcs.filter((_,k)=>m>>k&1),limits:[0,1,2]})
check({vertices:v,edges:[['a','b'],['a','b'],['b','b']],limits:[1,2,4],target:['b']})
check({vertices:v,edges:[],limits:[1,2,3],target:[]})
const players=['A','B','C'],perms=['ABC','ACB','BAC','BCA','CAB','CBA']
const team=m=>players.filter((_,k)=>m>>k&1)
const evaluate=f=>({players,values:seq(8).map(m=>[team(m),f(m)])})
const example=evaluate(m=>+(!!(m&1)||(m&6)===6))
let games=0
for(const spec of [example,...seq(8).map(i=>evaluate(m=>(i*m+m*m)%7-3))]){
  const r=marginal(spec)
  const totals={},expected=[],found=[]
  for(const perm of perms){
    let mask=0
    for(const x of perm){
      const next=mask|1<<players.indexOf(x)
      const delta=spec.values[next][1]-spec.values[mask][1]
      totals[x]=(totals[x]??0)+delta
      expected.push(perm+x+delta)
      mask=next
    }
  }
  for(const [x,value] of r.shares)ratio(value,totals[x],6)
  for(const [h,x,v] of r.margins){
    const order=r.proof('Value').filter(([i])=>i===h).sort((a,b)=>+a[1]-b[1]).map(([,,x])=>x).join('')
    found.push(order+x+(parseInt(v[0],2)/parseInt(v[1],2)))
  }
  assert.deepEqual(found.sort(),expected.sort())
  games++
}
assert.equal(marginal(example,2).status,'interrupted')
assert.throws(()=>marginal({...example,values:example.values.slice(1)}),/incomplètes/)
console.log(JSON.stringify({closures,games,orders:games*6}))
