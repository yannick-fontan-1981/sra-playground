# U821b · Imaginer une réalisation permet de choisir quoi mesurer

[Gel](https://github.com/yannick-fontan-1981/sra-playground/tree/ecaeec25238c5b481cd923c987c076217526f354) · [Protocole](U821-protocole.md) · [Archive complète](evidence/U821b-deficits.json.gz) · [Vérificateur](../../scripts/unified/deficit-revisit.mjs) · [Deux sens de la distillation](distillation/TR87.md#u821)

**Sur les structures déjà étudiées de C, les 32 bases réussissent désormais leurs cinq lois actives sous les deux apparences.** Cela fait 160 couples sur 160, contre 140 avec la seule révision du délai. Les vingt progrès visent les exemples modifiables. Aucun crédit sur les 32 mondes inertes. Aucun geste en présence des quatre ambiguïtés insolubles. Aucune divergence de crédit entre vues.

La procédure générale d'imagination est fournie. GSA instancie lui-même les possibilités à partir des termes visibles. Il soumet chaque arrangement à l'équation complète avant de déterminer quelle opération il lui manque. L'hypothèse peut guider une enquête. Elle ne peut certifier une transition, autoriser une annonce de crédit ou alimenter la mémoire des substitutions observées.

## Le premier geste sur une situation

Base 17, famille `swap`, délai sur toutes les commandes d'édition, vue horizontale. Les huit réglages ont des effets inconnus. Au début, douze possibilités de fragment donnent douze arrangements retenus. L'un d'eux nécessite de tester seulement les supports 1 et 6. Le support actif 3 n'y figure pas. Le modèle choisit 3 pour déplacer la sélection, là où il aurait choisi 1 pour modifier la valeur courante. La première prévision de direction est démentie. Le modèle corrige l'ordre et atteint le support 6, observe ses effets puis revient au support 1.

- En douze gestes, quatre enquêtes et six sondes, il atteint le crédit. La dernière substitution n'a aucune image de confirmation.
- Le retrait du droit d'agir sur la question garde la même hypothèse initiale. Douze sondes épuisées en quinze gestes, aucun crédit.
- Le retrait de la révision après silence s'arrête au quatrième geste. Accepter la première possibilité s'arrête au quatorzième.
- Un réessai simple avec la même sélection donne les douze gestes. Réutiliser neuf questions sous prémisses identiques réduit les développements de 6 080 à 1 697 face au recalcul.

## Ce que masque une interaction nulle

Les colonnes suivantes comptent les couples dont les deux apparences réussissent. L'ordre des quatre chiffres est K10, gestion du délai seule, imagination seule, les deux.

| Profil | Couples | Lecture |
|---|---:|---|
| 1111 | 53 | Déjà réussis par K10 |
| 0101 | 72 | Le délai suffit |
| 0011 | 5 | L'imagination suffit |
| 0111 | 15 | Les deux mécanismes sont redondants |
| 0001 | 15 | Les deux sont nécessaires dans cette comparaison |

L'interaction en nombre de couples est 160 − 140 − 73 + 53 = 0. Les quinze contributions positives et les quinze négatives s'annulent. Le retrait du droit de cibler l'enquête reproduit tous les gestes de la gestion du délai seule. La première hypothèse admissible perd sept couples. Le retrait de la distinction des types de fragments ne perd aucun crédit, change deux couples de trajectoires et multiplie par 3,48 le nombre de développements. Le calcul direct, la permutation des propositions, le recalcul et la répétition bornée avec ciblage reproduisent tous les choix du candidat. Aucun avantage décisionnel démontré de la représentation sur le direct, ni de l'estimation adaptative des délais sur le réessai une fois le ciblage disponible.

## Activité et coûts

Sur 1 578 ouvertures du calcul de possibilités, 1 554 donnent une question. Sur ces occurrences, 2 336 supports à examiner sont retenus parmi 11 930 envisageables. Ces totaux comptent les revisites. 1 096 résultats de calcul sont réutilisés. Les questions précèdent 826 gestes de sélection et 708 interventions sur une valeur. Vingt décisions restent sans commande. 138 épisodes finissent par un crédit alors que la dernière proposition relève encore d'une hypothèse. Ces crédits ne confirment pas l'intégralité du raisonnement. Les 144 changements de cible sont relevés entre questions consécutives d'un même épisode.

| Condition | Bases /32 | Couples /160 | Gestes | Enquêtes | Sondes | Développements | Arêtes | CPU s | p95 ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 32 | 160 | 2 618 | 894 | 1 228 | 236 624 | 17 626 590 | 22,50 | 15,71 |
| prior | 0 | 53 | 1 258 | 454 | 724 | 40 010 | 9 825 558 | 13,73 | 17,02 |
| timing | 20 | 140 | 3 296 | 1 004 | 1 882 | 122 310 | 21 662 300 | 28,98 | 14,18 |
| imagined | 0 | 73 | 1 608 | 456 | 580 | 153 766 | 11 429 408 | 16,43 | 17,23 |
| passive | 20 | 140 | 3 296 | 1 004 | 1 882 | 574 024 | 22 634 702 | 30,48 | 14,43 |
| simple | 32 | 160 | 2 618 | 894 | 1 228 | 236 624 | 17 547 400 | 23,93 | 15,62 |
| first | 29 | 153 | 3 094 | 952 | 1 438 | 344 106 | 20 451 870 | 26,69 | 14,64 |
| pool | 32 | 160 | 2 618 | 894 | 1 228 | 822 992 | 18 602 516 | 23,82 | 16,44 |
| rigid | 16 | 80 | 976 | 374 | 524 | 24 432 | 9 589 640 | 11,98 | 15,83 |
| direct | 32 | 160 | 2 618 | 894 | 1 228 | 236 624 | 17 626 590 | 22,67 | 14,92 |
| permuted | 32 | 160 | 2 618 | 894 | 1 228 | 236 624 | 17 626 590 | 24,84 | 15,29 |
| rebuild | 32 | 160 | 2 618 | 894 | 1 228 | 600 606 | 18 272 962 | 25,73 | 16,10 |

4 704 épisodes et 29 236 gestes, dont les contrôles inertes et ambigus. Dix branches maximum. Sur les seuls 140 couples également réussis par `timing`, le candidat utilise 1 772 gestes contre 2 416. Le recalcul intégral demande 600 606 développements contre 236 624. Le témoin avec réessai simple et ciblage utilise 6 896 tests contre 12 950. Le temps CPU est un cumul du lecteur, le p95 est celui d'un tour perception et recherche comprises. La campagne native concomitante affecte les chronométrages. Pic du processus 663 268 Kio.

## Contrôle et limite

```sh
node scripts/unified/deficit-revisit.mjs
node --test --test-concurrency=2 tests/unified/correspondence-verdict.test.mjs tests/unified/correspondence-judge.test.mjs tests/unified/correspondence-world.test.mjs tests/unified/operation-window.test.mjs tests/unified/response-strata.test.mjs tests/unified/response-revisit.test.mjs tests/unified/term-deficits.test.mjs tests/unified/common-term-relations.test.mjs tests/unified/common-term-readings.test.mjs tests/unified/deficit-revisit.test.mjs
```

45 tests. Les empreintes de K10 et de la variante de délai sont comparées aux archives U819 et U820. Chaque parcours a subi deux évaluations des commandes. Le classement des possibilités et les axes de variation restent programmés. Aucun changement du pilote, aucun droit sur le jury et aucun gain natif attribué. Épreuve suivante sur d'autres structures et d'autres lois de réponse après gel.