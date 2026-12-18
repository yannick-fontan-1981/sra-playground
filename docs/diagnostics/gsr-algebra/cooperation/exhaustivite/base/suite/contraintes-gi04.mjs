import {program} from './strates.mjs'
import {different} from './termes.mjs'
import {names} from './archive.mjs'
import {tuples} from './motifs-gi06.mjs'
import {booleanSearch} from './gi01-recherche.mjs'

const satisfy=program([[
  'Bind h v x,Digit h i x,Var i v',
  'Collision h,Bind h v x,Bind h w x,Distinct v w,Inject',
  'Read h c r z,Row h,Option c r,Zero z',
  'Read h c r j,Read h c r i,Slot c i j v,Bind h v x,Cell c r j x',
  'Pass h c,Read h c r n,End c n'
],[
  'Counter h c,Row h,End c n,!Pass h c',
  'Bad h,Counter h c','Bad h,Collision h'
],[
  'Solution h,Row h,!Bad h','Value h v x,Solution h,Bind h v x'
]])
export function assign(variables,domain,constraints=[],injective=false,budget=4096){
  names(variables);names(domain)
  if(!domain.length)throw Error('domaine vide')
  const words=tuples(domain,variables.length,budget)
  if(!words)return {status:'interrupted'}
  const End=[],Option=[],Slot=[],Cell=[]
  for(const [c,{scope,rows}] of constraints.entries()){
    End.push([c,scope.length])
    scope.forEach((v,i)=>{
      if(!variables.includes(v))throw Error('variable')
      Slot.push([c,i,i+1,v])
    })
    rows.forEach((row,r)=>{
      if(row.length!==scope.length||row.some(x=>!domain.includes(x)))throw Error('tuple')
      Option.push([c,r])
      row.forEach((x,i)=>Cell.push([c,r,i+1,x]))
    })
  }
  return {status:'complete',proof:satisfy({...words,End,Option,Slot,Cell,Zero:[[0]],
    Var:variables.map((v,i)=>[i+1,v]),Inject:injective?[[]]:[],Distinct:different(variables)})}
}

// P05. Les tests sont toutes les bijections. Les observations peuvent avoir des doublons.
const contrast=program([[
  'At j a x,Past j,Seen j a x','At j a x,Trial j,Value j a x',
  'Scene j,Past j','Scene j,Trial j',
  'Filled j x,At j a x',
  'Criterion c,Any c','Criterion c,Specific c'
],[
  'Miss j c,Scene j,Any c,Place x,!Filled j x',
  'Miss j c,Scene j,Want c a x,!At j a x'
],[
  'Prediction j c b,Miss j c,No b',
  'Prediction j c b,Scene j,Criterion c,Yes b,!Miss j c',
  'Wrong c j,Prediction j c b,Answer j d,Flip b d',
  'Out c,Wrong c j'
],[
  'Live c,Criterion c,!Out c',
  'After j b c,Trial j,Live c,Prediction j c b',
  'Ask j c d,After j b c,After j e d,Flip b e'
]])
export function victory(actors,places,hypotheses,observations,budget=4096){
  if(actors.length!==places.length)throw Error('tailles')
  const maps=assign(actors,places,[],true,budget)
  if(!maps.proof)return maps
  const Want=[],Seen=[],Answer=[],Past=[]
  function place(id,row,dest){
    if(row.length!==actors.length||row.some(x=>!places.includes(x)))throw Error('positions')
    row.forEach((x,i)=>dest.push([id,actors[i],x]))
  }
  hypotheses.forEach((row,i)=>{
    names(row);place(i,row,Want)
  })
  observations.forEach(([row,y],i)=>{
    if(y!==0&&y!==1)throw Error('observation')
    const j=-1-i
    Past.push([j]);Answer.push([j,y]);place(j,row,Seen)
  })
  return {status:'complete',proof:contrast({Want,Seen,Answer,Past,Place:names(places),
    Specific:hypotheses.map((_,i)=>[i]),Any:[[-1]],Trial:maps.proof('Solution'),Value:maps.proof('Value'),
    Yes:[[1]],No:[[0]],Flip:[[0,1],[1,0]]})}
}

const project=program([[
  'Shared x,Left x,Right x',
  'Different a b,LBit a x y,RBit b x z,Flip y z',
  'Literal a x y,LBit a x y,Shared x'
],[
  'Compatible a b,LModel a,RModel b,!Different a b',
  'Overlap,Compatible a b'
],[
  'Interpolant,Ready,!Overlap','Clause a,Interpolant,LModel a',
  'Term a x y,Clause a,Literal a x y'
]])
export function interpolate(left,right,budget=4096){
  const data={Ready:[[]],Flip:[[0,1],[1,0]],Left:left.variables.map(x=>[x]),Right:right.variables.map(x=>[x])}
  for(const [s,circuit] of [['L',left],['R',right]]){
    const r=booleanSearch(circuit,{mode:'all',maxCandidates:budget})
    if(!r.exhaustive)return {status:'interrupted'}
    data[s+'Model']=r.models.map(({id})=>[id])
    data[s+'Bit']=r.models.flatMap(({id,bits})=>bits.map(([x,y])=>[id,x,y]))
  }
  return {status:'complete',proof:project(data)}
}

// E25-08. Même schéma avant et après transfert. Aucun test arithmétique dans l'adaptateur.
const kernel=program([[
  'Coincide d a x y,Image d a x u,Image d a y u',
  'Collision d a x y,Coincide d a x y,Diff d x y',
  'Unsafe d a,Collision d a x y'
],[
  'Guard d a,Parameter d a,!Unsafe d a',
  'Refuted d e a x y,Guard d a,Collision e a x y'
]])
export function cancellation(domains){
  names(domains.map(d=>d.id))
  const Image=[],Parameter=[],Diff=[]
  for(const {id,inputs,operations} of domains){
    names(inputs);names(operations.map(([a])=>a))
    for(const [x,y] of different(inputs))Diff.push([id,x,y])
    for(const [a,values] of operations){
      if(values.length!==inputs.length)throw Error('table incomplète')
      Parameter.push([id,a])
      inputs.forEach((x,i)=>Image.push([id,a,x,values[i]]))
    }
  }
  return kernel({Image,Parameter,Diff})
}
