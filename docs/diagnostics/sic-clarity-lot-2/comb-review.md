# Lot 2 — COMB : relier le prochain contrôle à la carte non visitée

## Reprise et portée

- Branche : `codex/sic-clarity-lot-2`.
- Source du producteur relue avant modification : main `966661d1a2537918c5bb9be20f980efafdabd2ef`, fichier `visible-configuration-coverage.ts`, blob `5fae9ce77d9bb9c731f6aae00787afe44bae83f4`.
- Référence F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648` ; [reçu COMB F](../sic-choice-rationale-109/candidate-f-native-receipts/COMB.json).
- Parcours F : **90 actions, six niveaux, frontières 8/7/11/15/23/26**.
- Notes préexistantes relues : [revue échantillonnée F](../sic-choice-rationale-109/candidate-f-sampled-quality-review.md), COMB A1/A5/A90 ; corpus conservé A65 pour la nouvelle palette du dernier niveau.
- **État vérifié de ce checkpoint : sept tests locaux réussis**, dont le test natif de la famille et six variations causales. Le nouveau commit n'a pas encore été rejoué nativement depuis L1.
- **Prochaine action exacte :** exécuter les deux tests COMB, puis `node scripts/check-sic-choice-rationale.mjs COMB 6 <artefact>/native.jsonl 1 sic` sur le SHA figé de la série. Comparer les 90 commandes et les six frontières à F ; relire ensuite les 90 Why/Check/Observed dans l'ordre, en priorité A9, A12, A14, A30, A65, A90.

Aucune admission n'est proposée avant ce rejeu et cette revue. La note historique F **2,5/5**, provisoire sur A1/A5/A90, reste attachée à F ; elle n'est pas réécrite à partir d'aperçus de tests.

## Lacune retrouvée et fait effectivement consommé

La première lacune de lecture apparaît dans l'exploration A1 : le Why générique ne conserve pas explicitement la question « quelle forme cette direction déplace-t-elle ? », et Observed réduit un déplacement blanc de dix pixels à 97 pixels modifiés. Ce producteur est commun ; le cas est conservé pour l'intégration commune.

Le producteur propre intervient au L2, après le témoin acquis au niveau précédent. `chooseConfiguration` parcourt les combinaisons par largeur : un clic change un seul facteur vers la valeur suivante de sa légende ordonnée. Il choisit la première carte non visitée à distance minimale ; l'ordre des facteurs de gauche à droite tranche les routes également courtes. `explainCatalogueChoice` dispose de la carte cible, du premier facteur, de l'état attendu et de la connaissance de son cycle.

À **A90**, le certificat F retient exactement :

```json
{"visited":26,"total":27,"distance":1,"ties":1,"factor":0,"from":10,"to":4,"cycle":[4,9,10],"known":true,"current":[10,4,14],"expected":[4,4,14],"target":[4,4,14]}
```

La décision s'appuie sur `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:90:frame:9ebde83141c37627`. Le choix source a l'empreinte `734f5e75e38785fcc4ea552d11c07f6da8d26a0e37c0e37e84591ce84d75e28f`. Le détail natif F se trouve dans l'artefact `choice-rationale-lot-17-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, membre `candidate.jsonl.audit.jsonl`, offset `256101296`, 339148 octets, SHA256 `e10a35e7547f1e544be0859061b1a7b2cfd1d79d4abf14be382e1e27f76c7537`.

Ce sont bien **26 cartes visitées parmi 27 au total, une restante**. Le premier contrôle passe de la troisième valeur à la première dans son cycle de trois ; les deux autres valeurs restent 4 et 14. L'ancien composé ne permet pas de retrouver ce contrôle ou les échantillons, et il n'a pas de Check.

## Comparaison sur A90, avant rejeu de la correction

**Why hérité :**

> 26 of 27 cards are marked as visited, leaving 1. The nearest unvisited card needs only one click.

**Why composé F :**

> 1 of 27 unvisited cards lacks the recorded visit. The route of 1 click minimizes the count of the clicks among the unvisited cards. The earlier returns supported the cycle of 3 values.

Le dénominateur est ambigu et le lien entre chemin, contrôle et valeurs reste à deviner.

**Début du Why construit par le nouveau producteur pour les mêmes comptes :**

> 26 of 27 cards have a recorded visit. 1 unvisited card remains.

La suite nomme le contrôle par son ordre et son pixel, la carte cible et sa distance, les échantillons d'origine et de destination, et le caractère confirmé ou non du cycle. Les régions et positions seront capturées depuis la scène native au rejeu ; les coordonnées de légende issues d'une géométrie synthétique de test ne sont pas présentées comme celles du reçu F.

**Check hérité :**

> Control 1 should change from swatch 3 to 1, leaving the other controls at their current values. The new combination’s card should join the visited set.

**Check composé F :** absent.

Le nouveau Check demande le changement du premier contrôle de son dernier échantillon vers son premier, en les localisant sur le plateau. Il conserve les autres contrôles, vérifie l'activation de la carte attendue et le compte de visites. Lors de la dernière carte en un clic, il demande aussi le verdict officiel. Dans la capture A90 équivalente du test, `fromSwatch=3`, `toSwatch=1` et `expected=[4,4,14]` ; aucun résultat futur n'est utilisé dans Why.

**Observed hérité :**

> The winning animation shows the final listed combination active and the other 26 cards marked as visited. The game recorded another completed level.

**Observed composé F :**

> SIC completed level 6.

Observed reste orange tant que la carte active finale et les 26 autres visites ne sont pas exprimées par le composeur commun. Une preuve large ou la présence d'un verdict officiel ne remplace pas ces détails utiles.

