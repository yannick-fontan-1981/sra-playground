// B26. Même programme pour les acteurs et les cibles.
// Le successeur est celui des sites, pas un compteur ajouté par l'hôte.
import assert from 'node:assert/strict'
import {program} from './strates.mjs'
import {range} from './reductions.mjs'
import {words} from '../../passe-3/invention.mjs'

const order=['Lt x y,Next x y','Lt x z,Lt x y,Next y z']
const inner=[],boundary=[]
for(const type of ['A','B']){
  inner.push(
    'Before'+type+' y,'+type+' x,Lt x y',
    'After'+type+' x,Lt x y,'+type+' y',
    'Between'+type+' x y,Lt x z,'+type+' z,Lt z y',
    'Has'+type+','+type+' x')
  boundary.push(
    'First'+type+' x,'+type+' x,!Before'+type+' x',
    'Last'+type+' x,'+type+' x,!After'+type+' x',
    'Succ'+type+' x y,'+type+' x,'+type+' y,Lt x y,!Between'+type+' x y')
}
const align=program([order,inner,boundary,[
  'Match x y,FirstA x,FirstB y',
  'Match u v,Match x y,SuccA x u,SuccB y v',
  'Equal,Match x y,LastA x,LastB y',
  'Equal,!HasA,!HasB'
]])
function compare(colors,reverse){
  // Le renommage rend inutilisable un tri direct des identifiants.
  const ids=colors.map((_,i)=>'s'+(reverse?colors.length-i:i))
  const rows=c=>ids.filter((_,i)=>colors[i]===c).map(x=>[x])
  const A=rows('a'),B=rows('b')
  const result=align({A,B,Next:ids.slice(1).map((id,i)=>[ids[i],id])})
  assert.equal(result('Equal').length,Number(A.length===B.length))
  assert.deepEqual(result('Match'),range(Math.min(A.length,B.length)).map(i=>[A[i][0],B[i][0]]))
}
let trials=0
for(const n of range(7))for(const w of words(['a','b','-'],n)){
  for(const rev of [false,true])compare(w,rev)
  trials++
}
for(const n of [8,13,21,34])for(const extra of [-1,0,1]){
  const w=[...'a'.repeat(n)+'b'.repeat(n+extra)]
  for(const rev of [false,true])compare(w,rev)
  trials++
}

// L'égalité seule ne fournit pas un couplage compatible. Contrôler aussi
// l'erreur inverse : rejeter si la seule affectation par rang échoue.
// Étape d'augmentation. La clôture expose tout le sous-graphe alterné.
// L'hôte choisit un chemin, inverse ses arêtes et réitère.
const explore=program([
  ['UsedA x,M x y','UsedB y,M x y'],
  ['PathA x,A x,!UsedA x','PathB y,PathA x,E x y,!M x y',
   'PathA x,PathB y,M x y'],
  ['End y,PathB y,!UsedB y','CoverA x,A x,!PathA x']
])
export function maximum(A,E){
  const current=new Map()
  for(;;){
    const result=explore({A:A.map(x=>[x]),E,M:[...current]})
    const free=result('End').flat(),matching=[...current]
    if(!free.length){
      const left=new Set(result('CoverA').flat()),right=new Set(result('PathB').flat())
      assert.equal(new Set(current.values()).size,current.size)
      assert(matching.every(([x,y])=>E.some(([i,j])=>x===i&&y===j)))
      assert(E.every(([x,y])=>left.has(x)||right.has(y)))
      assert.equal(left.size+right.size,current.size)
      return {matching,left,right}
    }
    // Trouver un chemin simple jusqu'à une cible libre.
    const parent=new Map(),back=new Map(matching.map(([x,y])=>[y,x]))
    const queue=A.filter(x=>!current.has(x))
    for(const x of queue)for(const [i,j] of E){
      if(i!==x||current.get(i)===j||parent.has(j))continue
      parent.set(j,i)
      if(back.has(j))queue.push(back.get(j))
    }
    let y=free[0]
    for(;;){
      assert(parent.has(y))
      const x=parent.get(y),old=current.get(x)
      current.set(x,y)
      if(old===undefined)break
      y=old
    }
    assert.equal(current.size,matching.length+1)
  }
}
let compatible=0,wrongRank=0
for(const n of [1,2,3]){
  const D=range(n),bijections=words(D,n).filter(w=>new Set(w).size===n)
  for(const mask of range(2**(n*n))){
    const accepts=p=>p.every((j,i)=>mask&(1<<(i*n+j)))
    const feasible=bijections.some(accepts)
    const edges=D.flatMap(i=>D.filter(j=>mask&(1<<(i*n+j))).map(j=>[i,j]))
    const {matching}=maximum(D,edges)
    assert.equal(matching.length===n,feasible)
    if(feasible)compatible++
    if(feasible&&!accepts(D))wrongRank++
    if(accepts(D))assert(feasible)
  }
}
for(const n of [8,13,21,34]){
  const D=range(n),chain=D.slice(0,-1).flatMap(i=>[[i,i],[i,i+1]])
  assert.equal(maximum(D,chain).matching.length,n-1)
  assert.equal(maximum(D,[...chain,[n-1,0]]).matching.length,n)
}
export const matching={trials,compatible,wrongRank}
console.log(matching)
