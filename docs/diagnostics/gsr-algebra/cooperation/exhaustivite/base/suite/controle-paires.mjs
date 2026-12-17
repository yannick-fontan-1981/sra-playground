import assert from 'node:assert/strict'
import {ids,answers,table} from './banc-continu.mjs'
import {diagnose} from './interfaces.mjs'
import {pairs,decide} from './paires.mjs'

const counts={yes:0,no:0,missedWin:0,missedLoss:0}
function check(start,labels,tests){
  const plan=diagnose(start,labels,tests)
  const {status,proof}=pairs(start,labels,tests)
  const win=Number.isFinite(plan.cost)
  const same=new Set(proof('Equal').map(String))
  const diff=new Set(proof('Diff').map(String))
  assert.equal(same.size+diff.size,labels.length**2)
  for(const key of same)assert(!diff.has(key))
  for(const a of proof('Good').flat())if(plan.cost>0){
    const choice=plan.nodes.get(plan.root).choices.find(c=>c.name===a)
    assert(choice.edges.every(([,id])=>plan.policy.has(id)))
  }
  if(status==='garanti'){assert(win);counts.yes++}
  else if(status==='impossible'){assert(!win);counts.no++}
  else{
    if(win)counts.missedWin++
    else counts.missedLoss++
    assert.deepEqual(decide(start,labels,tests,256),{status:win?'garanti':'impossible',source:'B71'})
  }
  return status
}
const limit=Number(process.argv[2]??4096)
for(let i=0;i<limit;i++)
  check(ids,answers,{x:table(i&7,(i>>3)&7),y:table((i>>6)&7,i>>9)})

console.log(counts)
assert.equal(check(ids,answers,{x:table(1,0),y:table(2,0)}),'impossible')
// Un tour silencieux avant les mêmes expériences met le cas hors des
// deux certificats locaux. La référence y trouve un échec ou un succès.
for(const keep of [0,1,7]){
  const gate=(mask,k)=>[...table(mask,k),[0,0],[0,1],[0,2]]
  const tests={x:gate(1,keep===1?0:keep),y:gate(2,keep===1?7:keep)},labels=[...answers,...ids]
  assert.equal(Number.isFinite(diagnose([6,7,8],labels,tests).cost),keep!==0)
  assert.equal(check([6,7,8],labels,tests),keep===7?'garanti':'indéterminé')
  const args=[[6,7,8],labels,tests]
  assert.deepEqual(decide(...args,64),{status:keep?'garanti':'impossible',source:keep===7?'B76':'B71'})
  assert.equal(decide(...args,0).status,keep===7?'garanti':'interrompu')
}
assert.equal(check([0],[0],{a:[[1,0]]}),'garanti')
assert.throws(()=>pairs([0],[0],{a:[null]}),/transition/)
// Un test statique par hypothèse. Le graphe de B18 contient 2^n−1 croyances.
const xs=Array.from({length:10},(_,i)=>i)
const cuts=Object.fromEntries(xs.map(i=>['t'+i,xs.map(j=>[Number(i===j),j])]))
assert.equal(check(xs,xs,cuts),'garanti')
// Quatre réponses possibles, deux phases par réponse, commandes de ports différents.
let seed=71
function random(n){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return Math.floor(n*seed/2**32)
}
for(const key of Object.keys(counts))counts[key]=0
for(let i=0;i<100;i++){
  const start=[0,1,2,3],labels=[...start,...start]
  const tests=Object.fromEntries(Array.from({length:1+i%3},(_,a)=>['a'+a,
    labels.map(v=>[random(2+i%2),v+4*random(2)])]))
  check(start,labels,tests)
}

console.log({additional:counts})
// Quatre réponses. La première lecture est muette. Chaque x isole une
// réponse puis laisse un piège à trois réponses. Chaque z y lit un bit
// puis détruit toute possibilité de test. Les x sont sûrs au sens de Diff,
// mais les paires du piège ne sont plus séparables avec les x seuls.
const four=[0,1,2,3],trap={}
for(const i of four){
  const gate=four.map(j=>['start',j+4])
  trap['x'+i]=[...gate,...four.map(j=>['read'+Number(i===j),j+8]),
    ...four.map(j=>['hold',j+8]),...four.map(j=>['end',j+12])]
  trap['z'+i]=[...gate,...four.map(j=>['reset',j+12]),
    ...four.map(j=>['bit'+Number(i===j),j+12]),...four.map(j=>['end',j+12])]
}
const labels=[...four,...four,...four,...four]
const probe=pairs(four,labels,trap)
assert.equal(probe.proof('Safe').length,4)
assert.equal(probe.proof('Complete').length,0)
const split=new Set(probe.proof('Separate').map(String))
for(const i of four)for(const j of four)if(i!==j)assert(split.has([4+i,4+j].join(',')))
assert.equal(probe.status,'indéterminé')
assert.equal(diagnose(four,labels,trap).cost,Infinity)
assert.deepEqual(decide(four,labels,trap,128),{status:'impossible',source:'B71'})
