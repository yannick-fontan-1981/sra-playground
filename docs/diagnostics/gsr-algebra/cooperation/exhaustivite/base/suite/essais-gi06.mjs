import {program} from './strates.mjs'
import {name} from './archive.mjs'
import {audit} from './audit-gi03.mjs'
import {tuples} from './motifs-gi06.mjs'
import {plan} from './plan-gi06.mjs'
import {take} from './machines-gi02.mjs'

const cases=program([[
  'Marginal i x,Sample e i x',
  'Mismatch q e,Digit q i x,Example e,!Sample e i x'
],[
  'Foreign q,Digit q i x,!Marginal i x',
  'Known q,Row q,Example e,!Mismatch q e'
],[
  'Novel q,Row q,!Known q,!Foreign q',
  'Required q i x,Novel q,Digit q i x'
]])
const report=program([[
  'Any,Novel q','Counterexample q,Novel q,Lost q',
  'Missing q,Novel q,!Won q','Gap,Missing q'
],[
  'Empty,!Any','Success,Any,!Gap'
]])

// Les exemples de même arité décrivent les fonctions, jamais leurs commandes.
export function generalize(env,{width,start,ticks}){
  if(env.status!=='complete')return {status:env.status}
  if(!Number.isSafeInteger(width)||width<1)throw Error('largeur invalide')
  const Sample=[],Example=[]
  for(const {id,sample} of env.records)if(sample?.length===width){
    Example.push([id])
    sample.forEach((x,i)=>{
      if(!name(x))throw Error('fonction absente')
      Sample.push([id,i+1,x])
    })
  }
  const domain=[...new Set(Sample.map(([,,x])=>x))]
  const rows=tuples(domain,width,env.budget)
  if(!rows)return {status:'interrupted'}
  const p=cases({...rows,Sample,Example})
  const groups=new Map(p('Novel').map(([q])=>[q,[]]))
  for(const [q,i,x] of p('Required'))groups.get(q)[i-1]=x
  const Won=[],Lost=[],plans=new Map()
  for(const [q,steps] of groups){
    const {proof}=plan(env,{steps,start,ticks})
    plans.set(q,proof)
    for(const [] of proof('Solved'))Won.push([q])
    for(const [] of proof('Failed'))Lost.push([q])
  }
  const proof=report({Novel:p('Novel'),Won,Lost})
  return {status:'complete',cases:p,plans,proof}
}

const contrast=program([[
  'Test i j m v s d,Query x e g b h r,Run i x e g b,Engine i h,Engine j h,Remove i j m v,Memory m v,Gain i j r s d',
  'Harm m v,Test i j m v s d,Negative s',
  'Other m v,Test i j m v s d,!Negative s',
  'Tried m v,Test i j m v s d',
  'Mixed m v,Harm m v,Other m v'
],[
  'Suspend m v,Harm m v,!Other m v',
  'Unknown m v,Memory m v,!Tried m v'
]])
// Registre d'évaluation distinct. Le retrait vaut pour la requête testée.
export function transferAudit(log,scale,{start,world,seed,budget,engine,axis,memories}){
  if(!['commands','levels'].includes(axis))throw Error('axe invalide')
  if(new Set(memories.map(([m])=>m)).size!==memories.length)throw Error('identifiant de souvenir ambigu')
  const data=log.tables('Engine Run')
  if(new Set(data.Engine.map(([i])=>i)).size!==data.Engine.length)throw Error('moteur ambigu')
  const p=audit(log,scale)
  const proof=contrast({...data,...take(p,'Remove Gain'),Memory:memories,Negative:[[-1]],
    Query:[[start,world,seed,budget,engine,axis]]})
  return {proof,withdraw:proof('Suspend').map(([m])=>m)}
}
