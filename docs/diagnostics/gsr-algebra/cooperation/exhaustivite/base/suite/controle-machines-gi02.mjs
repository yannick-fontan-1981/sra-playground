import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {behavior,strategy} from './machines-gi02.mjs'
import {experiments} from './induction-ga03.mjs'

const stats={relations:0,automata:0,pairs:0,words:0,games:0,policies:0}
const has=(xs,...ys)=>xs.some(r=>r.length===ys.length&&ys.every((y,i)=>r[i]===y))
const states=range(3),sets=range(8).map(m=>states.filter(i=>m&(1<<i)))
function check(rows,obs,det=false){
  const size=obs.length,actions=range(rows[0].length).map(String)
  const responses=rows.flatMap((r,i)=>r.map((ys,j)=>[i,String(j),ys]))
  const {proof,p}=behavior({size,observations:obs,initial:[0],actions,responses})
  // Oracle indépendant par énumération des partitions stables.
  const xs=range(size)
  const parts=range(size**size).map(m=>xs.map(i=>Math.floor(m/size**i)%size)).filter(c=>
    xs.every(x=>xs.every(y=>c[x]!==c[y]||(obs[x]===obs[y]&&rows[x].every((us,a)=>{
      const classes=vs=>[...new Set(vs.map(v=>c[v]))].sort().join()
      return classes(us)===classes(rows[y][a])
    })))))
  const reachable=new Set([0])
  for(const x of reachable)for(const y of rows[x].flat())reachable.add(y)
  const reps=xs.map(x=>xs.find(y=>parts.some(c=>c[x]===c[y])))
  assert.equal(!!proof('ControlsAll').length,reachable.size===size)
  const machine=det?experiments({states:xs.map(String),actions,
    responses:responses.map(([i,a,[j]])=>[String(i),a,obs[j],String(j)])}):null
  if(det){
    assert.equal(proof('MemoryState').length,new Set([...reachable].map(i=>reps[i])).size)
    assert.equal(!!proof('Observable').length,new Set(reps).size===size)
    stats.automata++
  }
  for(const x of xs){
    assert.equal(has(p('Reached'),0,x),reachable.has(x))
    assert(has(proof('Representative'),x,reps[x]))
    for(const [a,ys] of rows[x].entries())for(const y of ys)
      assert(has(proof('ClassEdge'),reps[x],String(a),reps[y]))
    for(const y of xs){
      const eq=reps[x]===reps[y]
      assert.equal(has(proof('Eq'),x,y),eq)
      assert.equal(has(proof('Separated'),x,y),!eq)
      if(eq)for(const [a,us] of rows[x].entries())for(const u of us)
        assert(rows[y][a].some(v=>has(proof('Reply'),x,y,String(a),u,v)))
      if(!det)continue
      assert.equal(eq,obs[x]===obs[y]&&has(machine('Equivalent'),String(x),String(y)))
      if(!eq){
        let i=x,j=y,d=0
        while(obs[i]===obs[j]){
          assert(++d<=size*size)
          const step=proof('DistinguishingStep').find(r=>r[0]===i&&r[1]===j)
          assert(step)
          const [,,a,u,v]=step
          assert.equal(rows[i][a][0],u)
          assert.equal(rows[j][a][0],v)
          i=u;j=v
        }
        if(d)assert(has(machine('Shortest'),String(x),String(y),d))
        stats.words++
      }
      stats.pairs++
    }
  }
  stats.relations++
}
for(const m of range(512))check(states.map(i=>[sets[(m>>(3*i))&7]]),['a','a','b'])
for(const m of range(27))for(const b of range(8))
  check(states.map(i=>[[Math.floor(m/3**i)%3]]),states.map(i=>String((b>>i)&1)),true)
check([[[0]],[[2]],[[1]]],['a','a','a'],true)
check([[[0]],[[2]],[[1]]],['a','a','b'],true)
check([[[1],[0]],[[1],[2]],[[2],[2]]],['a','a','b'],true)
// Les deux états ont les mêmes cibles si l'on oublie les commandes.
check([[[0,2],[0]],[[1],[1,2]],[[],[]]],['a','a','b'])
// Un état inaccessible et une mémoire d'une seule classe.
check([[[0]],[[2]],[[1]]],['a','b','b'],true)
// Bit haut lisible et immuable, bit bas caché et basculable.
const twoBits=behavior({size:4,initial:[0],actions:['toggle'],observations:['0','0','1','1'],
  responses:range(4).map(i=>[i,'toggle',[i^1]])})
assert.deepEqual(twoBits.p('Reached').map(r=>r[1]).sort(),[0,1])
assert(has(twoBits.proof('Eq'),0,1)&&has(twoBits.proof('Separated'),0,2))
assert(!twoBits.proof('Observable').length&&!twoBits.proof('ControlsAll').length)
const absent={size:1,initial:[0],actions:['a'],responses:[],observations:['0']}
assert.equal(behavior(absent).status,'unknown')
assert.equal(strategy(absent).status,'unknown')

function game(rows,safe=states){
  const responses=rows.flatMap((r,i)=>r.map((ys,j)=>[i,j,ys]))
  const {proof}=strategy({size:3,initial:[0],actions:[0,1],goals:[2],safe,responses})
  const policies=[[0,0],[0,1],[1,0],[1,1]]
  function cost(x,policy,path=[]){
    if(x===2)return 0
    if(path.includes(x)||!safe.includes(x))return Infinity
    const ys=rows[x][policy[x]]
    return ys.length?1+Math.max(...ys.map(y=>cost(y,policy,[...path,x]))):Infinity
  }
  for(const x of states){
    const delays=policies.map(p=>cost(x,p)),best=Math.min(...delays)
    assert.equal(has(proof('Won'),x),Number.isFinite(best))
    if(Number.isFinite(best)){
      assert(has(proof('WorstTime'),x,best))
      if(x!==2)for(const a of [0,1])assert.equal(has(proof('Choose'),x,a),
        policies.some((p,i)=>p[x]===a&&delays[i]===best))
    }else if(safe.includes(x)){
      for(const [a,ys] of rows[x].entries())if(ys.length)
        assert(ys.some(y=>has(proof('Reply'),x,a,y)&&has(proof('Lost'),y)))
    }
  }
  stats.games++
  stats.policies+=policies.length
}
for(const m of range(4096))game([[sets[m&7],sets[(m>>3)&7]],[sets[(m>>6)&7],sets[m>>9]],[[],[]]])
game([[[1],[]],[[2],[]],[[],[]]],[0,2])
console.log(JSON.stringify(stats))
