import assert from 'node:assert/strict'
import {experiment} from './controle-fiabilite.mjs'
import {recover} from './origines.mjs'
import {lattice} from './provenance.mjs'

// Le juge retire tous les noms d'essai de B47 et permute les messages.
// Les huit réponses cachées dépendent de quatre commandes partagées.
const laws=[[1],[2],[4],[8],[3],[5,10],[6,9],[7,11,13,14]]
const grid=lattice(4)
function hide(r,flip){
  const data=experiment(r),truth=new Map(data.Outcome),Read=[],parents=new Map()
  const codes=new Map([...truth.keys()].map((t,i)=>[t,laws[i]]))
  const Edge=[],last=new Map()
  const n=data.Prediction.length
  const shuffled=data.Prediction.slice()
  for(let i=n-1;i>0;i--){
    const j=(i*13+27)%(i+1)
    ;[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]
  }
  for(const [i,[c,,t,p]] of shuffled.entries()){
    const e='u'+(flip?n-i:i)
    Read.push([c,e,p,truth.get(t)])
    parents.set(e,t)
    if(last.has(c))Edge.push([c,last.get(c),e])
    last.set(c,e)
  }
  const probe=q=>[...parents].filter(([,t])=>codes.get(t).some(s=>(q&s)===s)).map(([e])=>e)
  if(flip){Read.reverse();Edge.reverse()}
  return {view:{Read,Edge,Closed:data.Closed},probe,parents}
}
let cases=0,checks=0,counts=[]
for(const r of [1,2,3,4])for(const flip of [false,true]){
  const {view,probe,parents}=hide(r,flip)
  const questions=[[0,1],[0,2],[3,4],[0,5],[1,1]]
  const out=recover(grid,view,probe,questions,{monotone:true})
  assert.equal(out.status,'certifié')
  const equal=new Set(out.facts('Same').map(row=>row.join('/')))
  for(const [x,t] of parents)for(const [y,u] of parents){
    assert.equal(equal.has(x+'/'+y),t===u)
    checks++
  }
  for(const [i,n] of [6,4,2,0,8].entries()){
    const w=out.weights.get(i)
    assert.equal(w.seen,n.toString(2))
    assert.equal(w.sources,'1000')
  }
  const [ab,ac,de,empty]=out.decisions
  assert.equal(ab.byProfile,'GT')
  assert.equal(ab.robust,r<3?'GT':'ambigu')
  assert.equal(ac.robust,'GT')
  assert.equal(de.robust,'LT')
  assert.equal(empty.robust,'Undefined')
  assert.equal(out.decisions[4].robust,'EQ')
  if(r===4){
    // Deux mondes exactement indiscernables. Dans le second, les
    // succès de B sont des essais différents à commandes identiques.
    const counted=split=>{
      const results=new Map()
      for(const [c,e,p,o] of view.Read)if(c===1)
        results.set(split&&p===o?e:parents.get(e),p===o)
      const correct=[...results.values()].filter(Boolean).length
      return [correct,results.size]
    }
    assert.deepEqual(counted(false),[4,8])
    assert.deepEqual(counted(true),[16,20])
    // B56. Une commande inverse toutes les présences dans certains contextes.
    // L'inversion commune préserve exactement les classes cachées.
    const inverted=q=>{
      const active=new Set(probe(q))
      return q&1?[...parents.keys()].filter(e=>!active.has(e)):[...active]
    }
    const general=recover(grid,view,inverted,questions)
    assert.deepEqual(general.decisions,out.decisions)
    assert.deepEqual(general.weights,out.weights)
    assert.equal(general.queries.length,16)
    assert(general.facts('Reversal').length)
    assert.equal(ab.byMessage,'LT')
    assert.equal(recover(grid,view,probe,questions,{budget:0}).status,'ambigu')
  }
  counts.push(out.queries.length)
  cases++
}
console.log({cases,checks,counts})
