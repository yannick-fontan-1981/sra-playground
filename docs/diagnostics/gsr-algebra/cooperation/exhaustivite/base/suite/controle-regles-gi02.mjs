// B141. Juge indépendant. Essayer chaque classement, puis saturer par
// substitution directe dans des ensembles de tuples et non par le métaprogramme.
import assert from 'node:assert/strict'
import {consequences,ruleTables} from './regles-gi02.mjs'
import {range} from './reductions.mjs'

const key = JSON.stringify
function rankings(rules) {
  const names = [...new Set(rules.flatMap(r=>[r.head,...r.body??[],...r.not??[]].map(a=>a[0])))]
  const valid = []
  for (const n of range(names.length ** names.length)) {
    const rank = new Map(names.map((p,i)=>[p,Math.floor(n/names.length**i)%names.length]))
    if (rules.every(({head:[p],body=[],not=[]})=>
      body.every(([q])=>rank.get(q)<=rank.get(p)) && not.every(([q])=>rank.get(q)<rank.get(p))))
      valid.push(rank)
  }
  return valid
}
function oracle({domain,rules},rank) {
  const known = new Set()
  for (const level of range(rank.size)) {
    let size
    do {
      size=known.size
      for (const {head,body=[],not=[]} of rules) {
        if (rank.get(head[0])!==level) continue
        const vars = [...new Set([head,...body,...not].flat().filter(x=>typeof x==='object').map(x=>x.var))]
        for (const n of range(domain.length ** vars.length)) {
          const bind = atom => key(atom.map(x=>typeof x==='string' ? x :
            domain[Math.floor(n/domain.length**vars.indexOf(x.var))%domain.length]))
          if (body.every(a=>known.has(bind(a))) && !not.some(a=>known.has(bind(a)))) known.add(bind(head))
        }
      }
    } while (size!==known.size)
  }
  return known
}
function decode(proof) {
  const table = new Map(proof('Answer').map(([r,a,p])=>[key([r,a]),[p]]))
  for (const [r,a,i,x] of proof('Value')) {
    const row=table.get(key([r,a]))
    assert.equal(row[i],undefined)
    row[i]=x
  }
  return new Set([...table.values()].map(row=>key(row)))
}
const totals={programs:0,notStratifiable:0,positive:0,variablePrograms:0}
function check(spec,alsoPositive=false) {
  const valid=rankings(spec.rules), result=consequences(spec)
  totals.programs++
  if (!valid.length) {
    assert.deepEqual(result,{status:'not-stratifiable'})
    totals.notStratifiable++
    return
  }
  assert.equal(result.status,'complete')
  const rank = new Map(result.levels('Level'))
  assert.equal(rank.size,valid[0].size)
  for (const p of valid[0].keys()) assert.equal(rank.get(p),Math.min(...valid.map(l=>l.get(p))))
  const expected=oracle(spec,valid[0])
  assert.deepEqual(decode(result.proof),expected)
  if (alsoPositive) {
    const answer=consequences(spec,{positive:true})
    assert.equal(answer.status,'complete')
    assert.deepEqual(decode(answer.proof),expected)
    totals.positive++
  }
}
// Deux prédicats propositionnels. Chaque arête signée est optionnelle,
// y compris la présence simultanée des deux signes et les boucles.
const atoms=[['p'],['q']]
const pool=[...atoms.map(head=>({head})),...atoms.flatMap(head=>atoms.flatMap(a=>
  [{head,body:[a]},{head,not:[a]}]))]
for (const mask of range(2 ** pool.length)) {
  const rules=pool.filter((_,i)=>mask & (1<<i))
  check({rules,domain:[]},rules.every(r=>!r.not))
}
const x={var:'x'}, y={var:'y'}, z={var:'z'}
for (const mask of range(16)) {
  const domain=['a','b']
  const edges=domain.flatMap(a=>domain.map(b=>({head:['edge',a,b]}))).filter((_,i)=>mask & (1<<i))
  const rules=[...edges,{head:['path',x,y],body:[['edge',x,y]]},
    {head:['path',x,z],body:[['path',x,y],['edge',y,z]]}]
  check({domain,rules},true)
  check({domain,rules:[...rules,{head:['free',x,y],not:[['path',x,y]]},
    {head:['blocked',x],not:[['free',x,x]]}]})
  totals.variablePrograms+=2
}
for (const domain of [[],['u'],['b','a']]) {
  check({domain,rules:[{head:['p',x,x]},{head:['r',x],body:[['p',x,x]]},
    {head:['q',x,y],body:[['p',x,y],['r',x]]}]},true)
  totals.variablePrograms++
}
const chain=[{head:['a']},{head:['b'],not:[['a']]},{head:['c'],not:[['b']]},
  {head:['d'],not:[['c']]},{head:['d'],body:[['d']]}]
check({rules:chain,domain:[]})
check({rules:[...chain,{head:['a'],body:[['d']]}],domain:[]})
// Témoins B142. Même avec des règles sûres, 2^n tuples explicites.
const vars=range(8).map(i=>({var:String(i)}))
const wide={domain:['a','b'],rules:[{head:['d','a']},{head:['d','b']},
  {head:['t',...vars],body:vars.map(v=>['d',v])}]}
const explicit=consequences(wide,{positive:true})
assert.equal(decode(explicit.proof).size,258)
assert.equal(explicit.proof('Answer').filter(([,,p])=>p==='t').length,256)
// Une insertion rétracte une conséquence, sans retirer un fait de l'encodage.
const before={domain:[],rules:[{head:['ok'],not:[['block']]}]}
const after={domain:[],rules:[...before.rules,{head:['block']}]}
const a=ruleTables(before), b=ruleTables(after)
const includes=(u,v)=>assert.deepEqual(v.slice(0,u.length),u)
for (const group of ['raw','dependency']) for (const [k,rows] of Object.entries(a[group]))
  includes(rows,b[group][k])
includes(a.order,b.order)
assert.deepEqual(consequences(before).proof('Answer'),[[0,0,'ok']])
assert.deepEqual(consequences(after).proof('Answer'),[[1,0,'block']])
// De nombreuses strates au-delà du banc exhaustif à deux prédicats.
const deep=range(12).map(i=>({head:['p'+i],not:i?[['p'+(i-1)]]:[]}))
const layered=consequences({domain:[],rules:deep})
assert.deepEqual(new Map(layered.levels('Level')),new Map(deep.map((r,i)=>[r.head[0],i])))
assert.deepEqual(decode(layered.proof),new Set(deep.filter((_,i)=>i%2===0).map(r=>key(r.head))))
assert.deepEqual(consequences(wide,{budget:2}),{status:'interrupted'})
assert.throws(()=>consequences({domain:[],rules:chain},{positive:true}),/invalide/)
assert.throws(()=>consequences({domain:[],rules:[{head:['p','a']}]}),/domaine/)
assert.throws(()=>consequences({domain:['a'],rules:[{head:['p'],body:[['p',x]]}]}),/arité/)
console.log(JSON.stringify({...totals,explicitWideTuples:256,interruption:true,retraction:true,deepLevels:12}))
