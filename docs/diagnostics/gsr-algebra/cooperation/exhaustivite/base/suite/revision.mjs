// B70. Numéroter les états de mémoire dans l'ordre de découverte
// en parcourant leurs deux colonnes. Ne matérialiser qu'une table à la fois.
import {letters} from './apprentissage.mjs'
import {candidate,frontier} from './trajectoire.mjs'

export function* automata(){
  for(let n=1;;n++){
    const row=[]
    function* fill(max){
      const i=row.length
      if(i===2*n){
        const t=row.slice()
        yield {start:0,size:n,next:(s,a)=>t[2*s+letters.indexOf(a)]}
        return
      }
      if(i>=2*(max+1))return
      for(let j=0;j<=Math.min(n-1,max+1);j++){
        row.push(j)
        yield* fill(Math.max(max,j))
        row.pop()
      }
    }
    yield* fill(0)
  }
}

export function reviser(first){
  const trace=[],stream=automata()
  let model,size=0,tried=0,revisions=0
  function search(budget){
    if(!Number.isSafeInteger(budget)||budget<0)throw RangeError('budget de propositions')
    while(!model&&budget>0){
      budget--
      const memory=stream.next().value
      tried++
      const m=candidate(memory,first)
      if(m.catchUp(trace)){model=m;size=memory.size}
    }
    return {status:model?'provisoire':'recherche',size:model?size:null,position:model?.current,tried,revisions,steps:trace.length}
  }
  function predict(word){
    if(!model)return {status:'recherche'}
    let s=model.current
    for(const a of word){
      if(!letters.includes(a))throw Error('geste')
      s=model.transitions[s][a]
      if(s===undefined)return {status:'inconnu'}
    }
    return {status:'provisoire',value:model.observations[s]}
  }
  function observe(a,o){
    if(!letters.includes(a))throw Error('geste')
    if(typeof o!=='string'&&!Number.isSafeInteger(o))throw Error('lecture')
    trace.push([a,o])
    if(model&&!model.catchUp(trace)){
      revisions++
      model=undefined
    }
  }
  return {search,predict,observe,probe:()=>model?frontier(model,model.current):undefined}
}
