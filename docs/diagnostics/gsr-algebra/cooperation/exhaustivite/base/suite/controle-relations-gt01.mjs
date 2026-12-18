// B249. Oracles extensionnels indépendants, sans opérateurs du noyau.
import assert from 'node:assert/strict'
import {checker,queue} from './juge-gt01.mjs'
import {queries,direct,scanDoors} from './relations-gt01.mjs'

const ids=queue.batches[1]
const checks=Object.fromEntries(ids.map(id=>[id,checker([id])]))
const typed=checker(['E04'],false,queries({typed:true}))
const d=[0,1],one=d.map(x=>[x]),pairs=d.flatMap(x=>d.map(y=>[x,y]))
const has=(rows,...args)=>rows.some(row=>row.length===args.length&&row.every((x,i)=>args[i]===x))
const distinct=rows=>[...new Set(rows.map(JSON.stringify))].map(x=>JSON.parse(x))
const bool=b=>b?[[]]:[]
const masks=rows=>Array.from({length:2**rows.length},(_,k)=>rows.filter((_,i)=>k>>i&1))
const unary=masks(one),binary=masks(pairs)
let directCases=0,orderedCases=0
function test(id,t,answers,domain=d){
  checks[id].verify(domain,t,{[id]:answers})
  if(id==='E04'){
    const chain={First:[[domain[0]]],Last:[[domain.at(-1)]],Succ:domain.slice(1).map((x,i)=>[domain[i],x])}
    const scan=scanDoors({...chain,...t})
    answers.forEach((rows,i)=>assert.deepEqual(scan('Out'+i),rows))
    orderedCases++
  }
  if(!direct[id])return
  const inputs={...t}
  // Le banc fournit les deux polarités exactement comme le banc B23.
  for(const key of id==='E05'?['Pos','Neg']:id==='G03'?['B']:[])
    inputs['n'+key]=domain.filter(x=>!has(t[key],x)).map(x=>[x])
  const read=direct[id](inputs)
  const same=(name,rows)=>assert.deepEqual(new Set(read(name).map(JSON.stringify)),new Set(rows.map(JSON.stringify)),id)
  answers.forEach((rows,i)=>same('Out'+i,rows))
  if(id==='E03')same('Witness',witness(t.R,t.S))
  directCases++
}

for(const Présent of binary){
  const rows=pairs.flatMap(([x,a])=>pairs.map(([c,r])=>[x,a,c,r]))
  for(const Usage of [[],...rows.map(row=>[row]),rows]){
    const expected=Usage.filter(([x,,c])=>has(Présent,x,c)).map(([x,a,c,r])=>[x,c,a,r])
    test('A04',{Présent,Usage},[expected])
  }
}

function witness(R,S){
  return R.flatMap(([x,y])=>S.filter(([v])=>v===y).map(([,z])=>[x,y,z]))
}
for(const R of binary)for(const S of binary){
  const linked=witness(R,S)
  test('E01',{R,S},[linked.map(([x,y,z])=>[x,y,y,z])])
  test('E03',{R,S},[distinct(linked.map(([x,,z])=>[x,z]))])
  const effects=pairs.filter(([r,e])=>d.some(x=>has(R,x,r)&&has(S,x,e)))
  test('C05',{Instance:R,Effet:S},[effects])
}
for(const Épisode of binary)for(const Geste of binary)for(const Résultat of binary){
  const rows=[]
  for(const [i,o] of Épisode)for(const [j,a] of Geste)for(const [k,r] of Résultat)
    if(i===j&&j===k)rows.push([o,a,r])
  test('D02',{Épisode,Geste,Résultat},[distinct(rows)])
}
// Trois supports deux à deux sécants, sans témoin commun.
test('D02',{Épisode:[[0,0],[1,0]],Geste:[[1,0],[2,0]],Résultat:[[2,0],[0,0]]},[[]],[0,1,2])

