# Lot 1 · Repartir après la septième campagne

Vérifier la tête de `codex/sic-clarity-lot-1` dans `yannick-fontan-1981/sra-playground`, les branches des autres lots, la branche d’intégration et main. Lire `AGENTS.md`, cette fiche, les passages utiles du [bilan](BILAN-21.md), les [contrôles](CONTROLES.md), la [mesure du panneau](../../sic-clarity-integration/lot-1-campaign-7.md) et le [barème](../../sic-choice-rationale-109/explainability-rubric.md). Examiner les gros registres uniquement par requêtes ciblées.

## Références de reprise

| Étape | Source |
|---|---|
| Clôture C6 | `ea038ddb3afe5091b0d0664ef0846531ae43621d` |
| Essais et priorité conditionnelle | `41f88c0d607c92d8f782c48f1e936d16df7f9fbd` |
| Série 1 | `92030eaa52391a96147bbc101fa72364542cf651` |
| Série 2 | `8b01da89cde8be6c1fff9d0e058c4b11880d7145` |
| Série 3 | `e7cc13db9bf28b5ecc87e54ce0fad63d371654f8` |
| Gel technique C7 | `f4bce99884a4ac1e225b6dc2998ff67909b2a50f` · [run 48705036947](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705036947) · [audit 16483650960](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705036947/artifacts/16483650960) |
| Comparatif et preuves de concordance | `cec1792195f622c9bc487257ce1fea7fcce19189` |
| Capture REGN conservée | `c6df899ce9bd9deaae1aee851dd2b9644029526e` · run 48697500425 · artefact 16479318014 |
| Main déjà intégré à la clôture | `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` |

Le commit contenant cette fiche est le dernier commit documentaire C7. Relever sa référence distante. Les huit archives et les empreintes figurent dans [controles.json](controles.json). Les preuves natives sont dans `public/sic-lot-1-review/campaign-2/`, les corrections cumulatives dans `seventh/`, la capture complémentaire de REGN dans `sixth/`, et les sceaux dans `src/sic-lot-1-seventh-seals.json`. Les comparaisons de l’audit sont dans `seventh/`.

## Résultats

21 jeux et 136 niveaux. 3 886 commandes plus le reset indépendant après SS04 A130. Revue à 3 887 Why, 3 887 Check et 3 887 Observed blancs. 3 887 triplets, 11 661 blancs, zéro orange. 208 champs améliorés, 27 propositions écartées, zéro admission retirée ou ajoutée. 1 306 moments couverts. Moyenne des 21 notes de 4,69/5, inférieure à l’objectif strict de plus de 4,7. Les [notes argumentées](notes.json) gardent les ancrages et leurs empreintes.

- **4,8** · G50T, SS03.
- **4,7** · CD82, DC22, ETAG, FITE, FUIT, GORI, ISOS, KLOT, REGN, SB26, SP80, SS04, SWCH, THER, TU93.
- **4,6** · EVAS, GIGO, HOLE, KEYD.

Le panneau compose 1 146 champs dont trois sur le reset. Il conserve 10 515 champs préécrits et aucun conflit. Préserver les 1 143 correspondances hors reset, les 217 revalidations et les 2 774 textes identiques avec empreinte calculable. Les 7 741 autres comprennent les 13 cas reproduits à titre expérimental dans [rapprochement.mjs](rapprochement.mjs), avec 91 altérations rejetées. Aucune migration automatique. Les travaux séparés des lots 2 et 5 concernent notamment les catalogues de signatures. Contrôler leurs éventuelles intégrations avant toute modification.

## Priorités proposées pour C8

1. Ouvrir `/sic-lot-1-review.html?campaign=7&game=KEYD&action=43&view=reading`. À A43–44 puis A99, suivre la prise, l’emplacement, le coût de la route, la recharge et le premier emploi de l’objet. Identifier la première preuve de dépense. Un seul Why a été modifié en C7.
2. GIGO A27–28 et A52. Confronter le point du retour et toute la bande exigée par le futur déplacement. HOLE A31 et A78. Unifier les centres entre deux lignes et distinguer le groupe qui change de la règle encore hypothétique. EVAS A47–50 et A63. Réduire les répétitions et isoler le premier retour qui conduit à déplacer l’observation.
3. Revenir sur les 17 autres parcours, particulièrement les choix simultanés et le premier geste réellement modifié par une expérience. Préserver les [81 champs témoins](temoins.json), G50T A280 au pas 11, REGN A83–84, les deux contrôles spatiaux préservés de SS03 A167 et A169 et la chronologie de la récupération SS04.
4. N’utiliser que les faits antérieurs au geste pour expliquer Why et Check. Les producteurs nouveaux sont rassemblés dans [sic-lot1-seventh-readers.mjs](../../../../scripts/sic-lot1-seventh-readers.mjs). Aucune condition propre à une carte, une action numérotée, une position fixe, une couleur particulière ou un parcours. Ajouter des cas synthétiques positifs, négatifs, ambigus et contradictoires.

## Validation et clôture

Créer `campaign-8/`, conserver les décisions et les refus, mettre à jour le suivi après chaque série. Reprendre les six contrôles de [CONTROLES.md](CONTROLES.md), les tests du viewer et le contrat de continuité des 27 jeux. Comparer chaque champ à la lecture affichée C7, y compris le reset. Figer le code et exécuter la validation complète sur GitHub Actions. En cas de nouveau besoin de preuve native, repartir du L1, dans les limites d’origine, sur des lots indépendants équilibrés, avec un seul worker par jeu. Réévaluer les cinq axes des 21 jeux, sans ajustement de complaisance.

Après les contrôles, synchroniser main vers la branche, préserver l’historique et revalider tout changement. Vérifier sur GitHub le retard nul. Ne pas fusionner dans main ni publier. Conclure avec les 21 notes, le comparatif, les exemples anglais, les limites et un prompt autonome C9.
