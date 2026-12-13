# BCA et Inner Voice · Du crédit à la situation suivante

**Deux niveaux supplémentaires ont été crédités.** Le point de départ est toujours le L1 en mode SIC. Les chiffres par niveau comprennent les sélections. La colonne des suites compte les gestes émis dans la continuité d’un même plan.

| Parcours | Version 397 | Gestes par niveau après raccordement | Total | Suites au nouveau niveau | Redémarrages |
| --- | --- | --- | ---: | ---: | --- |
| SS10 | L7 arrêté à 150 sans crédit | 73, 114, 62, 40, 18, 73, **82** | 462 | 59/82 | Un au L4 |
| SS11 | L5 arrêté à 240 sans crédit | 63, 29, 17, 31, **40** | 180 | 27/40 | Aucun |
| PRSM | Six niveaux en 28 | Les mêmes 28 commandes et retours | 28 | — | — |

Sur SS11, les 63 gestes du L1 respectent le plafond historique de 82. Le **82 mesuré aujourd’hui concerne SS10 L7**. Les totaux des niveaux précédents restent identiques. Aucun nouveau jeu n'a été nécessaire.

## Pourquoi ça a marché

### SS10 L7

La première lecture confondait le fond d’un mécanisme avec le sol. Elle ne retrouvait qu’un acteur et proposait plusieurs fois une action sans l’effet attendu. Les contours communs des destinations ont permis de retrouver le sol et de relire les deux acteurs. La traction a un témoin au L1, la poussée au L3, l’accès commandé par un poids au L5 et le duo au L6.

Aux gestes 4 et 12, une porte qui se ferme déplace une charge puis deux. Au geste 17, elle déplace ensemble un acteur et deux charges. La dernière atteint le contact. Le pont devient praticable et l'acteur le traverse aux gestes 32 à 35. Les poussées successives aux gestes 62–63 puis 66–68 alimentent le dernier accès. Le résultat dépend de la compensation entre ce qui bouge et ce qui doit rester appuyé.

### SS11 L5

Le premier transfert réfléchi remplace un acteur par une charge sur un contact et fait l’inverse sur un autre. La permutation réutilise un effet établi au L1. Le déclencheur réfléchi a été vérifié au L4. Les trois impulsions des gestes 13, 16 et 17 conduisent la charge sur le contact du passage. Les acteurs le franchissent aux gestes 18 et 37. Deux appuis permanents se forment aux gestes 8 et 26.

Le premier essai atteignait aussi le crédit, avec un désaccord au geste 27. Le moteur lisait le support du geste 26 après qu'un acteur l'avait masqué. Il termine désormais la série dès la création de l’appui et enregistre celui-ci à découvert. Le parcours final compte 40 retours conformes.

## Où le même raisonnement fonctionne-t-il ?

Le moteur relie les attentes à leurs témoins lors du crédit. La fonction `explainSuccess` retient trois relations. `otherSituations` cherche leurs conditions dans des plans de nouvelles scènes et renvoie la commande logique concernée, sa cible, les étapes du plan et les preuves d'origine. Une correspondance est une prévision. Les retours du jeu restent obligatoires.

| Raisonnement | Cas vérifiés | Ce qui limite le transfert |
| --- | --- | --- |
| Rétablir un appui rouvre le passage après une fermeture observée. | 14 réouvertures dans SS06 L2/L3, SS07 L3, SS08 L5/L7 et SS09 L4. | Il faut vérifier le sens de la commande. |
| Un acteur et une charge peuvent se remplacer sur le même contact. | 14 substitutions dans SS06 L3, SS07 L7 et SS08 L1. | Il faut deux porteurs reconnus et une porte dont l’état se maintient. |
| Une impulsion amène une charge sur un contact qui maintient le passage. | SS10 L7 et SS11 L5. Le test croisé SS11 vers SS10 lie quatre traversées et trois réouvertures aux preuves de SS11. | L’impulsion et le maintien jusqu’à l’entrée sont nécessaires pour cette explication. |
| Le passage reste disponible tant que le contact est tenu. | 25 entrées sur SS06 L8, SS07 L8, SS08 L4/L5/L8 et SS09 L6. | Ces exemples confirment le maintien. L'impulsion initiale y manque. |

