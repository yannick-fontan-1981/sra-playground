// B258. Oracles par inspection d'ensembles, distincts des arbres du noyau.
import assert from 'node:assert/strict'
import {queue,checker} from './juge-gt01.mjs'
import {arrows,cycle,snapshot,merge,bounds,quotient,calculus} from './certificats-gt01.mjs'

const ids=queue.batches[4]
const checks=Object.fromEntries(ids.map(id=>[id,checker([id])]))
const col=xs=>xs.map(x=>[x]),d=[0,1],one=col(d)
const square=xs=>xs.flatMap(x=>xs.map(y=>[x,y]))
const pairs=square(d),triples=pairs.flatMap(row=>d.map(x=>[...row,x]))
const masks=rows=>Array.from({length:2**rows.length},(_,m)=>rows.filter((_,i)=>m>>i&1))
const unary=masks(one),binary=masks(pairs),ternary=masks(triples)
const has=(rows,...args)=>rows.some(r=>r.length===args.length&&r.every((x,i)=>x===args[i]))
const subset=(a,b)=>a.every(row=>has(b,...row))
const minus=(a,b)=>a.filter(row=>!has(b,...row))
const same=(p,key,expected)=>assert.deepEqual(new Set(p(key).map(JSON.stringify)),new Set(expected.map(JSON.stringify)),key)
const bit=b=>b?[[]]:[]
const verify=(id,t,a,domain=d)=>checks[id].verify(domain,t,{[id]:a})
const stats={cuts:0,invalidQuiet:0,transfer:0,safe:0,unsafe:0,unknown:0,invalidQuotients:0,witnesses:0,unlabelled:0}

// E6. Construire la matrice par les chemins, puis comparer chaque ligne.
const diagonal=[[0,0],[1,1]]
function compare(AB,BC,AC,Commun){
  const via=pairs.filter(([x,z])=>has(Commun,x)&&d.some(y=>has(AB,x,y)&&has(BC,y,z)))
  const direct=AC.filter(([x])=>has(Commun,x))
  const extra=minus(via,direct),lost=minus(direct,via)
  const agree=!extra.length&&!lost.length
  const p=cycle({AB,BC,AC,Commun})
  same(p,'OnlyVia',extra)
  same(p,'OnlyDirect',lost)
  same(p,'Agree',bit(agree))
  verify('E6-12',{AB,BC,AC,Commun},[bit(agree)])
  return agree
}
function composition(Ff,Fg,Fgf,Fid,expected){
  const input={Ff,Fg,Fgf,Fid}
  const ok=Fid.length===2&&subset(diagonal,Fid)
  const p=arrows({...input,Domain:one,Support:one})
  same(p,'Agree',bit(expected))
  same(p,'Identity',bit(ok))
  verify('E6-04',input,[bit(expected),bit(ok)])
}
for(const AB of binary)for(const BC of binary)for(const AC of binary){
  for(const Commun of unary){
    const ok=compare(AB,BC,AC,Commun)
    if(Commun.length===2)composition(AB,BC,AC,diagonal,ok)
  }
}
// L'identité est indépendante des trois autres entrées.
for(const Fid of binary)composition([],[],[],Fid,true)
same(arrows({Domain:one,Support:[[1]],Ff:[],Fg:[],Fgf:[],Fid:[[1,1]]}),'Identity',[[]])

// E14. L'état d'un message est absent, envoyé seul, reçu seul ou livré.
for(const Envoyé of unary)for(const Reçu of unary){
  const orphan=minus(Reçu,Envoyé),transit=minus(Envoyé,Reçu)
  verify('E14-03',{Envoyé,Reçu},[bit(!orphan.length),transit])
  for(const Actif of unary){
    const p=snapshot({Envoyé,Reçu,Actif})
    same(p,'Orphan',orphan)
    same(p,'Coherent',bit(!orphan.length))
    same(p,'Transit',transit)
    const quiet=!Actif.length&&!transit.length
    same(p,'Terminated',bit(quiet&&!orphan.length))
    if(quiet&&orphan.length)stats.invalidQuiet++
    stats.cuts++
  }
}
for(const Actif of unary)for(const EnTransit of unary)
  verify('E14-04',{Actif,EnTransit},[bit(!Actif.length&&!EnTransit.length)])
