// B8–B10. Le seul accès du chercheur à l'univers est un mot de boutons
// suivi de la trace visible depuis le départ. Pas de lecture de l'état interne.
import { least } from '../noyau.mjs'
import { words } from '../../passe-3/invention.mjs'
export const letters=['x','y']
export function vocabulary(bound) {
  return Array.from({length:bound},(_,i)=>words(letters,i+1).map(w=>w.join(''))).flat()
}

export function laboratory(run) {
  const cache=new Map()
  let commands=0, trials=0
  function read(raw) {
    if (!cache.has(raw)) {
      const trace=run(raw)
      commands+=raw.length
      trials+=Number(raw.length>0)
      for(let i=0;i<=raw.length;i++) {
        const prefix=raw.slice(0,i)
        if(cache.has(prefix)&&cache.get(prefix)!==trace[i])throw Error('historique non reproductible')
        cache.set(prefix,trace[i])
      }
    }
    return cache.get(raw)
  }
  const changed=['0','1'].filter(a=>read(a)!==read(''))
  if(changed.length!==1) throw Error('alignement initial ambigu')
  const encode=word=>[...word].map(a=>a==='x'?changed[0]:String(1-Number(changed[0]))).join('')
  return {peek:word=>read(encode(word)),cost:()=>({commands,trials})}
}

// Les signatures contiennent les réponses à une liste de suffixes.
// Ajouter un suffixe seulement quand deux préfixes actuellement confondus
// conduisent à des successeurs différents sous le même bouton.
export function infer(peek,limit=1500,initial=['']) {
  const tests=[...initial]
  const conflicts=[]
  while(true) {
    const sig=w=>JSON.stringify(tests.map(t=>peek(w+t)))
    const access=[''], ids=new Map([[sig(''),0]]), transitions=[]
    const observations=[]
    const boundary=[]
    for(let i=0;i<access.length;i++){
      if(access.length>limit)throw Error('budget de signatures')
      const p=access[i]
      observations.push(peek(p))
      const next={}
      for(const a of letters) {
        const word=p+a, key=sig(word)
        if(!ids.has(key)) {ids.set(key,access.length);access.push(word)}
        else boundary.push([word,access[ids.get(key)]])
        next[a]=ids.get(key)
      }
      transitions.push(next)
    }
    let witness
    check: for(const [u,v] of boundary)for(const a of letters)for(const s of tests)
      if(peek(u+a+s)!==peek(v+a+s)) {witness={u,v,suffix:a+s};break check}
    if(!witness) return {tests,conflicts,transitions,observations,access}
    if(tests.includes(witness.suffix)||tests.length>=limit)throw Error('raffinement impossible')
    tests.push(witness.suffix)
    conflicts.push(witness)
  }
}
export function follow(model,state,word) {
  for(const c of word)state=model.transitions[state][c]
  return state
}
// Audit additionnel depuis le départ. Même budget pour chaque univers.
// Un contre-exemple fournit de nouveaux suffixes sans demander sa cause au juge.
export function audit(peek,model,depth,additional=[]) {
  const probes=[...vocabulary(depth),...additional]
  const corrections=[]
  for(;;) {
    const w=probes.find(t=>peek(t)!==model.observations[follow(model,0,t)])
    if(w===undefined)return {model,corrections}
    const tests=new Set(model.tests)
    for(let i=w.length-1;i>=0;i--)tests.add(w.slice(i))
    if(tests.size===model.tests.length)throw Error('aucun progrès')
    corrections.push(w)
    model=infer(peek,1500,tests)
  }
}
// Fermeture du monoïde des transformations jusqu'à la profondeur donnée.
// Les codes sont des tableaux d'images. Un mot canonique par image suffit.
// Un graphe de plusieurs centaines d'états ne nécessite pas de matérialiser
// toutes les fonctions possibles sur le support.
export function synthesize(model,bound) {
  const ids=model.transitions.map((_,i)=>i)
  const code=tr=>tr.join(',')
  const start=ids.map(i=>follow(model,i,'x'))
  const seen=new Set([code(start)])
  let layer=[{out:start,word:''}], evaluated=0
  for(let depth=1;depth<=bound;depth++) {
    const next=[]
    for(const {out,word} of layer)for(const a of letters) {
      const candidate=out.map(i=>model.transitions[i][a])
      evaluated++
      if(candidate.every((v,i)=>v===i)) return {word:word+a,evaluated}
      if(!seen.has(code(candidate))) {
        seen.add(code(candidate))
        next.push({out:candidate,word:word+a})
      }
    }
    layer=next
  }
  return {word:null,evaluated}
}

// Plan robuste avec la nouvelle opération. On part de la cible et on
// calcule les antécédents possibles par clôture, comme dans le lot B1.
export function predecessors(model,goal,actions) {
  const ids=model.transitions.map((_,i)=>i)
  return least(ids,W=>ids.filter(i=>goal.has(i)||actions.some(w=>W.has(follow(model,i,w)))))
}

// Tester un retour local. Le préfixe x est le geste à annuler.
// Le dernier x est une sonde, exécutée pour tester l'équivalence future.
export function search(lab,candidates,future=true) {
  const {peek,cost}=lab
  let attempts=0
  for(const word of candidates){
    attempts++
    const trial='x'+word
    if(peek(trial)!==peek(''))continue
    if(future && peek(trial+'x')!==peek('x'))continue
    return {word,attempts,...cost()}
  }
  return {word:null,attempts,...cost()}
}
export const prefer=(front,tail)=>[...new Set([...front,...tail])]
