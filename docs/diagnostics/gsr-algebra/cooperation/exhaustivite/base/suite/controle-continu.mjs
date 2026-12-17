import assert from 'node:assert/strict'
import {diagnose} from './interfaces.mjs'
import {execute,verify} from './continu.mjs'
import {range} from './reductions.mjs'

const ids=range(3),answers=[...ids,...ids]
function table(mask,keep){
  return [...ids.map(i=>[(mask>>i)&1,((keep>>i)&1)?i:i+3]),...ids.map(i=>['fin',i+3])]
}
function check(plan){
  const verdict=verify(plan)
  assert.deepEqual(new Set(verdict('Win').flat()),new Set(plan.policy.keys()))
  const lost=new Set(verdict('Lost').flat())
  for(const b of lost){
    const {ready,choices}=plan.nodes.get(b)
    assert(!ready)
    assert(choices.every(c=>c.edges.some(([,t])=>lost.has(t))))
  }
}
// Exécution sur un unique état mutable par monde. Aucun accès au départ.
function play(plan,tests,start){
  let s=start
  const result=execute(plan,a=>{
    const [value,next]=tests[a][s]
    s=next
    return value
  })
  if(Number.isFinite(plan.cost)){
    assert.equal(result.answer,answers[start])
    assert(result.trace.length<=plan.cost)
  }else assert.equal(result.trace.length,0)
}

let total=0,solo=0,pairwise=0,blocked=0,reset=0
for(const x of range(8))for(const y of range(8)){
  // Le retour ajouté est un vrai geste de coût un, qui ne révèle rien.
  const back=answers.map(i=>['retour',i])
  const candidates=[]
  for(const i of ids)for(const j of ids)if(i<j)candidates.push([i,j])
  for(const a of range(8))for(const b of range(8)){
    const tests={x:table(x,a),y:table(y,b)}
    const plan=diagnose(ids,answers,tests)
    check(plan)
    const can=Number.isFinite(plan.cost)
    const pairs=candidates.every(p=>Number.isFinite(diagnose(p,answers,tests).cost))
    const restored=diagnose(ids,answers,{...tests,back})
    assert(!can||pairs)
    assert.equal(Number.isFinite(restored.cost),pairs)
    for(const s of ids)play(plan,tests,s)
    total++
    if(can)solo++
    if(pairs)pairwise++
    if(pairs&&!can)blocked++
    if(Number.isFinite(restored.cost))reset++
  }
}
// Tout premier geste sépare une paire mais détruit un autre contraste.
const trap={x:table(1,0),y:table(2,0)}
assert.equal(diagnose(ids,answers,trap).cost,Infinity)
assert.equal(diagnose(ids,answers,{...trap,back:answers.map(i=>['retour',i])}).cost,3)
// Même réponse à x et y au premier tour. Seule la mémoire de y change x.
const delayed={x:[[0,0],[0,1],[1,2]],y:[[0,0],[0,2],[0,1]]}
const plan=diagnose([0,1],['stable','mémoire','mémoire'],delayed)
check(plan)
assert.equal(plan.cost,2)
const answer=execute(plan,(()=>{let s=1;return a=>{const [v,t]=delayed[a][s];s=t;return v}})())
assert.deepEqual(answer.trace,[['y',0],['x',1]])
assert.equal(answer.answer,'mémoire')
assert.equal(execute(plan,()=>0,1).status,'budget')
assert.equal(execute(plan,()=>9).status,'hors modèle')
assert.deepEqual([total,solo,pairwise,blocked,reset],[4096,3144,3360,216,3360])
console.log({total,solo,pairwise,blocked,reset})
