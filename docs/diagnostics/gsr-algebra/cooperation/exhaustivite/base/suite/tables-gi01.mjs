import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {attributeClosure} from './domaine.mjs'
import {context} from './concepts.mjs'
import {masks,order,strict,interrupted} from './logique-gi01.mjs'
import {tuples} from './motifs-gi06.mjs'
import {ticks} from './correspondances-gi01.mjs'
import {take} from './machines-gi02.mjs'

// G02. Sélection AVANT le quotient par clé. null = case absente.
const select=program([[
  'Present i j,Cell i j v',
  'Reject i,Row i,Const j v,!Cell i j v',
  'Reject i,Bind j x,Cell i j v,Bind k x,!Cell i k v',
  'Lt i j,Next i j','Lt i k,Lt i j,Next j k'
],[
  'AbsentVar i,Row i,Bind j x,!Present i j',
  'Missing i,Row i,Key j,!Present i j',
  'Difference i h,Key j,Cell i j v,Row h,!Cell h j v'
],[
  'Selected i,Row i,!Reject i,!AbsentVar i',
  'Eligible i,Selected i,!Missing i',
  'Incomplete i,Selected i,Missing i',
  'Same i h,Eligible i,Eligible h,!Difference i h',
  'Shadow i,Same i h,Lt h i'
],[
  'Group i,Eligible i,!Shadow i',
  'Projection i j v,Group i,Key j,Cell i j v',
  'Member i h,Group i,Same i h',
  'Evidence i h s,Member i h,Source h s'
]])
export function group({rows,keys,pattern}){
  const Cell=[],Source=[],Const=[],Bind=[]
  if(keys.some(i=>!Number.isInteger(i)||i<0||i>=pattern.length))throw Error('clé')
  pattern.forEach((p,j)=>{
    if(p===null)return
    if(typeof p==='object'&&p.var!==undefined)Bind.push([j,p.var])
    else Const.push([j,p])
  })
  rows.forEach(({cells,sources=[]},i)=>{
    if(cells.length!==pattern.length)throw Error('schéma')
    cells.forEach((v,j)=>{if(v!==null)Cell.push([i,j,v])})
    for(const s of sources)Source.push([i,s])
  })
  return select({Cell,Source,Const,Bind,Key:keys.map(j=>[j]),Row:rows.map((_,i)=>[i]),
    Next:ticks(rows.length-1)})
}

// E3-03 et E3-04. B125 pour la requête, B75 pour le parcours des fermés.
const singleton=program([[
  'Order z z,Zero z','Attribute z a,Zero z,Closed a','Object z i,Zero z,Extent i'
]])
export function concepts(spec,budget=4096){
  const closure=attributeClosure(spec),n=spec.rows.length,m=spec.attributeCount
  if(!Number.isSafeInteger(budget)||budget<1)return interrupted
  if(n&&m){
    const result=context(n,m,(i,j)=>spec.rows[i][j]).all(budget)
    if(!result.complete)return interrupted
    return {status:'complete',closure,lattice:result}
  }
  const p=singleton({Zero:[[0]],Closed:closure.closed.map(x=>[x]),Extent:closure.extent.map(x=>[x])})
  return {status:'complete',closure,lattice:{complete:true,count:1,keys:p('Attribute'),objects:p('Object'),order:p('Order')}}
}

