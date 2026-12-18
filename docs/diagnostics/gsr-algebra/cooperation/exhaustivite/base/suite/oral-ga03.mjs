// B237. E14-10. Modèle oral binaire, valeur de repli 0 pour omission ou égalité.
import {program} from './strates.mjs'
import {scale,arithmetic,natural} from './echelle-ga06.mjs'
import {names} from './archive.mjs'
import {interrupted} from './logique-gi01.mjs'

const threshold=program([[
  ...arithmetic,
  'Within,Fault f,Add f f u,Add u f v,Size n,Less v n'
],[
  'Possible,Classical,Within','Impossible,Classical,!Within'
]])
const run=program([[
  ...arithmetic,
  'Decision i x v,Leaf i,Direct i x v',
  'Ballot i x j k v,Own i x j k,Direct i x v',
  'Ballot i x j k v,Via i x j k u,Decision u x v',
  'Score i x z z z,Voter i x,Zero z',
  'Score i x k p b,Score i x j a b,Ballot i x j k v,One v,Inc a p',
  'Score i x k a p,Score i x j a b,Ballot i x j k v,Zero v,Inc b p',
  'Decision i x v,Score i x k a b,End i k,Less b a,One v',
  'Decision i x v,Score i x k a b,End i k,Less a b,Zero v',
  'Decision i x v,Score i x k a a,End i k,Zero v',
  'Output x v,Root i,Decision i x v,Honest x',
  'Conflict x y,Output x a,Output y b,Less a b',
  'Wrong x,Output x a,HonestCommander,Order b,!Same a b'
]])
const code=JSON.stringify
export function broadcast({nodes,commander,order,f,faults=[],messages=[],synchronous,oral,complete},budget=4096){
  const n=names(nodes).length
  if(n<3||natural(f)>=n||!nodes.includes(commander)||![0,1].includes(order)||
    names(faults).length>f||faults.some(x=>!nodes.includes(x)))throw Error('configuration')
  natural(budget)
  const clauses=scale(n)
  const proof=threshold({...clauses,Size:[[n]],Fault:[[f]],Classical:
    synchronous===true&&oral===true&&complete===true?[[]]:[]})
  if(!proof('Possible').length)return {status:proof('Impossible').length?'impossible':'outside',proof}
  const overrides=new Map()
  for(const [path,x,v] of messages){
    const k=code([path,x])
    if(!Array.isArray(path)||path[0]!==commander||path.length>f+1||!faults.includes(path.at(-1))||
      new Set([...path,x]).size!==path.length+1||[...path,x].some(y=>!nodes.includes(y))||
      ![0,1].includes(v)||overrides.has(k))throw Error('message')
    overrides.set(k,v)
  }
  const paths=[],Direct=[],Via=[],Own=[],Voter=[],End=[],Leaf=[]
  function send(path,value,remaining,depth){
    if(paths.length>=budget)return null
    const id=paths.length
    paths.push(path)
    const inputs=remaining.map(x=>faults.includes(path.at(-1))?overrides.get(code([path,x]))??0:value)
    remaining.forEach((x,j)=>Direct.push([id,x,inputs[j]]))
    if(!depth){Leaf.push([id]);return id}
    End.push([id,remaining.length])
    for(const [j,y] of remaining.entries()){
      const u=send([...path,y],inputs[j],remaining.filter(x=>x!==y),depth-1)
      if(u===null)return null
      Voter.push([id,y])
      for(const x of remaining){
        if(x===y)Own.push([id,x,j,j+1])
        else Via.push([id,x,j,j+1,u])
      }
    }
    return id
  }
  const root=send([commander],order,nodes.filter(x=>x!==commander),f)
  if(root===null)return {...interrupted,proof}
  const trace=run({...clauses,Direct,Via,Own,Voter,End,Leaf,Root:[[root]],One:[[1]],Order:[[order]],
    Honest:nodes.filter(x=>!faults.includes(x)).map(x=>[x]),HonestCommander:faults.includes(commander)?[]:[[]],
    Same:[[0,0],[1,1]]})
  return {status:'complete',proof,trace,paths}
}
