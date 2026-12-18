// B252. Juges ensemblistes sans lecture des arbres de B11.
import assert from 'node:assert/strict'
import {checker,queue} from './juge-gt01.mjs'
import {gridProof} from './chemins-gi02.mjs'
import {goals,enclosure,intervals,orders} from './mondes-gt01.mjs'

const ids=queue.batches[2]
const checks=Object.fromEntries(ids.map(id=>[id,checker([id])]))
const d=[0,1],three=[0,1,2]
const col=xs=>xs.map(x=>[x])
const square=xs=>xs.flatMap(x=>xs.map(y=>[x,y]))
const masks=rows=>Array.from({length:2**rows.length},(_,k)=>rows.filter((_,i)=>k>>i&1))
const one=col(d),pairs=square(d),unary=masks(one),binary=masks(pairs)
const bool=b=>b?[[]]:[]
const has=(rows,...t)=>rows.some(row=>row.every((x,i)=>x===t[i]))
const set=rows=>new Set(rows.map(JSON.stringify))
const same=(p,name,rows)=>assert.deepEqual(set(p(name)),set(rows),name)
const test=(id,t,answers,domain=d)=>checks[id].verify(domain,t,{[id]:answers})
const stats={planning:0,missing:0,dead:0,disagreement:0,successful:0,swaps:0,equalWithoutSwap:0,grids:0}

// H05, H07. Fonctions totales d'occupation et graphes symétriques simples.
const functions=pairs.map(([a,b])=>[[0,a],[1,b]])
for(const Voisin of [[],[[0,1],[1,0]]]){
  for(const Occupe of functions){
    const at=x=>Occupe.find(row=>row[0]===x)[1]
    test('H05',{Occupe,Voisin},[pairs.filter(([x,y])=>has(Voisin,at(x),at(y)))])
  }
  for(const A of unary)for(const B of unary){
    const shared=A.filter(([x])=>has(B,x))
    const edge=A.filter(([x])=>Voisin.some(([i,j])=>x===i&&!has(A,j)))
    test('H07',{A,B,Voisin},[bool(shared.length===A.length),bool(shared.length>0),edge])
  }
}

// H07. Le juge explore depuis la cible vers les issues sur une grille 3 × 3.
// Le programme va en sens inverse et réutilise le voisinage de B141.
const grid=gridProof(Array.from({length:3},()=>[0,0,0]))
const cells=Array.from({length:9},(_,i)=>i),rim=cells.filter(x=>x!==4)
let fourOnly=0
for(const walls of masks(rim)){
  const verdict=[]
  for(const mode of [4,8]){
    const Voisin=grid('Neighbor').filter(([k])=>k===mode).map(([,x,y])=>[x,y])
    const input={Voisin,Exit:col(rim),A:col(walls),B:[[4]]}
    const p=enclosure(input)
    const adjacent=(x,y)=>{
      const dx=Math.abs(x%3-y%3),dy=Math.abs(Math.floor(x/3)-Math.floor(y/3))
      return mode===4?dx+dy===1:Math.max(dx,dy)===1
    }
    const seen=new Set([4])
    for(const x of seen)for(const y of cells)if(!walls.includes(y)&&adjacent(x,y))seen.add(y)
    const enclosed=!rim.some(x=>seen.has(x))
    same(p,'Enclosed',bool(enclosed))
    same(p,'Boundary',col(walls.filter(x=>cells.some(y=>!walls.includes(y)&&adjacent(x,y)))))
    verdict.push(enclosed)
    stats.grids++
  }
  if(verdict[0]&&!verdict[1])fourOnly++
  assert(!verdict[1]||verdict[0])
}
assert.equal(fourOnly,15)
for(const B of [[],[[1]]])same(enclosure({A:[[1]],B,Voisin:[],Exit:[[0]]}),'Enclosed',[])
// Un chemin de plusieurs arêtes éprouve la fermeture au-delà du premier voisin.
const line={A:[],B:[[3]],Exit:[[0]],Voisin:[0,1,2].flatMap(i=>[[i,i+1],[i+1,i]])}
same(enclosure(line),'Escape',[[]])
same(enclosure({...line,A:[[1]]}),'Enclosed',[[]])

