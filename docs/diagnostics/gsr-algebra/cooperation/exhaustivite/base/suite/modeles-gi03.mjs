import {program} from './strates.mjs'
import {behavior,take} from './machines-gi02.mjs'
import {temporal} from './temps-gi02.mjs'

// S06 et S09. La clé de reprise désigne le même modèle et la même recherche.
// Chaque sauvegarde atomique contient les deux côtés, éventuellement vides.
const mark=program([[
  'Color x o b,State x o,Goal x,One b',
  'Color x o z,State x o,Zero z,!Goal x'
]])
const resume=program([[
  'Visit i x c,Entry i m q x c,Query m q,Vertex x',
  'Class i r,Visit i x c,Representative x r',
  'Dominates i j,Class i r,Class j r,Visit i x a,Visit j y b,Before a b',
  'Worse j,Dominates i j',
  'Found i,Snapshot i m q,Query m q',
  'F i x,Found i,Forward i x,Vertex x',
  'B i x,Found i,Reverse i x,Vertex x',
  'Meet i x,F i x,B i x',
  'Ahead i x x,F i x',
  'Ahead i x z,Ahead i x y,Edge y a z',
  'Behind i x x,B i x',
  'Behind i z x,Behind i y x,Edge z a y',
  'Bridge i x y z,Ahead i x y,Behind i y z',
  'Connect i x z,Bridge i x y z',
  'Witness i x u a v z,Ahead i x u,Edge u a v,Behind i v z',
  'HasPath i,Connect i x z'
],[
  'Keep i r,Class i r,!Worse i',
  'Disjoint i,Found i,!HasPath i'
]])
export function search({p,tables,requireTogether},spec,model,question){
  requireTogether('Snapshot','Forward','Reverse')
  // Le bit de but fait partie de l'observation du modèle.
  const goals=mark({State:spec.observations.map((o,x)=>[x,o]),
    Goal:(spec.goals??[]).map(x=>[x]),One:[[1]],Zero:[[0]]})
  const observations=[]
  for(const [x,o,g] of goals('Color'))observations[x]=JSON.stringify([o,g])
  const b=behavior({...spec,observations})
  if(b.status!=='complete')return b
  const data=tables('Entry Snapshot Forward Reverse')
  const costs=new Set([p('Cut')[0][0],...p('Next').flat()])
  for(const [,,,,c] of data.Entry)
    if(!costs.has(c))throw Error('coût hors échelle')
  for(const [id,m,q] of data.Snapshot)if(m===model&&q===question)
    for(const [i,x] of [...data.Forward,...data.Reverse])if(i===id&&
      (!Number.isSafeInteger(x)||x<0||x>=spec.size))throw Error('frontière hors modèle')
  const proof=resume({...data,Query:[[model,question]],Before:p('Before'),
    Representative:b.proof('Representative'),...take(b.p,'Vertex Edge')})
  return {status:b.status,proof,behavior:b}
}

// E16-08. Le modèle initial est conservé. La nouvelle partition ajoute
// le bit de vérité de l'annonce aux signaux de tous les agents.
const restrict=program([[
  'Tag a x v b,Signal a x v,Old i x b,Public',
  'Tag a x v z,Signal a x v,Silent,Zero z',
  'Survive x,Old i x b,One b,Public',
  'Survive x,Old i x b,Silent',
  'Refused x,Public,Old i x z,Zero z'
]])
const judge=program([[
  'After x b,Survive x,New i x b',
  'Changed x,After x z,Old i x b,One b,Zero z'
]])
export function announcement({size,atoms,facts,agents,formula},heard=true){
  if(typeof heard!=='boolean')throw Error('audience invalide')
  function check(f){
    if(typeof f==='string')return
    if(!Array.isArray(f)||!['and','or','not','K','everyone','common'].includes(f[0]))
      throw Error('formule non épistémique')
    f.slice(1).forEach(check)
  }
  check(formula)
  const evaluate=agents=>temporal({size,atoms,facts,agents,queries:[formula],
    actions:[],responses:[],initial:[0]}).proof('Answer')
  const Old=evaluate(agents)
  const bits={One:[[1]],Zero:[[0]]}
  const prior=restrict({Old,...bits,Public:heard?[[]]:[],Silent:heard?[]:[[]],
    Signal:agents.flatMap(([a,ss])=>ss.map((s,x)=>[a,x,s]))})
  const tags=new Map(agents.map(([a])=>[a,Array(size)]))
  for(const [a,x,s,b] of prior('Tag'))tags.get(a)[x]=JSON.stringify([s,b])
  const proof=judge({...bits,Old,New:evaluate([...tags]),Survive:prior('Survive')})
  return {Old,prior,proof}
}

// Une action publique et son modèle antérieur sont un enregistrement immuable.
export function announcements({visible}){
  return new Map(visible.filter(e=>e.announcement).map(e=>
    [e.id,announcement(e.announcement,e.announcement.heard)]))
}
