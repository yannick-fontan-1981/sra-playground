import assert from 'node:assert/strict'
import {design} from './experience.mjs'
import {execute} from './continu.mjs'
import {ids,answers,table} from './banc-continu.mjs'

// Référence indépendante par déroulement des expériences sous budget.
let cases=0,won=0,saved=0,blocked=0
function check(start,sets,tests,prices,budget){
  function force(states,b,a){
    const groups=new Map()
    if(prices[a]>b)return Infinity
    for(const s of states){
      const edge=tests[a][s]
      if(!edge)return Infinity
      const [v,t]=edge
      if(!groups.has(v))groups.set(v,[])
      groups.get(v).push(t)
    }
    return prices[a]+Math.max(...[...groups.values()].map(g=>best(g,b-prices[a])))
  }
  function best(states,b){
    if(sets[states[0]].some(x=>states.every(s=>sets[s].includes(x))))return 0
    return Math.min(...Object.keys(tests).map(a=>force(states,b,a)))
  }
  const plan=design(start,sets,tests,prices,budget)
  assert.equal(plan.cost,best(start,budget))
  for(const s of plan.scores)assert.equal(s.cost??Infinity,force(start,budget,s.name))
  let max=0
  for(let state of start){
    const allowed=sets[state]
    let spent=0
    const r=execute(plan,a=>{
      spent+=prices[a]
      const [v,t]=tests[a][state]
      state=t
      return v
    })
    if(Number.isFinite(plan.cost))assert(allowed.includes(r.answer))
    else assert.equal(spent,0)
    max=Math.max(max,spent)
  }
  if(Number.isFinite(plan.cost)){assert.equal(max,plan.cost);won++}
  cases++
  return plan
}
const labels=answers.map(i=>[i]),goal=answers.map(i=>[[0,1],[1,2],[0,2]][i])
for(let i=0;i<4096;i++){
  const tests={x:table(i&7,(i>>3)&7),y:table((i>>6)&7,i>>9)}
  const prices={x:1,y:2}
  const full=check(ids,labels,tests,prices,4)
  const useful=check(ids,goal,tests,prices,4)
  assert(useful.cost<=full.cost)
  if(useful.cost<full.cost)saved++
  if(Number.isFinite(useful.cost)&&!Number.isFinite(full.cost))blocked++
}
assert.deepEqual([cases,won,saved,blocked],[8192,7224,4080,936])
console.log({cases,won,saved,blocked})
const sensors={a:[[1,0],[0,1],[0,2]],b:[[0,0],[1,1],[0,2]],c:[[0,0],[1,1],[2,2]]}
const p=check(ids,goal,sensors,{a:2,b:1,c:4},4)
assert.deepEqual(p.scores.map(s=>s.regret),[1,0,3])
assert.equal(check(ids,goal,{a:[null,[1,1],[0,2]]},{a:1},2).cost,Infinity)
assert.equal(check(ids,goal,sensors,{a:2,b:1,c:4},0).cost,Infinity)
assert.equal(check(ids,[[0,1],[1],[1,2]],sensors,{a:2,b:1,c:4},0).cost,0)
assert.throws(()=>design(ids,goal,sensors,{a:0,b:1,c:4},1),/tarif/)
