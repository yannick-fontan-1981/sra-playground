# U733 · Peut-on retrouver la décision quand le plan disparaît ?

[Mandat P2 à P5](GSA-unification-modelisation-raisonnement-decision.md) · [K indépendant](U729-reconstruction.md) · [Archives des 400 parcours](evidence/U733b-programmes.json.gz). Gel `f1f54b5847a710cc26a7dd24fa85ad6264a7c904`, vérification U733b. Dix variantes sur les mêmes 40 ouvertures de développement, 3 880 gestes au total. Examen après choix. Ni aide en ligne du pilote intact ni transfert externe.

## Deux voies pour une même comparaison

Le [cycle](../../src/gsa/knowledge/common/decision-cycle.mjs) perçoit, formule les intentions, classe les avenirs et vérifie les effets selon les mêmes règles. Deux liaisons au code changent les projets disponibles.

- [K](../../src/gsa/knowledge/common/model.mjs) reconstruit les suites depuis les états et les contraintes. Les modules d'offre de plans et les anciens choix sont coupés au chargement. Même empreinte de chaque trajectoire et des preuves de U729b, y compris les 35 abstentions finales ou initiales. Le réagencement du cycle n'a donc pas changé ce témoin.
- [O](../../src/gsa/knowledge/common/supplied.mjs) reçoit des programmes entiers anonymes. Le [producteur](../../src/gsa/knowledge/common/legacy-schedules.mjs) obtient des trajets avec la recherche existante. Il déroule les affectations et les corrections restantes avec les ordres historiques et une convention d'exécution. Le lecteur historique de placement peut recommander un premier couple à deux affectations. Cette préférence interne est une aide propre à O. Le [contrôle des suites](../../src/gsa/knowledge/common/inspect-schedules.mjs) ne reçoit que les gestes. Aucun nom, vote, rang, poids ou cas particulier transmis. Il n'invente aucune étape manquante et ne déplace pas les gestes. Toute suite élue ainsi que son éventuelle alternative sont contrôlées à l'identique dans les paquets fournis. Une nomination unique peut donc déterminer implicitement l'action. Un accord avec O ne prouve aucune autonomie.

Les anciennes procédures de mouvement et de substitution de porteurs ne sont pas comprises ici. Le relais U723b totalise 95 niveaux, dont 61 proviennent de ce périmètre supplémentaire. H en obtient 270.

## Résultats appariés A+B

Aucun de ces bras n'agit dans A. B apporte tous les gestes et crédits. Les dénominateurs sont 80 niveaux pour A, 190 pour B et 270 pour A+B.

| Ressources | Jeux | Niveaux | Gestes | Plusieurs gestes possibles au choix | Largeur maximale |
|---|---:|---:|---:|---:|---:|
| K reconstruit | 5 | 34 | 415 | 324 | 29 |
| O complet | 5 | 34 | 415 | 72 | 30 |
| O direct | 5 | 34 | 415 | 72 | 30 |
| O inversé et dupliqué | 5 | 34 | 415 | 72 | 30 |
| O sans préparation ni liaison | 4 | 33 | 398 | 70 | 25 |
| Préparation seule | 4 | 33 | 398 | 70 | 28 |
| Liaison seule | 4 | 33 | 400 | 71 | 26 |
| Un seul programme de base | 4 | 33 | 398 | 0 | 21 |
| Premier plan court vérifié | 4 | 27 | 313 | 42 | 30 |
| Même calcul, droit de classement retiré | 4 | 27 | 313 | 42 | 30 |

K et O forment chacun 640 demandes sur 450 consultations. 1 636 possibilités admissibles pour K, 543 pour O. Sur les 415 commandes de O, seules 72 opposent des gestes distincts. Sur les autres, les plans ne font aucune différence pour le premier geste. Chacun confirme 381 effets physiques et huit essais de crédit. Les 26 autres fins sans image restent non mesurées. Les décisions de O direct sont identiques à O, preuves et révisions comprises hors requêtes du catalogue. Inversion des programmes et duplication restituent les mêmes preuves complètes. Les coûts de déduplication restent dans la durée.

