import assert from 'node:assert/strict'
import {result} from './experience.mjs'
import {learn,propose} from './schemas.mjs'
import {universe} from './univers.mjs'
import {letters,laboratory,infer,audit,follow,synthesize,vocabulary,prefer,search} from './apprentissage.mjs'

const memory=result.memory,bound=11
const programs=learn(memory)
const single=propose(programs,bound,1),double=propose(programs,bound,2)
assert.deepEqual(learn([...memory].reverse()),programs)
assert(memory.every(w=>single.includes(w)))
const removed=memory.map(w=>{
  const samples=memory.filter(t=>t!==w)
  const alternatives=propose(learn(samples),7,1)
  return {w,found:alternatives.includes(w),extra:alternatives.filter(t=>!samples.includes(t))}
})
const words=vocabulary(bound)
assert.equal(words.length,4094)
const palindrome=words.filter(w=>w.startsWith('y')&&w===[...w].reverse().join(''))
// Témoin informé : blocs uniformes séparés par x.
const blocks=palindrome.filter(w=>w.includes('x')&&new Set(w.split('x')).size===1)
const fronts={memoire:memory,simple:single,compose:double,palindrome,blocs:blocks}
// Ajout après examen du premier banc : chercher aussi les ordres courts
// de toutes les actions. Conserver les résultats sans cet ajout.
const rich=words.filter(w=>double.includes(w)||letters.some(a=>w===a.repeat(w.length)))
const corpus=[]
for(const [shape,p] of [['anneau',23],['tore',11]]){
  for(const f of ['cycle5','cycle6','miroir8','miroir10'])
    corpus.push({shape,p,f,width:1,group:'longueur'})
  for(const [f,width] of [['cycle3',2],['cycle3',3],['cycle4',2]])
    for(const group of ['combinaison','irregulier'])
      corpus.push({shape,p,f,width,group})
}
for(const f of ['cycle3','cycle4'])corpus.push({shape:'tore',p:11,f,width:2,group:'loin'})

for(const p of [7,13])for(const group of ['combinaison','irregulier','loin'])
  corpus.push({shape:'tore',p,f:'cycle3',width:2,group,test:true})

for(const p of [26,34])corpus.push({shape:'anneau',p,f:'cycle3',width:1,group:'demi',test:true})

function trial({shape,p,f,width,group,test=false},swap){
  const judge=universe(f,p,shape,swap,group,width)
  const lab=laboratory(judge.run)
  const {model,corrections}=audit(lab.peek,infer(lab.peek),4)
  const accepted=rich.filter(w=>model.transitions.every((_,i)=>follow(model,i,'x'+w)===i))
  // Une proposition valide donne une borne supérieure. B9 doit encore
  // chercher une correction strictement plus courte, y compris hors grammaire.
  const best=accepted[0]??null
  const proof=synthesize(model,best===null?bound:best.length-1)
  const fallback=proof.word??best
  const reports={}
  for(const [name,priority] of Object.entries(fronts)){
    const proposal=search(laboratory(judge.run),prefer(priority,words))
    reports[name]={...proposal,priority:priority.includes(proposal.word)}
  }
  // Aucun résultat du juge n'intervient dans les propositions.
  const inspection=judge.check(model)
  assert(inspection.ok,JSON.stringify([shape,p,f,width,group,inspection]))
  assert.equal(inspection.pairs,judge.reachable.size)
  assert.equal(model.transitions.length,judge.reachable.size)
  const valid=words.filter(w=>judge.isInverse(w))
  const first=valid[0]??null
  const minimum=w=>valid.includes(w)&&w.length===first.length
  const cover={}
  for(const [name,r] of Object.entries(reports)){
    r.valid=valid.includes(r.word)
    r.optimal=minimum(r.word)
    cover[name]=fronts[name].some(minimum)
  }
  assert.deepEqual(accepted,rich.filter(w=>judge.isInverse(w,judge.reachable)))
  const choice=accepted.find(w=>double.includes(w))??null,extended=accepted[0]??null
  if(choice!==null)assert(valid.includes(choice))
  if(extended!==null)assert(valid.includes(extended))
  if(first===null)assert.equal(fallback,null)
  else assert(minimum(fallback))
  return {shape,p,f,width,group,test,extended,fallback,evaluated:proof.evaluated,optimal:minimum(extended),states:inspection.pairs,corrections,valid:valid.length,first,choice,
    cover,reports,commands:lab.cost().commands}
}
const cases=corpus.map(t=>trial(t,0))
for(const [i,t] of corpus.entries())assert.deepEqual(trial(t,1),cases[i])
export const data={memory,programs,single,double,rich,removed,fronts,cases}
if(process.argv.includes('--details'))console.log(cases.map(t=>[t.group,t.shape,t.f,t.width,t.first||'-',t.choice||'-',t.extended||'-',t.fallback||'-',t.reports.compose.word||'-',t.reports.compose.valid,t.commands].join(' ')).join('\n'))