function merging(I,Fusion,domain=d){
  const bad=Fusion.filter(([x,y,z])=>has(I,x)&&has(I,y)&&!has(I,z))
  const p=merge({I,Fusion})
  same(p,'Violation',bad)
  same(p,'Broken',bit(bad.length>0))
  verify('E14-12',{I,Fusion},[bit(bad.length>0)],domain)
  return bad
}
for(const I of unary)for(const Fusion of ternary)merging(I,Fusion)
const seats=[0,1,2,3]
assert.deepEqual(merging([[0],[1],[2]],square(seats).map(([x,y])=>[x,y,x|y]),seats),[[1,2,3],[2,1,3]])

// E15. Une approximation incorrecte ne produit aucun certificat de son côté.
for(const Réel of unary)for(const Haut of unary)for(const Danger of unary){
  const upper=subset(Réel,Haut),alarm=Haut.some(([x])=>has(Danger,x))
  verify('E15-13',{Réel,Haut,Danger},[bit(upper),bit(!alarm)])
  for(const Bas of unary){
    const p=bounds({Réel,Haut,Danger,Bas})
    const lower=subset(Bas,Réel),safe=upper&&!alarm
    const unsafe=lower&&Bas.some(([x])=>has(Danger,x))
    const actual=Réel.some(([x])=>has(Danger,x))
    assert(!(safe&&actual)&&!(unsafe&&!actual))
    same(p,'Safe',bit(safe))
    same(p,'Unsafe',bit(unsafe))
    same(p,'Unknown',bit(!safe&&!unsafe))
    stats[safe?'safe':unsafe?'unsafe':'unknown']++
    stats.transfer++
  }
}

// E21. Un choix de représentants doit donner une seule classe image.
function checkClass(domain,C,D,F,valid){
  const p=quotient({Domain:col(domain),C,D,F})
  same(p,'Invalid',bit(!valid))
  if(!valid){
    same(p,'Descends',[])
    same(p,'Refuted',[])
    stats.invalidQuotients++
    return
  }
  const classes=(E,x)=>domain.filter(y=>has(E,x,y))
  const label=x=>classes(D,F.find(([a])=>a===x)[1])[0]
  const ok=domain.every(x=>new Set(classes(C,x).map(label)).size===1)
  same(p,'Descends',bit(ok))
  same(p,'Refuted',bit(!ok))
  verify('E21-01',{C,D,F},[bit(ok)],domain)
}
const equiv=r=>subset(diagonal,r)&&(r.length===2||r.length===4)
for(const C of binary)for(const D of binary)for(const F of binary)
  checkClass(d,C,D,F,equiv(C)&&equiv(D)&&d.every(x=>F.filter(([i])=>x===i).length===1))
const parity=square(seats).filter(([x,y])=>x%2===y%2)
for(const f of [x=>x*x%4,x=>Math.floor(x/2)])
  checkClass(seats,parity,parity,seats.map(x=>[x,f(x)]),true)

// E25. Partir des triplets de points, puis rechercher toutes leurs étiquettes.
for(const R of ternary){
  const labels=(x,y)=>d.filter(i=>has(R,i,x,y))
  const witnesses=[],paths=[],gaps=[]
  for(const [x,y,z] of triples)for(const i of labels(x,y))for(const j of labels(y,z)){
    paths.push([i,j,x,y,z])
    const ends=labels(x,z)
    if(!ends.length)gaps.push([i,j,x,y,z])
    for(const k of ends)witnesses.push([i,j,k,x,y,z])
  }
  const expected=triples.filter(([i,j,k])=>witnesses.some(([a,b,c])=>i===a&&j===b&&k===c))
  const absent=minus(triples,expected)
  const unseen=pairs.filter(([i,j])=>!paths.some(([a,b])=>i===a&&j===b))
  verify('E25-03',{R},[expected])
  for(const closed of [true,false]){
    const p=calculus({Label:one,R,Exhaustive:bit(closed)})
    same(p,'Alternative',expected)
    same(p,'Witness',witnesses)
    same(p,'Unlabelled',gaps)
    same(p,'NoExample',unseen)
    same(p,'Unknown',closed?[]:absent)
    same(p,'Excluded',closed?absent:[])
  }
  stats.witnesses+=witnesses.length
  stats.unlabelled+=gaps.length
}
const counts=Object.fromEntries(ids.map(id=>[id,checks[id].counts]))
assert(Object.values(counts).every(c=>c.positive&&c.negative))
assert.equal(stats.safe+stats.unsafe+stats.unknown,stats.transfer)
assert.equal(stats.invalidQuotients,4096-16)
console.log(JSON.stringify({total:Object.values(counts).reduce((n,c)=>n+c.instances,0),counts,stats}))
