import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {result as r} from './experience.mjs'
const lines=['# B8–B10 · Mesures reproductibles',
  '[Protocole et interprétation](MODELES.md) · [Bilan](README.md)',
  '## Acquisition sur les cinq anneaux sources']
const table=(header,rows)=>lines.push([header,header.map(()=>'---'),...rows]
  .map(row=>'| '+row.join(' | ')+' |').join('\n'))
table(['Famille','États appris','Mot trouvé','Compositions évaluées','Commandes'],
 r.sources.map(s=>[s.f,s.states,s.word,s.evaluated,s.commands]))
lines.push('Coût initial de la mémoire sur ces cinq sources, en commandes exécutées depuis le départ, **'+r.sources.reduce((n,s)=>n+s.commands,0)+'**. Ce coût est séparé des essais sur cible.',
 '## Méthodes sur cible',
 'Les colonnes de réussite comptent des propositions valides sur le vrai état initial, sur tous les états accessibles puis sur tous les états du générateur. « Minimum » impose aussi la longueur minimale globale. Une abstention est exclue de ces quatre colonnes. Les cinq cas « loin » exigent précisément cette abstention dans la limite de sept lettres.')
for(const [name,group] of Object.entries(r.totals)){
  lines.push('### '+name+' · '+group.local.n+' univers')
  table(['Méthode','Commandes','Propositions','Départ','Accessibles','Tous','Minimum'],
    Object.entries(group).map(([method,m])=>[method,m.commands,m.proposed,m.start,m.reachable,m.global,m.min]))
}
lines.push('## Contrôle par cible',
  'Le décompte des états indique les signatures initiales, les signatures après audit, les états accessibles et les états totaux. La colonne « Inverses » donne le nombre de mots admissibles selon le juge sur tous les états. Le symbole ∅ indique une abstention. Le signe × indique une proposition invalide globalement.',
  'Les trois coûts concernent le parcours par longueur, le rappel puis la reconstruction locale après audit. Le jury contrôle aussi toutes les suites observables depuis le départ par exploration du produit des deux automates.')
const answer=m=>m.word===null?'∅':m.word+(m.global?'':' ×')
table(['Groupe','Forme','Taille','Construction','États','Inverses','Rappel','Modèle initial','Après audit','Coûts'],
  r.trials.map(t=>{
    const m=t.reports
    return [t.variant,t.shape,t.p,t.variant==='court'?'pas 1,2,3':t.variant==='retard'?'f,f,g,g':t.family,
      [t.initial,t.signatures,t.reachable,t.states].join(' / '),t.valid,answer(m.rappel),answer(m.initial),answer(m.local),
      [m.court,m.rappel,m.local].map(v=>v.commands).join(' / ')]
  }))
const md=lines.join('\n\n')+'\n'
const out=new URL('RESULTATS.md',import.meta.url)
if(process.argv.includes('--index'))writeFileSync(out,md)
assert.equal(readFileSync(out,'utf8').replaceAll('\r',''),md)
console.log(r.sources.length+' sources, '+r.trials.length+' cibles, '+r.trials.filter(t=>t.inspection.ok).length+' modèles conformes après audit, deux codages par cible.')
