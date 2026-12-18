import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {quantify} from './quantification-ga04.mjs'
import {distribution,ellipse} from './liaisons-ga04.mjs'

const stats={sizes:0,valuations:0,inclusions:0,counters:0,distributions:0,ellipses:0}
const formulas=[
  ['some',['lt','0','hit']],['none',['eq','0','hit']],['all',['eq','0','miss']],
  ['most',['lt','miss','hit']],['equal',['eq','hit','miss']],
  ['other',['not',['eq','other','outside']]],
  ['mix',['and',['lt','0','miss'],['or',['eq','other','hit'],['lt','outside','hit']]]]
]
const order=['hit','miss','other','outside']
function judge(n,a,b){
  const counts=[0,0,0,0]
  for(const i of range(n))counts[(a&(1<<i)?0:2)+(b&(1<<i)?0:1)]++
  const [h,m,c,d]=counts
  return {some:h>0,none:h===0,all:m===0,most:h>m,equal:h===m,other:c!==d,mix:m>0&&(c===h||d<h)}
}
const has=(rows,...xs)=>rows.some(r=>r.length===xs.length&&xs.every((x,i)=>r[i]===x))
for(const n of range(6)){
  const population=range(n).map(String),subsets=range(2**n)
  const p=quantify({population,formulas}),bad=new Set(),strict=new Set(),possible=new Set()
  const table=subsets.map(a=>subsets.map(b=>judge(n,a,b)))
  const counters=p('Counter'),witness=p('Witness')
  stats.sizes++
  for(const a of subsets)for(const b of subsets){
    const v=table[a][b]
    stats.valuations++
    for(const [q] of formulas)if(a&&v[q]){
      possible.add(q)
      for(const [r] of formulas)if(!v[r])strict.add(q+':'+r)
    }
    // Toutes les inclusions, indépendamment de la réduction aux pas unitaires.
    for(const u of subsets)for(const k of ['restriction','scope']){
      const x=k==='scope'?b:a
      if((x&u)!==x)continue
      stats.inclusions++
      const w=k==='scope'?table[a][u]:table[u][b]
      for(const [q] of formulas)if(v[q]!==w[q])bad.add([q,k,v[q]?'up':'down'].join())
    }
  }
  for(const [q] of formulas){
    for(const [r] of formulas)assert.equal(has(p('Stronger'),q,r),
      possible.has(q)&&strict.has(r+':'+q)&&!strict.has(q+':'+r))
    for(const k of ['restriction','scope'])for(const dir of ['up','down']){
      const fail=bad.has([q,k,dir].join())
      assert.equal(has(p('Monotone'),q,k,dir),!fail)
      assert.equal(counters.some(([x,y,z])=>x===q&&y===k&&z===dir),fail)
    }
  }
  for(const row of counters){
    const [q,k,dir,m,...counts]=row
    const rows=witness.filter(r=>row.every((x,i)=>r[i]===x))
    assert.equal(rows.length,n)
    let a=0,b=0,pick
    for(const i of range(n)){
      const region=rows.find(r=>r.at(-2)===i).at(-1)
      const j=order.indexOf(region)
      assert(j>=0)
      counts[j]--
      if(j<2)a|=1<<i
      if(!(j%2))b|=1<<i
      if(region===m)pick=i
    }
    assert(counts.every(x=>x===0)&&pick!==undefined)
    const v=table[a][b]
    if(k==='scope')b|=1<<pick
    else a|=1<<pick
    assert.equal(v[q],dir==='up')
    assert.equal(table[a][b][q],!v[q])
    stats.counters++
  }
  if(n===3)assert(has(counters,'most','restriction','down','other',1,1,1,0))
}
assert.throws(()=>quantify({population:['x'],formulas:[['bad',['lt','hit','unknown']]]}),/invalide/)

const group={groups:['g'],people:['a','b'],predicates:['piano'],members:[['g','a'],['g','b']],closed:true}
for(const mask of range(64)){
  const evidence=[]
  for(const [i,x] of ['g','a','b'].entries())for(const sign of [0,1])
    if(mask&(1<<(2*i+sign)))evidence.push([i?'person':'group',x,'piano',sign])
  const p=distribution({...group,evidence})
  const c=mask&3,a=(mask>>2)&3,b=mask>>4
  for(const [op,expected] of Object.entries({Together:c===2,ConflictGroup:c===3,GroupUnknown:c===0,
    Each:a===2&&b===2,Disputed:a===3||b===3,Refuted:a!==3&&b!==3&&(a===1||b===1),
    Unknown:!((a|b)&1)&&(!a||!b)}))assert.equal(!!p(op).length,expected,op)
  stats.distributions++
}
assert.throws(()=>distribution({...group,evidence:[],closed:false}),/ouverte/)
assert(distribution({...group,evidence:[],members:[]})('Empty').length)

const v=variable=>({variable})
const term=['range',v('s'),['dossier',v('p')],v('p'),{bind:'p',body:['see',v('p'),v('s')]}]
const sample={term,subject:'s',oldActor:'Paul',newActor:'Marie'}
for(const owner of ['Paul','Marie','Jean'])for(const mode of ['flex','fixed','bound']){
  const {proof,bound,operators}=ellipse({...sample,slots:[['p',owner,mode]]})
  const options=new Set()
  if(mode!=='bound')options.add(owner)
  if(mode!=='fixed'&&owner==='Paul')options.add('Marie')
  assert.equal(!!proof('Complete').length,!!options.size)
  assert.equal(!!proof('Ambiguous').length,options.size>1)
  assert.deepEqual(bound,[[7,5]])
  assert.equal(operators.length,3)
  for(const i of [3,4])assert.deepEqual(new Set(proof('Reading').filter(([x])=>x===i).map(r=>r[2])),options)
  assert(!proof('Reading').some(([x])=>x===7))
  for(const i of [1,8])assert(has(proof('Reading'),i,'s','Marie'))
  stats.ellipses++
}
assert(ellipse({...sample,slots:[]}).proof('Invalid').length)
assert.throws(()=>ellipse({...sample,slots:[['s','Paul','flex']]}),/liaison/)
console.log(JSON.stringify(stats))
