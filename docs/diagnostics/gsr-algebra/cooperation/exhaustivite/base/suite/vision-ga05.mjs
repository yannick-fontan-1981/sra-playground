// B192. La vue B162 est la seule source de rapports reçus.
import {program} from './strates.mjs'
import {components} from './representations.mjs'
import {partition} from './tables-gi01.mjs'
import {ticks} from './correspondances-gi01.mjs'
import {names} from './archive.mjs'

const neighborhood=program([[
  'Seed s,Site s x y c,!Background c',
  'Pixel s k,Site s x y c,Kind c k,Seed s',
  'Horizontal x y,X x y','Horizontal y x,X x y',
  'Vertical x y,Y x y','Vertical y x,Y x y',
  'Near s t,Site s x y c,Horizontal x u,Site t u y d',
  'Near s t,Site s x y c,Vertical y v,Site t x v d',
  'Near s t,Diagonal,Site s x y c,Horizontal x u,Vertical y v,Site t u v d'
],...components])

// Un axe à la fois. Une tranche est un vecteur de toutes les couleurs transversales.
const scan=program([[
  'Lt i j,Next i j','Lt i k,Lt i j,Next j k',
  'Add x z x,Next x y,Zero z','Add x j v,Add x i u,Next i j,Next u v',
  'Phase k r,Lt r k',
  'Start k r z r,Phase k r,Zero z',
  'Start k r j v,Start k r i u,Add u k v,Next i j',
  'Whole k r i u,Start k r i u,Add u k v',
  'Inside k r i u x,Whole k r i u,Lt d k,Add u d x',
  'Covered k r x,Inside k r i u x',
  'Ink x,Slice x y c,!Background c',
  'Mixed k r,Inside k r i u x,Slice x y c,!Slice u y c'
],[
  'Cut k r,Phase k r,Ink x,!Covered k r x'
],[
  'Axis k r,Phase k r,!Mixed k r,!Cut k r',
  'At k r i u,Axis k r,Whole k r i u',
  'Twice k r d,At k r j x,Next j n,Add d d n,Zero z,Lt z d',
  'Mismatch k r d,At k r i u,Add i d j,At k r j v,Slice u y c,!Slice v y c'
],[
  'Period k r d,Twice k r d,!Mismatch k r d',
  'Long k r d,Period k r d,Period k r e,Lt e d'
],[
  'Fundamental k r d,Period k r d,!Long k r d'
]])
const readGrid=program([[
  'Grid k r l s,X k r,Y l s',
  'Motif k r l s i j c,Col k r i x,Line l s j y,Site p x y c',
  'Ink k r l s i j c,Motif k r l s i j c,!Background c'
]])
export function scene({visible},id,{background,classes,diagonal=false}){
  const image=visible.find(e=>e.id===id)?.image
  if(!image)return {status:'unknown'}
  const h=image.length,w=image[0]?.length
  if(!w||image.some(row=>row.length!==w))throw Error('image')
  const Site=image.flatMap((row,y)=>row.map((c,x)=>[JSON.stringify([x,y]),x,y,c]))
  const Background=[[background]],Kind=classes??Site.map(([p,x,y,c])=>[c,c])
  if(classes&&new Set(classes.map(([c])=>c)).size!==classes.length)throw Error('classe ambiguë')
  if(Site.some(([,x,y,c])=>c!==background&&!Kind.some(([v])=>v===c)))throw Error('classe absente')
  const proof=neighborhood({Site,Background,Kind,X:ticks(w-1),Y:ticks(h-1),Diagonal:diagonal?[[]]:[]})
  const axis=(n,a,b)=>scan({Next:ticks(n),Zero:[[0]],Background,Slice:Site.map(r=>[r[a],r[b],r[3]])})
  const x=axis(w,1,2),y=axis(h,2,1)
  const grid=readGrid({Site,Background,X:x('Axis'),Y:y('Axis'),Col:x('At'),Line:y('At')})
  return {status:'complete',proof,grid,x,y}
}

// On compare la fermeture interne à chaque bloc à l'équivalence candidate.
const connected=program([[
  'Reach h x x,Valid h,Same h x x',
  'Reach h x z,Reach h x y,Near y z,Same h x z'
],[
  'Broken h,Valid h,Same h x y,!Reach h x y'
],[
  'Segmentation h,Valid h,!Broken h',
  'Together h x y,Segmentation h,Same h x y'
]])
export function segment(frame,{must=[],apart=[]}={},budget=4096){
  if(!frame.proof)return {status:'unknown'}
  const items=frame.proof('Seed').map(([x])=>x)
  const p=partition({items,must,apart},budget)
  if(!p.proof)return p
  return {status:'complete',proof:connected({Near:frame.proof('Near'),Valid:p.proof('Valid'),Same:p.generation('Same')})}
}

const rigid=program([[
  'Place i p x y,Frame i e,Point e p x y',
  'Seen i p,Place i p x y',
  'Shift x x z,Coord x,Zero z',
  'Shift x y d,Shift x v k,Next v y,Next k d',
  'Step p j x y u v,Place i p x y,Time i j,Place j p u v',
  'DX p j s d,Step p j x y u v,Shift x u d,Plus s',
  'DX p j s d,Step p j x y u v,Shift u x d,Minus s,Nonzero d',
  'DY p j s d,Step p j x y u v,Shift y v d,Plus s',
  'DY p j s d,Step p j x y u v,Shift v y d,Minus s,Nonzero d'
],[
  'Missing p i,Track p,Frame i e,!Seen i p',
  'Gap p,Missing p i',
  'Split p q,DX p j s d,Track q,!DX q j s d',
  'Split p q,DY p j s d,Track q,!DY q j s d'
],[
  'Together p q,Track p,Track q,!Gap p,!Gap q,!Split p q'
]])
export function motion({tables},{frames,tracks,size}){
  if(frames.length<2||!Number.isSafeInteger(size)||size<1)throw Error('trajectoire')
  names(frames)
  const {Point}=tables('Point')
  const occupied=new Set()
  for(const [e,p,x,y] of Point){
    if(!frames.includes(e))continue
    const key=JSON.stringify([e,p])
    if(occupied.has(key)||![x,y].every(a=>Number.isSafeInteger(a)&&a>=0&&a<size))throw Error('position')
    occupied.add(key)
  }
  return rigid({Frame:frames.map((e,i)=>[i,e]),Point,Track:names(tracks),Time:ticks(frames.length-1),
    Coord:[[0],...ticks(size-1).map(([,j])=>[j])],Zero:[[0]],Next:ticks(size-1),
    Plus:[[1]],Minus:[[-1]],Nonzero:ticks(size-1).map(([,j])=>[j])})
}
