# Expérience 01 · Du premier échange à deux niveaux supplémentaires

Le 12 décembre 2026, sur la base moteur 03d5efe2, deux sessions SIC du banc expérimental ont reproduit 128 commandes et retours identiques. Le [comparatif](comparatif.json) contient les empreintes des tickets. Aucun scénario d’auteur, fichier de solution ou état privé du jeu n’est lu par le planificateur.

| Variante depuis L1 | L1 | L2 | L3 |
| --- | ---: | ---: | ---: |
| IV‑07 | 82 | sans crédit à 240 | non atteint |
| IV‑07 et règle BCA de contact | 82 | sans crédit à 240 | non atteint |
| Projection avec une seule commande de passage | 82 | 29 | sans crédit à 240 |
| Projection avec plusieurs relations de maintien et motif distinct | 82 | 29 | 17 |

Au L2, la règle initiale a examiné 112 décisions. À 57 reprises le groupe d’offres était vide. Dans 24 autres cas, il manquait un contact direct en une commande. Dans 31 cas, aucun contact direct ne portait dans ses preuves la référence requise. Le contrôle ne démontre pas qu’une suppression de ce filtre aurait amélioré la décision.

Le nouveau candidat conserve l’induction d’IV‑07 au geste 53 et son crédit en 82 gestes. La première divergence physique apparaît au geste 85. Le candidat compare des états symboliques, valorise l’accès des deux bénéficiaires et propose seulement le début lié à la situation actuelle. Les préfixes de marche sont bornés par les changements d’objet, de sélection, de pression ou d’acteur. Les gardes et l’arbitrage natifs restent en aval.

La relation d’échange a été observée. La poussée de charges contiguës, la transformation en appui, la portée entre acteurs, les correspondances de marques et la distance de précaution autour d’un motif inconnu sont des hypothèses fournies au modèle. Le L3 compare deux modifications groupées. Ces essais ne démontrent ni une induction autonome de toutes les lois, ni l’effet causal de la règle BCA historique, ni un résultat sur le site public. Le contrôle du banc porte sur les positions et l’acteur actif à chaque proposition, avec vérification native des gestes. Une vérification plus fine des effets matériels est à prévoir pour l’intégration.

## Reproduction

Avec Node 24 et le commit d’archive b9c8d95c disponible, exécuter chaque bras dans un processus frais à la racine de cette révision.

```sh
node docs/diagnostics/ss11-iv07-bca/compare.mjs iv07 .sic-iv08
node docs/diagnostics/ss11-iv07-bca/compare.mjs bca .sic-iv08
node docs/diagnostics/ss11-iv07-bca/compare.mjs compare .sic-iv08
node docs/diagnostics/sic-raisonnement-symbolique/run.mjs .sic-iv08/proof.json
node docs/diagnostics/sic-raisonnement-symbolique/compare.mjs .sic-iv08/iv07.json .sic-iv08/bca.json .sic-iv08/proof.json
```

Le troisième bras provisoire est décrit pour l’historique. La commande de reproduction teste le candidat à plusieurs relations et les deux bras historiques.
