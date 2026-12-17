// B66. Deux tables de Moore totales à lectures binaires.
// Les deux colonnes de chaque table sont les commandes x et y.
import {program} from './strates.mjs'

const solve=program([[
  'Same s t,L0 s,R0 t',
  'Same s t,L1 s,R1 t',
  'Diff s t,L0 s,R1 t',
  'Diff s t,L1 s,R0 t',
  'Diff s t,Diff i j,L s i u,R t j v',
  'Diff s t,Diff u v,L s i u,R t j v',
  'Depth s t k,Same s t,First k',
  'Depth s t d,Depth i j k,L s i u,R t j v,Same s t,Depth u v k,Next k d',
  'Equal s t,Depth s t k,Last k'
]])

function facts({observations,transitions},side){
  const rows=[],zero=[],one=[]
  const valid=i=>Number.isInteger(i)&&i>=0&&i<observations.length
  if(!observations.length||observations.length!==transitions.length)throw Error('taille')
  for(const [i,o] of observations.entries()){
    const {x,y}=transitions[i]
    if(!valid(x)||!valid(y))throw Error('transition incomplète')
    if(o!==0&&o!==1)throw Error('lecture non binaire')
    rows.push([i,x,y])
    const rail=o?one:zero
    rail.push([i])
  }
  return {[side]:rows,[side+'0']:zero,[side+'1']:one}
}

export function agreement(left,right){
  const k=left.observations.length+right.observations.length-2
  return solve({...facts(left,'L'),...facts(right,'R'),First:[[0]],Last:[[k]],
    Next:Array.from({length:k},(_,i)=>[i,i+1])})
}
