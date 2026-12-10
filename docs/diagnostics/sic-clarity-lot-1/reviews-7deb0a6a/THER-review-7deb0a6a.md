# THER — Pourquoi remplir quatre cases du dernier tube ?

[47 actions](../native-7deb0a6a/THER-receipt.json) · [preuves](../native-7deb0a6a/THER-source-proof.json.gz) · [141 comparaisons](THER-editorial-7deb0a6a.json) · [run 48574670714](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48574670714) sur `7deb0a6a133a1f3c46a687d790820b761a2ea9c2`. 17 Check blancs. 47 Why, 30 Check et 47 Observed restent orange.

**L1 A1–25.** Les premiers tests ne donnent pas de direction établie. A10–25 comparent l’effet dans la zone cliquée et sur le reste du plateau. A11–16, douze pixels noirs deviennent blancs dans la forme visée, mais le candidat perd la bande de 78 pixels modifiée plus loin. A17–19, 36 des 78 pixels de la forme cliquée deviennent orange. Le pixel cliqué reste sombre et la nouvelle formulation ne localise plus la bande changée. A25 montre le retrait de la couleur sur une bande de trois pixels de large et douze de haut. La fin seule ne dit pas ce qui a été retiré. Les références de L1 à A21–24 soutiennent la réutilisation de la règle de modification.

**L2 A26–28, L3 A29–32, L4 A33–36, L5 A37–41.** Chaque clic porte sur le premier tube dont la longueur ne satisfait pas l’unique distribution compatible. Le Why répète le sujet, omet cette priorité et suggère un essai antérieur sur la case précise. Les Checks intermédiaires confondent l’adresse du clic et le repère d’une rangée (« the row at row »). Les Checks finaux ajoutent la longueur du tube identifié et la comparaison de tous les comptes. Ces deux tests restent indépendants de la fin officielle.

**L6 A42–47.** A42 commence par le deuxième tube car le premier doit rester vide. Après A46 les longueurs sont 0, 2, 1, 3, 1, 3, 0. Le [contrôle par énumération](../cross-check-07-08/observations.mjs) dénombre une seule solution compatible avec les marques sur chacune des 22 décisions de L2–6. Il relit la géométrie du plateau avant le geste et écarte les préfixes dépassant un quota. Les mesures portent sur le contexte de ce reçu, avec 4 pour le vide et 12 pour le remplissage.

| Axe | Avant A47 | Marques requises | Première image reçue |
| --- | --- | --- | --- |
| Lignes | 3, 3, 1, 2, 1 | 3, 4, 2, 4, 1 | 3, 4, 2, 4, 1 |
| Colonnes | 2, 2, 3, 1, 2 | 2, 2, 3, 4, 3 | 2, 2, 3, 4, 3 |

Le tube part en ligne 2, colonne 4. Les quatre cases manquantes suivent la colonne 4 aux lignes 2, 3 et 4, puis tournent en ligne 4, colonne 5. Cliquer cette dernière case ajoute trois unités à la colonne 4 et une à la colonne 5. La cinquième case du tube, ligne 3 colonne 5, ferait dépasser deux comptes. Les [mesures après clic](../cross-check-07-08/observations.json) confirment la longueur quatre avec les six autres tubes inchangés. Le candidat Observed ne nomme aucun de ces effets.

[Note dynamique](../../sic-choice-rationale-109/explainability-rubric.md) **2,8/5**. Clarté 2 pour les répétitions et les deux axes confondus. Fidélité 3 pour l’unicité et les longueurs mais une priorité omise. Enchaînement 1,5 pour la perte des éditions mesurées. Preuves 2,5 pour les repères contrôlables et les résultats trop vagues. Couverture 5 sur [16/16 puis 24/24 moments](../cross-check-07-08/verified.json). Pour la suite, expliciter les déficits avant le clic et mesurer le préfixe coloré, les marques préservées et les comptes après le clic.
