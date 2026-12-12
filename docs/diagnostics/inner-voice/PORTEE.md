# IV-02 · Cet essai pouvait-il réfuter mon hypothèse ?

## Résultat d'IV-01

Le [protocole initial](PROTOCOLE.md) est fixé au [commit 077c49c5](https://github.com/yannick-fontan-1981/sra-playground/commit/077c49c5b170dc1622a7a26cd197d62769b6090e). Les cinq passages isolés depuis L1 atteignent six crédits en 29 gestes, 4 + 4 + 4 + 4 + 7 + 6. La proposition apparaît à A17. Appliquée, elle change la mémoire à ce seul geste. Aucun choix ne change. Sans sa preuve, la trajectoire de référence est restaurée. Sans affichage du dialogue, la trajectoire active demeure. Les contrôles se reproduisent avec `node docs/diagnostics/inner-voice/test.mjs`.

Le retour suivant révise de nouveau la mémoire. À A18 les deux lecteurs **partent déjà de sources distinctes**. Ce geste ne teste donc pas une règle de séparation à partir d'une source commune. À A20 les deux lecteurs repartent ensemble, mais une mesure est déjà connue. L'échec à les séparer contredit la règle large. La famille ne consulte pourtant le rôle initial que lorsqu'aucune mesure n'est connue, comme l'indique [plan](../../../src/sic/measure-and-match.ts#L57-L77).

## Nouvelle hypothèse, déposée avant le deuxième essai

Une proposition doit porter ses conditions d'application jusque dans son contrôle. Conserver la portée initiale de la règle que la famille utilise déjà. La portée fait partie de ce qui a été expliqué avant le geste. Le contrôleur peut empêcher un retrait hors de cette portée. Il conserve explicitement les contre-exemples à la règle plus large.

Comparer deux variantes à IV-01 sur le même backend. Ne protéger que le rôle révisé par CR01. Enlever cette protection si le rôle change, si l'identité est indécidable ou si la séparation est contredite dans sa portée. Ne créer aucun fait de mesure.

1. **Portée large**. Un contre-exemple à une séparation demande deux lecteurs initialement liés à la même source. A18 n'en est pas un. A20 devrait mettre fin à la protection.
2. **Portée de la décision d'origine**. En plus de la liaison commune, le rappel n'est proposé qu'avant toute mesure locale. A20 est un contre-exemple valable pour la règle large. Son résultat reste consigné. Tester séparément la prédiction plus étroite lors du prochain rappel admissible. Le rôle pourrait alors changer le choix en début de L6.

Comparer chaque passage au même écran avant la première divergence. À l'instant où le rôle est effectivement utilisé, restaurer l'état courant dans une famille témoin et retirer uniquement ce rôle. Comparer sa proposition à celle qui sera exécutée, sans transmettre le geste témoin au jeu. Répéter la variante étroite sans la preuve CR01 et sans le rendu du dialogue. Vérifier si les écarts de gestes ou de crédits disparaissent. Réfuter sur données construites toute règle qui maintient la préférence après un véritable échec dans la portée.

Cet essai est exploratoire. A18, A20 et la trajectoire de référence sont connus. La condition « aucune mesure » provient du code de sélection antérieur. La variante étroite pourrait conserver indûment une association devenue fausse. Une victoire ne permettrait pas de la généraliser ni de parler d'apprentissage autonome.
