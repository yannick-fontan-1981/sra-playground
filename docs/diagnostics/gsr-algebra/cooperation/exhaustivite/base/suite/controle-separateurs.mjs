import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {separate} from './separateurs.mjs'

// Toutes les tables partielles non vides sur le cube à trois entrées.
// Le juge projette les exemples sur chaque sous-ensemble sans calculer de paires.
const counts={}
function check(xs,ys,columns){
  const result=separate(ys,columns)
  counts[result.status]=(counts[result.status]??0)+1
  let best=Infinity,keys=[]
  for(const mask of range(2**columns.length)){
    const byKey=new Map(),chosen=columns.filter((_,c)=>mask&(1<<c))
    if(chosen.length>best)continue
    if(!xs.every((_,i)=>{
      const key=chosen.map(a=>a[i]).join(',')
      if(!byKey.has(key))byKey.set(key,ys[i])
      return byKey.get(key)===ys[i]
    }))continue
    if(chosen.length<best)keys=[]
    best=chosen.length
    keys.push(mask)
  }
  assert.deepEqual(result.solutions.map(cs=>cs.reduce((v,c)=>v+2**c,0)).sort((a,b)=>a-b),keys)
}
for(let k=1;k<3**8;k++){
  const xs=[],ys=[]
  for(const x of range(8)){
    const v=Math.floor(k/3**x)%3
    if(v){xs.push(x);ys.push(v-1)}
  }
  check(xs,ys.map(y=>ys.indexOf(y)),range(3).map(c=>{
    const a=xs.map(x=>(x>>c)&1)
    return a.map(v=>a.indexOf(v))
  }))
}
// Un choix par paire indépendante, 16 minima de taille quatre.
const cols=range(8).map(c=>range(5).map(i=>Number(i===1+(c>>1))))
check(range(5),[0,1,1,1,1],cols)
assert.equal(separate([0,1,1,1,1],cols,2).status,'interrompu')
assert.deepEqual(separate([0,1],[[0,0]]),{status:'collision',pair:[0,1]})
assert.throws(()=>separate([0,1],[[0,2]]),/rangs/)
console.log(counts)
