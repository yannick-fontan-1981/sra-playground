// B189. R06 et E14-05.
import {program} from './strates.mjs'
import {tuples} from './motifs-gi06.mjs'
import {words} from './trajectoires-gi01.mjs'
import {ticks} from './correspondances-gi01.mjs'
import {different} from './termes.mjs'
import {names} from './archive.mjs'
import {interrupted} from './logique-gi01.mjs'

const pairs=program([[
  'Less i j,Next i j','Less i k,Less i j,Next j k',
  'Pair x y,Index i x,Less i j,Index j y'
]])
// 0 et 1 sont les occurrences virtuelles de début et de fin.
const protect=program([[
  'Lt h x y,Slot j x y,Digit h j d,Forward d',
  'Lt h y x,Slot j x y,Digit h j d,Reverse d',
  'Lt h x y,Row h,Require x y',
  'Lt h x y,Row h,First x,Last y',
  'Lt h x y,Row h,First x,Event y',
  'Lt h x y,Row h,Event x,Last y',
  'Lt h x z,Lt h x y,Lt h y z',
  'Cycle h,Lt h x x','Forbidden h,Lt h x y,Forbid x y',
  'Link h x f b y,Lt h x y,Effect x f b,Need y f b'
],[
  'Threat h x f b y t,Link h x f b y,Effect t f c,Opp b c,Other t y,Other t x,!Lt h t x,!Lt h y t'
],[
  'Attacked h x f b y,Threat h x f b y t'
],[
  'Support h x f b y,Link h x f b y,!Attacked h x f b y',
  'Protected h y f b,Support h x f b y'
],[
  'Missing h y f b,Row h,Need y f b,!Protected h y f b',
  'Reject h,Missing h y f b','Reject h,Cycle h','Reject h,Forbidden h'
],[
  'Plan h,Row h,!Reject h',
  'Precedes h x y,Plan h,Lt h x y,Event x,Event y',
  'Certificate h x f b y,Plan h,Support h x f b y'
]])
export function partial({events,initial,needs,effects,goal,require=[],forbid=[]},budget=4096){
  const Event=names(events)
  for(const [x,y] of [...require,...forbid])if(!events.includes(x)||!events.includes(y))throw Error('ordre')
  for(const [x] of [...needs,...effects])if(!events.includes(x))throw Error('occurrence')
  const indexed=pairs({Next:ticks(events.length-1),Index:events.map((x,i)=>[i,x])})
  const Slot=indexed('Pair').map(([x,y],i)=>[i+1,x,y])
  const t=tuples(['<','>','?'],Slot.length,budget)
  if(!t)return interrupted
  return {status:'complete',proof:protect({...t,Slot,Event,Require:require,Forbid:forbid,
    Forward:[['<']],Reverse:[['>']],First:[[0]],Last:[[1]],Opp:[[0,1],[1,0]],
    Other:different([0,1,...events]),Effect:[...effects,...initial.map(r=>[0,...r])],
    Need:[...needs,...goal.map(r=>[1,...r])]})}
}

const sequential=program([[
  'Earlier i j,Next i j','Earlier i k,Earlier i j,Next j k',
  'Real x y,Return i x r,Call j y a,Earlier i j',
  'Place h x j,Letter h i j x',
  'Present h x,Place h x j',
  'Duplicate h,Place h x i,Place h x j,Earlier i j',
  'Inverted h,Real x y,Place h y i,Place h x j,Earlier i j',
  'Done x,Return i x r',
  'Allowed x u r v,Call i x a,Return j x r,Spec u a r v'
],[
  'Omit h,Word h n,Return i x r,!Present h x',
  'Move x u r v,Allowed x u r v',
  'Move x u r v,Call i x a,Spec u a r v,!Done x',
  'At h z u,Word h n,Zero z,Start u',
  'Step h i j x u r v,At h i u,Letter h i j x,Move x u r v',
  'At h j v,Step h i j x u r v',
],[
  'Valid h,Word h n,At h n v,!Omit h,!Duplicate h,!Inverted h',
  'Back h n v,Valid h,Word h n,At h n v',
  'Replay h j x u r v,Back h j v,Step h i j x u r v',
  'Back h i u,Replay h j x u r v,Letter h i j x',
  'Linear h j x,Valid h,Place h x j',
  'Drop h x,Valid h,Call i x a,!Present h x'
]])
// L'ordre d'entrée des événements définit le temps réel.
export function linearize({history,start,spec},budget=4096){
  const Call=[],Return=[]
  history.forEach(([kind,x,v],i)=>{
    if(kind==='call')Call.push([i+1,x,v])
    else if(kind==='return'&&Call.some(([,y])=>y===x))Return.push([i+1,x,v])
    else throw Error('histoire')
  })
  names(Return.map(([,x])=>x))
  const w=words(Call.map(([,x])=>x),Call.length,budget)
  if(!w)return interrupted
  return {status:'complete',proof:sequential({...w,Next:ticks(history.length),Call,Return,Start:[[start]],Spec:spec})}
}
