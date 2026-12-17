// B18. Politique de diagnostic à coût unitaire au pire cas.
// Un indice désigne un état caché, éventuellement augmenté de la valeur initiale.
// Chaque test est une table état -> [lecture, successeur] ou null si indisponible.
import assert from 'node:assert/strict'
import {identify} from './information.mjs'
import {least} from '../noyau.mjs'

export function beliefs(initial,answers,tests){
  const key=xs=>[...new Set(xs)].sort((a,b)=>a-b).join(',')
  assert(initial.length)
  const nodes=new Map()
  const add=xs=>{
    const id=key(xs)
    if(!nodes.has(id)){
      const states=id.split(',').map(Number)
      assert(states.every(i=>Number.isInteger(i)&&i>=0&&i<answers.length))
      const ready=states.every(i=>answers[i]===answers[states[0]])
      nodes.set(id,{states,ready,choices:[]})
    }
    return id
  }
  const root=add(initial)
  const commands=Object.entries(tests)
  function* expand(id){
    const {states,ready,choices}=nodes.get(id)
    if(ready)return
    for(let i=0,j=0;i<commands.length;i++){
      const [name,table]=commands[i]
      if(!states.every(s=>table[s]!=null))continue
      if(j<choices.length){yield choices[j++];continue}
      const branches=new Map()
      for(const s of states){
        const [symbol,t]=table[s]
        assert.equal(answers[t],answers[s],'la réponse initiale doit être conservée')
        if(!branches.has(symbol))branches.set(symbol,[])
        branches.get(symbol).push(t)
      }
      choices.push({name,edges:[...branches].map(([v,xs])=>[v,add(xs)])})
      yield choices[j++]
    }
  }
  return {root,nodes,expand}
}

export function diagnose(initial,answers,tests){
  const {root,nodes,expand}=beliefs(initial,answers,tests)
  for(const id of nodes.keys())Array.from(expand(id))
  const policy=new Map()
  let rank=0
  const winners=least([...nodes.keys()],known=>{
    const next=new Set(known)
    for(const [id,{states,ready,choices}] of nodes)if(!known.has(id)){
      const choice=choices.find(c=>c.edges.every(([,t])=>known.has(t)))
      if(!ready&&!choice)continue
      policy.set(id,ready?{rank,answer:answers[states[0]]}:{rank,...choice})
      next.add(id)
    }
    rank++
    return next
  })
  // Rejouer la politique dans chaque monde sans consulter la réponse
  // pour choisir la commande. Tout successeur doit faire décroître le rang.
  if(winners.has(root))for(let s of initial){
    const wanted=answers[s]
    let entry=policy.get(root)
    while(entry.rank>0){
      const [v,t]=tests[entry.name][s]
      const successor=policy.get(new Map(entry.edges).get(v))
      assert(successor.rank<entry.rank)
      s=t
      entry=successor
    }
    assert.equal(entry.answer,wanted)
  }
  return {cost:policy.get(root)?.rank??Infinity,root,policy,nodes}
}

const ids=[0,1,2,3],names=['a','b','c']
const bit=(mask,i)=>(mask>>i)&1
const staticTest=mask=>ids.map(i=>[bit(mask,i),i])
// Contre-calcul indépendant à profondeur bornée pour les tests statiques.
function brute(rows,signals){
  if(rows.every(r=>r.answer===rows[0].answer))return 0
  let best=Infinity
  for(const name of signals){
    const parts=[0,1].map(v=>rows.filter(r=>r.data[name]===v))
    if(parts.some(xs=>!xs.length))continue
    const next=signals.filter(s=>s!==name)
    best=Math.min(best,1+Math.max(...parts.map(xs=>brute(xs,next))))
  }
  return best
}
export const diagnostics=[]
let possible=0,blocked=0,adaptive=0
// Une colonne binaire et son complément réalisent la même partition.
// Fixer le bit du quatrième monde à zéro supprime cette symétrie.
for(let i=0;i<512;i++){
  const tests=Object.fromEntries(names.map((name,k)=>[name,staticTest((i>>(3*k))&7)]))
  const data=ids.map(s=>Object.fromEntries(names.map(n=>[n,tests[n][s][0]])))
  for(let goal=0;goal<=16;goal++){
    const answers=goal===16?ids:ids.map(s=>bit(goal,s))
    const rows=data.map((d,s)=>({data:d,answer:answers[s]}))
    const fixed=Math.min(...identify(rows,names).sets.map(S=>S.length))
    const {cost}=diagnose(ids,answers,tests)
    diagnostics.push({tests,answers,cost})
    assert.equal(cost,brute(rows,names))
    assert.equal(isFinite(cost),isFinite(fixed))
    assert(cost<=fixed)
    if(isFinite(cost))possible++
    else blocked++
    if(cost<fixed)adaptive++
  }
}
// Tests autorisés uniquement dans la bonne branche. Un refus ne révèle rien.
const conditional={a:staticTest(3),b:[[0,0],[1,1],null,null],c:[null,null,[0,2],[1,3]]}
const split=diagnose(ids,ids,conditional)
assert.equal(split.cost,2)
assert.equal(split.policy.get(split.root).name,'a')
assert.equal(diagnose(ids,ids,{b:conditional.b,c:conditional.c}).cost,Infinity)
// Un geste de préparation silencieux rend la lecture suivante informative.
const answers=[0,1,0,1]
const read=[[0,0],[0,1],[0,2],[1,3]],prepare=[[0,2],[0,3],null,null]
assert.equal(diagnose([0,1],answers,{read,prepare}).cost,2)
assert.equal(diagnose([0,1],answers,{read}).cost,Infinity)
assert.equal(diagnose([0,1],answers,{prepare}).cost,Infinity)
console.log({possible,blocked,adaptive})
