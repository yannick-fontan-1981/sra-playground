# Les 29 décisions de la session réussie

Lecture du [reçu natif](preuves/all.json). Les colonnes jusqu’au geste sont extraites de la prévision capturée avant la commande. La dernière colonne décrit le retour. Les repères G et D sont les côtés gauche et droit de cette interface. Les lettres a, b, c, d désignent des motifs de pixels distincts, numérotés ici par ordre d’apparition. Elles ne sont pas transmises à SIC.

Pour une lecture, 1 signifie que la commande vise une source encore inconnue. Pour une réponse, 1 signifie que son symbole correspond au fait enregistré. Le tiret signale une commande déjà écartée dans le contexte. En cas d’égalité, le rôle rappelé peut passer en premier. Le rappel indique la mesure antérieure qui a séparé les deux liaisons. Plusieurs valeurs identiques restent distinguées par leur provenance.

## Niveau 1

| Geste | Faits acquis | Rappel | Lecteur ou réponse G | Lecteur ou réponse D | Décision | Retour |
| --- | --- | --- | --- | --- | --- | --- |
| A1 | — | — | vers G · 1 | vers G · 1 | Lire G | G=a |
| A2 | G=a (A1) | — | vers G · 0 | vers D · 1 | Lire D | D=b |
| A3 | G=a (A1), D=b (A2) | — | réponse pour G · 0 | réponse pour G · 1 | Répondre D | Nouvelle demande |
| A4 | G=a (A1), D=b (A2) | — | réponse pour D · 1 | réponse pour D · 0 | Répondre G | Crédit L1 |

## Niveau 2

| Geste | Faits acquis | Rappel | Lecteur ou réponse G | Lecteur ou réponse D | Décision | Retour |
| --- | --- | --- | --- | --- | --- | --- |
| A5 | — | A1 | vers D · 1 | vers D · 1 | Lire G | D=a |
| A6 | D=a (A5) | — | vers G · 1 | vers D · 0 | Lire G | G=b |
| A7 | D=a (A5), G=b (A6) | — | réponse pour G · 1 | réponse pour G · 0 | Répondre G | Nouvelle demande |
| A8 | D=a (A5), G=b (A6) | — | réponse pour D · 0 | réponse pour D · 1 | Répondre D | Crédit L2 |

## Niveau 3

| Geste | Faits acquis | Rappel | Lecteur ou réponse G | Lecteur ou réponse D | Décision | Retour |
| --- | --- | --- | --- | --- | --- | --- |
| A9 | — | A5 | vers D · 1 | vers D · 1 | Lire D | D=a |
| A10 | D=a (A9) | — | vers D · 0 | vers G · 1 | Lire D | G=a |
| A11 | D=a (A9), G=a (A10) | — | réponse pour G · 0 | réponse pour G · 1 | Répondre D | Nouvelle demande |
| A12 | D=a (A9), G=a (A10) | — | réponse pour D · 0 | réponse pour D · 1 | Répondre D | Crédit L3 |

## Niveau 4

| Geste | Faits acquis | Rappel | Lecteur ou réponse G | Lecteur ou réponse D | Décision | Retour |
| --- | --- | --- | --- | --- | --- | --- |
| A13 | — | A9 | vers G · 1 | vers G · 1 | Lire D | G=c |
| A14 | G=c (A13) | — | vers D · 1 | vers G · 0 | Lire G | D=d |
| A15 | G=c (A13), D=d (A14) | — | réponse pour G · 0 | réponse pour G · 1 | Répondre D | Nouvelle demande |
| A16 | G=c (A13), D=d (A14) | — | réponse pour D · 1 | réponse pour D · 0 | Répondre G | Crédit L4 |

## Niveau 5

| Geste | Faits acquis | Rappel | Lecteur ou réponse G | Lecteur ou réponse D | Décision | Retour |
| --- | --- | --- | --- | --- | --- | --- |
| A17 | — | A13 | vers G · 1 | vers G · 1 | Lire G | Mesure contredite |
| A18 | — | — | vers G · 1 | vers D · 1 | Lire G | Mesure contredite |
| A19 | — | — | — | vers D · 1 | Lire D | D=d |
| A20 | D=d (A19) | — | vers G · 1 | vers G · 1 | Lire G | Mesure contredite |
| A21 | D=d (A19) | — | — | vers G · 1 | Lire D | G=d |
| A22 | D=d (A19), G=d (A21) | — | réponse pour G · 1 | réponse pour G · 0 | Répondre G | Nouvelle demande |
| A23 | D=d (A19), G=d (A21) | — | réponse pour D · 1 | réponse pour D · 0 | Répondre G | Crédit L5 |

## Niveau 6

| Geste | Faits acquis | Rappel | Lecteur ou réponse G | Lecteur ou réponse D | Décision | Retour |
| --- | --- | --- | --- | --- | --- | --- |
| A24 | — | — | vers D · 1 | vers D · 1 | Lire G | Mesure contredite |
| A25 | — | — | — | vers D · 1 | Lire D | Mesure contredite |
| A26 | — | — | vers G · 1 | vers D · 1 | Lire G | G=c |
| A27 | G=c (A26) | — | vers D · 1 | vers D · 1 | Lire G | D=c |
| A28 | G=c (A26), D=c (A27) | — | réponse pour G · 0 | réponse pour G · 1 | Répondre D | Nouvelle demande |
| A29 | G=c (A26), D=c (A27) | — | réponse pour D · 0 | réponse pour D · 1 | Répondre D | Crédit L6 |

Comparer A2 et A6 pour la nouvelle liaison, A11 et A12 pour les valeurs égales, A19 à A21 pour la conservation d’un fait après un échec. [Résultats des retraits](BILAN.md) · [Reproduire cette page](journal.mjs).
