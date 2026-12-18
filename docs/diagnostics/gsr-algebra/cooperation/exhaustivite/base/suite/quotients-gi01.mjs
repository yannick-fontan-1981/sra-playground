import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {behavior,take} from './machines-gi02.mjs'

// L'action sur les commandes peut différer de celle sur les états.
const orbit=program([[
  'Hit g y,Image g x y','Offered g b,Rename g a b',
  'GoalLost g x,Image g x y,Goal x,!Goal y',
  'GoalLost g x,Image g x y,Goal y,!Goal x',
  'Violation g x a y,Edge x a y,Image g x u,Rename g a b,Image g y v,!Edge u b v'
],[
  'Invalid g,Generator g,Vertex x,!Hit g x',
  'Invalid g,Generator g,Action a,!Offered g a',
  'Invalid g,GoalLost g x','Invalid g,Violation g x a y','Bad,Invalid g'
],[
  'Verified,Ready,!Bad',
  'Related x x,Verified,Vertex x',
  'Related x y,Related x u,Image g u y',
  'Transport x a x a,Verified,Vertex x,Action a',
  'Transport x a y b,Transport x a u c,Image g u y,Rename g c b',
  'Before x y,Next x y','Before x z,Before x y,Next y z',
  'Later x,Related x y,Before y x'
],[
  'Class x r,Related x r,!Later r',
  'Target r,Class x r,Goal x',
  'Quotient r a s,Class r r,Edge r a v,Class v s',
  'Lift r a s x b y,Quotient r a s,Transport r a x b,Edge x b y,Class y s'
]])
export function symmetries({states,actions,edges,goals,generators}){
  const Image=[],Rename=[]
  function vector(g,domain,values,into){
    if(domain.length!==values.length)throw Error('fonction incomplète')
    domain.forEach((x,i)=>{
      if(!domain.includes(values[i]))throw Error('hors domaine')
      into.push([g,x,values[i]])
    })
  }
  generators.forEach(({images,commands=actions},g)=>{
    vector(g,states,images,Image);vector(g,actions,commands,Rename)
  })
  if(goals.some(x=>!states.includes(x))||edges.some(([x,a,y])=>
    !states.includes(x)||!states.includes(y)||!actions.includes(a)))throw Error('graphe')
  return orbit({Vertex:names(states),Action:names(actions),Generator:generators.map((_,g)=>[g]),
    Next:states.slice(1).map((x,i)=>[states[i],x]),Goal:names(goals),Edge:edges,Image,Rename,Ready:[[]]})
}

const group=program([[
  'Pair x y,Object x,Object y',
  'Known x k,Start x k u',
  'CertainGap x y k,Start x k u,Start y k v,Separated u v',
  'Different x y,CertainGap x y k',
  'Agreement x y k,Start x k u,Start y k v,Eq u v'
],[
  'Absent x k,Object x,Context k,!Known x k',
  'Missing x y,Pair x y,Context k,!Agreement x y k'
],[
  'Equivalent x y,Pair x y,!Missing x y',
  'Unknown x y,Missing x y,!Different x y'
]])
// La lecture observable doit inclure tous les effets jugés pertinents.
export function categories(spec,{objects,contexts,starts}){
  if(!contexts.length)throw Error('contexte vide')
  const keys=new Set()
  for(const [x,k,u] of starts){
    const key=JSON.stringify([x,k])
    if(!objects.includes(x)||!contexts.includes(k)||!Number.isInteger(u)||u<0||
      u>=spec.size||keys.has(key))throw Error('contexte invalide')
    keys.add(key)
  }
  const model=behavior(spec)
  if(model.status!=='complete')return {status:'unknown'}
  const proof=group({...take(model.proof,'Eq Separated'),Start:starts,Object:names(objects),Context:names(contexts)})
  return {status:'complete',model,proof}
}
