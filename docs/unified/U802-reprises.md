# U802 · Réparer en place ou recommencer

[Limite mesurée avant l'essai](U801-revision.md) · [Comparateur](../../src/gsa/knowledge/common/continuation-options.mjs) · [Rejeu des décisions](../../scripts/unified/continuity-options.mjs) · [Preuves](evidence/U802-options.json.gz)

**61 des 128 inversions réussissent dans les deux vues**, contre 58 précédemment. Cette valeur atteint le plafond de 61 calculé en U801 lorsqu'on conserve chaque premier essai. 85 étaient accessibles avant cet essai. Sur les 640 bases régulières, 378 réussites conservées et 31 commandes de plus. C est maintenant un terrain de développement exposé. Le calcul de faisabilité de l'examinateur reste extérieur au lecteur.

## Deux mécanismes distincts

Après un refus, la recherche utilise deux états de départ. Depuis l'état actuel, elle garde l'intervalle entier, y compris les observations de rupture. Depuis l'ouverture, elle débite le reset et reconstruit le premier contact. Au retour réel, le modèle vérifie l'état avant de poursuivre. Il élimine les profils déjà refusés. Pour chaque profil restant il conserve le chemin le moins coûteux par point de départ.

Une prévision juste d'échec peut laisser le modèle sans explication du but. Si le modèle courant n’offre aucun projet admissible après une recherche complète, GSA peut essayer une autre hypothèse compatible avec le refus tout en gardant la relation initiale ouverte. Une recherche coupée par le budget ne constitue pas cette preuve. Une prédiction démentie autorise déjà cette enquête par U801.

Chaque bras calcule les options en place et par reset avant de les départager. Les droits changent au dernier choix. Le vérificateur exige les mêmes prévisions avant la première tentative, puis les mêmes résultats de recherche, options et coûts au premier changement de geste. Le bras de référence retrouve les commandes précédentes avec une seule exploration par point de départ. Son coût de recherche peut donc différer de U801.

| Droits sur les inversions | Bases /128 | Vues /256 | Gestes | Corrections locales | Resets | Développements |
|---|---:|---:|---:|---:|---:|---:|
| Révision sur démenti et retour initial | 58 | 116 | 2 598 | 0 | 28 | 73 506 |
| Ajouter la réparation en place | 60 | 120 | 2 576 | 10 | 24 | 74 045 |
| Ajouter l'enquête malgré un refus prévu | 59 | 118 | 2 600 | 0 | 28 | 73 412 |
| Les deux | 61 | 122 | 2 578 | 10 | 24 | 73 951 |
| Choisir seulement la suite la plus courte | 58 | 117 | 2 586 | 15 | 24 | 74 854 |
| Recalcul direct des prédicats avec les deux droits | 61 | 122 | 2 578 | 10 | 24 | 73 951 |
| Autoriser uniquement la correction en place | 56 | 112 | 2 340 | 14 | 0 | 74 289 |

Interaction nulle. Les gains sont complémentaires et indépendants sur cette mesure. Aucun cas ne requiert simultanément les deux ajouts. Le témoin du chemin le plus court gagne les deux corrections en place et reperd les deux reprises qui exigeaient la sélection de relations compatibles en U801. Supprimer le reset fait perdre quatre reprises et gagne deux corrections.

| Cas et première vue | Observation | Première divergence | Développements et transitions avant l’écart | Résultat |
|---|---|---|---|---|
| 1/t.23 | Le refus au geste 8 était prévu | Au 11, bouton 11 au lieu de 14 | 315 et 5 031 | Une autre restriction mène au crédit en 19, reset compris |
| 3/t.23 | Refus inattendu au geste 8 | Au 9, bouton 10 au lieu d'un arrêt | 41 et 572 | Crédit en 10 sans reset |
| 3/t.31 | Refus inattendu au geste 9 | Au 10, bouton 6 au lieu d'un arrêt | 81 et 1 048 | Crédit en 11 sans reset |

Sur les régulières, 33 présentations changent de parcours, sans écart de réussite. Les commandes passent de 10 738 à 10 769. Les deux droits ouvrent 23 corrections en place et laissent 54 resets. Sur les inversions, douze parcours changent, dont six vues gagnées. Sur les 1 536 présentations, le temps cumulé par épisode dans les appels du lecteur a une médiane de 0,65 ms, un p95 de 2,55 ms et un maximum de 7,14 ms. CPU d'usage 3 016 ms, pic mémoire 92 580 Kio. Le direct retrouve les actions avec 0,53, 2,52 et 7,40 ms, CPU 2 673 ms. Au plus 22 branches. Aucune coupure sur le bras combiné. Sur les deux témoins de réparation seule et de longueur, deux épisodes réguliers épuisent les huit recherches. Le témoin de longueur rencontre également cette limite une fois sur les inversions.

## Étape suivante

Pour les 24 inversions réalisables mais devenues irrécupérables, la décision utile se situe avant le premier refus. Évaluer le nombre d'objectifs qui restent accessibles si l'essai est rejeté, son coût et la capacité d'une trajectoire à satisfaire plusieurs explications. Maintenir le contrôle par le plus court chemin. La première recherche ne peut pas savoir si la loi est inversée. Toute perte sur la convention usuelle doit être publiée. La confirmation exige un nouveau tirage gelé.

27 tests. 28 processus et 92 540 commandes rejouées. L'épreuve ne change pas le moteur par défaut.

```sh
node --test tests/unified/common-continuation-options.test.mjs tests/unified/common-reopen-condition.test.mjs tests/unified/common-continuity-process.test.mjs tests/unified/common-service-interval.test.mjs tests/unified/common-service-network.test.mjs tests/unified/common-temporal-induction.test.mjs tests/unified/common-continuity-verdict.test.mjs
node scripts/unified/continuity-options.mjs
```
