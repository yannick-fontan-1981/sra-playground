import assert from 'node:assert/strict'
import {diagnose} from './interfaces.mjs'
import {execute} from './continu.mjs'
import {ids,answers,table} from './banc-continu.mjs'
import {inquiry} from './valeur.mjs'

// Juge B18. Pour r réponses restantes, déclarer terminal tout ensemble
// de taille au plus r. Saturation indépendante sur le graphe complet.
function reference({nodes},labels){
  const costs=[]
  for(let r=1;r<=new Set(labels).size;r++){
    const dist=new Map()
    for(const [id,b] of nodes)if(new Set(b.states.map(i=>labels[i])).size<=r)dist.set(id,0)
    for(let t=1;;t++){
      const n=dist.size
      for(const [id,b] of nodes)if(!dist.has(id)&&b.choices.some(c=>c.edges.every(([,j])=>dist.get(j)<t)))
        dist.set(id,t)
      if(n===dist.size)break
    }
    costs.push(dist)
  }
  return (choice,d)=>1+costs.findIndex(m=>choice.edges.every(([,id])=>m.get(id)<d))
}

let full=0,used=0,saved=0,traps=0,preparations=0,actions=0
for(let i=0;i<4096;i++){
  const tests={x:table(i&7,(i>>3)&7),y:table((i>>6)&7,i>>9)}
  const ref=diagnose(ids,answers,tests)
  const query=inquiry(ids,answers,tests)
  const best=query.plan()
  assert.equal(best.cost,ref.cost)
  full+=ref.nodes.size
  used+=best.size
  if(best.size<ref.nodes.size)saved++
  for(const s of ids){
    let t=s
    const r=execute(best,a=>{
      const [v,next]=tests[a][t]
      t=next
      return v
    })
    if(Number.isFinite(ref.cost))assert.equal(r.answer,s)
    else assert.equal(r.trace.length,0)
  }
  const check=reference(ref,answers)
  for(const d of [1,2,Infinity]){
    const row=query.scores(d)
    const choices=ref.nodes.get(ref.root).choices
    const expected=choices.map(c=>check(c,d))
    assert.equal(query.plan(d).cost,ref.cost<=d?ref.cost:Infinity)
    for(const [j,r] of row.entries()){
      assert.equal(r.remaining,expected[j])
      assert.equal(r.gain,3-expected[j])
      assert.equal(r.regret,expected[j]-Math.min(...expected))
      const cost=1+Math.max(...choices[j].edges.map(([,k])=>ref.policy.get(k)?.rank??Infinity))
      assert.equal(r.cost,cost<=d?cost:Infinity)
      if(d!==Infinity)continue
      actions++
      assert(r.complete)
      if(Number.isFinite(ref.cost)&&!r.guaranteed&&r.immediate>0)traps++
      if(r.immediate===0&&r.guaranteed&&r.cost===ref.cost)preparations++
    }
  }
}

// Le geste immédiat enlève un candidat mais ferme la seule bonne piste.
// Tester y conserve les trois réponses puis x révèle la classe initiale.
const setup={x:[[1,6],[0,7],[0,8],[0,3],[1,4],[2,5],null,null,null],
  y:[[0,3],[0,4],[0,5],null,null,null,null,null,null]}
const q=inquiry(ids,[...answers,...ids],setup)
assert.equal(q.plan(0).status,'budget')
assert.equal(q.plan(1).status,'budget')
const policy=q.plan()
assert.equal(policy.policy.get(policy.root).name,'y')
assert.deepEqual(q.scores().map(r=>[r.immediate,r.gain,r.regret]),[[1,1,1],[0,2,0]])
assert.deepEqual(q.scores(0),[])
assert.throws(()=>q.plan(-1))
assert.equal(inquiry([0,1],[0,0],{}).plan().cost,0)
assert.equal(inquiry([0,1],[0,1],{a:[[0,0],null]}).plan().status,'impossible')
// Chaque bit peut être lu isolément. Une lecture verrouille le second.
// L'identité conjointe exige un plan commun, pas deux plans incompatibles.
const locked={x:table(1,0),y:table(2,0)}
for(const target of [[1,0,0],[0,1,0]])assert.equal(inquiry(ids,[...target,...target],locked).plan().cost,1)
assert.equal(inquiry(ids,answers,locked).plan().status,'impossible')
// Une lecture parfaitement informative suffit. Les autres tests statiques
// peuvent isoler tous les sous-ensembles non vides des dix hypothèses.
const ten=Array.from({length:10},(_,i)=>i)
const many={all:ten.map(i=>[i,i])}
for(const j of ten)many['omit'+j]=ten.map(i=>[Number(i===j),i])
assert.equal(diagnose(ten,ten,many).nodes.size,1023)
assert.equal(inquiry(ten,ten,many).plan().size,11)
assert.deepEqual([full,used,saved,traps,preparations,actions],[26956,24940,1584,864,480,8192])
console.log({full,used,saved,traps,preparations,actions})
