// Juges par tables directes et rejeu descendant des arbres de résolution.
import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {reason,synthesize} from './clauses-ga03.mjs'
import {pipeline,extensions} from './contrats-ga03.mjs'

const stats={theories:0,roots:0,joins:0,leaves:0,syntheses:0,pipelines:0,extensions:0}
const has=(rows,...xs)=>rows.some(r=>r.length===xs.length&&xs.every((x,i)=>x===r[i]))
const bit=(i,j)=>(i>>j)&1
const assignments=vs=>range(2**vs.length).map(i=>Object.fromEntries(vs.map((v,j)=>[v,bit(i,j)])))
const holds=(a,c)=>c.some(([x,b])=>a[x]===b)
const model=(a,cs)=>cs.every(c=>holds(a,c))
const subsets=xs=>range(2**xs.length).map(i=>xs.filter((_,j)=>bit(i,j)))
const p=['p',1],q=['q',1],r=['r',1],s=['s',1],no=([x,b])=>[x,1-b]
const vars=['p','q'],atoms=[p,no(p),q,no(q)]
const cnfs=subsets([...atoms.map(l=>[l]),...[p,no(p)].flatMap(a=>[q,no(q)].map(b=>[a,b]))])
function replay(t,id,vs,leaf){
  const joins=t.tree('Join'),leaves=t.facts('Leaf')
  // Une clause résolvante est codée par son suffixe de bits interdits.
  function visit(i,a){
    if(!i){
      assert(has(leaves,id,a))
      assert(leaf(a))
      stats.leaves++
      return
    }
    const b=a+2**(i-1)
    assert(has(joins,id,i-1,a,b))
    assert.equal(a%2**i,0)
    stats.joins++
    visit(i-1,a)
    visit(i-1,b)
  }
  visit(vs.length,0)
  stats.roots++
}
function deduction(variables,scopes,goal){
  const t=reason({variables,scopes,goal}),worlds=assignments(variables)
  assert.equal(t.status,'complete')
  assert.equal(t.World.length,worlds.length)
  const theory=new Map()
  for(const {id,parent,clauses} of scopes){
    const all=[...(theory.get(parent)??[]),...clauses]
    theory.set(id,all)
    const possible=worlds.map(a=>model(a,all))
    const counter=worlds.map((a,i)=>possible[i]&&!holds(a,goal))
    for(const [i,a] of worlds.entries()){
      for(const x of variables)assert(has(t.Bit,i,x,a[x]))
      assert.equal(has(t.db('Model'),id,i),possible[i])
      assert.equal(has(t.facts('Counter'),id,i),counter[i])
    }
    const valid=!counter.some(Boolean)
    assert.equal(has(t.result('Vacuous'),id),!possible.some(Boolean))
    assert.equal(has(t.tree('Proved'),id),valid)
    if(parent!==undefined)assert.equal(has(t.result('Conditional'),parent,id),valid)
    if(valid)replay(t,id,variables,i=>{
      const a=worlds[i]
      const v=t.db('Violation').filter(([scope,j])=>id===scope&&j===i)
      for(const [,,c] of v){
        const source=t.Lit.filter(([k])=>k===c).map(row=>row.slice(1))
        assert(all.some(l=>JSON.stringify(l)===JSON.stringify(source))&&!holds(a,source))
      }
      return v.length>0||goal.some(([x,b])=>a[x]===b&&has(t.facts('GoalLit'),i,x,b))
    })
    const children=scopes.filter(c=>c.parent===id)
    const cover=children.length>0&&worlds.every((a,j)=>!possible[j]||children.some(c=>model(a,c.clauses)))
    assert.equal(has(t.facts('Covered'),id),cover)
    assert.equal(has(t.facts('ByCases'),id),cover&&valid)
  }
  stats.theories++
  return t
}
const root=clauses=>({id:'root',clauses})
const branches=[{id:'yes',parent:'root',clauses:[[p]]},{id:'no',parent:'root',clauses:[[no(p)]]}]
for(const cs of cnfs)deduction(vars,[root(cs),...branches],[q])
deduction([], [root([])],[])
deduction([], [root([[]])],[])
deduction(vars,[root([[q]]),branches[0]],[q])
deduction(vars,[root([]),...branches,{id:'both',parent:'yes',clauses:[[q]]}],[p])
deduction(vars,[root([]),...branches],[p,no(p)])
deduction(['p','q','r'],[root([[p,q,r],[no(q)],[no(r)]])],[p])
assert.throws(()=>reason({variables:vars,scopes:[branches[0]],goal:[q]}),/parent/)
assert.equal(reason({variables:vars,scopes:[root([[]])],goal:[],limit:3}).status,'unknown')
assert.equal(reason({variables:[],scopes:[root([])],goal:[],limit:0}).status,'unknown')

