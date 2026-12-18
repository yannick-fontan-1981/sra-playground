// B174. Toutes les applications sont déduites des tables primitives.
// La coordonnée 1 varie en premier dans les tables d'entrée (comme en B141).
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {tuples} from './motifs-gi06.mjs'
import {key} from './fixes-gi02.mjs'
import {closure} from './cloture-gi08.mjs'
import {take} from './machines-gi02.mjs'

const compose=program([[
  // Comparer les arguments calculés à chaque ligne de l'opération.
  'Agree e r p z,Combo e o,Point r,Output o p v,Zero z',
  'Agree e r p j,Agree e r p i,Combo e o,Slot o i j,Arg e j t,Cell t r v,Input o p j v',
  'Compute e r w,Agree e r p n,Combo e o,Arity o n,Output o p w',
  'Compute e r w,Projection e j,Coordinate r j w',
  // Identifier la table entière par comparaison position par position.
  'Same e t j,Compute e j v,Cell t j v,First j',
  'Same e t j,Same e t i,Next i j,Compute e j v,Cell t j v',
  'Image e t,Same e t n,Last n',
  'Step e i j,Combo e o,Slot o i j',
  'End e n,Combo e o,Arity o n',
  'End e z,Projection e i,Zero z'
]])

const select=program([[
  'On h o,Digit h j b,Yes b,Op j o',
  'Edge h e t,Case h,Projection e i,Image e t',
  'Edge h e t,Combo e o,On h o,Image e t',
  'Alt h e j y,Edge h e t,Arg e j y',
  'Count h z z,Case h,Zero z',
  'Count h j c,Count h i c,Succ i j,Digit h j b,No b',
  'Count h j d,Count h i c,Succ i j,Digit h j b,Yes b,Succ c d',
  'Size h c,Count h k c,Length k',
  'Full h,Size h k,Length k',
  'Less a b,Succ a b','Less a c,Less a b,Succ b c'
]])

const decide=program([[
  'Gap h,Missing h t',
  'Counter h t r,Reached h t,Target r v,Cell t r w,!Cell t r v',
  'Different t,Target r v,Cell t r w,!Cell t r v',
  'Separated h t,Counter h t r'
],[
  'Complete h,Stable h i,!Gap h',
  'Goal t,Node t,Asked,!Different t',
  'Found h t,Reached h t,Goal t',
  'Impossible h t,Missing h t,Goal t,Stable h i',
  'Unseparated h,Reached h t,Asked,!Separated h t',
  'Smaller h,Complete h,Size h c,Complete g,Size g d,Less d c'
],[
  'Minimum h,Complete h,!Smaller h',
  'Certified h,Impossible h t,!Unseparated h'
]])

const columns=n=>Array.from({length:n},(_,i)=>[i,i+1])
const sequence=n=>columns(n).map(([,i])=>[i])
const addresses=rows=>rows.map(([t])=>String(t))
export function expressive({domain,arity,operations,target},budget=4096){
  if(!domain.length)throw Error('domaine vide')
  names(domain)
  const opIds=names(operations.map(o=>o.id))
  const interrupted={status:'interrupted'}
  const cache=new Map()
  function product(n){
    if(!cache.has(n))cache.set(n,tuples(domain,n,budget))
    return cache.get(n)
  }
  const inputs=product(arity)
  if(!inputs)return interrupted
  const length=inputs.Row.length
  const tables=product(length)
  if(!tables)return interrupted
  const masks=tuples(['0','1'],opIds.length,budget)
  if(!masks)return interrupted
  function check(values,n){
    if(!Array.isArray(values)||values.length!==n||!Array.from(values).every(v=>domain.includes(v)))
      throw Error('table non totale ou hors domaine')
  }
  const Target=[]
  if(target!==undefined){
    check(target,length)
    target.forEach((v,i)=>Target.push([i+1,v]))
  }
  const Arity=[],Slot=[],Input=[],Output=[],Combo=[],Arg=[]
  const lists=new Map()
  for(const {id,arity:k,values} of operations){
    const vectors=product(k)
    if(!vectors)return interrupted
    check(values,vectors.Row.length)
    if(!lists.has(k))lists.set(k,tuples(addresses(tables.Row),k,budget))
    const children=lists.get(k)
    if(!children)return interrupted
    Arity.push([id,k])
    for(const [i,j] of columns(k))Slot.push([id,i,j])
    for(const [p,j,v] of vectors.Digit)Input.push([id,p,j,v])
    values.forEach((v,p)=>Output.push([id,p,v]))
    for(const [q] of children.Row)Combo.push([key(id,q),id])
    for(const [q,i,t] of children.Digit)Arg.push([key(id,q),i,Number(t)])
  }
  const Projection=sequence(arity).map(([j])=>[key(j),j])
  const Zero=[[0]],Cell=tables.Digit,Node=tables.Row,Case=masks.Row
  const algebra=compose({Combo,Arg,Arity,Slot,Input,Output,Zero,Point:sequence(length),Projection,Cell,
    Coordinate:inputs.Digit.map(([r,j,v])=>[r+1,j,v]),First:[[1]],Last:[[length]],Next:columns(length).slice(1)})
  const library=select({Case,Digit:masks.Digit,Op:opIds.map(([o],i)=>[i+1,o]),
    Zero,Yes:[['1']],No:[['0']],Succ:columns(opIds.length),Length:[[opIds.length]],
    ...take(algebra,'Image Combo Arg Projection')})
  const proof=closure({Node,Case,...take(library,'Edge Alt'),...take(algebra,'Step End')})
  const verdict=decide({Node,Cell,Target,Asked:target===undefined?[]:[[]],
    ...take(library,'Less Size'),...take(proof,'Stable Missing Reached')})
  return {status:'complete',algebra,library,proof,verdict}
}
