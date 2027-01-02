# U929b · Qui peut commencer sans compromettre la reprise ?

[Engagement U929a](U929-protocole.md) · [Règles gelées](https://github.com/yannick-fontan-1981/sra-playground/commit/87b7916dae003b79d8ad9240db3de4ee5cb5b82b) · [200 départs et coûts](evidence/U929b-duty.json.gz) · [Vérificateur](../../scripts/unified/readiness/initiative-results.mjs) · [Cessions tardives](U926-comparaison.md) · [Fermeture du lecteur](U928-interruption.md) · [Suivi](U932-suivi.md)

**Développement A+B.** Trois règles protègent les 270 niveaux et les 40 fins de H. Dans chacun de ces trois cas, un seul lecteur émet toutes les commandes d’une partie. Pour les cinq difficultés actuelles de K instruit, H reçoit la main dès l’ouverture. Les 21 crédits récupérés restent des compétences de H. Le niveau de K seul reste à 249/270 et 35/40. Aucune démonstration de transfert sur un autre jeu ni de reprise efficace en milieu de parcours.

## Résultats et première décision

| Politique | Niveaux /270 | Fins /40 | Niveaux K + H | Gestes K + H | Total | Parcours identiques à H | Pertes face à H |
|---|---:|---:|---:|---:|---:|---:|---|
| H [U926c](U926-comparaison.md) | 270 | 40 | 0 + 270 | 0 + 7 078 | 7 078 | 40 | 0 |
| K+ U926c | 249 | 35 | 249 + 0 | 6 319 + 0 | 6 319 | — | 21 niveaux, 5 jeux |
| motor | 270 | 40 | 80 + 190 | 2 960 + 4 189 | 7 149 | 30 | 0 |
| mixed | 266 | 39 | 174 + 92 | 3 856 + 3 343 | 7 199 | 18 | 4 niveaux, DICO |
| proof | 270 | 40 | 125 + 145 | 3 550 + 3 638 | 7 188 | 24 | 0 |
| prudent | 270 | 40 | 97 + 173 | 2 461 + 4 705 | 7 166 | 29 | 0 |
| paid | 264 | 39 | 0 + 264 | 0 + 6 977 | 6 977 | 37 | 6 niveaux, SC25 |

Le comptage K et H attribue le crédit à l’émetteur du dernier geste. Dans **mixed**, seul DICO comporte des gestes des deux lecteurs. Le crédit du jeu partiel reste compté. Les témoins H et K+ viennent des exécutions antérieures, vérifiées de nouveau sur archives. Les cinq politiques ont été comparées depuis la même observation initiale, la même graine et les mêmes enveloppes. Les 35 679 gestes des cinq bras ont tous un rejeu. Les contrôles comparent aussi les états publics après commande.

- **motor** donne 29 départs directement à H et 11 à K. C’est le plus économe en gestes des trois relais complets et le plus simple à exécuter. Il ne demande aucun projet à K pour les départs pointables.
- **mixed** ouvre 27 départs à K. DICO accepte le premier geste commun aux deux lecteurs. Au deuxième, H aurait cliqué en (16, 3), K clique en (13, 26). Les 21 commandes de K sont conservées. À la commande 22, le successeur reçoit 68 gestes disponibles, zéro enquête et zéro sonde, après un refus de trois branches. Le successeur utilise les 68 gestes sans autre crédit. Ce cas n’isole pas la valeur de l’histoire de H de celle du solde restant.
- **proof** consulte 40 projets. Treize suites, quatre acteurs uniques et une dernière possibilité à 32 branches laissent l’initiative à K. Les 18 parties correspondantes se terminent sans cession. H prend les 22 autres dès le premier geste. Les cinq jeux partiels de K font partie de ces refus. Le cas des commandes communes est contrôlé, y compris les trois parcours complets produits par K à l’identique de H. Sur les 249 niveaux gagnés par les deux, 6 188 gestes au lieu de 6 229 pour K seul. Les 21 niveaux additionnels coûtent 1 000 gestes, dont cinq premières ruptures récupérées et seize niveaux en aval.
- **prudent** évite 13 consultations, garde K après 14 des 27 projets payés et en refuse 13. Par rapport à proof, 35 suites complètes identiques, 22 gestes de moins et 28 crédits de moins produits par K.
- **paid** refuse les 40 projets payés. Sur SC25, les 32 branches ont déjà été utilisées. Aucun geste de H ne peut être émis dans le solde commun. Le projet conservé par proof évite cet arrêt. Comparer le total de gestes brut de paid sans ses six crédits manquants donnerait une impression trompeuse d’économie.

## PC, S7 et coût de la délibération

À refus identique, la commande de H peut changer du seul fait des ressources déjà consommées ou du plafond interne réduit. Sur les 22 refus de proof, 21 suites de H sont intégralement conservées. SS06 diverge au geste 71, direction 1 au lieu de 2, neuf gestes de plus et huit niveaux dans les deux cas. Dans paid, DIM6 diverge au premier geste et utilise 17 commandes de plus. Il faut encore distinguer l’effet de chaque compteur et celui de la limite de branches conservée par H. L’ouverture anticipée protège le résultat observé sans certifier une seconde voie après le premier geste.

| Bras | Propositions payées et refusées | Branches de ces refus | Développements de ces refus | Transitions de ces refus | Enquêtes de ces refus | Tests de ces refus |
|---|---:|---:|---:|---:|---:|---:|
| proof | 22 | 410 | 3 742 | 474 203 | 17 | 3 469 |
| prudent | 13 | 267 | 73 | 272 296 | 8 | 3 024 |
| paid | 40 | 744 | 21 167 | 871 018 | 31 | 11 562 |

Aucun de ces refus ne consomme de sonde. Ils coûtent respectivement 13, 6 et 34 recherches. Aucune abstention spontanée à l’ouverture. Les règles de menu évitent entièrement les dépenses d’une offre refusée.

| Bras | Développements | Transitions | Recherches | Tests | Enquêtes | Sondes | Pic branches | CPU lecteurs + hôte, s | Pic lecteur, Kio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| H instrumenté U926c | 1 981 807 | 12 696 194 | 505 | 759 301 | 111 | 87 | 30 | 1 145,729 + 128,462 | 1 614 560 |
| motor | 1 729 760 | 19 499 917 | 602 | 438 428 | 196 | 317 | 31 | 854,120 + 119,268 | 1 538 944 |
| mixed | 1 814 055 | 24 491 268 | 766 | 539 984 | 384 | 496 | 32 | 756,181 + 121,550 | 1 291 096 |
| proof | 1 493 550 | 19 227 018 | 548 | 608 378 | 220 | 193 | 32 | 670,820 + 116,654 | 1 401 828 |
| prudent | 1 739 763 | 18 906 357 | 560 | 757 653 | 204 | 174 | 31 | 873,687 + 114,065 | 1 479 652 |
| paid | 2 026 374 | 13 635 006 | 525 | 658 783 | 132 | 75 | 32 | 1 280,807 + 112,659 | 1 599 740 |

Les soldes sont les comptes instrumentés de chaque lecteur, incluant les propositions abandonnées. Le temps CPU et le maximum de mémoire sont des relevés de processus, hors coût intégral d’un environnement déployé. Les passages ne sont pas une série alternée de vitesse. Durée écoulée de la série à quatre travailleurs, 1 127,9 secondes. Les bras proof, prudent et paid ont chacun trois annulations hôte, les deux autres une action 7 du menu. Aucune remise à zéro. Le gain apparent en CPU accompagne une hausse des transitions sur les relais complets. Une seule mesure ne tranche pas le coût global.

## Candidature et contrôles

**Retenir proof comme candidat F de développement** si l’objectif est d’exposer K au plus grand nombre de départs parmi les relais complets. Conserver motor comme référence plus simple. Le choix du critère est explicite et les données ayant servi au choix restent exposées. La possibilité d’embarquer F sous les règles existantes, la reproductibilité et l’acceptation de son coût restent à établir. Le dossier de recherche de K seul reste distinct. Aucune qualification ou activation.

Les signatures des deux chambres modifiées sont contrôlées. Chaque projet soumis au test est identique à l’offre du premier geste de K+ avant engagement, facture comprise. Quand K garde la main, toutes les quittances et réponses concordent avec la cession à abstention de U926c. Un départ confié sans dépense à H reproduit son témoin instrumenté. Quand proof refuse une offre, la série de quittances et le film public coïncident avec paid. Chaque refus est facturé avant la commande, sans réinitialiser le solde ni le droit de branchement. Les variantes s’appuient sur les mêmes supports. On ne déduit aucune causalité sur les familles absentes des observations.

~~~sh
node --test --test-concurrency=1 tests/unified/readiness-*.test.mjs tests/unified/stock-scenes.test.mjs tests/unified/cognitive-baseline.test.mjs
node --max-old-space-size=3584 scripts/unified/readiness/initiative-results.mjs
~~~

27 tests passés. La deuxième commande vérifie l’archive sans relancer les parties. [Dossier daté](U926-R138-2027-01-02.md) · [PC](U931-proprioception.md) · [État des travaux](U932-suivi.md).
