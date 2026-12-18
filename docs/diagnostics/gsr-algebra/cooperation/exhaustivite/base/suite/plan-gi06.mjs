import {program} from './strates.mjs'
import {name} from './archive.mjs'
import {take} from './machines-gi02.mjs'
import {perspective} from './perspective-gi06.mjs'
import {align,library} from './motifs-gi06.mjs'

// Un choix se fait sur la croyance entière, avec un seul témoin de rôle.
// Un détour conserve l'étape et le port. Les réponses peuvent bifurquer.
const solve=program([[
  'Reject b a m q,Move b a,Ports m q f x y,In b w,!Local m q w a',
  'Final b,Reach,Target b','Final b,Probe,Separated b c',
  'Empty b a i,Move b a,Slot i j s,!Outcome b a s',
  'Stage z,Zero z','Stage j,Step i j f',
  'Port x,Start x','Port y,Ports m q f x y',
  'Stop b i x,Final b,Last i,Port x',
  'Horizon z,Zero z','Horizon t,Tick u t'
],[
  'Common b a m q,Move b a,Ports m q f x y,!Reject b a m q',
  'Option b i x a j y m q,Common b a m q,Ports m q f x y,Step i j f',
  'Option b i x a i x z z,Move b a,Stage i,Port x,Zero z,!Stop b i x',
  'Win t b i x,Stop b i x,Horizon t',
  'All t b a j y z,Option b i x a j y m q,Tick t u,Zero z',
  'All t b a j y k,All t b a j y h,Slot h k s,Empty b a h',
  'All t b a j y k,All t b a j y h,Slot h k s,Next b a s d,Win t d j y',
  'Choice u b i x a j y m q,Tick t u,All t b a j y k,End k,Option b i x a j y m q',
  'Win u b i x,Choice u b i x a j y m q',
  'Solved,Current b,Zero z,Start x,Limit t,Win t b z x',
  'Faster u b i x,Tick t u,Win t b i x',
  'At z t b z x,Current b,Start x,Zero z,Limit t',
  'At l t d j y,At h u b i x,Actual h l a s m q,Choice u b i x a j y m q,Next b a s d,Tick t u',
  'Reached l,At l t d j y',
  'Complete,LogEnd l,At l t b i x,Stop b i x'
],[
  'Failed,Current b,!Solved',
  'Best t b i x a j y m q,Choice t b i x a j y m q,!Faster t b i x',
  'Delay t,Current b,Start x,Zero z,Win t b z x,!Faster t b z x',
  'Predict a m q s d,Current b,Start x,Zero z,Best t b z x a j y m q,Next b a s d',
  'Mismatch h,At h u b i x,Actual h l a s m q,!Reached l',
  'Continue a m q s d,LogEnd h,At h u b i x,Choice u b i x a j y m q,Best t b i x a j y m q,Next b a s d,!Stop b i x'
]])

export function prepare(view,reserve,spec,budget=4096){
  if(!Number.isSafeInteger(budget)||budget<1)throw Error('budget invalide')
  const records=library(view,reserve)
  const result=perspective(spec,budget)
  if(result.status!=='complete')return {status:result.status}
  const {p,proof}=result
  const roles=align(records,spec,p,budget)
  if(!roles)return {status:'interrupted'}
  return {status:'complete',records,roles,proof,signals:spec.signals,budget}
}

export function plan(env,{steps=[],start,ticks,probe=false,actual=[]}){
  if(env.status!=='complete')return {status:env.status}
  if(!name(start)||!steps.every(name)||!ticks.length||!Array.from(ticks).every((v,i)=>v===i))
    throw Error('requête invalide')
  if(probe&&(!env.proof('Class').length||steps.length))throw Error('sonde sans hypothèses ou avec transfert')
  const {signals}=env
  const p=solve({...take(env.proof,'Move In Target Separated Outcome Next Current'),
    ...take(env.roles,'Ports Local'),Start:[[start]],Step:steps.map((f,i)=>[i,i+1,f]),
    Last:[[steps.length]],Zero:[[0]],Slot:signals.map((s,i)=>[i,i+1,s]),End:[[signals.length]],
    Tick:ticks.slice(1).map(t=>[t-1,t]),Limit:[[ticks.length-1]],Reach:probe?[]:[[]],Probe:probe?[[]]:[],
    Actual:actual.map(([a,s,m,q],i)=>[i,i+1,a,s,m,q]),LogEnd:[[actual.length]]})
  return {status:'complete',proof:p}
}
