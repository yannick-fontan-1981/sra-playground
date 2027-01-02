# U907a · Mesurer si une enquête supplémentaire change la décision suivante

[Origine U905](U905-resultats.md) · [Matrice des interventions](../../scripts/unified/relational/aftermath-controls.mjs) · [Questions futures](../../scripts/unified/relational/aftermath-examples.mjs) · [Reprise](../../scripts/unified/relational/aftermath-transfer.mjs)

## Attribution attendue

En U905, l’interprétation apprise des consommations a changé la sélection de l’expérience. Désactiver la valorisation des distinctions à maintenir a pourtant conservé toute la performance immédiate pour 1 968 mesures de moins. Deux explications sont possibles. Les mesures supplémentaires ne servent à rien, ou bien une distinction sans usage immédiat peut changer la réponse suivante. Le service visé par U906 sur les déplacements motive la question de la libération précoce. Aucune donnée de ce départ n’est nécessaire ici.

Les conditions sont déjà exposées. Reprendre les huit problèmes, les 96 installations, les seize effets et le graphe exact d’U905a. Les données de l’examinateur restent hors du lecteur. Les sept demandes suivantes ont été vérifiées avec toutes les explications initiales et avec la loi réelle séparément avant le gel, pour garantir que l’expérience permet une différence ou une abstention interprétable.

## Première étape

Croiser à calcul de lecture égal l’application de la formule apprise et la valorisation du droit de départager les hypothèses.

| Formule | Valorisation | Bras |
| --- | --- | --- |
| Ignorée | Désactivée | `neither` |
| Utilisée | Désactivée | `informed` |
| Ignorée | Active | `protected` |
| Utilisée | Active | `both` |

La formule est reconstruite après redémarrage comme en U905. Dans les quatre cas, la lecture des droits est payée. Dans les bras sans valorisation le résultat de l’évaluation des comparaisons n’influe pas sur le prix. Vérifier les décisions des trois conditions déjà mesurées contre leur empreinte U905. Calculer l’interaction sur les scores du jour et sur les réponses futures, en conservant les pertes individuelles.

Contrôler également l’arrêt dès l’accord, le seul risque immédiat, le classement par taille de la mesure et le nombre de droits consommés. Mesurer les choix modifiés, les coûts, les gestes, l’information acquise et les régressions de chaque comparaison. Une réponse correcte de plus après une mesure supplémentaire est à séparer du cas où l’agent réordonne une même dépense.

## Après redémarrage

Ne conserver de cette première étape que les lois compatibles retrouvées dans le domaine de départ, réencodées sans provenance. Les formules de consommation n’atteignent plus le lecteur chargé de la seconde demande. Comparer à l’oubli de toutes les observations et à la mémoire arrêtée après la première mesure. Ce ne sont pas des mémoires partagées entre deux parties natives.

Les sept demandes incluent les deux reprises d’U903 et cinq variantes de l’examinateur. Un relais en deux étapes autorisé, le dernier lien inversé, une continuité par chevauchement, une interruption et une allocation qui peut se passer du service. Le choix de ces demandes est fourni. Le lecteur du premier épisode ne reçoit aucune information sur la question qui suivra. Pour chaque demande, il y a une réponse non ambiguë sous la vraie loi. Les différences de performance sont des écarts entre projections compatibles, décisions non justifiées et abstentions.

Le lecteur de reprise est une fonction des seules lois et de la nouvelle question, sans état entre les appels. Dédupliquer les messages octet pour octet dans chaque bras en conservant l’empreinte de leur index. Réexécuter aussi les huit demandes de la première installation pour chaque loi, avec toutes leurs suites, sans cache dans un autre processus. Rapporter séparément le nombre de demandes pondérées et celui des calculs réels. Tous les essais sont synthétiques en C, sans nouvelle ouverture, sans accès à D ou aux confirmations et sans changement de plafond.

## Reproduction

```sh
node --test --test-concurrency=1 tests/unified/consequence-classes.test.mjs tests/unified/remaining-evidence.test.mjs tests/unified/facility-report.test.mjs tests/unified/aftermath.test.mjs
node --max-old-space-size=4096 scripts/unified/relational/aftermath-controls.mjs ../u-lab/U907-controls.json.gz
node --max-old-space-size=4096 scripts/unified/relational/aftermath-transfer.mjs ../u-lab/U907-transfer.json.gz ../u-lab/U907-controls.json.gz
```

Lancer depuis cette révision avec des chemins de sortie neufs. Les quatre premiers bras et les contrôles partagent le même calcul, les mêmes budgets et la même représentation publique.
