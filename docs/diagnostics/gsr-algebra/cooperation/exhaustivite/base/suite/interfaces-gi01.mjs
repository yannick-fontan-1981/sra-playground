// B189. P01, V06, V08.
import {program} from './strates.mjs'
import {assign} from './contraintes-gi04.mjs'
import {partition} from './tables-gi01.mjs'
import {take} from './machines-gi02.mjs'
import {names} from './archive.mjs'
import {interrupted} from './logique-gi01.mjs'

const connect=program([[
  'Void h,Value h v x,!Entity x',
  'Mismatch t h,Binding t v x,Solution h,!Value h v x',
  'Collision h,Separate v w,Value h v x,Value h w x'
],[
  'Active t,Trigger t,!EmptyTrigger t',
  'Fired,Active t',
  'Match t h,Active t,Solution h,!Void h,!Mismatch t h,!Collision h',
  'Covered t,Match t h',
  'Witness t h v x,Match t h,Value h v x'
],[
  'Deficit t,Active t,!Covered t',
  'Inactive,Ready,!Fired'
]])
const empty=program([['EmptyTrigger t,Binding t v x,!Entity x']])
// Un motif sans variable se teste aussi sur le domaine vide.
export function coherence({entities,anchors,trigger,roles,requirements,separate=[]},budget=4096){
  const Entity=names(entities),domain=entities.length?entities:['empty']
  names([...anchors,...roles])
  const t=assign(anchors,domain,trigger,false,budget).proof
  if(!t)return interrupted
  const h=assign([...anchors,...roles],domain,requirements,false,budget).proof
  if(!h)return interrupted
  const Binding=t('Value'),Trigger=t('Solution')
  return {status:'complete',trigger:t,proof:connect({Binding,Trigger,Entity,Separate:separate,
    EmptyTrigger:empty({Binding,Entity})('EmptyTrigger'),...take(h,'Solution Value'),Ready:[[]]})}
}

// Traduction de prédicats, lecture de toutes les positions d'un même fait cible.
const translate=program([[
  'Read h f g z,Solution h,Source f p n,Symbol p q,Target g q n,Zero z',
  'Read h f g j,Read h f g i,Arg f i j x,Value h x y,Cell g j y',
  'Image h f g,Read h f g n,Source f p n',
  'Preserved h f,Image h f g',
  'Bad h,Value h x y,!Object y',
  'Bad h,Solution h,Shared x y,!Value h x y'
],[
  'Lost h f,Solution h,Source f p n,!Preserved h f',
  'Reject h,Lost h f','Reject h,Bad h'
],[
  'Map h,Solution h,!Reject h',
  'Send h x y,Map h,Value h x y','Via h f g,Map h,Image h f g'
]])
export function hom({left,right,source,target,symbols,shared=[],constraints=[]},budget=4096){
  const Object=names(right)
  names(symbols.map(([p])=>p))
  const p=assign(left,right.length?right:['empty'],constraints,false,budget).proof
  if(!p)return interrupted
  const Source=[],Arg=[],Target=[],Cell=[]
  source.forEach(([s,...args],f)=>{
    Source.push([f,s,args.length])
    args.forEach((x,i)=>Arg.push([f,i,i+1,x]))
  })
  target.forEach(([s,...args],g)=>{
    Target.push([g,s,args.length])
    args.forEach((y,i)=>Cell.push([g,i+1,y]))
  })
  return {status:'complete',proof:translate({...take(p,'Solution Value'),Object,Symbol:symbols,
    Shared:shared,Source,Arg,Target,Cell,Zero:[[0]]})}
}

const separate=program([['Apart x y,Label x a,Label y b,!Label y a','Apart x y,Given x y']])
// Sans colonnes, explorer toutes les partitions. Avec colonnes, seulement leurs intersections.
export function granularity({items,labels,edges,apart=[],must=[],columns},budget=4096){
  if(labels.length!==items.length)throw Error('observables')
  const p=separate({Given:apart,Label:items.map((x,i)=>[x,labels[i]])})
  return partition({items,edges,must,apart:p('Apart'),features:columns&&{...columns,labels}},budget)
}
