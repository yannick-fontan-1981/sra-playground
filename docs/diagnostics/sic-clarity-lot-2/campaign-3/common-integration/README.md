# Rapprochement commun du lot 2

Les [modules de production](sources.json) ont été comparés à la tête du lot après sa deuxième campagne, `b185feea`. Les autres lots peuvent modifier les mêmes composants. Leur rapprochement doit conserver toutes les branches de lecture compatibles et tester séparément chaque retour nouveau.

## Points de contact

| Composant | Faits à conserver | Cas qui doivent rester distingués |
|---|---|---|
| `reasoning-english.ts` | Accord du sujet, articles, listes, couleurs, origine, direction et destination | Un récepteur ou plusieurs, une case déjà occupée, une action au conditionnel |
| `resolution-reasoning.ts` | Portée du fait établi par chaque producteur et sélection du retour spécialisé | Un choix ne peut pas hériter de la preuve issue de sa propre exécution |
| `completion-evidence.ts`, `linked-finish.ts`, `indicator-finding.ts`, `route-observation.ts` | Première coupure de scène, image stable, cible mesurée et progression officielle | Un niveau réussi ne prouve ni le dernier centre ni le passage du signal sur tous les tronçons |
| `choice-actor-obligations.ts`, `observed-relay-pose.ts`, `reception-obligations.ts` | Identité sélectionnée, commande immédiate, partenaire, appui et pose de retour | Déplacer le curseur, préparer la traction, déplacer effectivement la pièce et conserver l’appui |
| `aligned-fall.ts`, `physical-results.ts`, `transport-physical-return.ts` | Deux repères d’image, présence des silhouettes, objets et points de dépôt | La vue se déplace, le terrain se transforme, l’acteur reste en place ou une autre patrouille arrive |
| `choice-input-rationale.ts`, `probe-findings.ts` | Ordre des essais réellement employés, effet exploré, portée du changement | Reporter un inverse n’établit pas son effet. Un accès ne constitue pas une croissance |

## Procédure de vérification

1. Repartir de la référence d’intégration commune. Réconcilier les fabricants de faits et les règles de grammaire par sens. Les numéros des actions, jeux et coordonnées d’essai restent cantonnés au diagnostic et au registre exact.
2. Depuis la racine, exécuter `node --test --test-concurrency=1 docs/diagnostics/sic-clarity-lot-2/campaign-3/common-integration/*.test.mjs` avec Node 24. Le [workflow de vérification](../../../../../.github/workflows/sic-lot2-release.yml) détaille les suites de référence, le contrôle de continuité et les essais dans le navigateur.
3. Pour le lot seul, [compare.mjs](../compare.mjs) relit les [preuves signées](../reviews/README.md) sur les reçus natifs, vérifie commandes, vues, animations, références, textes et registre. Les candidats non signés sont exclus. Le recalcul doit retrouver chaque phrase sans perte. Les anciens reçus restent rattachés à leur source.
4. Pour une source commune modifiée, rejouer les familles touchées depuis L1 et relire séparément les variantes et les preuves. Le fichier d’avis constitue une liste à vérifier. Ne pas remplacer le registre commun par le fichier complet de cette branche. Un certificat concurrent ou un texte différent requiert une nouvelle revue du champ concerné. Les autres lots gardent leurs signatures.
5. Vérifier séparément le maintien de la continuité SIC et le rendu des trois champs, puis conserver les empreintes après rapprochement. Cette campagne locale au lot ne couvre pas les 109 jeux.

## Import des deux campagnes supplémentaires

L’[adaptateur](import-reviews.mjs) est réservé à la prochaine projection commune. Dans le constructeur de projection, transmettre le résultat de `readFieldReviews()` à `withLotTwoCampaigns`. L’adaptateur importe déjà la campagne 2. Laisser les vérifications du constructeur lier les avis à la décision, aux faits disponibles, à l’hérité et au retour. Appeler ensuite `checkLotTwoProjection(catalogue, result)` sur la sortie de `finish()`. Le test unitaire de l’adaptateur et la comparaison des avis du lot ne remplacent pas cette future projection des cinq branches.

Les 385 avis de la campagne 2, 2 381 avis de la campagne 3 et 168 renouvellements de cette campagne représentent 2 876 adresses distinctes après recoupement. Les [1 918 références de retour](returned.json) correspondent aux 1 915 nouveaux Observed et aux trois retours déjà blancs de RECR. Chaque référence combine le niveau de retour, la révision suivante et le préfixe de l’empreinte de l’image retournée. Pour les actions non terminales, la référence correspond aussi à l’observation disponible au choix suivant. Le [test](import.test.mjs) rejette une preuve absente, périmée, permutée ou une collision avec un autre lot.
