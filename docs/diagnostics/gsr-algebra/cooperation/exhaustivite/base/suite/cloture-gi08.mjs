// B174. Même fermeture pour les instances de Horn et les compositions.
// Edge(h,e,x) propose x. Chaque position de e exige au moins un témoin Alt,
// ou une dispense explicite Skip. Une liste vide est une base.
import {program} from './strates.mjs'

const saturate=program([[
  'Prefix h e t z,Edge h e x,Tick t u,Zero z',
  'Pass h e t j,Alt h e j y,By h t y,Tick t u',
  'Prefix h e t j,Prefix h e t i,Step e i j,Skip h e j',
  'Prefix h e t j,Prefix h e t i,Step e i j,Pass h e t j',
  'Fired h e u,Prefix h e t i,End e i,Tick t u',
  'By h u x,Fired h e u,Edge h e x',
  'Reached h x,By h t x'
],[
  'Rank h x u,By h u x,Tick t u,!By h t x',
  'Added h u,Rank h x u',
  'Proof h x e u,Rank h x u,Edge h e x,Fired h e u',
  'Premise h e j y,Proof h x e u,Tick t u,Alt h e j y,By h t y',
  'Check h z,Case h,Zero z','Check h u,Added h u'
],[
  'Stable h t,Check h t,Tick t u,!Added h u',
  'Missing h x,Case h,Node x,!Reached h x'
]])

export function closure({Node,Case,Edge,End,Step,Alt,Skip=[]}){
  // Chaque tour strict gagne un nœud. Un dernier tour certifie la stabilité.
  const Tick=Array.from({length:Node.length+1},(_,t)=>[t,t+1])
  return saturate({Node,Case,Edge,End,Step,Alt,Skip,Tick,Zero:[[0]]})
}