// I01. Les 19 ordres stricts sur trois événements, avec tous les contacts.
let partial=0
for(const Avant of masks(square(three).filter(([x,y])=>x!==y))){
  if(Avant.some(([x,y])=>Avant.some(([u,v])=>y===u&&!has(Avant,x,v))))continue
  partial++
  for(const Contact of masks(col(three))){
    const last=[]
    for(const o of three){
      const before=Contact.filter(([x])=>has(Avant,x,o))
      for(const [x] of before)if(!before.some(([y])=>has(Avant,x,y)))last.push([x,o])
    }
    test('I01',{Avant,Contact},[last],three)
  }
}
assert.equal(partial,19)

// I04. Rang fourni uniquement au juge. La lecture B11 est testée même hors contrat.
function checkIntervals(domain){
  const rank=x=>domain.indexOf(x)
  const Avant=square(domain).filter(([x,y])=>rank(x)<rank(y))
  const p=intervals({Domain:col(domain),Avant})
  const expected={Sep:[],Meet:[],Valid:[],Before:[],During:[],Equal:[],Touch:[],Cross:[]}
  for(const [a,b] of square(domain))for(const [c,e] of square(domain)){
    const [i,j,k,l]=[a,b,c,e].map(rank),t=[a,b,c,e]
    expected[j<k||l<i?'Sep':'Meet'].push([b,c,e,a])
    if(i>j||k>l)continue
    const first=domain.slice(i,j+1),second=domain.slice(k,l+1)
    expected.Valid.push(t)
    if(first.every(x=>second.every(y=>rank(x)<rank(y))))expected.Before.push(t)
    if(first.every(x=>second.includes(x)))expected.During.push(t)
    if(JSON.stringify(first)===JSON.stringify(second))expected.Equal.push(t)
    if(first.at(-1)===second[0])expected.Touch.push(t)
    if(i<k&&k<j&&j<l)expected.Cross.push(t)
    assert.equal(first.some(x=>second.includes(x)),has(p('Meet'),b,c,e,a))
  }
  for(const [name,rows] of Object.entries(expected))same(p,name,rows)
  test('I04',{Avant},[expected.Sep,expected.Meet],domain.slice().sort())
}
for(const [i,j] of square(three))if(i!==j)checkIntervals([i,j,3-i-j])
checkIntervals([3,1,0,2])

// I07. Comparer les ensembles de sorties et détecter les branches bloquées.
for(const A of binary)for(const B of binary){
  const image=(r,x)=>d.filter(y=>has(r,x,y))
  const ends=(r,s,x)=>new Set(image(r,x).flatMap(y=>image(s,y)))
  const complete=(r,s,x)=>image(r,x).length>0&&image(r,x).every(y=>image(s,y).length)
  const equal=x=>d.every(y=>ends(A,B,x).has(y)===ends(B,A,x).has(y))
  const commute=d.every(equal)
  const valid=d.filter(x=>equal(x)&&complete(A,B,x)&&complete(B,A,x))
  test('I07',{A,B},[bool(commute)])
  const p=orders({A,B})
  same(p,'Commute',bool(commute))
  same(p,'Swappable',col(valid))
  if(commute&&!valid.length)stats.equalWithoutSwap++
  if(valid.length)stats.swaps++
}
assert(stats.equalWithoutSwap>0&&stats.swaps>0)

// J03. Lois vides, singletons et loi pleine, croisées avec les rôles et départs.
const laws=pairs.flatMap(x=>pairs.map(y=>[...x,...y]))
const roleRows=pairs.flatMap(x=>d.map(r=>[...x,r]))
for(const Rôle of [[],...roleRows.map(x=>[x]),roleRows])
for(const Départ of unary)for(const Transition of [[],...laws.map(x=>[x]),laws]){
  const answers=laws.filter(([o,a,g,t])=>Rôle.some(([obj,actor,r])=>
    o===obj&&a===actor&&Départ.some(([s])=>has(Transition,r,s,g,t))))
  test('J03',{Rôle,Départ,Transition},[answers])
}

// M02, M04, Q01.
for(const Pos of unary)for(const Neg of unary)
for(const MêmeContexte of [functions[1],pairs])for(const MêmeFacteur of [functions[1],pairs]){
  const rows=Pos.flatMap(([x])=>Neg.map(([y])=>[x,y]))
  test('M02',{Pos,Neg,MêmeContexte,MêmeFacteur},[rows.filter(([x,y])=>has(MêmeContexte,x,y)&&!has(MêmeFacteur,x,y))])
}
for(const Domaine of unary)for(const Condition of unary)for(const Conclusion of unary)
  test('M04',{Domaine,Condition,Conclusion},[Domaine.filter(([x])=>has(Condition,x)&&!has(Conclusion,x))])
