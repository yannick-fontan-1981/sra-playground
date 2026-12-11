# Comment reproduire la campagne 4

## Périmètre et références

Le lot 1 couvre les 21 sessions C2 vérifiées depuis le premier niveau, soit 136 niveaux, 3 886 commandes et un reset indépendant. Chaque preuve indique sa source, son départ au premier niveau, son unique worker et son parcours vérifié. Les relevés d’origine contiennent leurs propres horloges. La campagne C4 réexamine les retours et les choix enregistrés. Elle ne modifie ni l’arbitrage, ni les budgets, ni l’ordre des commandes. Aucun nouveau temps de résolution ou record de jeu n’est annoncé.

Les lecteurs supplémentaires sont en aval de la prise de décision. Dans les sources du solveur, le seul ajout est une liste d’exports de trois fonctions déjà existantes dans `reactive-target.ts`. Le corps des fonctions n’a pas changé. La mesure réutilise les anciens reçus et compare chaque commande et ses deux images publiques au viewer installé. Cette portée justifie de réutiliser les exécutions complètes, au lieu de produire des sessions différentes pour la même relecture.

## Contrôles

- La [première vérification](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48678003347) sur `9d36ddfb68b5885bda9f0b99d1e50d3291533288` a retrouvé les comparaisons C3 et C4, les notes, la continuité et les sept lectures Chromium. Un test sur 365 échouait. L’exemple positif utilisé par `sic-pressure-intent.test.mjs` ne fournissait pas l’empreinte obligatoire de la preuve. Le test corrigé fournit une empreinte et vérifie aussi le refus si elle manque. Le contrôle de production demeure strict.
- Le code de lecture est scellé sur `ad6b810373939136a925e5dd93dfaf29bc16498f`. La [vérification suivante](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48678826024) porte sur `c5124d4debfdedeccec9731396d9080b1f9a3690`. Les 365 tests locaux passent, dont 29 ajouts. Le typage TypeScript et la reconstruction des catalogues passent. Les cas de transfert changent la forme, la taille, la position, les commandes et les palettes. Les tests négatifs couvrent un masque incomplet, deux silhouettes également compatibles, une projection contredite, un niveau différent, une récupération et une preuve manquante.
- Les catalogues C3 et les registres partagés ne changent pas. La reconstruction conserve les deux absences historiques des catalogues délégués `review-root.json` et `review-architecture-b.json`. Les 1 143 correspondances communes se répartissent entre 268 Why, 865 Check et 10 Observed. Les 217 revalidations portent sur un Why et 216 Check. L’empreinte de `reasoning-english.ts` reste `368181f8d65bdc88e033b7a8d85dcddd3677eab0d3712fb5812d35693643e8b0`.
- La vérification des tickets réutilise la [campagne native](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634467558), source `195f23c161021d9e74001a7eefbc99e63adbf5ea`. Le workflow vérifie les empreintes de l’archive 16454595897, du résumé et des tickets. Il appelle `npm run test:sic-continuity` avec les 26 fichiers témoins des 27 jeux protégés et vérifie les effets physiques. Le plafond reste de 16 commandes.

| Parcours témoin | Commandes | Prolongements | Séries | Reset |
|---|---:|---:|---:|---|
| SS04 | 443 | 374 | 32 | Après A130 |
| SS03 | 491 | 424 | 44 | Aucun |
| DC22 | 630 | 131 | 49 | Aucun |
| ETAG | 274 | 223 | 37 | Aucun |

## Vérification du lecteur

Les sept groupes Chromium contrôlent chacun le refus d’un correctif altéré. Les deux vues parcourent chacune 3 887 opérations, 7 774 images, 3 751 raccords dans le même niveau et 115 changements de niveau. Le reset entre SS04 A130 et A131 ne crée pas de fausse commande. Les 147 commandes sélectionnées et la récupération donnent 444 champs vérifiés en détail, 296 images et 105 liens. Parmi ces 444 champs, le panneau ordinaire a 49 textes qualifiés et 395 préécrits. Ces nombres portent sur cet échantillon seulement. La note du jeu évalue le lecteur de revue.

