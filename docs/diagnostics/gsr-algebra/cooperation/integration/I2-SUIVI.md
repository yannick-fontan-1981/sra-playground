# I2 — boucle active depuis les observations publiques

**Couverture complète des gestes natifs exécutés. I2 reste le seul lot autorisé.** [137 jeux](I2-native.csv) · [923 niveaux déclarés](I2-native-levels.csv) · [Bilan et pivots de décision](I2-native.json) · [Durées et exécutions GitHub](I2-actions.json).

## Bilan sur 28cf10148

La [campagne corrigée](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50573774001) comprend 411 parcours chronologiques depuis L1. Les 137 jeux ont tous émis des commandes. Les 123 familles ayant piloté au moins un geste actif sont couvertes. Les 792 niveaux atteints ont tous une trace complète. Parmi eux 768 sont crédités, 24 s’arrêtent sans crédit. 113 jeux sont terminés. Les 131 niveaux suivants n’ont jamais été observés. Les résultats ne qualifient ni ces niveaux ni les 443 capacités théoriques.

| Variante | Gestes | Boucles vérifiées | Avec précédent | Crédits | Arrêts au temps |
|---|---:|---:|---:|---:|---:|
| Active | 23 464 | 23 464 | 17 247 | 768 | 2 |
| Observation seule | 23 474 | 23 474 | 17 260 | 768 | 2 |
| Boucle coupée | 23 456 | 0 | 0 | 767 | 3 |

Aucun retour perdu, aucune prévision en attente, aucune divergence de geste entre les deux témoins sur leurs préfixes comparables. Les trois variantes ont la même graine et les mêmes plafonds par jeu. Le seul écart de crédits entre variantes concerne WA30. Le bras coupé est interrompu au temps après 609 gestes au lieu de 613, sans offre de GSA. DIM4 s’arrête au temps dès L1 dans les trois bras et DIM3 au L4. Les durées variables limitent les comparaisons au préfixe commun avant divergence. Le nombre de crédits actifs par jeu est exactement celui d’I1. **Zéro gain ou perte de niveau attribuable à I2.**

### Ce qui a réellement changé

22 propositions sur sept jeux. SIC joue six fois la première alternative, dix fois une autre commande et conserve six fois le geste en cause. Le classement de GSA influence la sélection et ne force pas le résultat. TICT conserve toute sa trajectoire. Les six autres jeux divergent après intervention. Les nombres de gestes sont comptés depuis L1.

| Jeu | Niveau | Premier écart | Témoins → actif | Effet immédiat |
|---|---:|---:|---|---|
| DIM6 | 4 | 105 | ACTION4 → ACTION3 | inchangé → changement |
| DIM3 | 4 | 120 | ACTION1 → ACTION3 | inchangé → changement avant coupure |
| DIM2 | 3 | 135 | ACTION2 → ACTION3 | inchangé → changement |
| HDL3 | 4 | 196 | ACTION4 → ACTION2 | inchangé → changement |
| HDLE | 6 | 422 | ACTION2 → ACTION4 | inchangé → changement |
| REGN | 5 | 84 | ACTION4 → ACTION7 | changement → inchangé |

Sur les cinq premières lignes, la commande écartée est exactement celle jouée par les deux témoins. Les familles actives concernées sont `sic_test_prepared_effects`, `sic_cavity_access` et `sic_public_input_exploration`. Le changement local ne débloque aucun des cinq niveaux. Sur REGN, l’effet est indirect. Après une première compétition au geste 83, la proposition écartée au geste 84 est ACTION3 alors que les témoins demandent déjà ACTION4. La trajectoire obtient le crédit L5 en 24 gestes contre 26 et le jeu en 130 contre 132. Cette économie sur une graine ne prouve pas une nouvelle stratégie indépendante. Aucun geste n’est redirigé sur les 25 jeux officiels. Les 6 859 gestes officiels sont tous vérifiés.

### Apport de la mémoire

Les 23 464 retours actifs se répartissent en 22 012 changements, 684 immobilités et 768 frontières de crédit. Hors crédits, sur les mêmes occasions de prédiction, le dernier effet dans le même contexte réussit 438 fois sur 439, contre 381 pour « toujours un changement ». Une seule révision locale apparaît, au deuxième geste de SC25 L1. La réutilisation de la seule commande réussit 16 406 fois sur 16 726 contre 16 433 pour la règle constante. La mémoire contextuelle est utile sur les répétitions mesurées. Le transfert sans contexte perd 27 prédictions. Ces observations ne constituent pas un modèle complet de la dynamique ni de la pertinence pour le but.

### Continuité et durée

Les 16 tests, le contrôle I1, le contrôle I2 reconstruit depuis l’archive et `npm run test:sic-continuity` sur les 35 cohortes (36 jeux) passent. Le [workflow global](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50573957433) reste rouge. La durée externe de 15 minutes a interrompu DIMS. Le [contrôle long](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50574485101) a fourni le reçu du même SHA avec les mêmes plafonds de jeu. Le délai du workflow passe à 45 minutes pour les prochaines campagnes. Les listes de lancement et de vérification incluent désormais SS12, SS17, DIMS, DIM2 et DIM3. Le test de concordance des 35 cohortes passe localement. Le workflow complet modifié n’a pas été rejoué.

