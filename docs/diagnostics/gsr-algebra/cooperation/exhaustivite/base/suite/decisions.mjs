import assert from 'node:assert/strict'
import {memory,truth} from './projections.mjs'
import {scene,laws} from './grilles.mjs'
import {represent} from './representations.mjs'
import {priorities} from './priorites.mjs'
import {planner,solve} from './contacts.mjs'

function check({proof,ok},n,observed){
  const rows=new Set(proof.map(i=>Math.floor(i/n))).size
  const cols=new Set(proof.map(i=>i%n)).size
  assert(proof.every(i=>observed.get(i)===ok))
  assert.equal(proof.length,new Set(proof).size)
  if(ok)assert(rows===n&&cols===n&&proof.length===n)
  else assert(rows+cols===n+1&&proof.length===rows*cols)
}
// Juge après verdict. Chercher, pour chaque ensemble de lignes, assez
// de colonnes totalement interdites. Borne de la taille de preuve.
function minimum(n,table,ok){
  if(ok)return n
  let best=Infinity
  for(let rows=1;rows<2**n;rows++){
    let k=0,blocked=0
    for(let i=0;i<n;i++)if(rows&(1<<i)){
      k++
      for(let j=0;j<n;j++)if(table[i*n+j])blocked|=1<<j
    }
    const need=n+1-k
    let available=0
    for(let j=0;j<n;j++)if(!(blocked&(1<<j)))available++
    if(available>=need)best=Math.min(best,k*need)
  }
  return best
}
const stats=[],symbolic=priorities()
function sort(rows,balanceOnly){
  const ids=symbolic(rows,balanceOnly)
  assert.deepEqual(new Set(ids),new Set(rows.map(r=>r.i)))
  assert.equal(ids.length,rows.length)
  return ids
}
let rankings=0,candidates=0
let sample
for(const seed of [100,213,581,1207])for(const kind of ['stable','isolé','déficit','rupture','exception']){
  for(const law of laws)for(const n of [7,8,9]){
    const {view,table}=scene(law,n,seed+n,kind)
    const rep=represent(view),plan=planner(rep,sort)
    function test(rules,policy){
      const observed=new Map()
      const result=solve(rep,plan,i=>{
        assert(!observed.has(i)&&i>=0&&i<table.length)
        observed.set(i,table[i])
        return table[i]
      },rules,scores=>{
        if(scores[0].reason==='séparer'){
          const reference=[...scores].sort((a,b)=>b.score-a.score||b.balance-a.balance||a.i-b.i)
          assert.deepEqual(scores,reference)
          rankings++
          candidates+=scores.length
        }
        if(!sample&&scores[0].score>0)sample={kind,law,n,top:scores[0],last:scores.at(-1)}
      },policy)
      assert.equal(observed.size,result.queries)
      check(result,n,observed)
      return result
    }
    const blind=test([]),cold=test(),balanced=test(undefined,"balance"),warm=test(memory.get(law))
    assert(blind.ok===warm.ok&&cold.ok===warm.ok)
    if(kind==='stable'||kind==='isolé'){
      assert.equal(warm.ok,kind==='stable')
      assert.equal(memory.get(law)[0].apply(rep),truth(rep,table))
    }
    const bound=minimum(n,table,warm.ok)
    for(const r of [warm,blind,cold,balanced])assert(r.queries>=bound)
    stats.push({bound,tight:bound===warm.queries,seed,balanced:balanced.queries,kind,law,n,ok:warm.ok,blind:blind.queries,cold:cold.queries,warm:warm.queries,
      reopened:warm.reopened,minimal:warm.queries===n})
  }
}
const groups=[...new Set(stats.map(r=>r.kind)),'total']
for(const kind of groups){
  const rows=stats.filter(r=>kind==='total'||r.kind===kind)
  const totals=['ok','blind','balanced','cold','warm','reopened','minimal','bound','tight'].map(k=>rows.reduce((s,r)=>s+Number(r[k]),0))
  if(kind==='total')assert.deepEqual(totals.slice(0,7),[141,4922,3433,2947,2652,80,112])
  console.log(kind,...totals,...[-1,0,1].map(k=>rows.filter(r=>Math.sign(r.cold-r.balanced)===k).length),...[-1,0,1].map(k=>rows.filter(r=>Math.sign(r.warm-r.cold)===k).length))
}
assert(sample)
assert.deepEqual([rankings,candidates],[2112,98909])
console.log(sample,{rankings,candidates})
if(process.argv.includes('--detail'))console.table(stats)
