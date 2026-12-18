// B216. Révision et fusion partagent la distance aux ensembles de modèles de B150.
import {program} from './strates.mjs'
import {theories} from './clauses-ga03.mjs'
import {interrupted} from './logique-gi01.mjs'
import {scale,arithmetic} from './echelle-ga06.mjs'
import {names} from './archive.mjs'

const near=program([[
  ...arithmetic,
  'Has i,Source i p q,Old i u',
  'Count v u z z,World v,Old i u,Zero z',
  'Count v u j d,Count v u i d,Var i j x,Bit v x b,Bit u x b',
  'Count v u j e,Count v u i d,Var i j x,Bit v x b,!Bit u x b,Inc d e',
  'Distance v u d,Count v u n d,End n',
  'Far v i d,Old i u,Distance v u d,Old i w,Distance v w e,Less e d'
],[
  'Missing i,Source i p q,!Has i',
  'BadSource,Missing i'
],[
  'Nearest v i u d,Old i u,Distance v u d,!Far v i d',
  'Total v z z,World v,Zero z,!BadSource',
  'Total v j e,Total v k d,Source i k j,Nearest v i u q,Add d q e',
  'Score v d,Total v n d,Last n',
  'Beaten v,Score v d,Score u e,Less e d'
],[
  'Optimal v,Score v d,!Beaten v',
  'Changed v i u x,Optimal v,Nearest v i u d,Bit v x b,!Bit u x b',
  'Selected v x b,Optimal v,Bit v x b',
  'Some,Optimal v'
],[
  'EmptyTarget,Last n,!BadSource,!Some'
]])
function closest(variables,t,domain,inputs){
  const World=domain.map(x=>[x]),Source=[],Old=[]
  for(const [k,[i,models]] of inputs.entries()){
    Source.push([i,k,k+1])
    for(const u of models)Old.push([i,u])
  }
  return near({...scale(variables.length*(inputs.length+1)),World,Bit:t.Bit,Source,Old,
    Var:variables.map((x,k)=>[k,k+1,x]),End:[[variables.length]],Last:[[inputs.length]]})
}
const allowed=program([['Candidate i w,Model i w,Model h w,Hard h']])
function prepare({variables,hard=[]},theoriesIn,budget){
  const t=theories(variables,[{id:'#hard',clauses:hard},...theoriesIn.map(({id,clauses})=>({id,clauses}))],budget)
  if(!t)return null
  const Model=t.db('Model'),p=allowed({Model,Hard:[['#hard']]})
  return {t,models:id=>Model.filter(([i])=>i===id).map(([,w])=>w),
    candidates:id=>p('Candidate').filter(([i])=>i===id).map(([,w])=>w)}
}
export function merge(spec,budget=4096){
  const a=prepare(spec,spec.sources,budget)
  if(!a)return interrupted
  return {status:'complete',worlds:a.t,proof:closest(spec.variables,a.t,a.models('#hard'),
    spec.sources.map(({id})=>[id,a.models(id)]))}
}
const rollback=program([[
  'Branch h,Head h','Branch p,Branch h,Parent h p',
  'Below h p,Parent h p','Below h q,Below h p,Parent p q',
  'Invalid h,Evidence h e,Withdraw e',
  'Invalid h,Below h p,Invalid p',
  'Invalid h,Version h,!Exists h'
],[
  'Valid h,Branch h,!Invalid h',
  'Shadow p,Valid h,Below h p',
  'Any,Valid h'
],[
  'Active h,Valid h,!Shadow h',
  'Current h w,Active h,Snapshot h w',
  'Unavailable,Head h,!Any'
]])
export function revise(spec,budget=4096){
  const {versions,head,withdraw=[]}=spec
  const a=prepare(spec,versions,budget)
  if(!a)return interrupted
  const snapshots=new Map(),changes=new Map(),Parent=[],Evidence=[],Snapshot=[],Exists=[]
  for(const [k,{id,parent,evidence}] of versions.entries()){
    if(k===0?parent!==undefined:!snapshots.has(parent))throw Error('parent')
    if(k||evidence!==undefined){names([evidence]);Evidence.push([id,evidence])}
    let models=a.candidates(id)
    if(k){
      Parent.push([id,parent])
      const p=closest(spec.variables,a.t,models,[[parent,snapshots.get(parent)]])
      models=p('Optimal').flat()
      changes.set(id,p)
    }
    snapshots.set(id,Object.freeze(models))
    for(const w of models){Snapshot.push([id,w]);Exists.push([id])}
  }
  if(!snapshots.has(head))throw Error('version')
  const proof=rollback({Head:[[head]],Parent,Evidence,Snapshot,Exists,Withdraw:names(withdraw),
    Version:names([...snapshots.keys()])})
  return {status:'complete',proof,worlds:a.t,snapshots,changes}
}
