import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {data} from './transfert.mjs'
const {cases,fronts,removed,programs,rich}=data
const lines=['# B12–B13 · Mesures du transfert de règles','[Protocole, contrôles et limites](B12-B13.md) · [Bilan](README.md)']
const table=(head,rows)=>lines.push([head,head.map(()=>'---'),...rows].map(row=>'| '+row.join(' | ')+' |').join('\n'))
const sum=(xs,f)=>xs.reduce((n,t)=>n+Number(f(t)),0)
const word=w=>w??'∅'
assert.equal(cases.length,30)
assert.equal(removed.filter(t=>t.found).length,4)
assert.equal(programs.length,4)
assert(programs.every(p=>p.seed==='yxy'&&p.rules.length===2))
lines.push('## Retrait de chaque souvenir, sans essais sur cible')
table(['Retiré','Propositions hors mémoire restante, longueur ≤ 7','Retrouvé'],
  removed.map(t=>[t.w,t.extra.join(', ')||'∅',t.found?'oui':'non']))
lines.push('## Propositions figées avant les cibles',
 'Une règle, '+fronts.simple.length+' mots. '+fronts.simple.join(', ')+'.',
 'Deux règles au plus, '+fronts.compose.length+' mots. '+fronts.compose.join(', ')+'.',
 'Avec les puissances des actions après analyse du premier banc, '+rich.length+' mots.')
const initial=cases.filter(t=>!t.test)
lines.push('## Premier banc · 22 cibles',
 '« Minimum disponible » compte les univers où la liste prioritaire contient un inverse global minimal avant tout essai. Pour les autres colonnes, chaque méthode teste sa liste puis le reste des 4 094 mots si nécessaire. Elle s’arrête au premier succès apparent depuis le départ. « Valide » exige ensuite le retour dans tous les états réels. Les commandes incluent le repli éventuel.')
const rows=[]
for(const group of new Set(initial.map(t=>t.group))){
  const corpus=initial.filter(t=>t.group===group)
  for(const [name,list] of Object.entries(fronts)){
    const count=f=>sum(corpus,t=>f(t.reports[name]))
    rows.push([group,corpus.length,name,list.length,sum(corpus,t=>t.cover[name]),count(r=>r.priority),
      count(r=>r.valid),count(r=>r.optimal),count(r=>r.commands)])
  }
}
table(['Groupe','Cas','Priorité','Mots','Minimum disponible','Arrêt sur priorité','Valide','Minimal','Commandes'],rows)
lines.push('## Modèle complet · 22 cibles initiales et 8 supplémentaires',
 'Les colonnes de mots donnent le premier inverse jugé minimal, le choix des schémas vérifiés sur modèle, le choix enrichi des puissances, puis le choix après recherche de toute solution plus courte. ∅ indique une absence de proposition. Le dernier nombre compte les compositions évaluées par cette recherche complémentaire. Les commandes d’apprentissage sont comptées séparément des essais locaux.')
const solved=sum(cases,t=>t.first!==null)
const cost=sum(cases,t=>t.commands)
lines.push('Bilan après recherche complémentaire sur les 30 cibles. **'+solved+' minima et '+(cases.length-solved)+' absences exactes dans la borne**, pour '+cost+' commandes de reconstruction locale.')
table(['Banc','Groupe','Forme','Taille','Loi','Largeur','États accessibles','Juge','Schémas','Enrichi','Final','Commandes','Compositions'],
 cases.map(t=>[t.test?'suppl.':'initial',t.group,t.shape,t.p,t.f,t.width,t.states,word(t.first),word(t.choice),word(t.extended),word(t.fallback),t.commands,t.evaluated]))
const md=lines.join('\n\n')+'\n'
const out=new URL('TRANSFERT.md',import.meta.url)
if(process.argv.includes('--index'))writeFileSync(out,md)
assert.equal(readFileSync(out,'utf8').replaceAll('\r',''),md)
console.log({solved,cost,initial:initial.length,extra:cases.length-initial.length,rich:rich.length})
