# AN541–552 · Inventer une explication après un échec collectif

**127 des 802 transformations inexpliquées sont prédites exactement sur une observation ultérieure, dans 38 jeux.** La synthèse récursive apporte 109 prévisions exactes nettes sur les trajectoires figées. En partie native, elle change 170 décisions dans 60 jeux. Aucun passage gagné ou perdu. Les huit premiers niveaux atteints sont les mêmes que sous AN540.

[Protocole initial](AN541-PLAN.md) · [Audit](AN543.json) · [Évaluation chronologique](AN548.json) · [Comparaison finale](AN552.json) · [Rejeux](AN552-replay.json)

## AN541–543 · Identifier l’insuffisance

Rejeu des 411 essais de rappel AN538 sur 137 jeux. Vérification de l’empreinte de chaque observation avant et après la commande, conservation des écritures dans les trois archives AN541. L’évaluation reproduit à l’identique les verdicts des quatre anciens modèles avant d’évaluer les nouveaux.

Sur 1 170 gestes mesurables lors d’une première observation de l’état public, 961 modifient l’image. Sur 802 d’entre eux, aucun des quatre modèles d’AN540 ne donne l’image exacte. Ces échecs touchent 111 jeux. Dans 624 cas, la même commande avait déjà mis les quatre modèles en défaut. Dans 293 cas, une empreinte de changement antérieure de cette commande correspond après translation, dont 64 à position inchangée. Apparition d’au moins une couleur dans 39 cas et disparition dans 32. Une couleur ne suffit pas à identifier un objet.

La calibration de 27 jeux montre des écritures identiques sous toutes les commandes comparables à l’origine. On distingue ce support commun des écritures propres à la commande. Un effet commun peut aussi provenir d’une condition partagée.

## AN544–546 · Ce que le moteur invente

[Grammaire et recherche](../../../../../src/gsa/effect-synthesis.mjs) · [Mémoire des programmes](../../../../../src/gsa/invention.mjs) · [Pilotage](../../../../../src/gsa/inventive-revision.mjs)

Une explication est un programme qui prédit des couples (site, couleur). La grammaire fournit les prévisions AN540, les dernières écritures observées, celles de la commande, l’inverse de la dernière transformation et les parties commune et spécifique de la calibration. Les opérations disponibles déplacent une empreinte, réunissent des écritures compatibles ou retirent un support. Aucun programme n’embarque une image cible, un nom de jeu ou une position absolue.

1. Avant la réponse native, exécuter les programmes applicables. Consigner leur proposition et celle de l’arbitre initial.
2. Si toutes les familles et tous les candidats applicables échouent sur un effet mesurable en transfert, résoudre le problème inverse. Chercher le décalage qui aligne deux empreintes puis vérifier tous les sites. Essayer les combinaisons de dix propositions partielles au plus. Garder jusqu’à huit expressions exactes, par complexité croissante.
3. La variante récursive repart de six propositions partielles au plus, dont d’anciens programmes. Elle répare les surplus et manques en ajoutant jusqu’à trois opérations par proposition sous une limite de coût. Les erreurs résiduelles guident la structure des expressions.
4. Une observation génératrice ne valide jamais son propre programme. Une contradiction l’écarte pour la commande concernée. Le choix immédiat autorise la commande d’origine ou un programme confirmé. Le choix prudent exige une réussite intermédiaire. Les apprentissages restent locaux au jeu et l’historique temporel est vidé au redémarrage de chaque essai.

La structure des expressions et leurs paramètres sont appris dans une grammaire fournie. Le nombre de formes compte des arbres syntaxiques distincts en ignorant les valeurs numériques des décalages. Des expressions équivalentes peuvent donc être comptées plusieurs fois. Il ne s’agit pas d’une démonstration de nouvelles primitives universelles.

## AN547–549 et AN551 · Généralisation sur des gestes identiques

| Possibilités de construction | Échecs récupérés sur 802 | Jeux concernés | Exactes sur 1 170 | Réserve sur 273 |
|---|---:|---:|---:|---:|
| Arbitre AN540 | 0 | 0 | 254 | 62 |
| Réemploi des seules empreintes | 16 | 9 | 266 | 64 |
| Avec déplacements | 111 | 28 | 354 | 83 |
| Avec compositions | 124 | 34 | 363 | 84 |
| Avec réparation récursive | 127 | 38 | 363 | 87 |

La [version récursive](AN551-closure.json) examine 29 746 candidats sur 951 recherches, y compris des situations déjà rencontrées avec une autre commande. Elle ajuste 909 programmes de 179 formes. Sur le sous-ensemble des 802 problèmes, au moins un programme proposé réussit dans 150 cas. Le choix effectif en récupère 127, avec 17 formes différentes. Parmi ces 127, 34 transfèrent le programme à une autre commande et 17 emploient une union ou une soustraction. Les ensembles se recoupent.

