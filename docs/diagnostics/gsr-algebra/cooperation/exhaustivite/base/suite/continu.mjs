// B61. Une entrée de la politique est une croyance sur les états
// actuels. Chaque état garde la réponse relative au départ (B18).
import {program} from './strates.mjs'

export function execute(plan,step,budget=Infinity){
  let node=plan.policy.get(plan.root)
  const trace=[]
  if(!node)return {status:'sans garantie',trace}
  while(node.rank){
    if(trace.length>=budget)return {status:'budget',trace}
    const value=step(node.name)
    trace.push([node.name,value])
    const target=new Map(node.edges).get(value)
    node=plan.policy.get(target)
    if(!node)return {status:'hors modèle',trace}
  }
  return {status:'identifié',trace,answer:node.answer}
}

// B62. Toutes les branches d'un geste doivent permettre de conclure.
// Les liens entre branches codent la conjonction à arité variable.
export const winningRules=[
  'Win b,Pure b',
  'Prefix b a e,First b a e,Branch b a e t,Win t',
  'Prefix b a f,Prefix b a e,Next b a e f,Branch b a f t,Win t',
  'Good b a,Prefix b a e,Last b a e',
  'Win b,Good b a'
]
const solve=program([winningRules,[
  'Lost b,Node b,!Win b'
]])

export function verify(plan){
  const Node=[],Pure=[],Branch=[],First=[],Last=[],Next=[]
  for(const [b,node] of plan.nodes){
    Node.push([b])
    if(node.ready)Pure.push([b])
    for(const {name,edges} of node.choices){
      First.push([b,name,0])
      Last.push([b,name,edges.length-1])
      for(const [i,[,t]] of edges.entries()){
        Branch.push([b,name,i,t])
        if(i)Next.push([b,name,i-1,i])
      }
    }
  }
  return solve({Node,Pure,Branch,First,Last,Next})
}
