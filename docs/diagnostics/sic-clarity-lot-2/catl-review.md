# Lot 2 — CATL : rendre visible le prédicat appliqué

## Reprise et portée

- Branche : `codex/sic-clarity-lot-2`.
- Base des fichiers inspectés : `966661d1a2537918c5bb9be20f980efafdabd2ef`.
- Référence F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`.
- Reçu : [candidate-f-native-receipts/CATL.json](../sic-choice-rationale-109/candidate-f-native-receipts/CATL.json).
- Parcours F : **48 actions, six niveaux de huit actions**, aucun autre parcours revendiqué ici.
- Note F inchangée : **1,4/5, provisoire sur quatre actions**. Les axes historiques sont 1,5 ; 2,5 ; 1 ; 2 ; 0.
- État du checkpoint : revue des anciens exemples 1, 2, 41, 48 et des producteurs ; nouvelle source et six tests préparés. Ni rejeu du nouveau commit ni admission n'est acquis dans ce document.
- Prochaine action exacte : exécuter `tests/sic-labeled-rule-clarity.test.ts`, puis CATL depuis L1 sur le SHA contenant cette série ; comparer les 48 commandes et frontières à F. Relire Why, Check et Observed séparément aux actions 1–8 et 41–48, puis les niveaux intermédiaires avant de modifier une note.

## Défaut retrouvé dans le producteur

`labeled-sequence.ts` dispose déjà du résultat de `inferComposedLabeledSequence` : règles compatibles, graphe de prédicats, valeurs calculées sur la séquence courante, prédiction de chaque règle et correspondance entre labels positifs/négatifs et panneaux. Le texte hérité utilise ces données via `explainLabeledRule`.

Le certificat composé réduit pourtant ces faits à `models/examples/label/reused`. Le lecteur apprend seulement que deux règles s'accordent. Dès **l'action 1**, il doit deviner pourquoi la présence du rouge entraîne le groupe violet. À l'action 2, il ne voit pas pourquoi l'absence de rouge entraîne l'orange. Au L6, il perd la conjonction entre égalité des extrémités et nombre exact de symboles jaunes.

L'ajout conserve les faits réellement consommés avant le clic, sans lire le résultat du clic :

- identité des règles compatibles et leurs prédictions ;
- nœuds du prédicat décrit et caractéristiques effectivement utilisées ;
- comparaison demandée, valeur mesurée et résultat de chaque sous-condition ;
- relation vrai/faux avec les deux labels des panneaux ;
- ordre des symboles de la requête, région de la requête, position du bouton choisi ;
- compteur mesuré, seulement quand la branche courante a déjà confirmé sa portée.

Une règle décrite est explicitement **une règle compatible**, pas une loi universelle. Le choix reste autorisé par l'accord de toutes les règles compatibles du domaine déclaré. Le nouveau certificat vérifie que son évaluation de la propriété correspond à la prédiction déjà calculée.

## Modification et limites

`choice-labeled-rule-rationale.ts` construit ses phrases avec les termes et clauses de la grammaire existante. Aucun texte hérité n'est recopié dans un AST. `labeled-sequence.ts` ajoute ce certificat à son explication ; si un prédicat ne peut pas être décrit fidèlement, il conserve le certificat antérieur et la voie orange existante.

Les prédicats numériques de longueur et de compte de couleur, les propriétés booléennes déjà nommées par l'explication héritée, leurs compléments et une couche binaire AND/OR sont décrits. Les compositions mixtes plus profondes sont refusées pour éviter une phrase dont la priorité logique serait ambiguë. Le module ne modifie pas le solveur, les modèles conservés, la commande, les limites ou l'apprentissage.

**Aucun registre d'admission n'est changé.** Le critère détaillé `labels.measured_rule_consensus` doit être revu avec son texte et ses preuves. Le candidat n'est pas automatiquement blanc.

## Comparaison sur les mêmes actions

Avant, Why composé F à l'action 1 :

> 2 compatible rules fit all 20 examples and 2 compatible rules agree on the purple label.

L'héritage précisait la présence d'au moins un symbole rouge et le compte courant de un. Au L6, il précisait la conjonction et chacune de ses valeurs. Les quatre Check composés étaient absents.

Les aperçus ci-dessous utilisent les propriétés et commandes F des actions citées. Ils devront être rapprochés des certificats natifs du nouveau SHA ; ils ne remplacent pas le rejeu.

### Action globale 1 (L1)

**Why candidat attendu :**

> 2 compatible rules fit all 20 examples. A compatible rule selects the purple label when the sequence contains a red symbol. This sequence contains 1 red symbol. This condition holds, so this rule selects the purple label at pixel (44, 53). Both rules agree on the purple label.

**Check candidat attendu :**

> Select the purple label at pixel (44, 53). Check whether the game shows the next sequence or the game completes this level.

### Action globale 2 (L1)

**Why candidat attendu :**

> The examples stay unchanged. 2 compatible rules fit all 20 examples. A compatible rule selects the purple label when the sequence contains a red symbol. This sequence contains 0 red symbols. This condition does not hold, so this rule selects the orange label at pixel (57, 53). Both rules agree on the orange label.

**Check candidat attendu :**

> The counter has 1 of 8 filled marks. Check whether the next mark becomes orange. 2 of 8 marks should be filled. Check whether the game shows the next sequence.

### Action globale 41 (L6)

**Why candidat attendu :**

> 2 compatible rules fit all 20 examples. A compatible rule selects the purple label when the first symbol and the last symbol have the same color and the count of the yellow symbols equals 1 symbol. The first symbol and the last symbol have different colors. This sequence contains 1 yellow symbol. This condition does not hold, so this rule selects the orange label at pixel (57, 53). Both rules agree on the orange label.

**Check candidat attendu :**

> Select the orange label at pixel (57, 53). Check whether the game shows the next sequence or the game completes this level.

### Action globale 48 (L6)

**Why candidat attendu :**

> The examples stay unchanged. 2 compatible rules fit all 20 examples. A compatible rule selects the purple label when the first symbol and the last symbol have the same color and the count of the yellow symbols equals 1 symbol. The first symbol and the last symbol have different colors. This sequence contains 0 yellow symbols. This condition does not hold, so this rule selects the orange label at pixel (57, 53). Both rules agree on the orange label.

**Check candidat attendu :**

> The counter has 7 of 8 filled marks. Check whether the next mark becomes orange. All 8 marks should be filled. Check whether the game completes this level.


## Validation des canaux

| Canal | Ce que la correction ajoute | Statut de ce checkpoint |
| --- | --- | --- |
| Why | Condition réelle, valeur courante, évaluation logique, groupe correspondant et bouton à regarder. | Candidat à revoir après rejeu ; pas d'admission. |
| Check | Séquence suivante ou fin officielle ; couleur du repère et dénominateur du compteur quand mesurés. | Candidat à revoir indépendamment de Why. |
| Observed | Le producteur hérité conserve déjà la séquence suivante, le repère coloré et le compteur. Le rendu composé général en perd encore le détail. | Orange maintenu ; intégration commune demandée. |

La formulation numérique « the count of the yellow symbols equals 1 symbol » conserve l'égalité exacte avec la grammaire actuelle. Elle reste moins naturelle que « exactly 1 yellow symbol ». La revue ne doit pas l'admettre si cette lourdeur dégrade le passage. Une quantification exacte générale peut être proposée au chantier commun avec les cas EQ/NE/LT/LE/GT/GE ; aucun ajout lexical commun n'est fait dans ce lot.

## Tests de causalité préparés

`tests/sic-labeled-rule-clarity.test.ts` vérifie :

1. rouge présent → prédicat vrai → label violet, avec nœuds et mapping conservés ;
2. rouge absent → prédicat faux → orange, sans déclarer l'acceptation ;
3. extrémités différentes ET un jaune → conjonction fausse, puis extrémités identiques ET un jaune → vraie ;
4. sept repères sur huit → attente du dernier repère coloré et demande du verdict officiel ;
5. valeur absente, prédiction contradictoire ou propriété non prise en charge → aucun certificat détaillé inventé ;
6. mutation ultérieure des features ou de l'ordre de la requête → aucune réécriture de la décision conservée.

## Raccord commun à proposer

Le constat physique existe dans `record` sous `resolutionFinding`, `reviewEvidence` et les témoins d'animation. Il faut conserver ces mesures dans un reçu structuré, puis les relier au composeur commun d'Observed :

- CATL1 : nouvelle séquence, premier repère violet, 1/8 ;
- CATL2 : nouvelle séquence, deuxième repère orange, 2/8 ;
- CATL41 : première réponse du L6, repère orange, 1/8 ;
- CATL48 : dernier repère orange dans l'image gagnante, 8/8 et verdict officiel.

Le test négatif doit couvrir un affichage changé sans séquence suivante attestée et un clic sans changement : aucun compteur ou succès ne doit être inféré d'un simple nombre de pixels.

## Actions à ouvrir

Dans Playground de la branche, choisir **CATL**, démarrer SIC au **niveau 1**, puis ouvrir Resolution Summary :

- L1, actions globales **1 et 2** : présence/absence du rouge ;
- L6, action globale **41** : extrémités différentes malgré un symbole jaune ;
- L6, action globale **48** : zéro jaune et contrôle du dernier repère.

Le site publié reste hors de cette vérification jusqu'à l'intégration commune des cinq lots.
