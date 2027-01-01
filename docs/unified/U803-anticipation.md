# U803 · Prévoir comment finir même après un refus

[U802 et son plafond](U802-reprises.md) · [Retour par effet](../../src/gsa/knowledge/common/recovery-graph.mjs) · [Classement des projets](../../src/gsa/knowledge/common/credible-alternatives.mjs) · [Épreuve](../../scripts/unified/continuity-preview.mjs) · [Projections et actions](evidence/U803-preview.json.gz)

**74 des 128 inversions sont gagnées dans les deux vues au lieu de 61.** Le témoin qui préfère dès le premier usage une issue acceptable sous plusieurs hypothèses en gagne déjà 72. L'anticipation d'une reprise apporte donc deux bases de plus dans cette comparaison. Les 378 réussites sur les 640 bases régulières sont préservées, avec 286 commandes supplémentaires. C reste exposé.

## Du besoin au geste

Le moteur ne sait pas s’il existe une inversion. Il dispose des conditions apprises en U800, des opérations locales et du budget. Il explore les chemins dès l'ouverture et regroupe les hypothèses qui prédisent exactement les mêmes réponses sur les usages accessibles. Les conditions sont fournies par la mémoire du modèle. Ni le nom d'une loi ni une réponse future n'entrent dans le calcul.

Il remonte les transitions depuis chaque profil accessible pour en connaître le coût depuis chaque état. Si un premier essai est refusé, il projette une réponse unique, soit locale, soit avec reset, en conservant les observations précédentes dans le premier cas. Les survivantes reçoivent toutes **la même réponse**. Le projet est classé selon les hypothèses qui accepteraient la première tentative ou cette suite. Le lecteur ne peut pas choisir après coup un scénario de secours différent pour chaque loi invisible.

En `defer`, le critère prioritaire est de couvrir la règle que le contexte rend la plus plausible, au premier ou au second essai. Viennent ensuite le nombre de prévisions couvertes, la préférence pour la règle principale immédiatement satisfaite, puis la diversité de prévisions immédiatement satisfaites. En cas d'égalité, le plan initial le plus court arrive en premier. Il s'agit d'une règle fournie de comparaison de futurs. Les conditions et les plans sont ceux du moteur. Une couverture calculée reste tributaire du répertoire d’explications.

## Un pari dont le retour est mesurable

`1/h.97` et `1/t.19` ont la même observation et le même délai de 13 gestes. Le modèle prévoit qu'il faut interrompre l'alimentation puis retrouver le titulaire initial. Quatre lectures prédisent des résultats différents sur les chemins disponibles.

- La voie habituelle utilise 12 commandes, rétablit l'initial et couvre deux lectures. Elle échoue sans rattrapage si le porteur doit changer.
- Le nouveau projet utilise d'abord 11 commandes, avec un autre porteur. C'est une utilisation que la règle de tête prévoit **refusée**. L'agent a déjà trouvé une suite locale de deux gestes, les boutons locaux 10 puis 1 en première présentation, qui porte la couverture à trois lectures sur quatre.
- La décision diffère au geste 11, après 248 développements et 1 386 transitions identiques entre les deux évaluations. Sous la loi habituelle, le refus se produit, la suite annoncée est réellement choisie puis le crédit arrive au 13. Sous l'autre loi, l'essai gagne dès le 11.

Le choix ne se fonde donc pas sur la confiance qu'inspire le premier essai pris isolément. C'est la possibilité de rattraper le démenti qui permet de tenter ce chemin. Les 26 vues gagnées de plus face à U802 reçoivent le crédit au premier essai. L'utilité de la reprise consiste ici à permettre une autre première tentative tout en protégeant les succès connus.

## Retraits après le même calcul

| Premier choix | Bases régulières /640 | Gestes réguliers | Inversions /128 | Gestes inversions | Gains et pertes inversions face à U802 |
|---|---:|---:|---:|---:|---:|
| Critère antérieur | 378 | 10 769 | 61 | 2 578 | 0 et 0 |
| Accord immédiat, règle principale exigée si possible | 378 | 11 021 | 72 | 2 624 | 11 et 0 |
| Accord après reprise, règle principale immédiate | 378 | 10 989 | 73 | 2 646 | 12 et 0 |
| Idem, départagé par l'accord immédiat | 378 | 11 031 | 73 | 2 630 | 12 et 0 |
| Règle principale protégée jusqu'au second essai | 378 | 11 055 | 74 | 2 632 | 13 et 0 |
| Sans protection de la règle principale | 351 | 11 180 | 77 | 2 600 | 17 et 1 |
| Chemin le plus court | 286 | 11 073 | 52 | 2 552 | 3 et 12 |

Pour la première préférence immédiate et la couverture après reprise à règle principale immédiate, l'interaction vaut 73 − 72 − 73 + 61 = −11. Les onze gains sont communs. `3/t.21` exige d'anticiper au-delà de l'accord immédiat. `1/t.19` ajoute le droit de différer la condition principale. Le retrait complet de la protection coûte 27 bases régulières. Le meilleur score brut sur les inversions ne peut donc pas guider seul la sélection.

Dans cette comparaison, 85 inversions sont réalisables. Le modèle change 65 trajectoires sur 256 vues inversées, dont 25 dès la première commande. 32 reprises annoncées se réalisent, plus 78 sur les 1 280 vues régulières. Les 110 concordent, commande par commande, y compris le choix de recommencer ou de conserver la situation. Quatorze succès réguliers par vue passent d'un succès immédiat à un succès après reprise. Sur le cas irréalisable `0/h.127`, les deux présentations épuisent les huit recherches après quatre refus. Deux appels sont coupés dans chacune, ainsi que dans certains témoins. La borne n'a pas été relevée.

## Coûts et suite

Le témoin antérieur paie aussi l'anticipation pour le retrait. Les 1 536 présentations du bras différé cumulent 502 805 développements et 5 302 104 transitions, 22 branches maximum. La médiane du temps cumulé dans les appels du lecteur est de 1,50 ms, le p95 de 5,01 ms et le maximum de 10,15 ms. CPU 4 796 ms, pic 106 928 Kio, contre 3 016 ms et 92 580 Kio pour U802 sans anticipation sur cette charge. Le calcul direct des propriétés égalise toutes les trajectoires, avec un p95 de 4,79 ms. Une économie reste à démontrer. Ces données ne justifient pas une activation par défaut.

30 tests. 36 processus et 122 728 commandes rejouées. Le prochain test doit évaluer l'anticipation hors de ces structures, avec une loi trompeuse et une situation où une prudence excessive coûte. Comparer à la règle immédiate et au retour local simple. Mesurer la réutilisation d'une suite déjà calculée après confirmation effective du refus. Maintenir les droits et les budgets.

```sh
node --test tests/unified/common-conditional-recourse.test.mjs tests/unified/common-continuation-options.test.mjs tests/unified/common-reopen-condition.test.mjs tests/unified/common-continuity-process.test.mjs tests/unified/common-service-interval.test.mjs tests/unified/common-service-network.test.mjs tests/unified/common-temporal-induction.test.mjs tests/unified/common-continuity-verdict.test.mjs
node scripts/unified/continuity-preview.mjs
```
