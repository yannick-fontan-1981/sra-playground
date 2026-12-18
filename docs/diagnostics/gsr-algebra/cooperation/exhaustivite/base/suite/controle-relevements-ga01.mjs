import assert from 'node:assert/strict'
import {rows,seq} from './juge-gi03.mjs'
import {lift,orientLoop} from './relevements-ga01.mjs'

const readings=[350,10,30],period=360
rows(lift({period,readings,bound:180}).proof,'Fixed',[[0,350],[1,370],[2,390]])
assert.equal(lift({period,readings}).status,'unbounded')
rows(lift({period,readings:[0,180],bound:180}).proof,'Impossible',[[]])
let cases=0,paths=0
const sort=xs=>xs.map(x=>JSON.stringify(x)).sort()
for(const p of [2,3,4])for(const a of seq(p))for(const b of seq(p))for(const bound of [1,2,3,5]){
  const r=lift({period:p,readings:[0,a,b],bound}).proof
  const deltas=seq(2*bound-1).map(i=>i+1-bound)
  const expected=deltas.flatMap(x=>deltas.filter(y=>(x-a)%p===0&&(x+y-b)%p===0).map(y=>[0,x,x+y]))
  let actual=r('Value').filter(([i])=>i===0).map(([,x])=>[x])
  for(let i=0;i<2;i++)actual=actual.flatMap(u=>r('Edge').filter(([j,v])=>j===i&&v===u.at(-1)).map(([,,,w])=>[...u,w]))
  assert.deepEqual(sort(actual),sort(expected))
  rows(r,'Impossible',expected.length?[]:[[]])
  for(const i of seq(3)){
    const values=new Set(expected.map(u=>u[i]))
    assert.equal(r('Ambiguous').some(([j])=>i===j),values.size>1)
  }
  paths+=expected.length;cases++
}
const base={half:180,edges:[[60,0],[60,0],[60,0]]}
const blocked=orientLoop(base).proof
rows(blocked,'AxesClosed',[[]]);rows(blocked,'Obstruction',[[]])
const free={...base,edges:[[60,null],...base.edges.slice(1)]}
rows(orientLoop(free).proof,'Lift',[[1,0,240],[1,1,60],[1,2,60]])
assert.equal(orientLoop(free,1).status,'interrupted')
let loops=0,solutions=0
for(const m of seq(27))for(const last of seq(3)){
  const edges=[1,1,last].map((x,i)=>[x,[0,1,null][Math.floor(m/3**i)%3]])
  const r=orientLoop({half:3,edges}).proof
  const expected=seq(8).map(s=>edges.map(([x],i)=>x+3*(s>>i&1)))
    .filter(v=>v.every((d,i)=>edges[i][1]===null||Math.floor(d/3)===edges[i][1])&&v.reduce((a,b)=>a+b)%6===0)
  const actual=r('Solution').map(([m])=>r('Lift').filter(([j])=>j===m).sort((u,v)=>u[1]-v[1]).map(([,,x])=>x))
  assert.deepEqual(sort(actual),sort(expected))
  rows(r,'Obstruction',expected.length?[]:[[]]);rows(r,'AxesClosed',last===1?[[]]:[])
  loops++;solutions+=actual.length
}
console.log(JSON.stringify({cases,paths,loops,solutions}))
