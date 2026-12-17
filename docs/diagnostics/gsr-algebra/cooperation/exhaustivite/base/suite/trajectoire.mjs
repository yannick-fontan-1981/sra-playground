// B63. Un capteur courant et un pas irréversible à la fois.
// Les mémoires proposées décrivent des histoires, jamais des états du juge.
import {letters,follow} from './apprentissage.mjs'

export function clocks(bound){
  if(!Number.isSafeInteger(bound)||bound<1)throw RangeError('borne de période')
  const hypotheses=[{name:'image',start:0,next:()=>0}]
  for(let d=2;d<=bound;d++)for(const a of letters)
    hypotheses.push({name:a+'/'+d,start:0,next:(m,b)=>a===b?(m+1)%d:m})
  return hypotheses
}

export function candidate(memory,first){
  const ids=new Map(),observations=[],transitions=[]
  function intern(o,m){
    for(const v of [o,m])if(typeof v!=='string'&&!Number.isSafeInteger(v))
      throw Error('symbole ou mémoire non canonique')
    const k=JSON.stringify([o,m])
    if(!ids.has(k)){
      ids.set(k,observations.length)
      observations.push(o)
      transitions.push({})
    }
    return ids.get(k)
  }
  let m=memory.start,state=intern(first,m),cursor=0
  return {
    name:memory.name,observations,transitions,
    get current(){return state},
    catchUp(trace){
      while(cursor<trace.length){
        const [a,o]=trace[cursor++]
        m=memory.next(m,a,observations[state],o)
        const t=intern(o,m),row=transitions[state]
        if(row[a]!==undefined&&row[a]!==t)return false
        row[a]=t
        state=t
      }
      return true
    }
  }
}

// Plus court trajet connu vers un geste encore non observé.
export function frontier(model,start){
  const seen=new Set([start]),queue=[[start,'']]
  for(const [s,path] of queue)for(const a of letters){
    const t=model.transitions[s][a]
    if(t===undefined)return path+a
    if(!seen.has(t)){
      seen.add(t)
      queue.push([t,path+a])
    }
  }
  return null
}

// Produit de deux parties closes. null certifie l'accord pour tout suffixe.
export function contrast(left,right,i=left.current,j=right.current){
  const seen=new Set(),queue=[[i,j,'']]
  for(const [s,t,path] of queue){
    const key=s+','+t
    if(seen.has(key))continue
    seen.add(key)
    if(left.observations[s]!==right.observations[t])return path
    for(const a of letters)queue.push([follow(left,s,a),follow(right,t,a),path+a])
  }
  return null
}

export function learnStream(first,step,memories,budget){
  if(!Number.isSafeInteger(budget)||budget<0)throw RangeError('budget de gestes')
  const trace=[],metrics={experiments:0,contrasts:0}
  const finish=(status,extra={})=>({status,trace,metrics,...extra})
  function perform(path){
    metrics.experiments++
    for(const a of path){
      if(trace.length>=budget)return false
      trace.push([a,step(a)])
    }
    return true
  }
  let live=[]
  // Relire les faits enregistrés ne déclenche aucun geste.
  for(const memory of memories){
    const model=candidate(memory,first)
    while(model.catchUp(trace)){
      const path=frontier(model,model.current)
      if(path===null){live.push(model);break}
      if(!perform(path))return finish('budget')
    }
  }
  for(;;){
    live=live.filter(m=>m.catchUp(trace))
    if(!live.length)return finish('hors famille')
    const best=live[0]
    let test=null
    for(const m of live.slice(1)){
      test=contrast(best,m)
      if(test!==null)break
    }
    if(test===null)break
    metrics.contrasts++
    if(!perform(test))return finish('budget')
  }
  live.sort((a,b)=>a.transitions.length-b.transitions.length)
  const {name,current,transitions,observations}=live[0]
  const model={name,current,transitions,observations},survivors=live.map(m=>m.name)
  // Le passé peut contenir des bifurcations devenues inaccessibles.
  for(const m of live){
    const missing=frontier(m,0)
    if(missing!==null)return finish('avenir',{model,survivors,missing})
  }
  for(const m of live.slice(1)){
    const difference=contrast(model,m,0,0)
    if(difference!==null)return finish('avenir',{model,survivors,difference})
  }
  return finish('départ et avenir',{model,survivors})
}
