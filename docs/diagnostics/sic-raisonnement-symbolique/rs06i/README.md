# RS-06I · Un effet inexpliqué suffit-il à abandonner une stratégie ?

[Protocole](PROTOCOLE.md) · [Pilote isolé](pilot.mjs) · [Contrôle des interventions](verify.mjs) · [Mesures](results.json)

Sur le banc à deux stratégies de LP85, une première commande change deux places. Aucun modèle ne décrit ce mouvement. Trois autres commandes ont chacune un modèle compatible. Le moteur de G gardait ces modèles en mémoire mais retirait la priorité à toute la stratégie. Le pilote conserve la priorité pour les essais restants et n’utilise jamais la commande inexpliquée pour calculer une route. Une contradiction d’une prédiction continue de retirer la priorité.

## Comparaison sur le même ordre d’essai

| Vue L7–L8 | Retrait global de G | Révision locale | Maintien même après contradiction |
|---|---|---|---|
| Miroir | Un crédit en 9 gestes, arrêt au geste 63 | Deux crédits en 9 puis 24 gestes | Pas de prédiction contredite sur cette branche |
| Décalée | Deux crédits en 13 puis 12 gestes | Identique | Identique |

Les treize premiers gestes et les observations des quatre premiers essais de L8 sont identiques sur le miroir. Au geste 14, le retrait global fait essayer (38, 6) sans effet. Le maintien fait essayer (14, 29), avec 25 pixels modifiés. Le parcours local évite les 46 gestes sans effet et confirme ensuite 16 prédictions avant le crédit. Le maintien systématique n’a pas été rejoué sur cette branche. Il resterait admissible jusqu’à la fin.

Dans l’autre vue, une vraie prédiction échoue au geste 18. La priorité change entre les deux traitements. L’arbitre ne rencontre plus d’exploration concurrente qui en dépende. Les 25 commandes restent identiques. La nécessité du retrait sur contradiction reste à établir.

## Décision

**Conserver H dans le moteur.** Avec le nouvel ordre spatial, H termine déjà les deux vues en 20 gestes chacune. I montre l’intérêt de poursuivre après une observation inexpliquée dans une situation contrôlée. Ni gain supplémentaire sur H ni avantage sur la persistance aveugle ne sont démontrés. Ce pilote ne fournit aucune nouvelle résolution depuis L1. Les compteurs du pilote incluent les commandes essayées sans modèle. Une intégration devrait distinguer ces observations des preuves positives et vérifier l’indépendance des sources.

Le banc rétablit l’ordre de G dans H. Ses explications spatiales ne sont donc pas évaluables. Utiliser Node 24 sur le code H. Les appels à `pilot.mjs <dossier>/local.json local` et `pilot.mjs <dossier>/blind.json blind` consomment les mêmes budgets. Le script `verify.mjs <dossier des mesures H> <dossier des mesures I>` réutilise les mesures de référence et compare les préfixes, les commandes et les crédits.
