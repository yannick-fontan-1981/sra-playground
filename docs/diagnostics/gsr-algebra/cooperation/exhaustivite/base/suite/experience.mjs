import assert from 'node:assert/strict'
import {families,universe} from './univers.mjs'
import {laboratory,infer,audit,follow,synthesize,predecessors,vocabulary,prefer,search} from './apprentissage.mjs'

const bound=7, candidates=vocabulary(bound)
const sources=[]
for(const [i,f] of families.entries()){
  const w=universe(f,31,'anneau',i%2)
  const lab=laboratory(w.run), model=infer(lab.peek)
  const {word,evaluated}=synthesize(model,bound)
  sources.push({f,word,commands:lab.cost().commands,states:model.transitions.length,
    tests:model.tests,evaluated,model})
}
const memory=[...new Set(sources.map(s=>s.word))].sort((a,b)=>a.length-b.length||a.localeCompare(b,'en'))
assert(!memory.includes(null))
// Aucun identifiant d'univers cible ni indice de la famille à la sélection.
const alternate=candidates.filter(w=>!w.includes('xx')&&!w.includes('yy'))
const palindrome=candidates.filter(w=>[...w].reverse().join('')===w)
const rename=w=>[...w].map(c=>c==='x'?'y':'x').join('')
// Contrôle fort, conçu en connaissance de la structure du banc.
const symmetric=palindrome.filter(w=>w.startsWith('y'))
const structural=symmetric.filter(w=>alternate.includes(w)||/^y+xy+$/.test(w))
const strategies={
  court:candidates,
  alternance:prefer(alternate,candidates),
  palindrome:prefer(palindrome,candidates),
  symetrie:prefer(symmetric,candidates),
  structure:prefer(structural,candidates),
  structure3:prefer(structural.filter(w=>w.length>=3),candidates),
  inverse:prefer(memory.map(rename),candidates),
  rappel:prefer(memory,candidates)
}
assert.equal(candidates.length,254)
assert.deepEqual(strategies.structure3,strategies.rappel)
const corpus=[]
for(const shape of ['tore','cisaillement']) for(const p of [11,13])for(const family of families)
  corpus.push({family,shape,p,variant:'standard'})
for(const p of [5,7])corpus.push({family:'cycle2',p,shape:'anneau',variant:'court'})
for(const family of families)corpus.push({family,p:11,shape:'tore',variant:'loin'})
corpus.push({family:'cycle2',p:11,shape:'anneau',variant:'retard'})
function compare(input,swap) {
  const {family,p,shape,variant}=input
  const w=universe(family,p,shape,swap,variant)
  // Seuls les relevés passent dans le laboratoire de chaque bras.
  const local=laboratory(w.run), initial=infer(local.peek)
  const before={word:synthesize(initial,bound).word,...local.cost()}
  const {model:learned,corrections}=audit(local.peek,initial,3)
  const synthesis=synthesize(learned,bound)
  const reports={}
  for(const [name,order] of Object.entries(strategies))
    reports[name]=search(laboratory(w.run),order)
  // Partition hors ligne. Seul le sous-ensemble restant parvient à search.
  if(variant==='standard'){
    const remaining=memory.filter(w=>sources.some(s=>s.f!==family&&s.word===w))
    reports.retrait=search(laboratory(w.run),prefer(remaining,candidates))
  }
  reports.initial=before
  reports.vue=search(laboratory(w.run),strategies.rappel,false)
  reports.local={word:synthesis.word,...local.cost()}
  const screened=memory.find(word=>learned.transitions.every((_,i)=>follow(learned,i,'x'+word)===i))??null
  reports.verifie={word:screened??synthesis.word,...local.cost()}
  // Mesures a posteriori et contrôle exhaustif, inaccessibles aux stratégies.
  const inspection=w.check(learned)
  const possible=candidates.filter(word=>w.isInverse(word))
  for(const r of Object.values(reports)){
    r.global=w.isInverse(r.word)
    r.start=r.word!==null && w.apply(0,'x'+r.word)===0
    r.reachable=w.isInverse(r.word,w.reachable)
  }
  const plan=predecessors(learned,new Set([0]),['x','y'])
  const original=w.check(initial)
  assert.equal(original.ok,variant!=='retard')
  assert.equal(corrections.length,Number(!original.ok))
  if(variant==='loin'){
    assert(reports.rappel.start&&!reports.rappel.reachable)
    assert.equal(possible.length,0)
  }
  if(variant==='standard') assert(reports.rappel.global)
  assert.equal(inspection.ok,true)
  assert.equal(learned.transitions.length,w.reachable.size)
  assert.equal(inspection.pairs,w.reachable.size)
  assert.equal(plan.size,w.reachable.size)
  assert.equal(reports.local.word,candidates.find(word=>w.isInverse(word,w.reachable))??null)
  assert.equal(reports.local.word,possible[0]??null)
  assert.equal(reports.verifie.word===null,!possible.length)
  if(possible.length)assert(reports.verifie.global)
  return {...input,states:w.states.length,reachable:w.reachable.size,signatures:learned.transitions.length,
    tests:learned.tests,initial:initial.transitions.length,original,corrections,inspection,valid:possible.length,minimum:possible[0]??null,reports}
}
const trials=corpus.map(t=>compare(t,0))
for(const [i,t] of corpus.entries())assert.deepEqual(compare(t,1),trials[i])
for(const s of sources){
  const w=universe(s.f,31,'anneau',families.indexOf(s.f)%2)
  assert.equal(w.check(s.model).ok,true)
  assert.equal(s.word,candidates.find(word=>w.isInverse(word)))
}
const aggregate=(rows)=>{
  const totals={}
  for(const name of Object.keys(rows[0].reports)){
    const rs=rows.map(r=>r.reports[name]), n=rs.length
    const commands=rs.reduce((s,r)=>s+r.commands,0)
    totals[name]={n,commands,mean:commands/n,
      proposed:rs.filter(r=>r.word!==null).length,
      start:rs.filter(r=>r.start).length,reachable:rs.filter(r=>r.reachable).length,global:rs.filter(r=>r.global).length,
      min:rs.filter((r,i)=>r.global&&r.word.length===rows[i].minimum?.length).length}
  }
  return totals
}
const totals=Object.fromEntries(['standard','court','loin','retard'].map(variant=>
  [variant,aggregate(trials.filter(t=>t.variant===variant))]))
export const result={bound,memory,sources:sources.map(({model,...s})=>s), totals,trials}
if(process.argv.includes('--bilan')){
  console.log(result.sources)
  for(const [name,counts] of Object.entries(totals))console.log(name,counts)
  console.log(trials.map(t=>[t.variant,t.p,t.shape,t.family,t.reachable,t.valid,t.minimum,t.reports.rappel.word,t.reports.local.word,t.inspection.ok].join(' ')).join('\n'))
}
