# IV-01 · Quand deux attentes reçoivent des réponses différentes

Protocole du 11 décembre 2026, déposé avant le premier essai avec intervention. L'épisode de développement est connu. [Source SIC](https://github.com/yannick-fontan-1981/sra-playground/tree/e2b163365c6dbd3c8e41c51d9d56ef4502ce8864) et [observations de livraison](https://github.com/yannick-fontan-1981/sra-playground/blob/e25949f24133052bc1c7e2c659191b28da39748e/docs/diagnostics/sic-bca-experiment/LIVRAISON.md). Le test indépendant de provenance prévu par BCA reste réservé.

## Question

Le résumé de Prismes porte deux attentes à A17. Les lecteurs vont-ils se séparer ? La source visée va-t-elle fournir une mesure identifiable ? La première se vérifie, la seconde est démentie. Dans [learn](../../../src/sic/measure-and-match.ts#L80-L102), une mesure contredite peut effacer la préférence de séparation alors que le retour visuel vient de l'étayer. La perte en mémoire est établie dans la livraison. Son effet sur les gestes reste à mesurer.

## Hypothèse et seule intervention autorisée dans ce banc

CR01 décompose un essai en deux propositions. Avant l'action, enregistrer l'objectif de mesure et la préférence de séparation effectivement invoquée, avec leur justification et leurs preuves. Après l'action, sur deux vues stables du même niveau, vérifier indépendamment la mesure et le passage de deux lecteurs reliés à une source commune à deux lecteurs reliés à deux sources distinctes. Les identités des lecteurs et des sources doivent être conservées. Vérifier la signature rappelée.

Si la mesure est contredite **et** la séparation établie, proposer de retenir le rôle de séparation avec les nouvelles références avant et après. Aucune valeur ne peut provenir de cette séparation. Ne créer aucune préférence en l'absence du rappel préalable dans ce premier essai. Pas d'intervention si le retour est illisible, si le champ est ambigu, si la demande de réponse est ouverte ou si le niveau change. En cas de nouvelle contradiction sur la séparation elle-même, laisser le mécanisme ordinaire réviser le rôle. La réutilisation exige le contexte et les contrôles existants de la famille.

Hypothèse testée sur des observations déjà connues. La mémoire devrait diverger à A17 et la première opportunité plausible de modifier le geste est le début du niveau suivant, quand les commandes visent de nouveau la même source. La préférence peut rester inutilisée, ne rien changer ou nuire. Aucun bénéfice présumé.

## Comparaison reproductible

Employer le backend réel depuis L1, une mémoire neuve par variante et les plafonds de la référence. Laisser la famille de mesure proposer ses propres gestes. Observer exclusivement les images et commandes publiques pour décider. Réserver les reçus, numéros de gestes et noms du jeu au contrôle. Aucune modification des fichiers de production. Arrêter au premier refus, au plafond, à la fin du jeu ou à une erreur de preuve. Comparer dans cet ordre.

1. **Référence**. Famille actuelle. Retrouver les 29 tickets du [reçu d'origine](../sic-bca-experiment/preuves/all.json) et leurs observations avant d'attribuer une différence.
2. **Observation**. Produire les questions et révisions sans les appliquer. Exiger les mêmes commandes, faits, observations et textes de base.
3. **Intervention**. Appliquer seulement la révision CR01 dans une copie isolée de l'état. Relever toute modification de mémoire, le premier rappel effectivement consommé, la première proposition différente à image commune et les coûts par niveau. Séparer ces quatre constats.
4. **Retrait ciblé**. Supprimer la preuve de séparation pour le contrôleur seul. La politique doit revenir à la référence. Couper aussi la sortie en anglais lors d'un passage actif pour vérifier que le calcul symbolique reste identique.

Inspecter séparément les exemples de répétition et de provenance. Un simple fait stocké ne prouve pas une réutilisation. Exiger une référence effectivement citée ou l'effet d'un retrait ciblé. Tester aussi les cas ambigus, les preuves absentes, l'inversion de la chronologie et le risque de confusion entre deux sources.

## Portée du verdict

Cette comparaison porte sur une famille isolée et le jeu de développement. Les autres stratégies, les contrôles du moteur complet et le navigateur ne sont pas rejoués par ce banc. Une économie locale ne qualifie ni le transfert ni la livraison. Avant tout changement commun, il faudra refaire la comparaison avec arbitrage natif, vérifier deux transferts distincts et leurs cas négatifs, la continuité, les régressions et le résumé ordinaire dans Chromium. Conserver le résultat même s'il est nul ou défavorable.