for(const P of unary)for(const Q of unary){
  const neither=one.filter(([x])=>!has(P,x)&&!has(Q,x))
  const both=P.filter(([x])=>has(Q,x))
  test('E05',{Pos:P,Neg:Q},[P,Q,neither])
  test('F08',{Pos:P,Neg:Q},[both,P,Q])
  test('G03',{A:P,B:Q},[P.filter(([x])=>!has(Q,x)),both])
  for(const R of unary)test('E02',{P,Q,R},[R.filter(([x])=>has(P,x)||has(Q,x))])
  for(const Acc of binary){
    const blocked=Acc.filter(([,v])=>!has(P,v)).map(([w])=>w)
    test('E06',{P,Q,Acc},[bool(both.length===P.length),bool(both.length===P.length&&P.length===Q.length),
      one.filter(([w])=>!blocked.includes(w))])
  }
}

// Le juge compare l'union des couvertures et la taille de chaque couverture.
function doors(Bouton,Porte,Ouvre){
  const sets=Bouton.map(([b])=>Porte.filter(([p])=>has(Ouvre,b,p)))
  return [bool(distinct(sets.flat()).length===Porte.length),bool(sets.some(rows=>rows.length===Porte.length))]
}
let wellTyped=0,changed=0,changedTyped=0
for(const Ouvre of binary){
  const historical=doors(one,one,Ouvre)
  test('E04',{Ouvre},historical)
  for(const Bouton of unary)for(const Porte of unary){
    const expected=doors(Bouton,Porte,Ouvre)
    typed.verify(d,{Bouton,Porte,Ouvre},{E04:expected})
    const differs=JSON.stringify(expected)!==JSON.stringify(historical)
    if(differs)changed++
    if(Ouvre.every(([b,p])=>has(Bouton,b)&&has(Porte,p))){
      wellTyped++
      if(differs)changedTyped++
      assert.equal(differs,Porte.length<d.length&&expected[0].length===1)
    }
  }
}
// Une lacune au milieu de la chaîne interdit une preuve par les seuls bouts.
test('E04',{Ouvre:[[0,0],[0,2]]},[[],[]],[0,1,2])
test('E04',{Ouvre:[[0,0],[0,2],[1,1]]},[[[]],[]],[2,1,0])
test('E04',{Ouvre:[[1,0],[1,1],[1,2]]},[[[]],[[]]],[1,2,0])
const split={Bouton:[[0],[1]],Porte:[[2],[3]],Ouvre:[[0,2],[1,3]]}
typed.verify([0,1,2,3],split,{E04:[[[]],[]]})
assert.deepEqual(doors([[0]],[[1]],[[0,1]]),[[[]],[[]]])
assert.deepEqual(doors(one,one,[[0,1]]),[[],[]])
assert.deepEqual(doors([],[],[]),[[[]],[]])
assert.deepEqual(doors([[0]],[],[]),[[[]],[[]]])
assert.deepEqual(doors([],[[1]],[]),[[],[]])
assert(changedTyped>0)

// Témoins de retrait. Ajouter un objet sans changer aucun ancien tuple bipolaire.
test('E04',{Ouvre:[[0,0]]},[[[]],[[]]],[0])
test('E06',{P:[[0]],Q:[[0]],Acc:[]},[[[]],[[]],[[0]]],[0])
test('E06',{P:one,Q:[[0]],Acc:[[0,1]]},[[],[],one])
test('E06',{P:[[0]],Q:[[0]],Acc:[[0,1]]},[[[]],[[]],[[1]]])
const counts=Object.fromEntries(ids.map(id=>[id,checks[id].counts]))
const total=[...Object.values(counts),typed.counts].reduce((n,c)=>n+c.instances,0)
console.log(JSON.stringify({total,directCases,orderedCases,counts,typed:typed.counts,
  comparison:{cases:256,changed,wellTyped,changedTyped}}))
