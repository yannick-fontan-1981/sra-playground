// B19. Le graphe d’origine est relu sans modifier ses contrats.
// Une preuve de disponibilité part obligatoirement de feuilles explicites.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {ops,rows,questions} from '../carte.mjs'
import {least} from '../noyau.mjs'
import {replay} from './compilation.mjs'
import {trials} from './sept.mjs'
import {contrasts} from './cas-fixes.mjs'
const sorted=xs=>[...xs].sort()
const byType=t=>sorted([...ops.keys()].filter(k=>ops.get(k).type===t))
const ext=byType('E'),ports=byType('A'),base=[...byType('S'),...byType('B')]
const matches=(have,needed)=>needed.every(x=>have.has(x))
const masks=Array.from({length:1<<ext.length},(_,i)=>i)
const subset=mask=>ext.filter((_,i)=>mask&(1<<i))
const recipes=[['fixe',['liste','pli']],['pli',['fixe']]]
const terms=[...ops].filter(([,v])=>['D','M'].includes(v.type)).map(([k,v])=>[k,v.deps])
const available=(mask,withPorts,alternatives)=>{
  const initial=[...base,...subset(mask),...withPorts]
  const rules=terms.concat(alternatives)
  return least([...ops.keys()],have=>[...initial,...rules.filter(([,needs])=>matches(have,needs)).map(([k])=>k)])
}
const scope=have=>rows.filter(r=>matches(have,r.steps))
const ids=xs=>xs.map(r=>r.key)
function minimal(masks){
  return masks.filter(i=>!masks.some(j=>i!==j&&(i&j)===j))
}
const table=masks.map(mask=>{
  const basic=scope(available(mask,ports,[]))
  const expanded=scope(available(mask,ports,recipes))
  const isolated=scope(available(mask,[],recipes))
  assert.deepEqual(ids(basic),ids(rows.filter(r=>matches(new Set(subset(mask)),r.extra))))
  assert.deepEqual(ids(expanded),ids(scope(availableByMask(mask))))
  return {mask,covered:new Set(ids(expanded)),basic:basic.length,expanded:expanded.length,isolated:isolated.length}
})
const minima=column=>minimal(table.filter(row=>row[column]===443).map(r=>r.mask))
assert.deepEqual(minima('basic'),[31])
assert.deepEqual(minima('expanded').map(subset),[
  ['fixe','liste','terme','trace'],['liste','pli','terme','trace']
])
const unseeded=available(0,ports,recipes)
assert(!unseeded.has('fixe')&&!unseeded.has('pli'))
for(const p of ports){
  const rest=ports.filter(x=>x!==p)
  assert.deepEqual(ids(scope(available(31,rest,recipes))),ids(rows.filter(r=>!r.needs.includes(p))))
}
const root=new Map()
for(const row of rows){
  const used=table.filter(t=>t.covered.has(row.key)).map(t=>t.mask)
  root.set(row.key,minimal(used).map(subset))
}
function availableByMask(mask){
  const tools=new Set(subset(mask))
  if(tools.has('fixe'))tools.add('pli')
  if(tools.has('liste')&&tools.has('pli'))tools.add('fixe')
  return available(ext.reduce((m,k,i)=>tools.has(k)?m|(1<<i):m,0),ports,[])
}
const show=xs=>xs.join(' + ')||'∅'
const path=new URL('RECOMPOSITION.md',import.meta.url)
const lines=['# B19 · Index des 443 reconstructions conditionnelles','',
  '[Lecture et restrictions](B19.md) · [Carte initiale](../CARTE.md) · [Signatures](../OPERATIONS.md)','',
  '## Disponibilité des services et des méthodes déclarées','',
  'Chaque configuration suppose la syntaxe, les relations interprétées et les deux constructeurs logiques. Colonnes 2 et 3 avec tous les apports. La dernière colonne les retire. Les deux recettes conditionnelles sont désactivées dans la colonne 2.','',
  '| Services conservés | Initial | Recettes finies | Recettes sans apports |',
  '|---|---:|---:|---:|',...table.map(t=>'| '+[show(subset(t.mask)),t.basic,t.expanded,t.isolated].join(' | ')+' |'),
  '','## Requêtes, méthodes et obligations','',
  'Chaque alternative est minimale par inclusion dans ce graphe sous les hypothèses B19. La colonne « Méthodes » conserve les appels composés à justifier, y compris les appels indirects. Les conditions initiales restent obligatoires. Aucun nombre dans ce tableau ne vaut score de jeu.']
assert.deepEqual(sorted(replay.keys()),sorted(ids(rows.filter(r=>r.kind==='Relation'))))
assert.deepEqual(sorted(contrasts.keys()),sorted(ids(rows.filter(r=>r.kind==='Extension'&&r.extra.join()==='fixe'))))
let group,changed=0,multiple=0
for(const {key,kind,reach,extra,needs,note} of rows){
  const {title,link,name}=questions.get(key)
  if(group!==title){
    group=title
    lines.push('','### '+title,'','| Repère | Question | Bases de services possibles | Apports | Méthodes | Vérification directe ici | Condition maintenue |','|---|---|---|---|---|---|---|')
  }
  const alternatives=root.get(key)
  assert(alternatives.length)
  const smaller=alternatives.some(a=>a.length<extra.length)
  assert.equal(smaller,trials.has(key),key)
  if(smaller)changed++
  if(alternatives.length>1)multiple++
  const methods=sorted([...reach].filter(k=>ops.get(k).type==='M'))
  const status=replay.has(key)?replay.get(key)+' évaluations B11 sur piles':
    contrasts.get(key)??trials.get(key)??(kind==='Syntaxe'?'Convention':'Graphe seul')
  const ref=link.replace('](','](../')
  lines.push('| '+[ref,name,alternatives.map(show).join(' ou '),show(needs),show(methods),status,note].join(' | ')+' |')
}
const md=lines.join('\n')+'\n'
if(process.argv.includes('--ecrire'))writeFileSync(path,md)
assert.equal(readFileSync(path,'utf8').replaceAll('\r',''),md)
console.log({changed,multiple,minima:minima('expanded').map(subset),profiles:root.size})
