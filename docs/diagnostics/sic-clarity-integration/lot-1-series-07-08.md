# Rapprochement du lot 1 avec la PR #319

Comparaison GitHub au 10 décembre 2026, avant la revue des deux dernières séries. La [PR #319](https://github.com/yannick-fontan-1981/sra-playground/pull/319) a intégré sur `main` (`8ba33093ab9a5df17b87dfc1e78ff1cf37d76a65`) le lot 1 arrêté à `d81f95b78713a319b0a7c66c5e824867dd405361`. À la reprise du lot sur `1815b2d2f92afdbfcd0662cadecf4dd9559d5af3`, les branches avaient respectivement 201 et 10 commits propres. Le [manifeste](https://github.com/yannick-fontan-1981/sra-playground/blob/8ba33093ab9a5df17b87dfc1e78ff1cf37d76a65/docs/diagnostics/sic-clarity-integration/sources.json) réserve le viewer autonome à la branche de revue.

## Ce qui est déjà admis

La [campagne commune](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590) porte sur `fb3ba5155ed0f95a2fd41c57be6899fd77dc68c5`. D’après le bilan de la PR et les audits du lot, les quinze premiers jeux ont **1 143 blancs sur main pour 1 196 dans le lot**. Les écarts de couverture concernent KLOT (19 Why), GORI (4 Why et 19 Check), CD82 (5 Why) et DC22 (6 Observed). Reprendre ces 53 écarts sur leurs preuves propres. Les six autres jeux ont **zéro blanc sur les commandes** dans ce bilan.

Le reset de SS04 est compté séparément. Ses trois champs sont déjà admis sur F dans [les comparaisons des récupérations](https://github.com/yannick-fontan-1981/sra-playground/blob/8ba33093ab9a5df17b87dfc1e78ff1cf37d76a65/docs/diagnostics/sic-choice-rationale-109/recovery-f-editorial-comparisons.json). Les verdicts de 07 nécessitent leur contrôle indépendant. A130, reset rattaché à A130 et A131 occupent les rangs 130, 131 et 132. Ne pas additionner deux fois le reset.

## Prochain gel commun

1. Partir de la nouvelle tête commune. Sous `src/sic/`, reporter ensemble `branch-alignment.ts`, `choice-motion-rationales.ts`, `observed-exchange.ts`, `choice-transport-rationales.ts` et les trois nouveaux producteurs `choice-{branch-alignment,pull-circuit,bound-exchange}-rationale.ts`. À la reprise, les quatre fichiers existants de 07 avaient les mêmes blobs sur main et sur l’ancêtre. Les trois producteurs de 08 (`choice-seated-contact-rationale.ts`, `choice-prefix-quota-rationale.ts`, `choice-connected-material-rationale.ts`) étaient déjà identiques sur les deux têtes. Préserver `resolution-explanation-migration.ts` de main et ses signatures.
2. Dans `scripts/sic-exact-field-catalogue.mjs`, ajouter les sources de revue 07 et 08 au lecteur du lot 1. **Séparer les récupérations avant tout appel à `put`**, même avec verdict orange. La clé des commandes omet le type d’opération et `put` efface l’entrée antérieure avant d’évaluer le verdict. Utiliser `operationKey` pour les distinguer et garder le circuit des récupérations de `scripts/verify-sic-integration-retained.mjs`. Tester qu’aucun verdict du reset ne remplace ni ne retire un champ d’A130.
3. Comparer chaque proposition à la nouvelle capture native avec `scripts/build-sic-exact-field-reviews.mjs`. Contrôler les deux phrases, le critère, la forme de la clause, le choix et les preuves disponibles à cet instant. Pour Observed, exiger le retour immédiat. Toute différence demande une nouvelle revue. Pour 07, les producteurs absents du gel commun imposent de nouveaux reçus sur la source intégrée. Pour 08, vérifier d’abord la concordance des reçus existants. Ne copier aucune admission directement dans `src/sic/exact-field-reviews.json`.
4. Exécuter les tests `tests/sic-choice-{branch-alignment,pull-circuit,bound-exchange}-rationale.test.ts`, `tests/sic-choice-lot1-contact-quota-encounter.test.ts`, `tests/sic-clarity-lot-1-recovery.test.mjs`, `tests/sic-exact-field-{catalogue,reviews}.test.mjs` et `npm run test:sic-continuity`. Pour une campagne complète, utiliser GitHub Actions. Reconstruire la projection commune et vérifier le résumé avec `scripts/verify-sic-joint-viewer.mjs` en ajoutant les six jeux aux cas du contrôle. La lecture dans le viewer du lot ne qualifie pas ce rendu.


## Ce que le lot apporte après le gel

Le [bilan des 21 jeux](../sic-clarity-lot-1/BILAN-21.md) et les [empreintes par reçu](../sic-clarity-lot-1/bilan-21.json) identifient **771 propositions sur des commandes** pour les six derniers jeux, dont 226 Why et 545 Check. Il faut ajouter séparément les trois champs du reset. La version du viewer est `f0ab69c02c49aa1090e1de64f50a50843a40bb27`. La comparaison des deux modes conserve les coordonnées originales et une indication de conversion sur les actions concernées de SS04 et TU93. Ne pas supprimer ce repère si les textes gardent des bases différentes.

| Référence | Contrôle à conserver à l’intégration |
| --- | --- |
| [SP80](../sic-clarity-lot-1/reviews-9cd99f85/SP80-review-9cd99f85.md) | Séparer la translation du masque et la propagation du flux. Relire [les propositions de retour](lot-1-observed/README.md) sur la source d’intégration. |
| [SS03](../sic-clarity-lot-1/reviews-9cd99f85/SS03-review-9cd99f85.md) | Décrire l’occupation, la libération et les changements de passage à partir de la dernière image de chaque retour. À A483 garder [deux déplacements distincts](lot-1-observed/SS03.md). |
| [SS04](../sic-clarity-lot-1/reviews-9cd99f85/SS04-review-9cd99f85.md) | Distinguer [une perte officielle et une arrivée](lot-1-observed/SS04.md). Ne lier le contrôle au nouvel appui qu’après le retour d’A364. |
| [SWCH](../sic-clarity-lot-1/reviews-7deb0a6a/SWCH-review-7deb0a6a.md) | Une différence de trois pixels est compatible avec un déplacement ou une immobilité. Comparer [les masques sur la case quittée et la case visée](lot-1-observed/SWCH.md). Ne pas attribuer à A160 la découverte d’A168. |
| [THER](../sic-clarity-lot-1/reviews-7deb0a6a/THER-review-7deb0a6a.md) | Relire indépendamment longueurs et marques. [Lecteur de retour proposé](lot-1-observed/THER.md), avec contre-exemples. |
| [TU93](../sic-clarity-lot-1/reviews-7deb0a6a/TU93-review-7deb0a6a.md) | Garder la simultanéité et l’incertitude des positions masquées. L’ordre des points est ligne puis colonne en interne et colonne puis ligne dans le texte. [Lecture des 28 retours](lot-1-observed/TU93.md). |

Les propositions de composition hors moteur ne sont pas les candidats natifs qui ont été lus. Elles exigent leurs propres preuves avant toute admission. Chaque test de mesure conserve les témoins négatifs. Si une correction est raccordée, exécuter la continuité sur le nouveau SHA et refaire les contrôles ciblés avec les budgets de référence.

## Essai isolé avec la grammaire commune

Le [relevé des deux rendus](lot-1-observed/grammar-8ba33093.json) compare le moteur de langue du lot, objet Git `7a1e737e05ef60f88c4d56e7d05a99256c8df53e`, à celui de `main` sur `8ba33093`, objet `af90d476cff6666b8bff6f1338cbbafe87acfa25`. Il conserve les clauses, la palette et les preuves des deux sources natives. Sur 4 485 champs, 4 217 textes restent identiques, dont les 774 blancs. Les 268 candidats absents le restent. Pour 1 474 résultats, la présentation originale élimine des phrases répétées avant de les réunir. Préserver cette étape.

Les [156 retours et 23 raisons expérimentales](lot-1-observed/COMPARAISONS.md) restent séparés des verdicts directs. Les contrôles d’archives ne mesurent pas l’effet d’un changement des producteurs natifs. Le contrôle de la grammaire ne résout donc ni les écarts des quinze premiers jeux ni l’identification du reset dans le résumé commun.
