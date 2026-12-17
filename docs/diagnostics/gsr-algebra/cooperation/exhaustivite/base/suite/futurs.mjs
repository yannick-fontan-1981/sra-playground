// B65. État de départ 0. Hypothèses finies, déterministes et totales.
import {contrast} from './trajectoire.mjs'
import {execute} from './continu.mjs'

function partition(pool){
  const groups=new Map()
  for(const h of pool){
    const v=h.model.observations[h.current]
    if(!groups.has(v))groups.set(v,[])
    groups.get(v).push(h)
  }
  return groups
}

// Un témoin minimal contre la référence est minimal pour la famille.
function question([first,...others]){
  let word=null
  for(const h of others){
    const w=contrast(first.model,h.model,first.current,h.current)
    if(w!==null&&(word===null||w.length<word.length))word=w
    if(word?.length===1)break
  }
  return word
}

export function predictor(models){
  const policy=new Map(),queue=[]
  function enqueue(pool){
    queue.push(pool)
    return queue.length-1
  }
  const roots=new Map()
  for(const [o,pool] of partition(models.map((model,index)=>({model,index,current:0}))))
    roots.set(o,enqueue(pool))
  for(const [id,pool] of queue.entries()){
    const word=question(pool)
    if(word===null){
      const {index,current,model}=pool[0]
      const answer={index,current}
      for(const h of pool){
        const difference=contrast(model,h.model,0,0)
        if(difference!==null){
          answer.witness={other:h.index,difference}
          break
        }
      }
      policy.set(id,{rank:0,answer})
      continue
    }
    const name=word[0],edges=[]
    const groups=partition(pool.map(h=>({...h,current:h.model.transitions[h.current][name]})))
    for(const [o,next] of groups)edges.push([o,enqueue(next)])
    policy.set(id,{name,edges})
  }
  for(let i=queue.length-1;i>=0;i--){
    const node=policy.get(i)
    if(node.edges)node.rank=1+Math.max(...node.edges.map(([,j])=>policy.get(j).rank))
  }
  return (first,step,budget)=>{
    if(!roots.has(first))return {status:'hors modèle',trace:[]}
    return execute({policy,root:roots.get(first)},step,budget)
  }
}