Sur les 1 170 gestes, 132 prévisions corrigées et 23 détériorées donnent le gain net de 109. La récursion récupère trois problèmes supplémentaires face aux compositions simples, à bilan net égal. La version simple avec confirmation préalable récupère 96 problèmes, avec 99 corrections et quatre détériorations sur l’ensemble. Les 35 jeux de réserve sont connus des campagnes précédentes. Leurs résultats ne mesurent pas un transfert de programmes entre jeux.

### Prévoir l’image et prévoir le contrôle

[AN549](AN549.json) compare deux commandes depuis le même historique natif. La première situation nouvelle où un programme sélectionné change la prévision est admissible. L’alternative est la prochaine commande légale distincte dans l’ordre cyclique. Le préfixe et le résultat du geste témoin sont vérifiés contre le rejeu. Les expériences restent séparées de la qualification.

Sur 76 jeux admissibles sur 137, la synthèse simple donne 49 images exactes sur 152 contre 32. Les deux commandes produisent des images différentes dans 67 cas. Le contraste signé exige tous les sites différents avec les deux bonnes couleurs. Quatre contrastes non vides exacts avant et après, avec quatre réussites perdues et quatre autres obtenues. Toutes différences confondues, huit contre onze. La meilleure prévision visuelle ne donne donc aucun gain causal agrégé.

Dans le [contrôle complémentaire](AN551-pairs.json) des 19 prévisions modifiées par les arbres d’au moins trois opérations dans 16 jeux, un contraste non vide sur 17 est exact de chaque côté. Le nouveau modèle gagne SIGN et perd SP80.

**Exemple vérifié sur SIGN.** Au sixième geste du troisième essai, le moteur construit l’expression `union(except(undo, fixed), move(fixed, [5,5]))`. Elle annule les dernières écritures hors du support fixe et ajoute les écritures fixes déplacées de cinq cases sur chaque axe. Au huitième geste, le programme est sélectionné avant le retour. Les deux images futures et les deux sites de différence sont exacts. Ce test montre une régularité réutilisable sur cette scène. Il ne prouve ni la cause physique ni la résolution du niveau.

## AN550–552 · Influence réelle sur les décisions

Six variantes autonomes, mêmes 137 jeux, premier niveau, mêmes trois ouvertures, huit gestes maximum par essai. Calibration AN505 commune. Chaque variante consomme 3 231 gestes, soit 19 386 au total. La politique adaptative conserve le rappel au premier essai et active le transfert après échec. Tous les préfixes communs doivent redonner la même observation. Le témoin reproduit chaque commande et chaque retour d’AN540 adaptatif.

| Politique | Choix modifiés au même état | Jeux à parcours modifié | Jeux franchis | Essais réussis |
|---|---:|---:|---:|---:|
| Témoin adaptatif | 0 | 0 | 8 | 14 |
| Adoption immédiate | 162 | 58 | 8 | 14 |
| Confirmation préalable | 111 | 38 | 8 | 14 |
| Investigation du désaccord | 146 | 58 | 8 | 14 |
| Bonus décalés entre commandes | 114 | 37 | 8 | 14 |
| Réparation récursive | 170 | 60 | 8 | 14 |

La curiosité change 42 gestes par rapport à la confirmation au même état. Les 14 passages de chaque variante reproduisent les mêmes parcours gagnants. Les 13 séquences gagnantes distinctes ont été rejouées au compteur natif sur AS66, COMB, ELAS, FITE, GRAV, ONDE, REGN et TRIA. Aucun gain, aucune régression sur les passages, aucune nouvelle solution alternative. Les changements du planificateur concernent le banc GSA autonome. SIC et le joueur publié restent inchangés.

### Reproduction

Dans ce dossier, Node 24 et corpus natif du dépôt. Les commandes sans `--write` vérifient les reçus. Les tests d’intégration donnent 404 réussites, sans échec ni omission.

```powershell
foreach ($i in 0..2) { node an541.mjs --part=$i }
node an543.mjs
foreach ($mode in 'standard','atom','unary','closure') { node an548.mjs --mode=$mode }
node an549.mjs
node an549.mjs --nested
foreach ($i in 0..2) {
  node an538.mjs --part=$i --discover
  node an538.mjs --part=$i --closure
}
node an540-replay.mjs --discovery
node an552.mjs
node --test --test-concurrency=2 "*.test.mjs"
```

## Reprise

AN553–564 proposés. Apprendre directement les différences entre deux actions avec et sans effet temporel commun. Commencer par comparer les quatre contrastes gagnés et les quatre perdus dans AN549, puis les exemples SIGN et SP80. Séparer les programmes qui prédisent le déroulement du temps des programmes qui permettent de modifier un effet utile au but. Valider sur de nouveaux préfixes avec une commande témoin choisie indépendamment. Conserver les 14 passages appariés d’AN540 et compter séparément les gains en prédiction, en contrôle et en résolution.
