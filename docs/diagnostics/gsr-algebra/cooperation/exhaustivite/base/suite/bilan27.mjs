// B27. Distinguer les appels de B3 des nécessités démontrées.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {rows} from '../carte.mjs'
import {build} from './requetes.mjs'
import {contrasts} from './cas-fixes.mjs'
const signatures=build()
export const checks=[
  ['Syntaxe',r=>r.kind==='Syntaxe'],
  ['Traduction uniforme B23',r=>Object.hasOwn(signatures,r.key)],
  ['Point fixe B15',r=>contrasts.has(r.key)],
  ['Autres services internes',r=>r.kind==='Extension'&&!contrasts.has(r.key)],
  ['Domaine ou critère',r=>r.kind==='Appui'&&!r.needs.includes('lire')&&!r.needs.includes('agir')],
  ['Lecture seule comme canal',r=>r.needs.includes('lire')&&!r.needs.includes('agir')],
  ['Intervention et lecture',r=>r.needs.includes('agir')&&r.needs.includes('lire')]
]
for(const row of rows)assert.equal(checks.filter(([,ok])=>ok(row)).length,1,row.key)
const total=checks.map(([,ok])=>rows.filter(ok).length)
assert.deepEqual(total,[2,47,24,137,208,15,10])
const lines=['# B27 · Index des hypothèses pour les 443 voies','',
  '[Décisions et limites](B27.md) · [Contrats B3](../CARTE.md) · [Preuves et essais antérieurs](RECOMPOSITION.md)','',
  'Les groupes sont disjoints. Chaque repère conserve son contrat B3. La colonne des services donne les dépendances avant réduction. Un service demandé ne signifie pas qu’un constructeur nouveau est indispensable. Les indications ci-dessous sont des questions de contrôle, sans verdict automatique sur la calculabilité du domaine.','']
const prompts={
  fixe:'Support et borne du point fixe',
  liste:'Générateur, ordre et taille des sorties',
  pli:'Codage et précision des valeurs',
  terme:'Taille des arbres et noms frais',
  trace:'Historique disponible et durée de conservation',
  mesure:'Unités et erreur admissible',
  controle:'Objectif, budget et droits',
  loi:'Lois alternatives à départager',
  langue:'Conventions ou retour du locuteur',
  axiomes:'Théorie et vérificateur effectif',
  lire:'Observations distinguables',
  agir:'Expériences réalisables'
}
for(const [label,ok] of checks){
  const group=rows.filter(ok)
  lines.push('## '+label+' · '+group.length,'',
    '| Repère | Services B3 | Apports B3 | Points à justifier |','|---|---|---|---|')
  for(const {key,extra,needs,kind} of group){
    const tags=[...extra,...needs]
    assert(tags.every(k=>prompts[k]))
    const notes=tags.length?tags.map(t=>prompts[t]).join(' · '):kind==='Syntaxe'?'Variables et tables':'Interprétation complète des prédicats'
    lines.push('| '+[key,extra.join(', ')||'—',needs.join(', ')||'—',notes].join(' | ')+' |')
  }
  lines.push('')
}
const md=lines.join('\n'),url=new URL('INDEX-B27.md',import.meta.url)
if(process.argv.includes('--ecrire'))writeFileSync(url,md)
assert.equal(readFileSync(url,'utf8').replaceAll('\r',''),md)
console.log({total,rows:rows.length})
