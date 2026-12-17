// B33. L'ordre est local à chaque composante. La table Before a
// seulement besoin d'ordonner les pixels d'une même composante.
import {program} from './strates.mjs'
import {chains,compare} from './cardinalites.mjs'
import {range} from './reductions.mjs'

const countDegrees=chains('s','D')
const programs=new Map()
export function metrics(limit){
  if(programs.has(limit))return programs.get(limit)
  const names=['taille','lignes','colonnes',...range(limit+1).map(k=>'degré'+k)]
  const levels=range(limit).map(i=>i===0?'R1 s p x,DFirst s p x':
    'R'+(i+1)+' s p y,R'+i+' s p x,DStep s p x y')
  const layers=[[
    'DMember s p x,Arc s p x',
    'DLess s p x y,Arc s p x,Arc s p y,Before x y',
    'EarlierRow s y,In s y,In s x,Row x r,Row y r,Before x y',
    'EarlierCol s y,In s y,In s x,Col x r,Col y r,Before x y'
  ],...countDegrees,levels,[
    'Member c s p,K0 c,In s p',
    'Member c s p,K1 c,In s p,!EarlierRow s p',
    'Member c s p,K2 c,In s p,!EarlierCol s p',
    'Member c s p,K3 c,In s p,!DNonempty s p',
    ...range(limit).map(i=>'Member c s p,K'+(i+4)+' c,R'+(i+1)+' s p x,DLast s p x'),
    ...names.map((_,i)=>'Ask c g h,K'+i+' c,Pair g h')
  ],[
    'Less c g x y,Member c g x,Member c g y,Before x y'
  ],...compare()]
  const run=program(layers)
  const labels=Object.fromEntries(names.map((name,i)=>['K'+i,[[name]]]))
  const solve=data=>run({...data,...labels})
  const compiled={names,solve,layers,labels}
  programs.set(limit,compiled)
  return compiled
}
