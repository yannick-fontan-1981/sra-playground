# U801 · Après un refus, que faut-il retirer ?

[Résultats initiaux](U800-resultats.md) · [Décisions rejouées](evidence/U801-revision.json.gz) · [Révision logique](../../src/gsa/knowledge/common/reopen-condition.mjs) · [Épreuve](../../scripts/unified/continuity-revision.mjs) · [Possibilité de reprise](../../scripts/unified/continuity-recourse.mjs)

**Sur les inversions déjà exposées, 58 réussites sur 128 au lieu de 54.** Deux gagnées par une simple suspension, deux autres en consultant les restrictions apprises pour les autres contextes. Aucun changement de trajectoire sur les 640 bases régulières, toujours 378 réussites et 10 738 commandes. Un travail de développement en C, sans nouveau tirage ni lecture native.

## Décision après mesure

La restriction apprise est traitée comme une hypothèse. Une utilisation refusée alors que la restriction est satisfaite réfute sa suffisance. Elle ne prouve pas que cette restriction n’est jamais nécessaire. L’absence de mesure ne peut servir de démenti. La révision locale écarte les relations démenties dans l’épisode, conserve les conditions compatibles et cherche une trajectoire que le plus de relations encore possibles accepteraient. En cas d'égalité le chemin le plus court est conservé. L’hypothèse de substitution est expérimentale. Aucune expérience locale ne remplace définitivement les preuves de la source.

Sur `3/t.1`, première présentation, le titulaire initial revient avant le dixième geste. L’utilisation est refusée. Deux relations issues d’une autre comparaison des signes expliquent l'échec. Toutes les deux exigent le départ de l'initial. L'une prévoit un relais avec recouvrement, l'autre une coexistence à un instant. La recherche construit un trajet qui satisfait les deux conditions. Après la réinitialisation, la commande 13 devient le premier choix différent au rang global 13, au lieu du bouton 5. Le témoin qui calcule et ignore ce trajet perd. Les deux calculs comptent alors 339 développements et 5 035 arêtes. On établit l’utilité du trajet commun, sans identifier de manière unique la vraie condition.

## Comparaison à mémoire initiale identique

Les huit vues gagnées se répartissent entre `1/t.2`, `2/t.11`, `3/t.1` et `3/t.29`. À la différence du classement de U800, les variations portent sur la reprise après un retour. Chaque premier essai est contrôlé. Les gardes ont pu être ignorées pour rechercher des explications concurrentes seulement après démenti de la suffisance. La réinitialisation reste payée. Il y a 28 resets dans chaque bras sur les inversions.

| Après retour | Bases /128 | Vues /256 | Vues modifiées | Gestes | Développements | Transitions |
|---|---:|---:|---:|---:|---:|---:|
| M3 inchangé | 54 | 108 | 0 | 2 610 | 76 247 | 1 286 231 |
| Suspension et recherche froide | 56 | 112 | 7 | 2 596 | 76 271 | 1 286 531 |
| Autres restrictions apprises | 58 | 116 | 9 | 2 598 | 80 107 | 1 348 076 |
| Même calcul sans effet sur la décision | 54 | 108 | 0 | 2 610 | 80 343 | 1 350 906 |
| Nouvelles distinctions unitaires | 56 | 112 | 16 | 2 618 | 80 321 | 1 350 853 |
| Restrictions puis distinctions | 58 | 116 | 16 | 2 614 | 80 111 | 1 348 423 |

Les deux gains de la suspension sont `1/t.2` et `2/t.11`. Les distinctions supplémentaires seules gagnent `1/t.2` et `3/t.1`. La combinaison n’apporte aucun cas exclusif face aux autres restrictions. Sur la base de la suspension, l'interaction vaut zéro. Le calcul direct des propriétés avec la même révision redonne toutes les actions. Aucun avantage propre au registre n'est établi.

Sur les 1 536 épisodes d'un bras, les médianes sont de 0,65, 0,65 et 0,52 ms pour le témoin, la révision par les autres restrictions et son calcul direct. Maximums de 7,73, 8,72 et 7,08 ms. Le p95 du temps cumulé des appels passe de 2,68 à 2,88 ms avec les autres restrictions, ou 2,67 ms avec le calcul direct. CPU d'usage respectif de 2 844, 3 124 et 2 719 ms. Maximum de 22 branches, aucune coupure. Les 36 processus ont rejoué 120 110 commandes, dont les témoins.

## Où intervient la limite ?

L'examinateur indépendant conserve chaque première tentative, puis cherche avec accès à la vraie loi, sans transmettre le résultat au lecteur. Il reconstitue deux possibilités, corriger l'état courant avec l'historique déjà produit et reprendre après un reset décompté. Chaque suffixe annoncé possible est vérifié par rejeu.

| Contrainte sur les 85 inversions réalisables | Réussites maximales avec ce premier essai |
|---|---:|
| Premier essai seul | 54 |
| Reprise depuis l'ouverture | 59 |
| Correction depuis la situation atteinte | 56 |
| Choix entre les deux | 61 |

Trois possibilités manquent encore à la politique expérimentale. Sur `1/t.23`, le refus était prévu. La relation de départ ne permet aucun chemin de réussite, ce qui ne suffit pas à la contredire. Sur `3/t.23` et `3/t.31`, deux commandes à partir des faits déjà acquis suffiraient. Le reset a un coût prohibitif. Pour les 24 autres, le premier parcours compromet définitivement la résolution dans le budget. Il faudra tester la préservation d'une possibilité de correction **avant** ce parcours. Le premier contrôle à effectuer est la reprise locale contre le retour systématique à l'ouverture, à calcul égal.

```sh
node --test tests/unified/common-reopen-condition.test.mjs tests/unified/common-continuity-process.test.mjs tests/unified/common-service-interval.test.mjs tests/unified/common-service-network.test.mjs tests/unified/common-temporal-induction.test.mjs tests/unified/common-continuity-verdict.test.mjs
node scripts/unified/continuity-proof.mjs
node scripts/unified/continuity-revision.mjs
node scripts/unified/continuity-recourse.mjs
```

24 tests, preuves antérieures U799 reproduites et archivage U800 intact. Aucune modification du pilote par défaut.