Sur les 32 niveaux de SS06 à SS09, les 2 156 commandes archivées ont été rejouées avec trois reprises documentées. **44 activations ferment la porte** sur des mécanismes de sens inverse. Le test doit donc poser la question « quel état le contact provoque-t-il ? » avant de recommander d'appuyer. Ces observations proviennent du rejeu physique des archives. La campagne normale démarre chaque jeu séparément. Le passage d'une mémoire de SS11 à SS10 est une expérience explicite, réalisée dans le test natif.

## Contradictions, ambiguïtés et limites

- La mémoire locale conserve les 64 derniers désaccords lisibles avec le contexte, l’état initial, le sujet, la commande, la prévision, le retour et la référence de preuve. La reprise du niveau peut retrouver ces désaccords. Une configuration différente ne réutilise pas le veto.
- Dans le contrôle négatif, le premier retour de SS11 L5 est remplacé par une image inchangée. Après reprise, le premier acteur est écarté pour cette prévision. L’autre acteur utilise la même commande et le parcours aboutit. Ce test construit vérifie le mécanisme de correction. Les deux nouveaux crédits ordinaires n’ont pas nécessité cette correction.
- En dupliquant un acteur compatible, le test vérifie que l’association ambiguë n’autorise aucun plan de cette bibliothèque. Deux autres essais transforment la disposition par réflexion horizontale ou verticale, les couleurs des acteurs et les commandes directionnelles. Ils obtiennent de nouveau les deux crédits.
- Les 28 familles ont un contrôle dans la voie de planification des accès conditionnels. Cette voie s’applique ici à un duo, des commandes connues, des portes appariables, un mécanisme masqué et un passage lié à un contact. Elle est spécialisée. Les 28 contrôles ne sont pas 28 lois universelles, ni 28 gains individuels mesurés.
- Inner Voice lit le choix, la justification et l’effet attendu sur le ticket qui sert aussi au Resolution Summary. Les attentes structurées peuvent accompagner cette lecture. La prose affichée ne sert pas d’entrée au solveur. Les formulations préécrites restent identifiées comme telles. Aucun progrès de composition linguistique n’est déduit des crédits.

## Prochain essai

Poursuivre SS10 L8 et SS11 L6 depuis le L1. Avant chaque premier contact utile, enregistrer le mécanisme retenu, un mécanisme concurrent, l’effet attendu et une observation qui les départagera. Mesurer le crédit, le coût, les suites, les reprises, les prévisions réfutées et la première réutilisation. La priorité est d'apprendre le sens du contact et le type de porteur admissible sur davantage de scènes.

## Reproduction

