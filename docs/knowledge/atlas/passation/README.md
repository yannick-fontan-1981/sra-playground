# Passation AC → HID · 31 décembre 2026

HID reprend le développement après C1. AC conserve son worktree `D:/dev/ARC-AGI/gsa-ac`, ses archives et sa branche `codex/gsa-knowledge-architecture` en pause. Aucun changement effectué ici sur la branche commune ou sur le pilote. Aucune campagne AC en cours. Ce dossier reste chez l’examinateur.

## Références

| Révision | État et usage |
|---|---|
| [d692c266a](https://github.com/yannick-fontan-1981/sra-playground/tree/d692c266a2605a8d42bab643fa6005dcd5e54456) puis [1a38fca7d](https://github.com/yannick-fontan-1981/sra-playground/tree/1a38fca7d4498bf4a75e9b7e091013ea519ab9da) | Code AC11a gelé puis preuves. Référence pour C1 avec U639a. |
| [7ac2877bf](https://github.com/yannick-fontan-1981/sra-playground/commit/7ac2877bf46dd1e58c5e12175cca9bbb292fd08b) | Sauvegarde de l’essai exploratoire SS18 avec ordre de tâches programmé. Trois fichiers dans `src/gsa/knowledge/atlas/` · `learner.mjs`, `projects.mjs`, `turnstile.mjs`. |
| Révision portant ce dossier | Le lecteur et `projects.mjs` sont revenus à l’identique d’AC11a. [turnstile.mjs](../../../../src/gsa/knowledge/atlas/turnstile.mjs) et [causal-order.mjs](../../../../src/gsa/knowledge/atlas/causal-order.mjs) contiennent le deuxième brouillon non raccordé. Syntaxe seule contrôlée. L’option `prioritizeGate` existe uniquement dans la révision précédente. |

[Contrat AC-Access/1](AC-Access-1.md) · **aucun producteur exécutable pour cette nouvelle interface**. Les sorties passives disponibles sont [exportEvidence](../preuves-de-projet.md) et [exportPlan](../trajectoire.md). La politique est `policy` dans [partnership.mjs](../../../../scripts/knowledge/atlas/partnership.mjs). Le lecteur est [createLearner](../../../../src/gsa/knowledge/atlas/learner.mjs). HID dispose du consommateur sur ses propres fichiers. Aucun test de celui-ci n’est inclus dans les résultats AC.

## Ce qui a été contrôlé avant la passation

[Protocole](../AC11a-protocole.md) · [Rapport](../AC11a.md) · [Deux départs](../AC11a-pilot.json.gz) · [Huit départs et retraits](../AC11a-transfer.json.gz) · [Temps](../AC11a-temps.json). Hôte U617a `c2f2e6eadb548647da79754ceabc8930d12211c5` sur U614c. Node v24.22.3. Les dix ouvertures SS04, SS05, DIM6, SS03, SS06, SS07, SS08, SS09, SS10 et SS18 ont toutes servi au développement. Les exclusions et U447z demeurent en vigueur. Aucune ouverture du banc masqué par AC.

- 68 tests de l’atlas et 21 245 commandes de comparaisons rejouées. AC11a isolé obtient 40/80 en 1 821 gestes, AC10a 32/80, U614c 29/80 en 1 352 gestes. Le calcul direct doté du même raisonnement retrouve les 1 821 gestes. Aucun avantage indépendant établi.
- DIM6 passe de zéro à huit niveaux en 286 gestes. La réservation et la substitution rendent possible un plan à 1 617 développements. Deux recherches conjointes s’épuisent à 60 000. Les deux révisions de sol interviennent aux gestes 259 et 273. L’export passif préserve les décisions et réponses. 1 771 projets sur 1 821 fournissent les états du trajet.
- P95 groupé hors capteurs 1,727 ms avec recherche et 1,441 ms sans recherche. 164 occasions au-dessus de 2 ms hors capteurs. Pic de recherche 1 307 ms sur SS18. Maximum 22 branches sur 32, retour inclus. Par niveau, huit passes de 12 000 développements au plus dans 60 000 développements et 300 000 transitions. Quatre investigations au plus, chacune débitée du même compte dans la limite de 1 800 développements et 24 000 transitions. Douze sondes et 12 288 tests. Aucun budget supplémentaire pour une nouvelle interface.

## Travaux ouverts

**SS18** · [Relevé de l’essai](SS18-temoin.json). AC11a s’arrête à 1/8 en 42 gestes. L’essai à ordre programmé atteint deux crédits, coûts 41 et 58, puis huit gestes sans crédit au troisième niveau. Total 107, empreinte `201e54c49a909185635a1072593987984766ed0c92e8a051f8cc9adba31cda9b`. Départ natif, hôte isolé. Archive reconstituée avec le code de l’essai, sans relancer le jeu à la passation. Aucun retrait causal ni contrôle des neuf autres ouvertures pour ce brouillon.

Au deuxième niveau, après trois commandes, une hypothèse de déplacement de zone et une charge sur la commande 208 permettent de libérer un rôle par 233. Le plan suivant de 55 gestes coûte 90 développements et 329 transitions. Une charge en 207 permet d’entrer en 156. La déplacer peut fermer une porte et provoquer le passage vers 157. Le rôle gagne 158, puis il faut rétablir un appui et dégager l’opérateur par échange. Ces indices appartiennent exclusivement à l’examen de cette scène. Interdire toute fermeture avant la sortie pourrait précisément bloquer le transfert.

La réécriture propose `terms(m,focus,open,ledger,settings)` puis `phased(m,menu,remaining,budget,proposal,settings,avoid)`. Elle tente de dériver les tâches par `world.terrain.flood`, `reasoning.planning.strips` et `mobilization.continuity.obligations`. Il reste à vérifier les préconditions et les restaurations, brancher l’enquête issue de `inspect` ou l’ordre issu de `outline`, compléter le témoin direct et les retraits d’échange et de récupération. Le raccord de 7ac2877bf appelle une autre signature. Aucun résultat du premier brouillon ne se transfère au second.

**SS10** · [Sonde archivée](SS10-sonde.mjs.txt) et [trois retours](SS10-sonde.json). AC11a fait 0/8 en huit gestes. La sonde isolée traite une commande apparente sans récepteur comme un troisième acteur possible. Sélection publique en [12,45], gauche puis droite. La dernière observation déplace le rôle de 283 à 284 et une charge de 282 à 283. Seule la traction reste compatible dans ce domaine de lois. Ce test part de l’ouverture et s’arrête après trois gestes, sans résolution. Le but de la sonde est imposé. La reconnaissance spontanée, l’usage du miroir, l’affectation des charges aux passages sur l’eau et la destination restent à établir.

**Géométries et patrimoine** · [Structure](../README.md), [hiérarchie](../hierarchie.md), [plan](../AC9-plan.md), [correspondances](../heritage.md). 49 parents abstraits et 45 thèmes pour 900 feuilles, dont 400 monde, 300 raisonnement, 200 mobilisation. Les quatre aspects sont transversaux. Seules 27 feuilles apparaissent avec une réponse dans les preuves AC11a, dont 10, 13 et 4 respectivement. La grille et les transitions conditionnelles peuvent coexister. Le parent `free` couvre `world.motion.approach`, `world.motion.deflection`, `world.geometry.distance`, `world.geometry.inside` et `world.geometry.cross`. Pas de perception autonome de géométrie libre validée en jeu. Le retrait de ce parent sur DIM6 ne change rien.

## Commandes de reprise pour HID

Depuis la racine de la révision visée, sous Node 24. Les deux premières commandes vérifient les tests et les archives AC11a. Les trois suivantes sont les mesures natives à réserver à l’environnement de développement autorisé, avec des chemins de sortie neufs.

```powershell
node --test --test-concurrency=1 tests/knowledge/atlas/*.test.mjs
node scripts/knowledge/atlas/verify-partnership.mjs
node scripts/knowledge/atlas/partnership.mjs pilot AC11a-pilot-reprise.json.gz
node scripts/knowledge/atlas/partnership.mjs transfer AC11a-transfer-reprise.json.gz
node --expose-gc scripts/knowledge/atlas/overhead.mjs AC11a-temps-reprise.json AC11a
```

Pour SS18, uniquement dans une copie de `7ac2877bf46dd1e58c5e12175cca9bbb292fd08b`, et pour la sonde SS10 depuis la révision de cette passation, les commandes correspondantes sont les suivantes. Le code de la sonde est délibérément rangé chez l’examinateur.

```powershell
@'
import {execute} from './scripts/knowledge/atlas/openings.mjs'
import {policy} from './scripts/knowledge/atlas/partnership.mjs'
const {row} = await execute('SS18', {...policy, prioritizeGate:true, exportPlan:true}, {mode:'solo'})
console.log(row.won,row.cost,row.hash,row.proof.count)
'@ | node --input-type=module
Get-Content -Raw docs/knowledge/atlas/passation/SS10-sonde.mjs.txt | node --input-type=module
```

Les commandes sont fournies pour la reprise. AC ne les a pas relancées après la décision de passation. Les sorties de sonde et de diagnostic ne doivent jamais être chargées dans le lecteur.