## Correction propre

`choice-visible-configuration-rationale.ts` remplace l'appel générique seulement pour cette famille quand ses témoins sont cohérents. Les faits sont ceux de la branche qui vient de choisir : comptes, distance, égalités, premier facteur, cycle, états courant/attendu/cible, cartes et marques déjà reconnues. Les positions des échantillons sont désormais conservées au moment même où leur ordre est mesuré dans `readFactors`.

Le changement décrit séparément :

1. combien de cartes ont déjà une visite et combien restent ;
2. pourquoi la route retenue est la plus courte et comment une égalité est tranchée ;
3. quel contrôle doit passer d'un échantillon à l'autre et où les retrouver ;
4. ce qui reste inchangé et quelle carte doit devenir active maintenant ;
5. si la carte atteinte par ce premier clic ajoute une visite ou sert d'étape déjà visitée.

Pour un trajet de plusieurs clics, le premier clic ne reçoit pas le crédit de la carte finale : le texte indique la carte intermédiaire déjà visitée et garde le compte de visites courant dans Check. Une nouvelle palette laisse le cycle « unconfirmed » et utilise « may » ; le produit ne prétend pas que le retour a déjà confirmé cette extrapolation.

Le mot « last » décrit la dernière position de la légende, donc la troisième quand le cycle a trois valeurs. Le premier/deuxième/dernier échantillon est localisé ; une position intérieure d'un cycle plus long utilise sa couleur et son pixel. Les indices 1-based et les valeurs exactes restent dans les faits. Aucune extension de grammaire ou copie de prose héritée dans un AST n'est ajoutée.

`visible-configuration-coverage.ts` conserve aussi un focus de décision et de retour comprenant les contrôles, la légende sélectionnée et les cartes. Le Check peut ainsi comparer le changement choisi, les contrôles préservés et la marque de carte. Le retour d'animation est choisi parmi les images réelles correspondant aux régions stabilisées, ou au plateau final si aucune image animée ne les atteste. Les preuves de victoire déjà vérifiées restent utilisées pour la fin du niveau.

La sélection, la file de recherche, l'apprentissage, les limites de parcours et les commandes ne changent pas. Le helper commun `choice-recalled-rationales.ts` et le registre d'admission restent intacts.

## Tests causaux vérifiés

Les commandes locales suivantes réussissent avec **sept tests** :

```bash
node --test tests/sic-visible-configuration-clarity.test.ts tests/sic-visible-configuration-coverage.test.ts
```

- 26/27 visités et un seul restant, cycle de trois avec retour 3→1 : le total n'est plus présenté comme 27 cartes non visitées.
- Changement du facteur réellement choisi : contrôle et coordonnées changent, les autres valeurs sont conservées.
- Cycle encore non vérifié : trois routes également courtes, nouvel essai incertain, visite attendue 2/27 et aucun succès annoncé.
- Route de deux clics : première carte déjà visitée, compteur toujours 26/27 ; pas de crédit anticipé de la dernière carte.
- Cycle incohérent, déplacement d'un autre contrôle, cible déjà visitée ou légende absente : aucun certificat détaillé inventé ; l'explication héritée reste disponible.
- Mutation ultérieure de la légende ou du tuple attendu : la capture conserve les valeurs de décision.
- Test natif existant de la famille, actualisé : même recalibrage après changement de palette, nouveau certificat réellement raccordé, échantillons mesurés et preuve couvrant contrôles et cartes.

## Raccords communs à conserver pour l'intégration

**Exploration A1/A5.** Conserver la question de déplacement d'une forme ou de réponse locale/à distance. Le test doit changer la question mesurée sans modifier l'ordre public des commandes, puis vérifier que Why garde le lien avec cette question. Observed A1 doit conserver le déplacement de dix pixels et l'incertitude sur un contrôle direct.

**Observed de catalogue.** Un retour structuré doit porter le facteur, le nouvel échantillon, les autres valeurs conservées, la carte courante et le compte de visites. Test positif : dernière combinaison active avec les 26 autres marques. Tests négatifs : clic sans changement ; changement d'un autre facteur ; carte cible non marquée ; verdict officiel sans image attestant la combinaison. Un seul nombre de pixels ne doit pas produire ces affirmations.

Ces cas ne sont pas corrigés en modifiant les producteurs, la grammaire, le rendu ou les gardes communs dans ce lot.

## Actions exactes à ouvrir après le rejeu

Dans Playground de la branche, sélectionner **COMB**, lancer **SIC depuis L1**, puis ouvrir **Resolution Summary** :

| Niveau | Geste du niveau | Action globale | Point à examiner |
| --- | ---: | ---: | --- |
| L1 | 1, 5, 8 | 1, 5, 8 | Exploration et acquisition du cycle ; comparer les détails physiques hérités. |
| L2 | 1, 4, 6, 7 | 9, 12, 14, 15 | Première réutilisation, cycle d'un nouveau facteur, route et fin de catalogue. |
| L4 | 4 | 30 | Nouvel essai de facteur : incertitude explicite, échantillons et carte visée. |
| L6 | 1 | 65 | Nouvelle palette : trois valeurs encore à vérifier, ordre de sélection conservé. |
| L6 | 26 | 90 | 26 visités/27 au total, une restante, premier contrôle 3→1, autres valeurs conservées et verdict officiel. |

La nouvelle note ne sera attribuée qu'aux textes et preuves du SHA effectivement rejoué. Les journaux complets restent dans les artefacts ; l'intégration sur main et la publication du site sont différées au rapprochement des cinq lots.
