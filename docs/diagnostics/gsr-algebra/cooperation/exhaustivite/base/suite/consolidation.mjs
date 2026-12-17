// B104. Regrouper les contrats déclarés sans changer les statuts B27.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {questions,rows} from '../carte.mjs'
import {checks} from './bilan27.mjs'
import {build} from './requetes.mjs'

const read=f=>readFileSync(new URL(f,import.meta.url),'utf8').replaceAll('\r','')
const outputs=new Map(read('sorties.txt').trim().split('\n').map(l=>l.split(' ').slice(0,2)))
const expressions=new Map(read('INDEX-B81.md').split('\n').flatMap(l=>{
  const m=l.match(/^\| \[([^\]]+)\].+? \| [^|]+ \| ([^|]+) \|/)
  return m?[[m[1],m[2]]]:[]
}))
const known=new Set(Object.keys(build()))
const goals={D:'décision',T:'témoin',V:'valeur',R:'relation',F:'famille'}
const tasks={
  syntaxe:'Déclarer types, positions et liaison. Vérifier le transport sans calcul caché.',
  fixe:'Construire le support, le transformateur monotone et les verdicts des deux polarités.',
  liste:'Fixer la sortie B72. Remplacer la liste par un certificat ou borner la génération et prouver son épuisement.',
  pli:'Définir neutre, multiplicité, ordre et précision. Réduire l’accumulation sur la représentation retenue.',
  terme:'Coder la syntaxe et les liaisons, prouver la substitution et borner les noms nécessaires.',
  trace:'Conserver les versions et leurs parents. Justifier toute fusion par les futurs admissibles.',
  mesure:'Spécifier unités, précision et propagation de l’erreur. Séparer calcul fini et accès à une valeur exacte.',
  axiomes:'Fixer théorie, fragment et vérificateur. Distinguer recherche de preuve et décision totale.',
  langue:'Fixer les conventions partagées. Construire deux interprétations ou un critère de désambiguïsation.',
  controle:'Donner objectif, budget, droits et règle des ex æquo. Certifier le choix sur les options réalisables.',
  loi:'Expliciter les invariances. Départager deux lois compatibles ou prouver leur indiscernabilité.',
  lire:'Définir le canal et le passé accessible. Tester deux mondes donnant les mêmes lectures.',
  agir:'Fixer effets, permissions, réinitialisation et coût. Construire une politique ou un témoin d’impossibilité.'
}
const ids=new Set(),groups=new Map(),frequency=new Map(),profiles=new Set()
const join=xs=>xs.join(' + ')||'—'
for(const r of rows){
  const {key,extra,needs}=r
  assert(!ids.has(key))
  ids.add(key)
  const verified=known.has(key)
  assert.equal(verified,checks[1][1](r))
  assert.equal(verified,r.kind==='Relation')
  assert.equal(outputs.has(key),r.reach.has('liste'),key)
  assert.equal(expressions.has(key),r.reach.has('cherche'),key)
  if(outputs.has(key))assert(goals[outputs.get(key)])
  const signature=verified?[]:needs.length?needs:extra.length?extra:['syntaxe']
  const label=verified?'Traductions B23':join(signature)
  const kind=verified?'T':needs.length?'A':'I'
  if(!groups.has(label))groups.set(label,{kind,label,items:[]})
  const g=groups.get(label)
  assert.equal(g.kind,kind)
  g.items.push(r)
  if(!verified){
    profiles.add(JSON.stringify([extra,needs]))
    for(const tag of [...extra,...needs]){
      assert(tasks[tag],tag)
      frequency.set(tag,(frequency.get(tag)??0)+1)
    }
  }
}