const determine=program([[
  ...order,
  'Opposite i j,Target i x,Target j y,!Target j x',
  'Separate h i j,In h a,Cell i a x,Cell j a y,!Cell j a x',
  'Known i a,Cell i a x'
],[
  strict,
  'Partial h i,In h a,Target i x,!Known i a',
  'Risk h i j,Opposite i j,Case h,!Separate h i j',
  'Uncertain h,Risk h i j','Exception h i,Risk h i j'
],[
  'Determinant h,Case h,!Uncertain h',
  'Counter h i j,Risk h i j,!Partial h i,!Partial h j',
  'Refuted h,Counter h i j',
  'Sufficient h i x,Target i x,Case h,!Partial h i,!Exception h i',
  'Redundant h,Determinant h,Determinant g,Strict g h'
],[
  'Minimal h,Determinant h,!Redundant h',
  'Unknown h,Uncertain h,!Refuted h'
]])
function cells(attributes,rows){
  const Cell=[]
  rows.forEach((row,i)=>{
    if(row.length!==attributes.length)throw Error('largeur')
    row.forEach((v,j)=>{if(v!==null)Cell.push([i,attributes[j],v])})
  })
  return Cell
}
export function determinants({attributes,rows,target},budget=4096){
  if(rows.length!==target.length||target.includes(null))throw Error('cible')
  const m=masks(attributes,budget)
  return m?{status:'complete',proof:determine({...m,Cell:cells(attributes,rows),Target:target.map((v,i)=>[i,v])})}:interrupted
}

// N04. Chaque classe porte le nom de son premier membre.
const canonical=program([[
  'Rep h x y,Digit h i y,At i x',
  'Late x y,At i x,At j y,Before i j',
  'Before i j,Step i j','Before i k,Before i j,Step j k',
],[
  'Bad h,Rep h x y,Late x y',
  'Bad h,Rep h x y,!Rep h y y'
],[
  'Choice h,Row h,!Bad h',
  'Same h x y,Choice h,Rep h x z,Rep h y z'
]])
// E25-04. N'autoriser que les distinctions engendrées par les colonnes fournies.
const refine=program([[
  'In h a,Mask h a b,One b',
  'Diff h x y,Case h,Label x b,Label y c,!Label y b',
  'Diff h x y,In h a,F x a b,F y a c,!F y a b'
],[
  'Choice h,Case h','Same h x y,Case h,Item x,Item y,!Diff h x y'
]])
const classify=program([[
  'Broken h x y,Choice h,Must x y,!Same h x y',
  'Merged h x y,Same h x y,Apart x y',
  'Reply h y a u,Edge y a v,Same h u v'
],[
  'Gap h x y a u,Same h x y,Edge x a u,!Reply h y a u',
  'Reject h,Broken h x y','Reject h,Merged h x y','Reject h,Gap h x y a u'
],[
  'Valid h,Choice h,!Reject h',
  'Splits h k,Valid h,Valid k,Same k x y,!Same h x y',
  'Exists,Valid h'
],[
  'Finer h k,Valid h,Valid k,!Splits k h',
  'Strictly h k,Finer h k,Splits h k',
  'Defeated h,Strictly h k',
  'NotLeast h,Splits h k',
  'Impossible,Ready,!Exists'
],[
  'Minimal h,Valid h,!Defeated h',
  'Least h,Valid h,!NotLeast h',
  'LeastExists,Least h',
  'Block h x y,Minimal h,Same h x y'
],[
  'Incomparable,Exists,!LeastExists'
]])
export function partition({items,must=[],apart=[],edges=[],features},budget=4096){
  const Item=names(items),n=items.length
  for(const [x,y] of [...must,...apart,...edges.map(([x,a,y])=>[x,y])])
    if(!items.includes(x)||!items.includes(y))throw Error('élément')
  let generation
  if(features){
    const {labels,attributes,rows}=features
    if(labels.length!==n||rows.length!==n||rows.some(row=>row.includes(null)))throw Error('table incomplète')
    const m=masks(attributes,budget)
    if(!m)return interrupted
    generation=refine({Mask:m.Mask,One:m.One,Case:m.Case,Item,Label:items.map((x,i)=>[x,labels[i]]),
      F:cells(attributes,rows).map(([i,a,b])=>[items[i],a,b])})
  }else{
    const w=tuples(n?items:['empty'],n,budget)
    if(!w)return interrupted
    generation=canonical({...w,At:items.map((x,i)=>[i+1,x]),Step:ticks(n).slice(1)})
  }
  return {status:'complete',generation,proof:classify({...take(generation,'Choice Same'),
    Ready:[[]],Must:must,Apart:apart,Edge:edges})}
}