[28 contrôles](coherences.csv) · [122 gestes](gestes.json) · [97 témoins d'archive](archives.json) · [Transfert natif](transfert.mjs) · [Contrôle physique](../../../../scripts/sic-reflected-access-continuity.mjs)

Depuis la racine du dépôt, utiliser Node 24. La reproduction ciblée se lance avec `node docs/diagnostics/sic-bca-experiment/bca28/transfert.mjs`. Les deux fichiers de rôles proviennent des entrées de niveaux observées, avec des références de session abrégées. Les retours des variantes proviennent du simulateur. Les essais ordinaires depuis le L1 n'importent aucun de ces fichiers.

Pour les archives, extraire `docs/diagnostics/sic-bca-experiment/extraction-109/faits-f.jsonl.gz` de la branche `measurements/sic-bca-138`. Appeler `node docs/diagnostics/sic-bca-experiment/bca28/archives.mjs faits-f.jsonl.gz archives.json`. Les gestes des archives sont numérotés depuis le début de chaque jeu. Dans le tableau des cohérences, ils sont numérotés depuis le début du nouveau niveau.

## Comparaison historique

Les 109 jeux historiques conservent les 708 crédits et les 19 768 gestes. Toutes les empreintes de préfixe concordent. Les 26 lots ont terminé en 12 min 19 s avec un pic de 20 en parallèle et 2 h 01 min 10 s de rejeu cumulé. Cette comparaison porte sur le moteur 0264e74f7. La correction ultérieure de la liaison entre les témoins de fermeture et de réouverture a été vérifiée séparément. Elle concerne l’association des observations dans la mémoire des explications. Elle ne modifie ni la recherche, ni le choix d’une action. La PR contrôle sur sa propre source les parcours protégés et dix rejeux stricts. Le temps cumulé des travaux des 26 lots, installation incluse, est de 2 h 33 min 06 s.

Les jeux de développement SS10, SS11 et PRSM sont hors de la série historique. Le comparatif historique ne permet donc pas de mesurer leurs gains. Les deux nouveaux niveaux font désormais partie du contrôle de continuité.

[Exécution GitHub](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49044831295) · [Empreintes avant et après](controle-109.csv) · [Temps](temps.json) · [Reçus des 109 jeux](tentatives-109.csv) · [PR 337](https://github.com/yannick-fontan-1981/sra-playground/pull/337)

## Ce qui s'affiche dans le navigateur

Les 82 lignes de SS10 L7 et les 40 lignes de SS11 L5 ont été lues dans la chronologie complète. Les 366 champs de raison, d’attente et de résultat portent le statut `prewritten`. Les deux seules interventions Inner Voice visibles sont les questions et réponses de fin de niveau. Les 28 contrôles ne sont donc pas encore traduits en formulations dynamiques. La priorité linguistique est d'exprimer à partir des témoins du geste la condition, l'effet observé et, en cas d'écart, l'association à réviser.

Les tests GitHub de la PR sur l’arbre `0de6050a74e7400c498414e8ee6a364917e573e6` reproduisent les 642 commandes locales, leurs données, leurs verdicts, leurs empreintes de retour et leurs attentes. Les reçus de continuité utilisés par `mesurer.py` portent les empreintes SHA-256 suivantes.

- SS10 · `e3443d79b679b121b012872e858d196b96fc47e165e88fdc7eae51943347b5ef`
- SS11 · `f7d1f631944c046528e69753bcad6e880d8515d09f4b2b6f125d36126a81bc4a`

## Livraison et contrôles

- Branche de travail `experiment/sic-bca28-memoire`, dernier commit local et poussé sur GitHub `56339c3cebafa9f08b0f69f7c990b9036f27df69`.
- PR 337, 42 contrôles réussis. Commit de fusion sur `main` [d4ea40169](https://github.com/yannick-fontan-1981/sra-playground/commit/d4ea40169ff5b5bba31714f8d91048ad0f0aa6f3).
- Version Sites 398, source `f062fb4cf4c17b1a9814a6c83b1815f394f3b070`. Le contenu source est identique à celui de GitHub, arbre `0de6050a74e7400c498414e8ee6a364917e573e6`. Les 512 fichiers servis par l'application correspondent à ceux du build vérifié.
- Parcours en mode SIC depuis le L1. [SS10 jusqu’au L7](https://sra-playground.yannick-fontan.chatgpt.site/?game=SS10&runThrough=7&v=398#playground) · [SS11 jusqu’au L5](https://sra-playground.yannick-fontan.chatgpt.site/?game=SS11&runThrough=5&v=398#playground) · [PRSM](https://sra-playground.yannick-fontan.chatgpt.site/?game=PRSM&v=398#playground).
- Le rapport et les tableaux sont archivés dans `measurements/sic-bca28`. Cette branche ajoute uniquement les pièces de mesure au code de la PR.

Chrome a confirmé sur la version locale et sur la version 398 les 462 gestes et retours de SS10, les 180 de SS11 et les 28 de PRSM. L'interface a été vérifiée en ouvrant le résumé complet des deux nouveaux niveaux. Les trois pages de SS10 et la page de SS11 présentent les mêmes décomptes sur les deux versions.