## Reproduction sur un checkout complet de la branche

Le [workflow](../../../../.github/workflows/sic-lot1-final.yml) installe les dépendances, vérifie les pièces natives et distribue les contrôles navigateur. Après `npm ci`, avec Node 24, les commandes suivantes reproduisent la lecture sans rejouer le solveur.

```bash
npm run typecheck
node scripts/verify-sic-integration-retained.mjs
node scripts/build-sic-choice-rationale-registry.mjs
git diff --exit-code -- scripts/sic-choice-rationale-reviewed.json src/sic/choice-rationale-reviewed.json
node scripts/verify-sic-lot1-campaign.mjs
node scripts/sic-lot1-third.mjs verify /tmp/lot1-c3
node scripts/sic-lot1-fourth.mjs verify /tmp/lot1-c4
node docs/diagnostics/sic-clarity-lot-1/campaign-3/verifier-notes.mjs
node docs/diagnostics/sic-clarity-lot-1/campaign-4/verifier-notes.mjs
```

Pour étudier un périmètre restreint, utiliser par exemple `node scripts/sic-lot1-fourth.mjs compare /tmp/relire SS03 DC22`. Une comparaison ne constitue jamais une admission. La commande `build` reconstruit les correctifs à partir des [décisions](decisions.json). La commande `verify` vérifie les empreintes sans les remplacer. Les comparaisons exhaustives sont les fichiers `fourth/*-comparisons.json` de l’artefact d’audit. Leurs empreintes sont dans [counts.json](counts.json).

La [grille éditoriale](reviews.json) contient les appréciations éditoriales proposées par les agents de revue. Elles restent à confronter à des lecteurs externes. Le [vérificateur](verifier-notes.mjs) contrôle aussi les ancrages et l’égalité des cinq pondérations. Sa commande `anchors` régénère les empreintes après relecture explicite d’une nouvelle version.

## Résultat et synchronisation

Le run [48678826024](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48678826024) est terminé avec **huit jobs réussis**. Le premier a validé les 365 tests, les reçus et les contrôles de continuité. Chacun des sept autres a contrôlé sa série en Chromium 141.0.7390.37 sur le même SHA. Les images, les couleurs, les liens, le refus d’une altération et les résultats agrégés des deux modes concordent avec le premier passage. Les [totaux, groupes et empreintes](controles.json) permettent de retrouver les huit artefacts. L’[archive des comparaisons](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48678826024/artifacts/16469828180) porte le numéro 16469828180.

Le contrôle de fin de campagne sur `codex/sic-clarity-lot-1` a confirmé `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` comme tête de main. La tête est identique au départ de C4. La commande `git merge --ff-only origin/main`, exécutée depuis la branche du lot, a confirmé que tout main était déjà inclus. Sur le code vérifié, GitHub a compté 67 commits propres à la branche et zéro de retard. Le dernier ajout documentaire ne change pas les sources, les signatures ni le contrôle.

| Autre branche | Tête lue à la clôture | Travail distinct |
|---|---|---|
| Lot 2 | `73afc39d3` | Clôture de la campagne 5 et contrôle des rendus |
| Lot 3 | `c7488649a` | Série 19, 1 336 signatures contrôlées |
| Lot 4 | `6ea3ca59b` | 9 551 certificats conservés hors du registre commun |
| Lot 5 | `7222a35cd` | Reconstruction de la campagne 3 et comparaison à C2 |

Les changements des quatre branches restent sur leurs branches respectives. La PR 320 du lot 3 est déjà incluse dans main. Le lot 1 n’a ni fusionné ses changements vers main ni publié de site. Le contrôle porte sur le dépôt et ses rendus de test. La version du site déployé et son écart éventuel n’ont pas été évalués.
