// B67–B69. Le nombre de réponses initiales encore possibles est
// minimisé au pire cas. À égalité, préférer la branche plus courte. Un arrêt est toujours possible.
import {beliefs} from './interfaces.mjs'

export function inquiry(initial,answers,tests){
  const graph=beliefs(initial,answers,tests)
  const {root,nodes,expand}=graph
  const cache=new Map()
  const count=id=>new Set(nodes.get(id).states.map(s=>answers[s])).size
  const before=count(root)
  function forced(choice,d,early=false){
    const next=choice.edges.map(([,id])=>solve(id,d-1,early))
    return {...choice,left:Math.max(...next.map(r=>r.left)),rank:1+Math.max(...next.map(r=>r.rank))}
  }
  function solve(id,d,early=false){
    const key=Number(early)+"/"+d+'/'+id
    if(cache.has(key))return cache.get(key)
    let best={left:count(id),rank:0}
    if(d&&best.left>1)for(const choice of expand(id)){
      const r=forced(choice,d,early)
      if(r.left<best.left||r.left===best.left&&r.rank<best.rank)best=r
      if(early&&best.left===1)break
    }
    cache.set(key,best)
    return best
  }
  function horizon(limit,all){
    if(limit!==Infinity&&(!Number.isSafeInteger(limit)||limit<0))throw RangeError('horizon')
    // Un arbre minimal ne répète pas une croyance sur une branche.
    // En recherche courte, les sous-arbres déjà gagnants sont coupés.
    for(let d=0;;d++){
      const best=solve(root,d,!all)
      if(!all&&best.left===1||d===limit||d>=nodes.size)return d
    }
  }
  function plan(limit=Infinity){
    const d=horizon(limit,false),best=solve(root,d,true),policy=new Map()
    const key=(b,t)=>t+'/'+b
    function visit(b,t){
      const id=key(b,t)
      if(policy.has(id))return id
      const r=solve(b,t,true)
      policy.set(id,r.rank?{name:r.name,rank:r.rank,edges:r.edges.map(([v,c])=>[v,visit(c,t-1)])}
        :{rank:0,answer:answers[nodes.get(b).states[0]]})
      return id
    }
    const ok=best.left===1
    return {root:ok?visit(root,d):key(root,d),policy,cost:ok?best.rank:Infinity,
      status:ok?'garanti':d>=nodes.size?'impossible':'budget',depth:d,size:nodes.size}
  }
  function scores(limit=Infinity){
    const d=horizon(limit,true)
    if(!d||before===1)return []
    const best=solve(root,d)
    return [...expand(root)].map(c=>{
      const r=forced(c,d)
      return {name:c.name,immediate:before-forced(c,1).left,gain:before-r.left,
        regret:r.left-best.left,remaining:r.left,guaranteed:r.left===1,
        complete:d>=nodes.size,cost:r.left===1?r.rank:Infinity}
    })
  }
  return {plan,scores}
}
