import './cas-AH.mjs'
import './cas-IO.mjs'
import './cas-PV.mjs'
import './cas-WAB.mjs'
import './cas-E02-E08.mjs'
import './cas-E11-E16.mjs'
import './cas-E19-E21.mjs'
import './cas-E22-E26.mjs'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {rows,range,pairs} from './banc.mjs'
import {coupled} from './duo.mjs'
import previous2 from '../../passe-2/exemples.mjs'
import previous3 from '../../passe-3/exemples.mjs'
const path=f=>new URL(f,import.meta.url)
const read=f=>readFileSync(path(f),'utf8').replaceAll('\r','')
const prior=read('RECOMPOSITION.md').split('\n').filter(l=>l.startsWith('| [')).map(l=>l.split('|').slice(1).map(c=>c.trim()))
assert.equal(prior.length,443)
const pending=prior.filter(r=>r[5]==='Graphe seul')
const key=r=>r[0].match(/^\[([^\]]+)/)[1]
assert.equal(pending.length,363)
assert.deepEqual([...rows.keys()].sort(),pending.map(key).sort())
const extra=[...previous2,...previous3].filter(k=>rows.has(k))
const bit=(mask,i)=>(mask>>i)&1
const masks=range(16),alphabet=[...new Set([...rows.values()].map(r=>r.actual))].sort((a,b)=>a-b)
assert.equal(alphabet.length,10)
const apply=(g,p,q)=>pairs.reduce((m,_,i)=>m|(bit(g,2*bit(p,i)+bit(q,i))<<i),0)
const compose=masks.map(g=>masks.map(p=>masks.map(q=>apply(g,p,q))))
// Clôture par composition, projections a et b gratuites, aucune constante.
function closure(ops){
  const set=new Set([12,10])
  for(const p of set)for(const q of set)for(const g of ops){
    set.add(compose[g][p][q])
    set.add(compose[g][q][p])
  }
  return set
}
const subsets=range(1<<alphabet.length)
const bases=subsets.map(s=>alphabet.filter((_,i)=>bit(s,i)))
const sizes=bases.map(S=>closure(S).size)
const full=subsets.filter(s=>sizes[s]===16)
const minimal=full.filter(s=>alphabet.every((_,j)=>!bit(s,j)||sizes[s^(1<<j)]!==16)).map(s=>bases[s])
assert.deepEqual(minimal.filter(s=>s.length===1),[[1],[7]])
// Point fixe de coût. Une feuille est une projection. Une porte NON-ET
// coûte une unité et ses deux arguments sont deux sous-arbres sans partage.
const trees=new Map([[12,{code:'a',cost:0}],[10,{code:'b',cost:0}]])
let changed=true
while(changed){
  changed=false
  for(const [p,l] of trees)for(const [q,r] of trees){
    const out=compose[7][p][q],cost=1+l.cost+r.cost
    if(cost>=(trees.get(out)?.cost??Infinity))continue
    trees.set(out,{code:'N('+l.code+','+r.code+')',cost,l,r})
    changed=true
  }
}
assert.equal(trees.size,16)
for(const p of masks)for(const q of masks)
  assert(trees.get(compose[7][p][q]).cost<=1+trees.get(p).cost+trees.get(q).cost)
const {absent}=coupled(1)
function evalTree(t,a,b){
  if(t.code==='a')return a
  if(t.code==='b')return b
  return Number(absent[evalTree(t.l,a,b)][evalTree(t.r,a,b)])
}
const signature=mask=>pairs.map((_,i)=>bit(mask,i)).join('')
const counts=alphabet.map(m=>[m,[...rows.values()].filter(r=>r.mask===m).length])
// Étendre le domaine des deux paramètres à trois valeurs, sans hypothèse
// supplémentaire. Les quatre lectures ne contraignent que quatre des neuf cases.
const free=[2,5,6,7,8]
for(const gate of alphabet){
  const completions=range(32).map(extra=>{
    const known=[0,1,3,4].reduce((m,j,i)=>m|(bit(gate,i)<<j),0)
    return free.reduce((m,j,i)=>m|(bit(extra,i)<<j),known)
  })
  assert.equal(new Set(completions).size,32)
  for(const i of free)assert.equal(completions.filter(m=>bit(m,i)).length,16)
}
// Recoder séparément les entrées et la sortie serait un calcul caché.
// Il suffit d'inverser la sortie de chaque fonction valant 1 en (0,0)
// pour perdre la complétude.
const recoded=alphabet.map(m=>bit(m,0)?m^15:m)
assert([...closure(recoded)].every(m=>!bit(m,0)))
assert.equal(full.length,963)
assert.equal(minimal.length,12)
const lines=['# B21 · Les 363 questions locales','',
  '[Méthode et réserves](B21-B22.md) · [Recomposition de départ](RECOMPOSITION.md)','',
  'Les lettres a et b valent indépendamment 0 ou 1. Les quatre sorties sont écrites dans l’ordre 00, 01, 10, 11. N est NON-ET. La taille compte chaque occurrence dans un arbre sans partage.','',
  '| Code | Sorties | Nombre de cas | Arbre minimal | Taille |',
  '|---|---|---:|---|---:|',...counts.map(([m,n])=>'| '+[m,signature(m),n,trees.get(m).code,trees.get(m).cost].join(' | ')+' |'),
  '','## Bibliothèques minimales par inclusion','',
  'Chaque ligne liste les codes des opérations disponibles. Les projections sont gratuites. On ne fournit ni constantes ni négations.','',
  ...minimal.map(S=>'- '+S.join(' + ')),'','## Cas et frontières','',
  'Chaque colonne « Paire » montre deux mondes de réponses différentes. La première paire devient indiscernable si on retire a, la seconde si on retire b. Le lien du repère renvoie à la question d’origine. La colonne « Essai antérieur » signale seulement les témoins des passes 2 et 3 réexécutés en complément.']
let section,checks=0
for(const source of pending){
  const k=key(source),row=rows.get(k),family=k.replace(/-\d+$|(?<=[A-Z])\d+$/,'')
  assert.equal(row.actual,row.mask,k)
  assert.deepEqual(row.result.sets,[['a','b']])
  for(const [i,[a,b]] of pairs.entries()){
    assert.equal(evalTree(trees.get(row.actual),a,b),row.results[i],k)
    checks++
  }
  const losses=[2,1].map(delta=>{
    const i=row.results.findIndex((y,x)=>row.results[x^delta]!==y)
    assert(i>=0)
    return pairs[i].join('')+' / '+pairs[i^delta].join('')
  })
  if(section!==family){
    section=family
    lines.push('','### '+family,'','| Repère | Cas fini | Code | Sorties | Paire sans a | Paire sans b | Essai antérieur |','|---|---|---:|---|---|---|---|')
  }
  lines.push('| '+[source[0],row.question,row.mask,signature(row.mask),...losses,extra.includes(k)?'oui':'—'].join(' | ')+' |')
}
assert.equal(checks,1452)
const md=lines.join('\n')+'\n'
if(process.argv.includes('--ecrire'))writeFileSync(path('CAS.md'),md)
assert.equal(read('CAS.md'),md)
console.log({cases:rows.size,checks,extra:extra.length,counts,complete:full.length,minimal:minimal.length})
export {trees,rows as localCases}
