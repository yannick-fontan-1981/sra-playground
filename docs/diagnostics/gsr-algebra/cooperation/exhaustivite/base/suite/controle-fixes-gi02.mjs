import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {fixed,grounded} from './fixes-gi02.mjs'
import {propagate,reduceProduct,inherit,cascade} from './domaines-gi02.mjs'

const stats={systems:0,attacks:0,networks:0,products:0,types:0,cascades:0}
const nodes=['a','b','c'],powers=xs=>range(2**xs.length).map(i=>xs.filter((_,j)=>i&(1<<j)))
const sets=powers(nodes)
const sorted=rows=>rows.map(r=>JSON.stringify(r)).sort()
const same=(rows,want)=>assert.deepEqual(sorted(rows),sorted(want))
const unary=xs=>xs.map(x=>[x])
function extrema(fn){
  const solutions=sets.filter(s=>nodes.every(x=>fn(s,x)===s.includes(x)))
  assert(solutions.length)
  return [nodes.filter(x=>solutions.every(s=>s.includes(x))),nodes.filter(x=>solutions.some(s=>s.includes(x)))]
}
for(const code of range(16**3)){
  const eq=nodes.map((x,i)=>{
    const d=code>>(4*i)
    return [x,d&8?'and':'or',sets[d&7]]
  })
  const p=fixed(eq,{ranked:code%31===0})
  const [lo,hi]=extrema((s,x)=>{
    const [,op,ys]=eq[nodes.indexOf(x)]
    return op==='and'?ys.every(y=>s.includes(y)):ys.some(y=>s.includes(y))
  })
  same(p('Least'),unary(lo))
  same(p('Greatest'),unary(hi))
  stats.systems++
}
assert.throws(()=>fixed([['x','not',['x']]]),/positive/)
assert.throws(()=>fixed([['x','or',['y']]]),/positive/)
for(const mask of range(512)){
  const attacks=nodes.flatMap((x,i)=>nodes.flatMap((y,j)=>mask&(1<<(3*i+j))?[[x,y]]:[]))
  const targets=(s,x)=>attacks.some(([a,b])=>b===x&&s.includes(a))
  const [lo]=extrema((s,x)=>attacks.every(([a,b])=>b!==x||targets(s,a)))
  const p=grounded({nodes,attacks,closed:true})
  same(p('Accepted'),unary(lo))
  same(p('Rejected'),unary(nodes.filter(x=>targets(lo,x))))
  same(p('Undecided'),unary(nodes.filter(x=>!lo.includes(x)&&!targets(lo,x))))
  stats.attacks++
}
const bits=['0','1'],variables=nodes.map(x=>[x,bits])
const rows=powers(bits.flatMap(x=>bits.map(y=>[x,y])))
// Sur l'arbre a-b-c, la projection de toutes les solutions est exacte.
for(const left of rows)for(const right of rows){
  const p=propagate({variables,closed:true,constraints:[{scope:['a','b'],rows:left},{scope:['b','c'],rows:right}]})
  const solutions=left.flatMap(([a,b])=>right.flatMap(([x,c])=>x===b?[[a,b,c]]:[]))
  const expected=nodes.flatMap((x,i)=>bits.flatMap(y=>solutions.some(v=>v[i]===y)?[[x,y]]:[]))
  same(p('Keep'),expected)
  assert.equal(!!p('Inconsistent').length,!solutions.length)
  stats.networks++
}
const triangle=nodes.map((x,i)=>({scope:[x,nodes[(i+1)%3]],rows:[['0','1'],['1','0']]}))
assert.equal(propagate({variables,constraints:triangle,closed:true})('Keep').length,6)
assert(!range(8).some(m=>range(3).every(i=>((m>>i)&1)!==((m>>((i+1)%3))&1))))
assert(propagate({variables:[],constraints:[{scope:[],rows:[]}],closed:true})('Inconsistent').length)
assert.throws(()=>propagate({variables,constraints:[],closed:false}),/ouvert/)
const ternary=propagate({variables,closed:true,constraints:[
  {scope:nodes,rows:[['0','0','0'],['1','1','0'],['0','1','1']]},
  {scope:['a'],rows:[['1']]}]})