function synth(variables,clauses,candidates,goal){
  const t=synthesize({variables,clauses,candidates,goal})
  const worlds=assignments(variables)
  const all=subsets(candidates)
  const valid=all.map((ls,k)=>{
    const sat=worlds.map(a=>model(a,clauses)&&ls.every(([x,b])=>a[x]===b))
    const bad=worlds.map((a,i)=>sat[i]&&!holds(a,goal))
    bad.forEach((v,i)=>assert.equal(has(t.facts('Counter'),k,i),v))
    return sat.some(Boolean)&&!bad.some(Boolean)
  })
  all.forEach((ls,k)=>{
    const smaller=range(all.length).filter(j=>j!==k&&(k&j)===j)
    const minimal=valid[k]&&!smaller.some(j=>valid[j])
    assert.equal(has(t.result('Rule'),k),minimal)
    if(minimal){
      for(const [x,b] of ls)assert(has(t.result('Required'),k,x,b))
      for(const j of smaller)assert(t.result('Obstruction').some(([x,y])=>x===k&&y===j))
      replay(t,k,variables,i=>!model(worlds[i],clauses)||ls.some(([x,b])=>worlds[i][x]!==b)||holds(worlds[i],goal))
    }
  })
  stats.syntheses++
  return t
}
for(const cs of cnfs)synth(vars,cs,[p],[q])
const sample=synth(['p','q','r','s'],[[no(p),q],[no(q),no(r),s]],[p,r],[s])
assert(has(sample.facts('Counter'),1,3)) // p,q vrais, r,s faux
synth(['p','q','r'],[[no(p),r],[q,r]],[p,no(q)],[r])
assert.throws(()=>synthesize({variables:vars,clauses:[],candidates:[q],goal:[q]}),/circulaire/)

const run=(cs,rs,es,post)=>{
  const t=pipeline({variables:vars,initial:cs,stages:[{requires:rs,ensures:es}],post})
  const initial=assignments(vars).filter(a=>model(a,cs))
  const final=initial.filter(a=>model(a,es))
  const want=final.length>0&&initial.every(a=>model(a,rs))&&final.every(a=>model(a,post))
  assert.equal(!!t.result('Certified').length,want)
  stats.pipelines++
}
for(const cs of cnfs)run(cs,[[p]],[[q]],[[q]])
run([],[],[[]],[])
run([[p]],[],[[q]],[[no(q)]])
// Interface sur x dans {0,1,2,3} en deux bits. x<=3 ne garantit pas x<=2.
for(const strict of [false,true]){
  const le2=[[no(p),no(q)]]
  const t=pipeline({variables:vars,initial:[],stages:[{requires:[],ensures:strict?le2:[]},
    {requires:le2,ensures:[]}],post:le2})
  assert.equal(!!t.result('Certified').length,strict)
  if(!strict)assert(t.result('Failure').some(([i,w])=>i===1&&w===3))
  stats.pipelines++
}
const moduleOf=clauses=>({private:['q'],clauses})
for(const clauses of cnfs){
  const t=extensions({variables:['p'],base:[],modules:[moduleOf(clauses)]})
  for(const i of [0,1]){
    const lost=![0,1].some(j=>model({p:i,q:j},clauses))
    assert.equal(has(t.result('Lost'),'joint',i),lost)
    if(lost)assert(has(t.result('NewClause'),'joint',i,JSON.stringify(['old','p']),1-i))
  }
  stats.extensions++
}
const same=moduleOf([[no(p),q],[p,no(q)]]),opposite=moduleOf([[p,q],[no(p),no(q)]])
for(const fresh of [false,true]){
  const t=extensions({variables:['p'],base:[],modules:[same,opposite],fresh})
  for(const m of ['m0','m1'])assert(has(t.result('Conservative'),m))
  assert.equal(has(t.result('Conservative'),'joint'),fresh)
  assert.equal(new Set(t.Owner.map(row=>row[2])).size,fresh?2:1)
  assert.equal(has(t.result('Collision'),0,1,'q'),!fresh)
  stats.extensions++
}
assert.throws(()=>extensions({variables:vars,base:[],modules:[same]}),/capture/)
assert.equal(extensions({variables:['p'],base:[],modules:[same],limit:3}).status,'unknown')
assert(has(extensions({variables:[],base:[],modules:[moduleOf([[]])]}).result('Lost'),'joint',0))
assert(has(extensions({variables:['p'],base:[[p]],modules:[moduleOf([[q]])]}).result('Conservative'),'joint'))
synth(vars,[[no(p),q]],[p,no(p)],[q])
const family=[]
for(const n of [1,2,3]){
  const triples=range(n).map(i=>['a','b','u'].map(x=>[x+i,1]))
  const cs=triples.flatMap(([a,b,u])=>[[no(a),u],[no(b),u]])
  cs.push([...triples.map(([,,u])=>no(u)),s])
  const t=synthesize({variables:[...triples.flat(),s].map(([x])=>x),clauses:cs,
    candidates:triples.flatMap(([a,b])=>[a,b]),goal:[s]})
  const rules=t.result('Rule')
  assert.equal(rules.length,2**n)
  for(const [k] of rules)for(const [a,b] of triples)
    assert.notEqual(has(t.result('Required'),k,...a),has(t.result('Required'),k,...b))
  family.push(rules.length)
}
console.log(JSON.stringify({...stats,family}))
