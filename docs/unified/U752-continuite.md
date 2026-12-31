# U752 · Un crédit supplémentaire dans K par coopération de deux mesures

Révision `28acd7f7252f1ebb802ba8753e89db8fe582e14d`, après le [diagnostic de durée](U751-duree.md). Expérience de [filiation F6](GSA-filiation-specialisation-apprentissage-continu.md) dans [K isolé](GSA-unification-modelisation-raisonnement-decision.md). Aucun transfert entre départs. Les situations de développement sont connues. Le gain ne concerne ni le panel masqué ni le pilote intact.

## Mécanisme et premier effet

Les familles de marques, les correspondances entre composants, l'interprétation des signaux d'accès et le principe de conservation de matière sont des procédures fournies. La liaison concrète, le besoin, le détour, les prévisions et le suivi du matériel se construisent depuis les seuls pixels et retours publics. Le rôle du mobile et la marque de destination proviennent des épisodes antérieurs du même départ. La recherche commune demeure seule responsable des suites proposées. Aucune consultation des anciens choix.

1. CAVA, commande globale 22, le passage prévu est absent. L'obligation géométrique du modèle est incompatible avec l'offre actuelle. La composition des marques distingue deux groupes de trois sites et deux autres sites portant des traits des deux groupes. Le modèle envisage un changement réciproque, en concurrence avec une simple interdiction locale, une erreur d'apparence ou un changement spontané.
2. Dans la projection formée à cet instant, le même objet peut provoquer deux changements à quatre puis seize gestes de distance. Le modèle s'engage d'abord sur la seule sortie allumée. Le **premier geste différent** de U749 est le 23, clic en (27, 35) au lieu de (27, 7).
3. Aux gestes 25 et 37, les deux observations à distance concordent avec l'inversion annoncée. À la seconde arrivée, la composante connexe a changé. Les 17 pixels de la partie prévue se retrouvent, dont 16 nouveaux au point d'arrivée, avec disparition des 17 pixels à l'origine. Un pixel supplémentaire suffit à fausser l'identité stricte. La prévision de partie avait été fixée avant le geste.
4. Sans suivi des parties, le lecteur s'abstient après 37 gestes. Avec lui, la commande 38 apporte un crédit. Ce crédit sans image ne peut être utilisé pour confirmer une autre hypothèse matérielle. Au geste 42, aucun des 17 pixels attendus du mobile ne se retrouve au point d'arrivée. Le lecteur s'abstient au tour suivant. Le contrôle refuse donc aussi une attribution sans preuve.

## Résultats depuis chaque ouverture

Les seize conditions des 40 départs ont produit 6 784 commandes rejouées. A, 0/80 en zéro geste pour K. Les crédits ci-dessous viennent de B. Les deux retraits de l'influence conservent le calcul des hypothèses d'accès. Les recherches ultérieures et leurs coûts varient selon les besoins effectivement induits.

| Épreuve | Jeux / 40 | Niveaux / 270 | Gestes | CAVA |
|---|---:|---:|---:|---:|
| Accès sans influence et lecture des parties retirée | 5 | 34 | 435 | 2 |
| Accès seul | 5 | 34 | 434 | 2 |
| Parties seules | 5 | 34 | 435 | 2 |
| Accès et parties | 5 | **35** | 439 | **3** |
| Interdiction locale persistante | 5 | 34 | 426 | 2 |
| Interdiction locale oubliée au pas suivant | 5 | 34 | 424 | 2 |
| Regroupement sans lien causal | 5 | 34 | 423 | 2 |
| Révision sur le retour sans inversion dans la simulation | 5 | 35 | 439 | 3 |
| Présupposition du contraste dès la première image | 5 | 35 | 437 | 3 |
| Sans mise en œuvre des rôles retrouvés | 5 | 34 | 416 | 2 |
| Sans hypothèse d'arrivée dépendante | 5 | 33 | 408 | 1 |
| Direct, catalogue plat, ou permutation et duplication, chacun | 5 | 35 | 439 | 3 |
| Premier choix | 4 | 27 | 313 | 1 |
| Sans sonde de placement | 5 | 35 | 438 | 3 |

Le croisement produit une **interaction de +1 niveau**, sur un seul cas exposé. Les 39 autres trajectoires du modèle complet restent identiques à U749. Le calcul direct reproduit les mêmes décisions et les mêmes révisions après retrait des accès au catalogue. La permutation et la recherche à plat préservent les choix. Aucune supériorité de l'index ni du volume de 900 formes n'en découle.

Le témoin réactif suppose aussi le lien entre marques mais ne retourne pas les accès dans sa simulation. Il obtient exactement les mêmes commandes. Son calcul coûte 3 671 développements et 53 recherches, contre 3 045 et 49 pour le modèle complet. Anticiper les changements économise ici du calcul. La nécessité de cette anticipation pour gagner reste ouverte.

## Coûts et limites

Sur 474 occasions, 439 décisions, dont 314 avec plusieurs premières commandes. Arrêts, 34 sans opérateur ancré, un sans différence exploitable. 410 projections confirmées, une contredite et 28 non mesurables. Huit formes de l'atlas utilisées. Maximum 29 branches sur 32. Aucune coupure du compteur global, dix limites locales de largeur. 688 970 transitions, 75 investigations, 41 sondes, 61 445 tests. Médiane 4,436 ms, p95 13,623 ms et maximum 94,676 ms par occasion, perception et recherche incluses. CPU des travailleurs 41,999 s. Pic mémoire par travailleur 732 716 Kio. Les séries concurrentes limitent la comparaison des temps.

Le lecteur teste 132 prévisions de partie et n'en a besoin qu'une fois pour rétablir l'identité. Sur ZIPP, 89 occasions de prévision de matière sans décision changée. Le témoin qui garde cette lecture sans autorité des accès paie 31 355 transitions de plus que celui qui la retire, à trajectoire égale. L'économie par déclenchement ciblé reste à éprouver.

## Reproduction

[Archive et témoins de chaque geste](evidence/U752b-routes.json.gz). Node 24, exécution du premier appel dans U752a, des suivants avec U752b. Sorties neuves.

```
node scripts/unified/route-continuation-trials.mjs ../u-lab/U752-native model,noparts,monitor,neither,edge,forget,group,reactive,anticipate,passive,noassociation,direct,flat,permuted,first,silent 4
node scripts/unified/route-continuation-verdict.mjs ../u-lab/U752-matrix.json.gz ../u-lab/U752-native
node scripts/unified/route-continuation-verdict.mjs
node --test --test-concurrency=3 tests/unified/common-*.test.mjs
```

138 tests ont réussi. Le [relais U750](U750-interference.md) est une autre expérience. Un essai local de transfert après le geste 42 de cette nouvelle version ne franchit aucun niveau de plus. Rejouer le relais réel sur les 40 départs. Le pilotage par défaut et U447z restent inchangés.
