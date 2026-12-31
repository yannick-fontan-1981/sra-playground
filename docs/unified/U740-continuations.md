# U740 · Préserver le travail avant d'ouvrir une nouvelle recherche

[Mandat](GSA-unification-modelisation-raisonnement-decision.md) · [Témoin U739](U739-reserve.md) · [Code 7927e81c3](https://github.com/yannick-fontan-1981/sra-playground/commit/7927e81c3be4786c2d31765d0b3b376d935c41c7) · [Preuves](evidence/U740b-continuations.json.gz)

## Décision de clôture des contrôles engagés

Le modèle strict résout 31 des 48 conditions de développement. Le lecteur spécialisé U690e et son contrôle simple en réussissent chacun 32. Aucun n'est retiré. Conserver les trois points de comparaison, avec leurs budgets et leurs droits séparés. Conserver aussi le témoin U739, qui reproduit les premières limites de calcul.

## Quels calculs étaient perdus ?

- R conserve les sous-problèmes résolus à identité de quantités, de places, de lois, de commandes, de refus et de solde. Il vérifie à nouveau chaque projection et son aboutissement avant de réutiliser une réponse positive. L'état disparaît à la frontière de l'épisode. Aucun crédit n'est reporté.
- P réutilise l'équation d'une variation lorsque la prémisse qui détermine celle-ci est inchangée. À chaque utilisation, la quantité immédiatement disponible doit permettre la dépense. Une ressource libérée par l'opération ne peut pas payer son déclenchement.
- C retire une comparaison en double à la racine. Le constructeur publie toutes les alternatives vérifiées. Le comparateur commun reste le seul à décider de la première commande. Les nœuds intérieurs continuent à comparer leurs branches.

| Configuration | Réussites | Gestes |
|---|---:|---:|
| U739 reproduit | 22 | 196 |
| R | 27 | 203 |
| P | 22 | 196 |
| C | 22 | 196 |
| R et P | 27 | 203 |
| R et C | 27 | 203 |
| P et C | 23 | 228 |
| R, P et C | 31 | 240 |

Le suivi apparié retrouve cinq succès imputables à R seul, un demandant P et C, trois demandant les trois à la fois. Interaction d'ordre trois +3. Les neuf changements de trajectoire font gagner neuf épisodes et ne perdent aucun des 22 succès antérieurs. Tous les gestes supplémentaires viennent de parties auparavant interrompues. Aucun relèvement du plafond. Il s'agit d'une coopération de calculs de gestion du budget. Elle ne démontre pas à elle seule une invention de loi.

## Mémoire et témoins

| Bras | 36 historiques | 12 oppositions | Ensemble | Gestes |
|---|---:|---:|---:|---:|
| Modèle, direct et permutation, chacun | 24 | 7 | 31 | 240 |
| Sans mémoire | 13 | 7 | 20 | 176 |
| Mémoire mélangée | 18 | 6 | 24 | 196 |
| Six hypothèses, avec ou sans mémoire | 21 | 5 | 26 | 198 |
| Premier plan et retrait du droit, chacun | 24 | 4 | 28 | 249 |
| Sans préparation partielle | 12 | 0 | 12 | 93 |
| Retrait de la consommation | 0 | 0 | 0 | 0 |
| Spécialiste U690e et règle simple historique, chacun | 28 | 4 | 32 | — |

Ici la mémoire réelle donne onze gains et aucune perte face au même calcul sans mémoire. Avec toutes les hypothèses déjà disponibles, son ajout ne change aucun parcours. Elle sert à rendre disponible une hypothèse utile sans ouvrir tout le domaine. Le protocole ne démontre ni le choix spontané d'un professeur parmi d'autres, ni une valeur intrinsèque du volume de l'atlas. Sur les 36 retraits observés, 19 sont suivis d'un crédit. Les conditions de retrait ne sont pas à elles seules suffisantes pour établir la causalité de ces crédits.

## Limite de la comparaison avec le spécialiste

Les deux colonnes de réussite se recouvrent sur 28 cas. Les trois gains propres au modèle correspondent à trois pertes de sens opposé sur autant de paires publiquement identiques à l'ouverture. La borne publique exclut un cumul de ces gains. Les 35 cas individuellement réalisables ne sont pas tous conjointement décidables. La borne équilibrée vaut 32.

Le dernier écart à la borne est exploitable. Cinq places restent à remplir, trois unités sont disponibles, deux places ont un lien. Sept gestes restent. En cas d'interdiction des places liées, il faut réserver les trois unités aux autres et consacrer quatre gestes aux deux préparations. L'interdiction opposée rend ce même solde insuffisant, même en connaissant cette loi. La comparaison doit donc protéger les solutions restant possibles. L'ancien constructeur garde une bonne suite par loi mais oublie qu'un projet plus lent peut être commun à plusieurs lois. Le premier contact choisi sur une place liée entraîne un refus. Le solde passe à six et l'objectif est devenu inaccessible. Le contrôle de filiation cherchera si le modèle repère lui-même cette perte évitable et sollicite un calcul de protection spécialisé.

## Vérification

C exposé seulement. Les conditions et conventions de U690e restent celles du gel historique. Les montants de travail de U740 se rapportent au moteur commun et ne sont pas imputés au spécialiste. 18 conditions de calcul, 864 épisodes, 3 504 gestes rejoués. 622 projets et 177 choix entre gestes distincts dans le bras modèle. 618 consultations de calculs antérieurs dont des impasses, 1 590 projections de vérification, 12 412 développements, 57 recherches, 466 905 arêtes ou contrôles et 90 sondes. Zéro coupure pour le bras principal, 32 branches au maximum. Temps interne en ms, médiane 4,30, p95 14,84, maximum 31,45. 1,89 s CPU et 359 436 Kio au pic du processus. Les exécutions partagent les modules, les mesures ne tranchent pas un avantage de vitesse.

Node 24.22.1. 18 tests ciblés au gel. Exécution depuis la révision de code puis compilation et contrôle depuis la révision de preuve.

```sh
node --test --test-concurrency=2 tests/unified/common-renewal.test.mjs tests/unified/common-endowment.test.mjs tests/unified/common-strategies.test.mjs tests/unified/common-inquiry.test.mjs
node scripts/unified/renewal-controls.mjs ../u-lab/U740a-c model,direct,permuted,cold,mixed,full,all,first,unlinked,isolated,withdrawn,before,reuse,factor,rank,reusefactor,reuserank,factorrank
node scripts/unified/renewal-verdict.mjs ../u-lab/U740-verdict.json.gz ../u-lab/U740a-c
node scripts/unified/renewal-verdict.mjs
```

Aucun changement du défaut, aucune ouverture de jury et aucune preuve de gain sur un univers indépendant.