same(ternary('Keep'),[['a','1'],['b','1'],['c','0']])
same(ternary('Support'),[[0,1],[1,0]])
const component=(id,i)=>({id,selected:String(i),sets:sets.map((s,j)=>[String(j),s])})
for(const i of range(8))for(const j of range(8)){
  const p=reduceProduct({universe:nodes,components:[component('l',i),component('r',j)],closed:true})
  same(p('Concrete'),unary(sets[i&j]))
  same(p('Reduced'),[['l',String(i&j)],['r',String(i&j)]])
  stats.products++
}
const interval={id:'interval',selected:'2..4',sets:[['2..4',['2','3','4']],['3',['3']]]}
const parity={id:'parity',selected:'odd',sets:[['odd',['1','3']],['even',['2','4']]]}
const result=reduceProduct({universe:['1','2','3','4'],components:[interval,parity],closed:true})
same(result('Equality'),[['interval','3'],['parity','3']])
same(result('Reduced'),[['interval','3'],['parity','odd']])
const d={id:'d',selected:'abc',sets:[['abc',nodes],['ab',['a','b']],['ac',['a','c']]]}
assert(reduceProduct({universe:nodes,components:[d,component('l',1)],closed:true})('NoLeast').length)

const edges=[['a','b'],['a','c'],['b','c']]
for(const subtypes of powers(edges))for(const types of sets)for(const def of sets){
  const instances=types.map(t=>['item',t])
  const defaults=def.map(t=>[t,'prop',Number(t!=='b')])
  const p=inherit({instances,subtypes,defaults,closed:true})
  const above=(x,y)=>subtypes.some(([a,b])=>x===a&&(y===b||above(b,y)))
  const active=nodes.filter(x=>types.some(t=>t===x||above(t,x)))
  const local=defaults.filter(([x])=>active.includes(x)&&!def.some(t=>active.includes(t)&&above(t,x)))
  same(p('Type'),active.map(t=>['item',t]))
  same(p('Source'),local.map(([x,k,b])=>['item',k,x,b]))
  assert.equal(!!p('Conflict').length,new Set(local.map(r=>r[2])).size===2)
  stats.types++
}
assert.throws(()=>inherit({instances:[],subtypes:[['a','a']],defaults:[],closed:true}),/cycle/)
for(const before of sets)for(const add of sets)for(const remove of sets){
  const rules=[['b',['a']],['c',['b','a']],['a',['c']]]
  if(add.some(x=>remove.includes(x)))continue
  const p=cascade({atoms:nodes,before,add,remove,rules,closed:true})
  const models=sets.filter(s=>add.every(x=>s.includes(x))&&before.every(x=>remove.includes(x)||s.includes(x))&&
    rules.every(([x,body])=>s.includes(x)||!body.every(y=>s.includes(y))))
  same(p('After'),unary(nodes.filter(x=>models.every(s=>s.includes(x)))))
  stats.cascades++
}
assert.throws(()=>cascade({atoms:nodes,before:[],add:['a'],remove:['a'],rules:[],closed:true}),/contradictoires/)
const valve=cascade({atoms:['open','shut','dry','stopped','lamp'],before:['open','lamp'],add:['shut'],
  remove:['open'],rules:[['dry',['shut']],['stopped',['dry']]],closed:true})
same(valve('After'),unary(['shut','dry','stopped','lamp']))
const example=inherit({instances:[['item','crate']],subtypes:[['crate','mobile'],['crate','support']],
  defaults:[['mobile','push',1],['crate','push',0]],closed:true})
same(example('Negative'),[['item','push']])
same(example('Type'),[['item','mobile'],['item','support'],['item','crate']])
console.log(JSON.stringify(stats))
