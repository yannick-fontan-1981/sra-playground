# U746b · Distinguer un délai local d'une borne universelle

[Premier défaut de U745e](U745e-confirmation.md) · [Fenêtres de règlement](../../src/gsa/knowledge/common/release-windows.mjs) · [Contrôles](../../scripts/unified/continuing-clock.mjs) · [Preuves](evidence/U746b-clock.json.gz)

**Les 17 interruptions prématurées sont réparées au troisième geste.** 186 crédits sur 240 présentations contre 169, sans changement dans les 223 autres trajectoires. Les deux vues aboutissent désormais dans 93 situations sur 120, contre 81. Les 17 gains réparent douze situations dont sept qui n'aboutissaient que dans une vue. Ces cas ont servi au diagnostic. Aucune nouvelle confirmation indépendante.

## Première décision touchée

Convention 0, composition 1, vue 0. L'action en (11,10) est suivie de la commande 3. Il reste six gestes pour cinq paiements. Le calcul ancien projette dix gestes. Le nouveau réserve deux gestes pour le seul autre règlement de cette incidence et un par règlement restant. Il choisit (11,52), continue en (32,10), (32,31), (32,52), (11,31) puis termine par la commande 3. Ces coordonnées apparaissent dans les reçus de l'examinateur. Le modèle interroge le délai de chaque opération de l'image et ne reçoit ni la séquence ni la loi cachée.

La nouvelle portée de la mesure est programmée. Les durées employées sont celles des opérations observées ou des incidences acquises, à défaut la borne basse. En cas de variation à incidence égale, une correspondance plus précise est recherchée. Une durée de un reste un pari quand le règlement est inconnu. Le coût de l'annulation inclut sa propre commande, puis le prix de l'action rouverte. Le droit de corriger les délais dans la projection et celui de corriger le coût de reprise sont retirés séparément.

| Contrôle | Deux vues /120 | Crédits /240 | Gestes | Délai juste /745 |
|---|---:|---:|---:|---:|
| U745e reproduit | 81 | 169 | 1 117 | parcours différent |
| Calcul local conservé, droit de correction retiré | 81 | 169 | 1 117 | parcours différent |
| Modifier la reprise seule | 81 | 169 | 1 117 | parcours différent |
| Toujours un geste | 93 | 186 | 1 163 | 555 |
| Mesure locale seule | 93 | 186 | 1 163 | 656 |
| Durée héritée seule | 93 | 186 | 1 163 | 707 |
| Mesure locale et durée héritée | 93 | 186 | 1 163 | 732 |
| Même calcul direct | 93 | 186 | 1 163 | 732 |
| M3 sans droit à la décision ou M0, délais locaux | 32 | 97 | 931 | parcours différent |

Les cinq bras à 186 du tableau exécutent exactement les mêmes gestes. Les 177 estimations justes de plus face à la borne la plus simple n'apportent ici aucun choix supplémentaire. Retirer uniquement la nouvelle tarification de la reprise ne change rien non plus. Interaction des deux corrections de coût, 186 − 186 − 169 + 169 = 0. Le bras actif n'a pas eu à utiliser l'annulation. Les deux derniers témoins à 97 s'en servent 17 fois chacun. L'extension du calcul a un intérêt prévisionnel mesuré. La résolution sur ce panel requiert seulement de renoncer à étendre un délai local à des actions différentes.

## Transfert et limites

Face au froid sous la même politique temporelle, 63 gains et deux pertes sur le critère des deux vues. Ce sont les lectures 9 des deux conventions, sur une règle opposée à image identique. Sur les présentations, 99 gains et dix pertes. Retirer seulement le droit à la mémoire en maintenant la projection reproduit le témoin à froid. Les 132 premiers écarts ont la même facture initiale. Pour la durée à droit retiré, les offres supprimées modifient ensuite la charge de comparaison. Il n'y a donc pas égalité de coût au bout de ces 17 décisions.

Les 54 présentations non gagnées comprennent 34 impossibilités et 20 contre-exemples par inversion. La partie composite passe de 7 à 19 situations sur 24 réussies dans les deux vues. Les quatre autres familles sont inchangées. Pas d'ajustement du pilote, de mémoire native ni d'ouverture du jury.

## Ressources

24 processus, 2 880 épisodes, 13 354 gestes vérifiés en rejeu, 28 branches maximum et aucune coupure. 1 217 occasions sous M3 combiné, 745 choix entre commandes, 586 sélections enrichies. Le délai est estimé dans la solution considérée avant geste, puis rapproché du délai mesuré. 186 crédits sans mesure exclus. Le bilan de stock, différent du délai, est juste 705 fois sur 745. 5 704 développements, 931 recherches, 655 532 arêtes ou contrôles. CPU de 6 688 ms contre 6 014 auparavant, 6 608 pour la borne simple et 5 501 en direct. Médiane 3,15 ms, p95 6,03 et pic 21,27 sur les cycles, pointe de décision à 40,51 ms, RSS maximal 268 920 Kio. Aucune économie de temps établie.

Node 24.22.1, gel U746a `a9a2fb9ac75fc4a3f2f90afae017000b8dd99ca9`, tirages de U745a inchangés et M3 rechargé sans réapprentissage. 38 tests avant gel, deux contrôles de l'archive. La commande de création écrit hors dépôt, la commande sans argument relit les preuves publiées.

```sh
node --test --test-concurrency=2 tests/unified/common-windows.test.mjs tests/unified/common-relations.test.mjs tests/unified/common-settlements.test.mjs tests/unified/common-settlement-audit.test.mjs tests/unified/common-contrasts.test.mjs tests/unified/common-startup.test.mjs tests/unified/common-state.test.mjs tests/unified/common-decision.test.mjs
node scripts/unified/continuing-clock.mjs ../u-lab/U746-clock.json.gz
node scripts/unified/continuing-clock.mjs
node --test tests/unified/common-clock-replay.test.mjs
```

La suite examine l'absence d'information au dernier règlement. Une restriction qui repousse toujours son propre contre-exemple jusqu'au crédit peut paraître valide même après de nombreuses réussites.
