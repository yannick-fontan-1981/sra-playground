# RS-09C · Peut-on agir sur une exigence commune sans lever toute l’ambiguïté ?

## Gel du témoin

Révision de référence `5cfd525f1f8308740318e88231c44ed95cc8625e`. Avant les essais, lecture des écrans initiaux de LOGI, MIND, SWCH, SMLP, CATR, RLAI et RSRV. Les jeux appartiennent au catalogue déjà étudié. On connaît les mécanismes des lecteurs. Il s’agit d’un transfert entre familles sur une version figée, sans prétention à un test à l’aveugle sur des jeux totalement inédits.

- **LOGI**. Plusieurs commandes encadrées reliées à des sorties par des jonctions visibles. Une même commande peut servir plusieurs sorties. Vérifier si les exigences de celles-ci se rencontrent sur une même affectation et si un réglage est commun à toutes les affectations possibles.
- **MIND**. Deux lignes de cases alignées et plusieurs symboles disponibles. Vérifier si les retours de plusieurs essais contraignent le même rang. Distinguer un symbole obligatoire pour toutes les solutions d’un choix préféré parce qu’il apporte de l’information.
- **SS15 L8**. Témoin de développement, réutiliser la trace de [RS-09B](../rs09b/README.md). Au geste 20, quatre modèles compatibles partagent un appui. Il faut aussi trouver une affectation qui fonctionne sous les quatre modèles. Prévoir l’arrêt de la proposition si la relation commune ne peut plus être établie.

Les deux premiers écrans montrent des variables partagées ou alignées et des commandes discrètes. Les autres écrans ne servent pas à remplacer un échec a posteriori. Examiner tous les niveaux depuis L1, y compris ceux sans relation exploitable.

## Prédictions

1. Les lecteurs historiques peuvent réussir avec leurs calculs propres. L’opération de traversée de RS-09B, encore tributaire des rôles de transport, devrait rester inactive sur les deux jeux. Un crédit sans appel du mécanisme ne vaut pas transfert de ce mécanisme.
2. Au moins une décision sur les deux parcours devrait présenter plusieurs solutions compatibles et une valeur imposée. Une comparaison de probabilités ou une unanimité sur une commande admissible ne suffisent pas à établir cette nécessité.
3. Si une hypothèse devient incompatible, il faut pouvoir en montrer le motif et conserver les autres. Si deux objectifs possibles séparément réclament des états incompatibles du même objet, refuser le plan conjoint. En cas de recherche interrompue, suspendre le verdict.

## Critères

Une session native SIC actif par jeu et version de comportement, un travailleur, L1 en continu et [plafonds par niveau](../rs05b/reference.json). Enregistrer commandes, tickets, observations et contrôles. Réutiliser les résultats déjà disponibles si les entrées et le moteur correspondent. Comparer à connaissances et budget égaux les propositions du mécanisme figé, le calcul direct et le calcul partagé. Isoler les retraits de contrainte ou de preuve et distinguer disparition de proposition, changement de commande après arbitrage et perte de crédit.

La parité suffit à retirer le calcul privé correspondant. Tolérer un coût d’exploration uniquement si le retour supplémentaire identifie un fait utile. Examiner la première divergence. Avant d’étendre P18, vérifier deux usages distincts sur un état commun, deux transformations, une ambiguïté, un conflit et une limite de recherche. Distinguer les résultats initiaux des adaptations ultérieures. Les conclusions resteront locales aux familles éprouvées.