Le contrôle d’acteur séparé SS09 échoue toujours à 3/8. La trace de ses 358 gestes est identique à celle d’I1 et aux trois variantes I2. L’écart historique se situe à L4, geste global 253. Il n’y a aucune offre I2 sur ce jeu. Aucun seuil n’a été abaissé. La qualification globale reste ouverte et I3 reste suspendu.

Les 84 lots de la campagne corrigée ont pris 34 min 23 s au mur, avec un pic de 20 lots et 6 h 21 min 36 s cumulées dans les niveaux des trois variantes. Les six exécutions GitHub, y compris la campagne écartée et les contrôles de continuité, couvrent 1 h 00 min 14 s entre le premier départ et le dernier retour, au pic de 20 lots. La somme des temps de jobs inclut les installations et figure séparément dans le relevé.

## Critères fixés au départ

- Même SHA, tous les jeux du catalogue depuis L1 avec les plafonds de livraison, un worker par partie. Trois variantes sur le même tirage, boucle active, observation sans intervention, boucle désactivée.
- Prévision antérieure à chaque geste de SIC, ticket et rang dans le préfixe, retour public après la commande, examen des hypothèses et révision vérifiables. Distinguer une commande non exécutée d’une commande perdue par le registre.
- Même mécanisme d’arbitrage dans plusieurs situations, sans sélection par identifiant de jeu. Mesurer les offres, l’action réellement choisie et les écarts de score. Contrôler les cas sans effet, les contradictions et les arrêts chronométrés.
- Couvrir tous les parcours accessibles. Signaler séparément les niveaux non atteints. La bibliothèque exhaustive des opérations reste hors du lot I2.

## Fonctionnement

La [boucle I2](../../../../../src/sic/gsa-action-loop.ts) est active par défaut dans [SIC natif](../../../../../src/logos-engine/v6-native-runtime.ts). Les bras `observe` et `off` servent aux retraits. Il s’agit d’un modèle de la transition publique suivante. Un changement de grille ou de commandes disponibles ne prouve aucun progrès vers un but.

1. Le contexte réutilise l’empreinte de la grille et les commandes disponibles. Un clic conserve ses coordonnées. Un changement de niveau ou de génération de récupération invalide les précédents.
2. Avant chaque geste, y compris dans une série, `forecastAlternatives` oppose immobilité et changement. La mémoire ajoute le dernier effet de la même commande et, lorsqu’il existe, celui de la même commande dans ce contexte.
3. Pour un geste isolé déjà proposé par SIC, `witnesses` joint deux retours inchangés distincts et exclut les contre-exemples enregistrés. Un effet déjà observé ou une attente validée suffit à bloquer cette intervention. L’absence porte uniquement sur les faits mémorisés. Un calcul interrompu ne décide rien.
4. Une autre expérience doit être disponible. Le classement privilégie un changement déjà observé (+2), puis une commande inédite (+1). Le score est ordinal. Il ne représente ni une probabilité ni une utilité de victoire. SIC conserve ses contrôles, peut choisir une autre commande que la première suggérée et réessaie les entrées d’origine en cas de refus.
5. Au retour officiel, `reviewAlternatives` rapproche la prévision, le ticket, sa position et le geste exécuté. Il réfute ou confirme les modèles, révise une attente locale contredite et conserve la nouvelle observation. Un crédit est une frontière, exclue de la mesure de précision.

## Correction pendant I2

La [première campagne](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50571558976) a bien 411 reçus. [Bilan initial et point de divergence](I2-before.json). Sur SK48 L4 au geste global 98, le retrait anticipé d’une entrée répétée empêchait SIC de construire sa série de 16 gestes. ACTION1 remplaçait ACTION3. Les huit crédits masquaient la perte de continuité. La [correction](https://github.com/yannick-fontan-1981/sra-playground/commit/28cf10148ad88d5154ac282d8225eff644badd91) attend la proposition native et vérifie le geste concerné et la longueur du plan. SK48 retrouve exactement les mêmes 348 commandes, observations, tickets et huit crédits dans les trois bras.

## Reproduction

Depuis la racine avec Node 24 et les dépendances installées, dans une copie incluant les archives rs10m à rs10p, exécuter les commandes suivantes.

```sh
lab=docs/diagnostics/gsr-algebra/cooperation/integration
node --test "$lab/i1-review.test.mjs" "$lab/i2-loop.test.mjs"
node "$lab/i2-check.mjs"
```

Le [contrôle](i2-check.mjs) décompresse temporairement les [reçus natifs](I2-native.br), refait l’[audit](i2-review.mjs), compare le bilan et les deux tableaux, puis revérifie les [manifestes](I2-continuity.json) et [preuves de continuité](I2-continuity.json.gz). Il vérifie aussi que la trace de SS09 correspond à I1. Il ne déclare pas une réussite de SS09. Les données originales comprennent les prévisions avant exécution. Pour recréer aussi le détail des lignes, utiliser `node "$lab/i1-evidence.mjs" unpack dossier-neuf "$lab/I2-native.br"` puis `node "$lab/i2-review.mjs" dossier-neuf diagnostic`. Le résultat de l’audit initial s’obtient avec `I2_SOURCE=973778b4138062330297cc17a698e057308edfe6` et les reçus de la première campagne.
