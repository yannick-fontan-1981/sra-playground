// B97. Chaque bloc est une partition des exemples par une variable.
// Pour deux sorties différentes, conserver au moins une distinction.
import {program} from './strates.mjs'
import {range} from './reductions.mjs'

const contrasts=program([[
  'Before i j,Next i j',
  'Before i k,Before i j,Next j k',
  'Ne i j,Before i j',
  'Ne j i,Before i j',
  'Pair i j,Before i j,Label i a,Label j b,Ne a b',
  'Split i j c,Pair i j,Read c i x,Read c j y,Ne x y'
]])

// B98. Les lignes complètes contiennent Hit ou Miss pour chaque colonne.
// Les préfixes et suffixes prouvent que la colonne est la seule possible.
const forced=program([[
  'Left e c,Edge e,Start c',
  'Left e d,Left e c,Miss e c,Step c d',
  'Right e c,Edge e,End c',
  'Right e c,Right e d,Miss e d,Step c d',
  'Essential c e,Hit e c,Left e c,Right e c',
  'Covered e,Hit e c,Essential c f',
  'Done e,First e,Covered e',
  'Done f,Done e,Next e f,Covered f',
  'Least,Done e,Last e'
]])
const singles=program([[
  'Prefix e c,First e,Hit e c',
  'Prefix f c,Prefix e c,Next e f,Hit f c',
  'Single c,Last e,Prefix e c'
]])
const pairs=program([[
  'Lt i j,Step i j',
  'Lt i k,Lt i j,Step j k',
  'OK e i j,Hit e i,Lt i j',
  'OK e i j,Hit e j,Lt i j',
  'Prefix e i j,First e,OK e i j',
  'Prefix f i j,Prefix e i j,Next e f,OK f i j',
  'Solution i j,Last e,Prefix e i j'
]])
const chain=n=>range(n-1).map(i=>[i,i+1])

// Au-delà de deux, bâtir uniquement des ensembles qui progressent sur
// une obligation non couverte. Une interruption invalide la liste entière.
function search(edges,limit){
  let best=Infinity,nodes=0
  const visited=new Set(),solutions=[]
  function visit(selected,left){
    if(++nodes>limit||selected.length>best)return
    const key=selected.join(',')
    if(visited.has(key))return
    visited.add(key)
    if(!left.length){
      if(selected.length<best)solutions.length=0
      best=selected.length
      solutions.push(selected)
      return
    }
    if(selected.length===best)return
    for(const c of left[0]){
      visit([...selected,c].sort((a,b)=>a-b),left.filter(edge=>!edge.has(c)))
      if(nodes>limit)return
    }
  }
  visit([],edges)
  return nodes>limit?{status:'interrompu'}:{status:'recherche',solutions}
}

// Les étiquettes et les valeurs sont des rangs locaux dans [0,n[.
export function separate(labels,columns,limit=50000){
  const n=labels.length,m=columns.length
  if(!Number.isSafeInteger(limit)||limit<0)throw Error('borne')
  if(!n||![labels,...columns].every(a=>a.length===n&&
    [...a].every(x=>Number.isInteger(x)&&x>=0&&x<n)))throw Error('rangs')
  const p=contrasts({Next:chain(n),Label:labels.map((v,i)=>[i,v]),
    Read:columns.flatMap((a,c)=>a.map((v,i)=>[c,i,v]))})
  const byPair=new Map(p('Pair').map(pair=>[pair.join(),{pair,set:new Set()}]))
  if(!byPair.size)return {status:'constant',solutions:[[]]}
  for(const [i,j,c] of p('Split'))byPair.get([i,j].join()).set.add(c)
  // Une contrainte incluse dans une autre la rend redondante.
  const edges=[]
  for(const {pair,set} of [...byPair.values()].sort((a,b)=>a.set.size-b.set.size)){
    if(!set.size)return {status:'collision',pair}
    if(!edges.some(e=>[...e].every(c=>set.has(c))))edges.push(set)
  }
  const Hit=[],Miss=[],Step=chain(m)
  edges.forEach((s,e)=>{for(let c=0;c<m;c++)(s.has(c)?Hit:Miss).push([e,c])})
  const facts={Hit,First:[[0]],Next:chain(edges.length),Last:[[edges.length-1]]}
  const f=forced({...facts,Miss,Step,Start:[[0]],End:[[m-1]],Edge:edges.map((_,i)=>[i])})
  if(f('Least').length)return {status:'forcé',solutions:[[...new Set(f('Essential').map(([c])=>c))].sort((a,b)=>a-b)]}
  const one=singles(facts)('Single')
  if(one.length)return {status:'simple',solutions:one}
  const two=pairs({...facts,Step})('Solution')
  if(two.length)return {status:'paire',solutions:two}
  return search(edges,limit)
}
