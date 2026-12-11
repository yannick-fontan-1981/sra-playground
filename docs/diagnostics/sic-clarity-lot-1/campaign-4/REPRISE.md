# Lot 1 · Campagne 4

Branche `codex/sic-clarity-lot-1`. Départ `9e36b3a3`, dernier main intégré `1e48ce6c`. La PR 319 a réuni les cinq lots, la PR 320 a ajouté les distinctions du lot 3. Aucun changement du solveur, du budget ou du registre commun.

## Registre des séries

- Série 1 · REGN +111, SS03 +84, FUIT +47. Le déplacement mesuré, la traction différée et les réponses concurrentes sont distingués. REGN A92 révise aussi un blanc. Les anciennes formulations sont conservées sur les projections de barrière incomplètes.
- Série 2 · GIGO +59, EVAS +78, SWCH +147. L’ouverture, le coût du détour, la recharge et l’éclairage sont mesurés séparément. Les contacts ambigus et les fins sans mesure restent ouverts.
- Série 3 · DC22 +218, G50T +185, SS04 +153. Les appuis, retours simultanés et signaux transitoires sont comparés aux images. Le reset de SS04 est une opération distincte. Ne pas remplacer une attente qui perd une pièce à surveiller.
- Série 4 · TU93 +134, ETAG +40, CD82 +43. Les passages superposés, changements de surface et comptages concurrents sont comparés dans l’ordre. Le masque seul ne prouve pas une disparition.
- Série 5 · FITE +30, KEYD +33, THER +32, ISOS +25. Les mesures et résultats de détour sont localisés. La confirmation de position ne suffit pas pour qualifier tout le trajet.
- Série 6 · GORI +12, SP80 +19, HOLE +9, SB26 +8, KLOT +6. Les derniers écarts de surface et les essais de commande sont confrontés aux champs hérités. Les données trop ambiguës restent orange.
- Relecture transversale · REGN gagne encore 21 champs, dont les attentes de mobilité, le contrôle de la préparation et l’essai du repère. Les moments décisifs complets passent à 34 sur 37.

## État de reprise

Les six séries sont closes. [Bilan par jeu](BILAN-21.md) · [Contrôles et reproduction](CONTROLES.md) · [Intégration future](../../sic-clarity-integration/lot-1-campaign-4.md).

| Étape | Référence GitHub |
|---|---|
| Lecteur cumulatif | `ee09d1f1560c1aa2bf8925eca0c230ac0f7d48c7` |
| Silhouettes, approches et réponses | `fa2ecc9e66211253ddfcd28e01574b5800b47844` |
| Appuis, effets simultanés, mesures temporelles | `8855199f807bc6d70d300f1e883c06e8a846cbb2` |
| Relectures des six séries, comparaisons et sceaux | `ad6b810373939136a925e5dd93dfaf29bc16498f` |
| Première vérification, un témoin incomplet | `9d36ddfb68b5885bda9f0b99d1e50d3291533288` · [48678003347](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48678003347) |
| Dernière vérification, exemple corrigé | `c5124d4debfdedeccec9731396d9080b1f9a3690` · [48678826024](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48678826024) |

Le gel commun des six séries réapplique tous les lecteurs à chaque jeu. Les [1 494 nouvelles admissions et la révision de REGN A92](decisions.json) aboutissent à 3 617 Why, 3 724 Check et 3 448 Observed blancs. Les [83 propositions insuffisantes](refus.json) restent orange avec les 789 champs sans proposition. La revue a aussi conservé 398 formulations déjà blanches. Total de 3 274 triplets blancs et moyenne éditoriale de 4,37 sur 5. Les 21 jeux sont à 4 ou au-dessus. Le lecteur de revue dépasse 90 %. Il manque 289 validations à population constante pour dépasser 95 %.

## Prochaine action exacte

Récupérer la tête de `codex/sic-clarity-lot-1` et lire `AGENTS.md`. Vérifier les deux références distantes, puis réutiliser les comparaisons de l’[artefact d’audit](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48678826024/artifacts/16469828180). Ouvrir `/sic-lot-1-review.html?campaign=4&game=DC22&action=195&view=reading`. Relire DC22 A194–196 avec le premier déplacement qui suit. Séparer la fermeture visible autour de la poignée et le premier transport qui prouve effectivement la prise. Le Check de remplacement de A195 n’apporte pas encore de distinction supplémentaire. Poursuivre avec les pièces voisines de DC22 A373–384 et la liaison manquante de SS03 A65–66. Conserver la restauration du sol dans G50T A280, le changement temporaire de REGN A31 et la relation à l’obstacle de GORI A13.

Le registre ordinaire n’a pas été modifié. Recomposer les candidats avant toute admission commune. Les anciennes formulations restent nécessaires à la comparaison et au repli. La branche n’a pas été fusionnée dans main et le site n’a pas été publié.