const size=gs=>gs.reduce((n,g)=>n+g.items.length,0)
const sections=[['I','Calcul interne et représentation',163],['A','Apports à spécifier',233],['T','Repères déjà traduits',47]]
const lines=['# B104 · Regroupement des 396 contrats restants','',
  '[Base candidate](B103.md) · [Décompositions B3](../CARTE.md) · [Statuts B27](INDEX-B27.md) · [Dépendances B71](INDEX-B71.md) · [Sorties B72](INDEX-B72.md) · [Expressions B81](INDEX-B81.md)','',
  'Les 396 fiches se répartissent en '+(groups.size-1)+' groupes et '+profiles.size+' combinaisons exactes de services et d’apports. Si un apport est déclaré, son ensemble complet détermine le groupe. Sinon, le groupe reprend les services internes ou la syntaxe. Les lignes gardent toutes leurs obligations secondaires. Les 47 traductions figurent en annexe.','',
  '## Obligations partagées','',
  'Les effectifs se recoupent. Les deux contrats purement syntaxiques sont comptés à part. Les intitulés de sortie des 136 énumérations et les 33 contraintes de recherche d’expressions reprennent les audits antérieurs.','',
  '| Dépendance | Fiches | Travail commun |','|---|---:|---|']
for(const [tag,n] of [...frequency].sort((a,b)=>b[1]-a[1]))
  lines.push('| '+[tag,n,tasks[tag]].join(' | ')+' |')
lines.push('| syntaxe | 2 | '+tasks.syntaxe+' |','')
const tables=[],seen=new Set()
for(const [kind,title,total] of sections){
  const list=[...groups.values()].filter(g=>g.kind===kind)
    .sort((a,b)=>b.items.length-a.items.length||(a.label<b.label?-1:a.label>b.label?1:0))
  assert.equal(size(list),total)
  lines.push('## '+title+' · '+total,'','| Groupe | Signature | Fiches | Avec liste | Avec trace |','|---|---|---:|---:|---:|')
  for(const [i,{label,items}] of list.entries()){
    const id='G'+kind+String(i+1).padStart(2,'0')
    const n=tag=>items.filter(r=>r.reach.has(tag)).length
    lines.push('| ['+id+'](#'+id.toLowerCase()+') | '+[label,items.length,n('liste'),n('trace')].join(' | ')+' |')
    tables.push('## '+id,'','**'+label+'** · '+items.length+' fiches','',
      '| Repère | Capacité | Services internes | Apports | Sortie B72 et contrainte B81 | Condition B3 |','|---|---|---|---|---|---|')
    for(const {key,extra,needs,note} of items){
      assert(!seen.has(key),key)
      seen.add(key)
      const {name,link}=questions.get(key)
      const goal=[goals[outputs.get(key)],expressions.get(key)].filter(Boolean).join(' · ')
      tables.push('| '+[link.replace('](../','](../../'),name,join(extra),join(needs),goal||'—',note].join(' | ')+' |')
    }
    tables.push('')
  }
  lines.push('')
}
assert.deepEqual(seen,ids)
assert.equal(seen.size,443)
assert.equal(known.size,47)
assert.equal(groups.size-1,31)
assert.equal(profiles.size,69)
assert.equal(groups.get('syntaxe').items.length,2)
assert.deepEqual(groups.get('fixe').items.map(r=>r.key),rows.filter(checks[2][1]).map(r=>r.key))
assert.equal(outputs.size,136)
assert.equal(expressions.size,33)
const file='INDEX-B104.md',md=[...lines,...tables].join('\n')
if(process.argv.includes('--index'))writeFileSync(new URL(file,import.meta.url),md)
assert(read(file)===md,'Index périmé. Lancer node consolidation.mjs --index')
// L'index versionné conserve son périmètre historique. Les décisions
// intégrales postérieures sont vérifiées séparément à chaque consolidation.
const {sufficiency} = await import('./eta.mjs')
assert.equal(sufficiency.remaining + sufficiency.netClosed + known.size, seen.size)
console.log({historicalB104:seen.size-known.size,groups:groups.size-1,profiles:profiles.size,
  translated:known.size, subsequentlyClosed:sufficiency.netClosed, remaining:sufficiency.remaining})
