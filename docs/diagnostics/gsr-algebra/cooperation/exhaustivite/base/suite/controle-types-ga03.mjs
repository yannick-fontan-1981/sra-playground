import assert from 'node:assert/strict'
import {dependent} from './types-ga03.mjs'
import {rows} from './juge-gi03.mjs'
const atoms=(id,...atoms)=>({id,level:0,atoms}),pi=(id,domain,...fibers)=>({id,level:0,domain,fibers})
const value=(t,x)=>['value',t,x],app=(f,x)=>['app',f,x]
const types=[atoms('B','f','t'),atoms('A','a'),atoms('E'),
  pi('P','B','B','B'),pi('Dep','B','A','B'),pi('Void','E'),pi('Empty','A','E'),
  pi('All','P','B','B','B','B'),{id:'U',level:1,codes:['B','P','All']}]
const dep=(term,goal)=>dependent({types,term,goal})
const p=dep(value('Dep',['a','t']),'Dep')
assert(p.valid)
assert.deepEqual(p.values.get('Dep'),[['a','f'],['a','t']])
assert.deepEqual(p.values.get('Void'),[[]]);assert.deepEqual(p.values.get('Empty'),[])
assert(!dep(value('Dep',['t','t']),'Dep').valid)
assert(!dep(value('P',['t']),'P').valid)
assert(dep(value('U','P'),'U').valid)
assert(!dep(value('U','U'),'U').valid)
let applications=0
for(const x of ['f','t'])for(const y of ['f','t']){
  const t=app(value('Dep',['a',y]),value('B',x))
  assert(dep(t,x==='f'?'A':'B').valid)
  assert(!dep(t,x==='f'?'B':'A').valid)
  applications++
}
const all=value('All',['f','f','f','t'])
for(const x of ['f','t'])for(const y of ['f','t']){
  const r=dep(app(all,value('P',[x,y])),'B')
  assert(r.valid)
  assert.deepEqual(r.proof('Value').find(([i])=>i===0),[0,'B',JSON.stringify(x==='t'&&y==='t'?'t':'f')])
  applications++
}
assert(!dep(app(all,value('B','t')),'B').valid)
const spec={types,goal:'B',term:value('B','t')}
assert.equal(dependent(spec,3).status,'interrupted')
for(const extra of [{id:'V',level:1,codes:['U']},pi('Low','B','U','B')]){
  const q=dependent({...spec,types:[...types,extra]})
  assert.equal(q.status,'ill-formed');rows(q.ranks,'Error',[[extra.id,'U']])
}
assert.throws(()=>dependent({...spec,types:[...types,pi('Bad','B','A')]}))
console.log(JSON.stringify({applications,predicates:p.values.get('P').length,higher:p.values.get('All').length}))
