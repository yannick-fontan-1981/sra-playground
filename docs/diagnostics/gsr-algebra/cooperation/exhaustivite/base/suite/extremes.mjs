// B105. Équations booléennes simultanées sur un support fini ordonné.
// Les portes forment un DAG. Les retours passent par les variables.
// L'horloge parcourt les n positions, sans créer de nouvelle adresse.
import {program} from './strates.mjs'
import {range} from './reductions.mjs'

const solve=program([[
  'At b t i b,Bit b,First t,Output i g',
  'Eval b t g x,At b t i x,Var g i',
  'Eval b t g v,Bit b,Slot t,Const g v',
  'Eval b t g v,And g l r,Eval b t l x,Eval b t r y,Meet x y v',
  'Eval b t g v,Or g l r,Eval b t l x,Eval b t r y,Join x y v',
  'Step b t i v,Output i g,Eval b t g v',
  'At b u i v,Step b t i v,Next t u',
  'Answer b i v,Step b t i v,Last t'
]])
const logic={
  Bit:[[0],[1]],
  Meet:[[0,0,0],[0,1,0],[1,0,0],[1,1,1]],
  Join:[[0,0,0],[0,1,1],[1,0,1],[1,1,1]]
}
const index=(i,n)=>Number.isSafeInteger(i)&&i>=0&&i<n
export function extremes(gates,outputs){
  const n=outputs.length
  if(!n)throw Error('support non vide requis')
  const nodes={Var:[],Const:[],And:[],Or:[]}
  for(const [i,[op,...args]] of gates.entries()){
    const binary=op==='And'||op==='Or'
    const bound=binary?i:op==='Var'?n:op==='Const'?2:0
    if(args.length!==(binary?2:1)||!args.every(x=>index(x,bound)))throw Error('porte invalide '+i)
    nodes[op].push([i,...args])
  }
  if(![...outputs].every(g=>index(g,gates.length)))throw Error('sortie invalide')
  const proof=solve({...logic,...nodes,Slot:range(n).map(i=>[i]),
    First:[[0]],Last:[[n-1]],Next:range(n-1).map(i=>[i,i+1]),
    Output:outputs.map((g,i)=>[i,g])})
  const values=[[],[]]
  for(const [b,i,v] of proof('Answer')){
    if(values[b][i]!==undefined)throw Error('réponse contradictoire')
    values[b][i]=v
  }
  if(values.some(a=>a.length!==n||[...a].includes(undefined)))throw Error('réponse incomplète')
  return {least:values[0],greatest:values[1]}
}