K et O terminent intégralement AMZE, DNOI, SYME, ZIPP et SB26, et deux niveaux de CAVA. AMZE est leur seule série entièrement exécutée et identique. Premier écart sur SYME au geste 1, SB26 au 3, DNOI au 4, CAVA au 16 et ZIPP au 40. Les 34 autres accords à l'ouverture sont des abstentions. Le rôle de la comparaison reste tangible sur ZIPP et CAVA. Donner le dernier mot au premier plan court après avoir payé le calcul de protection fait perdre six niveaux sur le premier et un sur le second. Un seul programme historique bien choisi obtient aussi ces sept niveaux.

## Le cas de la convention

Sur SB26 la préparation demande à l'ancien fournisseur deux programmes réalisables avec un premier échange identique. La liaison consiste à reconnaître que cette première affectation est justifiée par deux lectures, malgré des suffixes incompatibles. Les quatre traitements, dans l'ordre aucun, préparation, liaison, ensemble, obtiennent 7, 7, 7 et 8. L'interaction est de +1, avec un niveau atteint exclusivement par la combinaison dans ce carré. Aucune perte propre. Sur les 39 autres départs cette interaction vaut zéro.

Au geste global 108, les deux programmes préparés proposent (34, 58). Il existe une seule première commande issue de ces programmes. Sans liaison la prudence interdit le départ. Avec liaison, les deux interprétations justifient trois gestes communs. Après la première livraison vérifiée au 109 et la deuxième au 111, un indice sur le sens apparaît dans la comparaison au 112. Sans préparation, la liaison seule engage (6, 58) au geste 108 puis s'arrête deux gestes plus tard.

**Limite causale.** Le premier plan court avec les programmes complets, ainsi que K sans aucun de ces programmes, réussissent aussi SB26. Le premier indice simple de U729b y suffisait. L'interaction établit une dépendance sous la politique prudente de O. Rien ici ne démontre la nécessité générale de cette manière de raisonner ni un gain face au calcul direct. La prochaine épreuve doit opposer des mondes visuellement identiques où le premier indice est tantôt fiable, tantôt corrigé à temps, tantôt insuffisant jusqu'à la dernière possibilité.

## Coûts et reproduction

Par consultation, perception, recherche, décision, enregistrement et retour compris. Les temps sont indicatifs, sur quatre travailleurs et une exécution par départ. Les plafonds de calcul sont communs. K a limité dix fois sa largeur de projection. Le fournisseur de O réserve la place des vérifications finales. Il ne prétend pas épuiser toutes les permutations. Ses propres recherches sont incluses dans ses comptes.

| Bras | Médiane, ms | p95, ms | Max, ms | Développements | Arêtes | Marches | CPU conducteur avec rejeu, s |
|---|---:|---:|---:|---:|---:|---:|---:|
| K | 3,910 | 13,448 | 65,335 | 2 445 | 662 416 | 43 | 36,284 |
| O | 3,627 | 8,767 | 66,060 | 3 206 | 864 047 | 89 | 33,418 |
| O direct | 3,497 | 7,634 | 21,499 | 3 206 | 864 047 | 89 | 26,765 |

Node 24.22.1. Première commande sur le gel U733a propre. Archiver dans des emplacements libres. Le dernier appel vérifie les pièces versionnées. 70 tests avant gel, 13 dans le contrôle des preuves, avec recouvrement.

```sh
node scripts/unified/supplied-comparison.mjs ../u-lab/U733a-native model,provided,raw,shared,linked,first,right,single,direct,permuted 4
node scripts/unified/supplied-verdict.mjs ../u-lab/U733a.json.gz ../u-lab/U733a-native
node --test --test-concurrency=2 tests/unified/address-cooperation.test.mjs tests/unified/coexistence-withdrawals.test.mjs tests/unified/coexistence.test.mjs tests/unified/conditional-argument.test.mjs tests/unified/history-transfer.test.mjs tests/unified/indicator-limits.test.mjs tests/unified/indicator.test.mjs tests/unified/order-counterpart.test.mjs tests/unified/common-state.test.mjs tests/unified/common-relations.test.mjs tests/unified/common-decision.test.mjs tests/unified/common-evidence.test.mjs tests/unified/common-rescue.test.mjs tests/unified/common-fallback.test.mjs tests/unified/common-handover.test.mjs tests/unified/common-recall.test.mjs tests/unified/common-schedules.test.mjs
node --test --test-concurrency=2 tests/unified/common-schedules.test.mjs tests/unified/common-programmes.test.mjs tests/unified/common-decision.test.mjs
node scripts/unified/supplied-verdict.mjs
```
