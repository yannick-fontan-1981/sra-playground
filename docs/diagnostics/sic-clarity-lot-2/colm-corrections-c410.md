# COLM — corrections après lecture des 103 actions de c410

## Périmètre figé

Source relue : `c410d7e48445083be6e8b3c3903ab8e19637667c`, run `48476486819`, job `148914828376`, artefact `16368138820`. Les six niveaux et 103 actions correspondent à F, avec les préfixes `[17,17,20,23,10,16]` et les audits invalid/future/foreign/untraceable à zéro. Les 103 triplets ont été relus chronologiquement, jusqu’à A103. La revue détaillée et sa note restent liées à c410 ; elles ne créditent pas cette correction.

Les modifications concernent uniquement `choice-queued-group-rationale.ts`. Le planificateur, les commandes, le contrôle de continuation, les producteurs partagés et le registre d’admission restent identiques.

## Défauts propres et preuves

| Action | Question laissée au lecteur par c410 | Fait retenu avant le geste | Correction proposée |
| --- | --- | --- | --- |
| A1 | Quels effets SIC doit-il apprendre avant de placer un groupe ? | `phase=probe`, cinq contrôles non mesurés ; trois canaux déjà demandés par Check | Réintroduire déplacement, changement d’ordre et achèvement du placement comme questions à mesurer, sans prédire lequel se produira. |
| A8 | Quel ordre change, et vers lequel ? | `beforeValues=[11,14,11]`, `afterValues=[11,11,14]` | Why nomme l’ordre de couleurs avant et après ; Check conserve indépendamment chaque position. |
| A9 | Pourquoi placer maintenant si zéro cellule doit s’effacer ? Où arrive le groupe ? | `immediateClears=[0]`, `rank[0]=9`, trois groupes regardés ; première arrivée `[3,4]` | Nommer l’arrivée rangée 5, colonne 4 ; distinguer zéro immédiat du gain prévu sur trois groupes et le rôle de préparation pour les deux suivants. |
| A20 | Qu’est-ce qui reste incertain dans l’effacement ? | `immediateClears=[3,5]` | Conserver l’incertitude positive et le repère avant effacement ; ne pas l’assimiler aux cas zéro ou inconnus. |
| A59 | Quelle autre option est à égalité ? | `rank=alternativeRank=[15,15,-2]`, `alternativeStart=ACTION4` | Nommer Right avant d’expliquer que l’ordre de recherche départage l’égalité. |
| A73 | Pourquoi parler de déplacer le groupe vers l’endroit où il se trouve déjà ? | Première arrivée `[1,0]`, groupe déjà rangée 1, colonne 2 | Expliquer l’achèvement du placement, vérifier l’occupation de l’arrivée pendant l’animation, sans inventer de mouvement. |
| A90 | Peut-on promettre un effacement immédiat absent du certificat ? | `immediateClears=[]`, horizon de 20 cellules sur six groupes | Observer les couleurs pendant l’animation ; garder la question de l’effacement ouverte, sans annoncer « before the clear » ni un nombre immédiat. |

Toutes les ancres complètes, les empreintes de faits et les textes c410/hérités figurent dans [colm-corrections-c410-examples.json](colm-corrections-c410-examples.json). La fixture des six contre-exemples natifs conserve les faits exacts, les références et les textes historiques. Les exemples proposés sont des aperçus du composeur sans palette : `color N` représente l’encre liée. Ils ne sont pas présentés comme des sorties natives du correctif.

Le lien « zéro immédiat → préparer le champ pour les groupes suivants » est une inférence circonscrite au plan sélectionné : tous les effacements immédiats retenus valent zéro, le gain projeté est positif et plus d’un groupe est regardé. Cette phrase n’affirme ni que tout plan doit passer par ce geste ni que le gain futur est déjà observé.

## Réserves communes maintenues

- A18 et A68 : l’arbitrage par moyenne des futurs évalués demande une construction commune `average_of_forecasts`. Le code conserve cette dépendance et ne rebaptise pas une moyenne en somme.
- Les premiers gestes de nouveaux plans après apprentissage de la règle perdent encore la définition complète des lignes de trois ou plus, y compris les deux diagonales. `matching_line_rule_directions` reste une dépendance explicite.
- A38–42 et A55–58 utilisent des producteurs communs : identité des objets, motif de changement de mécanisme, Check manquant et retours physiques incomplets. A40–42 ont `experimentVerdict=refuted` malgré `matched=null` ; ils doivent compter comme retours adverses.
- Les candidats Observed génériques perdent généralement l’identité du groupe, l’invariance des cellules déjà posées, le nombre effectivement effacé ou la distinction animation/fin de niveau. Ils restent orange. Les listes Observed sont des alternatives exclusives ; le rendu Playground n’en concatène pas les textes.

## Vérification et reprise

Les neuf tests antérieurs sont conservés. Six contre-exemples supplémentaires couvrent A8, A9, A20, A59, A73 et A90 ; le premier test vérifie aussi les trois questions d’acquisition. Une prévisualisation du composeur avec les fonctions de rendu extraites de la grammaire c410 a permis de relire les 94 lignes spécifiques. Cette prévisualisation ne remplace ni le typage TypeScript ni les tests du dépôt.

Le runtime local est hors ligne. **Le paquet exact n’a pas été exécuté localement.** Étape suivante autorisée : dans la CI de la branche, lancer le typage complet puis :

```bash
node --test --test-concurrency=1 tests/sic-queued-clarity.test.ts
```

Puis rejouer COLM depuis le niveau 1, vérifier les six niveaux, 103 commandes et préfixes F, et comparer les deltas Why/Check avec c410. Ouvrir dans Playground COLM **A1, A8, A9, A20, A59, A73, A90, A103**, puis examiner la transition **A38–43** séparément pour le travail commun. Conserver l’héritage orange tant que le champ n’est pas clair, fidèle et relié à sa preuve. Aucune admission n’est modifiée ici.
