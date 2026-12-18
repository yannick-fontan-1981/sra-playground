import assert from 'node:assert/strict'
import {seq,rows} from './juge-gi03.mjs'
import {ratio} from './juge-ga01.mjs'
import {maximum,enumerate,relax,flow,schedule} from './contraintes-ga01.mjs'

const letters=['a','b','c']
let matrices=0,short=0
for(const m of seq(512)){
  const allowed=(a,b)=>!!(m>> (3*letters.indexOf(a)+letters.indexOf(b))&1)
  const r=maximum(letters,letters,allowed)
  const score=(i,free)=>i===3?0:Math.max(score(i+1,free),...free.filter(b=>allowed(letters[i],b))
    .map(b=>1+score(i+1,free.filter(t=>t!==b))))
  const n=score(0,letters)
  assert.equal(parseInt(r.size,2),n)
  for(const j of [0,1])assert.equal(new Set(r.pairs.map(row=>row[j])).size,n)
  assert(r.pairs.every(([a,b])=>allowed(a,b)))
  const left=r.proof('Left').flat(),right=r.proof('Right').flat()
  assert.equal(left.length+right.length,n)
  for(const a of letters)for(const b of letters)assert(!allowed(a,b)||left.includes(a)||right.includes(b))
  assert.equal(r.deficit.length-r.neighbors.length,3-n)
  short+=+(n<3);matrices++
}
assert.equal(maximum(letters,[],()=>false).deficit.length,3)
assert.equal(maximum([],letters,()=>false).size,'0')
assert.equal(maximum(letters,['x','y'],()=>true).size,'10')
assert.equal(enumerate({variables:[],domain:[]}).count,'1')
assert.equal(enumerate({variables:['x'],domain:[]}).count,'0')
assert.equal(enumerate({variables:[],domain:[],constraints:[{scope:[],rows:[]}]}).count,'0')
const spec={variables:['x','y'],domain:['a','b'],constraints:[{scope:['x','y'],rows:[['a','a'],['a','a'],['a','b'],['b','a']]}]}
for(const [project,n] of [[['x','y'],3],[['x'],2],[[],1]])
  assert.equal(parseInt(enumerate({...spec,project}).count,2),n)
assert.equal(enumerate({...spec,injective:true}).count,'10')
assert.equal(enumerate({...spec,constraints:[{scope:['x'],rows:[]}]}).count,'0')
assert.equal(enumerate(spec,3).status,'interrupted')
const clauses=[[[['x',1]]],[[['x',0]]],[[['x',0]]],[]]
const r=relax({variables:['x'],groups:clauses.map((c,i)=>({id:String(i),clauses:c,cost:[9,1,1,0][i]}))})
rows(r.proof,'Core',[[3],[5]])
rows(r.proof,'Diagnostic',[[1],[6]])
rows(r.minimum.proof,'Optimal',[[6],[14]])
const no=relax({variables:['x'],groups:[],base:[[]]})
rows(no.minimum.proof,'Impossible',[[]])

let flows=0
for(const n of seq(4))for(const c of [-2,0,2]){
  const f=flow({balances:[['a',n],['b',-n]],arcs:[['x','a','b',1,c],['y','a','b',1,0],['z','b','a',1,-1]]})
  const plans=seq(8).map(i=>[i&1,i>>1&1,i>>2]).filter(([x,y,z])=>x+y-z===n)
  const cost=([x,y,z])=>x*c-z,best=Math.min(...plans.map(cost))
  const actual=f.proof('Optimal').map(([h])=>{
    ratio(f.costs.find(([j])=>j===h)[1],best,1)
    return ['x','y','z'].map(id=>Number(f.assignments('Value').find(([j,a])=>h===j&&id===a)[2]))
  })
  assert.deepEqual(actual.sort(),plans.filter(t=>cost(t)===best).sort())
  flows++
}
const network={balances:[['a',2],['b',-2]],arcs:[['x','a','b',2,3]]}
ratio(flow(network).costs[0][1],6,1)
assert.equal(flow(network,2).status,'interrupted')
let schedules=0
for(const shared of [0,1])for(const before of [0,1])for(const release of seq(4)){
  const jobs=[['x',0,3,2,['r']],['y',release,3,1,shared?['r']:[]]]
  const r=schedule({jobs,prior:before?[['x','y']]:[],horizon:3}).proof
  const candidates=[]
  for(const x of seq(2))for(const y of seq(3))if(y>=release&&(!before||x+2<=y)&&
    (!shared||x+2<=y||y+1<=x))candidates.push([x,y])
  const finish=([x,y])=>Math.max(x+2,y+1),min=Math.min(...candidates.map(finish))
  const actual=r('Optimal').map(([h,end])=>{
    assert.equal(end,min)
    return ['x','y'].map(id=>r('Schedule').find(([i,a])=>h===i&&a===id)[2])
  })
  assert.deepEqual(actual.sort(),candidates.filter(t=>finish(t)===min).sort())
  schedules++
}
console.log(JSON.stringify({matrices,short,flows,schedules,cores:2,cheapest:2}))
