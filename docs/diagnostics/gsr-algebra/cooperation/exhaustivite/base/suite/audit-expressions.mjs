import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {rows,questions} from '../carte.mjs'

const groups={L:'Lignes fixes',C:'Contexte',A:'Expérience',P:'Preuve'}
const notes=`
B02 C Pas, origine et repère si une transformation ultérieure consulte les coordonnées.
B06 C Partition et identités des parties. Deux segmentations de même score restent distinctes.
B08 L Valeur de chaque capteur sur les observations fixées. Conserver les variantes avant validation.
D04 L Résultat par épisode, sans introduire le cas réservé dans la sélection initiale.
F04 L Gardes et exceptions par ligne, en séparant le faux de l’inconnu.
I03 C Phase, instant et prédictions après chaque geste, au-delà de la lecture courante.
J02 L Valeurs des gardes et effets pour chaque transition observée, contexte inclus.
J10 L Valeurs exactes par ligne et unités dans la sorte. Une tolérance numérique ne suffit pas.
K09 A Extension du vocabulaire et expérience capable de distinguer les explications.
L04 C État caché et continuations distinguables pour chaque historique.
M03 A Hypothèses séparables et coût des commandes avant de consulter la réponse.
M05 C Garde, résultat, effets secondaires et règles de priorité des procédures.
M07 P Transformation des relations et justification de la clôture sur chaque structure.
M08 C Version temporelle de la loi. Ajouter des lignes ne corrige pas une rupture de régime.
M10 L Prédictions conditionnelles sur les transitions fixées, en distinguant garde et effet.
N01 L Valeur du critère pour chaque tuple de parties autorisé.
N02 C Passé accessible et mise à jour après une nouvelle lecture.
N06 A Relation proposée et épreuve distinguant dépendance et coïncidence.
N07 C Transition de la mémoire et observation prédite, y compris après un préfixe inédit.
P05 A Garder les critères concurrents jusqu’à la permutation discriminante.
P06 L Valeur du critère sur les quasi-succès et contrôles. Vérifier séparément le but véritable.
T05 A Lecture, disponibilité et coût de chaque capteur sur les mondes encore possibles.
U02 L Environnements de substitution et gardes. Une variable jamais modifiée reste ambiguë.
U05 L Résultats des programmes purs sur les exemples. Horizon et effets exigent un contrat enrichi.
U08 L Nouvelles coordonnées sur les contre-exemples et productions écartées par préférence de coût.
W08 A Familles réservées, stratégie, ressources et résultat de sa mise en œuvre.
Z03 C Effet sur suffixes ou état de l’automate si le contexte peut prolonger le mot.
Z04 P Prémisses, portée des variables, preuve des lemmes et vérificateur.
Z10 A Retours différés, environnement et interventions sous chaque stratégie.
E3-02 P Vocabulaire commun et implications valides dans les deux théories.
E5-11 P Invariant, décroissance et justification pour toutes les valeurs du paramètre.
E7-02 P Règle, hypothèses encore ouvertes et preuve de leur décharge.
E25-08 P Domaine, exactitude de la garde et justification hors des seuls exemples.
`.trim().split('\n')
const selected=rows.filter(r=>r.reach.has('cherche'))
assert.equal(rows.length,443)
assert.equal(rows.filter(r=>r.reach.has('liste')).length,136)
assert.equal(selected.length,33)
assert.deepEqual(notes.map(s=>s.split(' ')[0]),selected.map(r=>r.key))
const counts={}
const lines=['# B81 · Audit des 33 recherches d’expressions','',
  '[Bilan B77 à B81](B77-B81.md) · [Sorties de B72](INDEX-B72.md)','',
  'Chaque ligne indique le principal point à vérifier avant substitution. Les groupes sont une lecture des contrats B3. Ils ne valent ni preuve de réduction complète ni résultat du joueur.','',
  '| Repère | Capacité | Groupe | Information à préserver ou à contrôler |','|---|---|---|---|']
for(const line of notes){
  const [,key,kind,note]=line.match(/^(\S+) ([LCAP]) (.+)$/)
  const {name,link}=questions.get(key)
  counts[kind]=(counts[kind]??0)+1
  lines.push('| '+[link.replace('](../','](../../'),name,groups[kind],note].join(' | ')+' |')
}
const md=lines.join('\n')+'\n',file=new URL('INDEX-B81.md',import.meta.url)
if(process.argv.includes('--ecrire'))writeFileSync(file,md)
assert.equal(readFileSync(file,'utf8').replaceAll('\r',''),md)
console.log(counts)
