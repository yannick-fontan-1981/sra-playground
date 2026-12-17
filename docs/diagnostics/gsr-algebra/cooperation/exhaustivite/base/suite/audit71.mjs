// Réexaminer les dépendances réellement écrites et conserver les statuts B27.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {ops,rows} from '../carte.mjs'
import {checks} from './bilan27.mjs'
import {program} from './strates.mjs'

const Entry=rows.flatMap(r=>r.steps.map(op=>[r.key,op]))
const Dependency=[...ops].flatMap(([k,o])=>o.deps.map(d=>[k,d]))
const closure=program([[
  'Use k a,Entry k a',
  'Use k b,Use k a,Dependency a b'
]])({Entry,Dependency})
const uses=new Map(rows.map(r=>[r.key,new Set()]))
for(const [k,a] of closure('Use'))uses.get(k).add(a)
const names=['politique','sonde','victoire']
const signatures=['fixe','liste','pli','terme','trace']
const groups=checks.map(()=>[0,0,0,0,0])
const lines=['# B71 · Dépendances des 443 voies','',
  '[Résultats et limites](B67-B71.md) · [Contrats initiaux](INDEX-B27.md)','',
  'La clôture positive de la liste des appels est comparée à B3 pour chaque repère. Un appel dans une décomposition ne prouve aucune nécessité. Les 47 traductions admettent aussi E07 seul avec données ordonnées et polarisées. Les autres lignes gardent leur portée antérieure. Les sous-problèmes de B67 à B71 ne valident aucune capacité supplémentaire en bloc.','',
  '| Repère | Classe B27 | Politique, sonde ou victoire | Services internes | Apports |',
  '|---|---|---|---|---|']
const counts={}
for(const r of rows){
  const reach=uses.get(r.key)
  assert.deepEqual(reach,r.reach,r.key)
  const subset=labels=>labels.filter(k=>reach.has(k))
  const index=checks.findIndex(([,ok])=>ok(r))
  const focus=subset(names)
  const tags=subset(signatures)
  assert.deepEqual(new Set(tags),new Set(r.extra))
  const flags=[true,focus.length>0,reach.has('liste'),reach.has('trace'),reach.has('barre')]
  flags.forEach((b,i)=>{if(b)groups[index][i]++})
  for(const op of reach)counts[op]=(counts[op]??0)+1
  const list=items=>items.join(', ')||'—'
  lines.push('| '+[r.key,checks[index][0],list(focus),list(tags),list(r.needs)].join(' | ')+' |')
}
assert.equal(rows.length,443)
const md=lines.join('\n')+'\n',file=new URL('INDEX-B71.md',import.meta.url)
if(process.argv.includes('--ecrire'))writeFileSync(file,md)
assert.equal(readFileSync(file,'utf8').replaceAll('\r',''),md)
console.log(groups)
console.log(Object.fromEntries([...names,...signatures,'barre','lire','agir','controle'].map(k=>[k,counts[k]])))
