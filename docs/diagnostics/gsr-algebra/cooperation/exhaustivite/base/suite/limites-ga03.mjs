// B243. Réduction de l'arrêt vers l'atteignabilité et diagonale à la demande.
import {description,machine} from './piles.mjs'
import {compileVM} from './machine-b25.mjs'
import {graphProof} from './chemins-gi02.mjs'
import {range} from './reductions.mjs'
import {program} from './strates.mjs'
import {natural} from './echelle-ga06.mjs'

const signal=program([[
  'Label i b,Target i q,Halt q,On b',
  'Label i b,Target i q,Active q,Off b'
]])
// Seule la destination contrôle la lampe. L'éventuel flux du programme est ignoré.
export function lamp(run,input){
  const {alphabet,start,table}=description(run)
  const states=[...new Set(table.map(([q])=>q))]
  const p=signal({Target:table.map(([,,,q],i)=>[i,q]),Active:states.map(q=>[q]),
    Halt:[['ok'],['non']],Off:[['']],On:[['1']]})
  const labels=new Map(p('Label')),transitions=new Map()
  table.forEach(([q,l,r,u,a,b],i)=>{
    if([...a].length>2||[...b].length>2)throw Error('format B25')
    transitions.set(JSON.stringify([q,l,r]),[u,a,b,labels.get(i)])
  })
  if(typeof input!=='string'||[...input].some(x=>!alphabet.includes(x)))throw Error('entrée')
  const target=machine(alphabet,states,start,(...args)=>transitions.get(JSON.stringify(args)))
  const simulate=compileVM(target)
  return {target,input,method:'recognizer',prefix(budget){
    const {out,steps}=simulate(input,natural(budget))
    return {steps,status:out==='1'?'reached':'unknown'}
  }}
}
export function finiteLamp({size,start,lit,actions,responses}){
  if(!Number.isSafeInteger(size)||size<=0)throw Error('taille')
  const p=graphProof({size,allowed:range(size),initial:[start],goals:lit,safe:[],actions,responses})
  return {proof:p,method:p('Closed').length?'decider':'partial',
    status:p('HasGoal').length?'reached':p('NoGoal').length?'unreachable':'unknown'}
}

const oppose=program([[
  'Diff i x y,Sample i i x,Flip x y'
]])
// Un indice est un mot binaire canonique, sans borne sur le nombre théorique de bits.
export function diagonal(read){
  return index=>{
    if(typeof index!=='string'||!/^(0|1[01]*)$/.test(index))throw Error('indice')
    const bit=read(index,index)
    if(bit===undefined)return {status:'unknown',index}
    if(bit!==0&&bit!==1)throw Error('bit')
    const p=oppose({Sample:[[index,index,bit]],Flip:[[0,1],[1,0]]})
    const [[i,x,y]]=p('Diff')
    return {status:'witness',index:i,source:x,bit:y}
  }
}

// Étape k d'une énumération équitable pour une liste indexée sans fin.
export function stage(at,k){
  natural(k)
  const reached=[]
  for(let i=0;i<=k;i++){
    const {run,input}=at(i)
    const hit=lamp(run,input).prefix(k)
    if(hit.status==='reached')reached.push([i,hit.steps])
  }
  return reached
}