for(const Affecte of functions)
  test('Q01',{Affecte},[Affecte.flatMap(([x,u])=>Affecte.filter(([,v])=>v===u).map(([y,v])=>[x,u,y,v]))])

// K03 et P03. Tous les systèmes à deux états, deux actions et deux issues.
// Le juge énumère toutes les propriétés des états comme données d'essai.
const Property=col(unary.map((_,i)=>i))
const Holds=unary.flatMap((rows,i)=>rows.map(([s])=>[i,s]))
const Inspect={Property,Holds}
let absentProducer=0,despiteAll=0
for(const T of masks(roleRows))for(const G of unary){
  const outcomes=(s,a)=>T.filter(([x,b])=>s===x&&a===b).map(([,,t])=>t)
  const safe=(s,a)=>outcomes(s,a).length>0&&outcomes(s,a).every(t=>has(G,t))
  const producers=d.filter(s=>d.some(a=>outcomes(s,a).some(t=>has(G,t))))
  const necessary=Property.filter(([i])=>producers.length&&producers.every(s=>has(unary[i],s)))
  if(!producers.length)absentProducer++
  for(const [i] of Property)test('P03',{T,G,Besoin:unary[i]},[bool(has(necessary,i))])
  for(const B of unary){
    const common=one.filter(([a])=>B.length&&B.every(([s])=>safe(s,a)))
    const stuck=B.filter(([s])=>!d.some(a=>safe(s,a)))
    const disagreement=!!B.length&&!stuck.length&&!common.length
    const missing=necessary.flatMap(([i])=>B.filter(([s])=>!has(unary[i],s)).map(([s])=>[i,s]))
    const p=goals({T,G,B,...Inspect})
    test('K03',{T,G,B},[common])
    same(p,'Producer',col(producers))
    same(p,'Works',pairs.filter(([s,a])=>safe(s,a)))
    same(p,'Common',common)
    same(p,'Necessary',necessary)
    same(p,'Exception',Property.flatMap(([i])=>producers.filter(s=>!has(unary[i],s)).map(s=>[i,s])))
    same(p,'Missing',missing)
    same(p,'Stuck',stuck)
    same(p,'Disagreement',bool(disagreement))
    if(producers.length)assert.equal(!missing.length,B.every(([s])=>producers.includes(s)))
    if(missing.length){assert.equal(common.length,0);stats.missing++}
    if(B.length&&producers.length&&!missing.length&&!common.length)despiteAll++
    if(common.length)stats.successful++
    if(stuck.length)stats.dead++
    if(disagreement)stats.disagreement++
    stats.planning++
  }
}
assert.equal(stats.planning,4096)
assert.equal(stats.successful+stats.dead+stats.disagreement,3072)
assert(stats.missing&&stats.disagreement&&despiteAll&&absentProducer)
// Deux mondes exigent des actions distinctes, sans précondition absente.
const split={T:[[0,0,0],[1,1,0]],G:[[0]],B:one}
same(goals({...split,...Inspect}),'Disagreement',[[]])
// Un geste qui réussit parfois peut échouer. Aucun vocabulaire n'est imposé.
const gamble=goals({T:[[0,0,0],[0,0,1]],G:[[0]],B:[[0]],Property:[],Holds:[]})
same(gamble,'Producer',[[0]])
same(gamble,'Necessary',[])
same(gamble,'Stuck',[[0]])
// Noms disjoints pour interdire toute confusion action/issue ou propriété/état.
const named={B:[['s'],['u']],T:[['s','go','t']],G:[['t']],
  Property:[['ready'],['other']],Holds:[['ready','s'],['other','u']]}
const proof=goals(named)
same(proof,'Necessary',[['ready']])
same(proof,'Missing',[['ready','u']])
same(proof,'Common',[])
same(proof,'Miss',[['go','u']])
same(goals({...named,B:[['s']]}),'Common',[['go']])
const counts=Object.fromEntries(ids.map(id=>[id,checks[id].counts]))
const total=Object.values(counts).reduce((n,c)=>n+c.instances,0)
console.log(JSON.stringify({total,counts,stats,partial,fourOnly,absentProducer,despiteAll}))
