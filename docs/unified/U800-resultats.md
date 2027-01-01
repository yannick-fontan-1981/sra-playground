# U800b · Quand le porteur peut changer, et quand il doit rester

[Gel U800a](U800-protocole.md) · [Révision 9c49893d5](https://github.com/yannick-fontan-1981/sra-playground/tree/9c49893d56e058307278c81973b4217325de2c42) · [Trajectoires et graines](evidence/U800) · [Comparaisons](evidence/U800b.json.gz) · [Diagnostic a posteriori](evidence/U800b-contrasts.json.gz)

**Sur la quatrième famille, exclue de l’apprentissage, le moteur réussit 105 bases sur 160 contre 70 sans mémoire.** Les 105 sont les seules réalisables dans le délai. Pour chacun des 35 gains, retirer à la règle apprise le droit de changer la décision fait perdre au moins une des deux présentations, à calcul identique jusqu’au premier désaccord. Sur les 640 bases des quatre familles, 116 gains et aucune perte face au départ à froid. Sur les 128 inversions de loi indécelables au départ, 14 gains et cinq pertes.

Ce résultat mesure un transfert de **conditions temporelles sur des rôles fournis**. Les univers offrent des opérations symboliques différentes et partagent par construction un code de correspondance entre deux rôles. Le moteur doit déterminer le rôle à consulter, les signes qui comptent et la condition. Toutes les valeurs de ces signes ont été rencontrées en acquisition. La structure des tâches change. Les primitives, l'objectif final et la manière de former les comparaisons restent fournis. Une partie de la réussite tient à cette préparation.

## Comparaison enregistrée

Une base exige le succès et le rejeu des deux présentations. Les chiffres suivent l'ordre appui X, mesure Y, outil Z. « Spécialités » désigne ici les descendants par incidence locale induits sur les mêmes observations. La synthèse générale utilise leurs mesures sans conserver ces adresses. Aucun spécialiste source, exemple ou cache n'entre dans le processus évalué avec le parent.

| Périmètre | Bases | Réalisables | M0 | M1 | M2 | M3 | Spécialités | Fonction continue fixe | Porteur fixe |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Maintien X | 160 | 82 | 59 | 70 | 81 | 82 | 71 | 66 | 68 |
| Mesures Y | 160 | 84 | 58 | 69 | 83 | 84 | 73 | 67 | 64 |
| Outils Z | 160 | 107 | 75 | 89 | 102 | 107 | 75 | 82 | 83 |
| Concurrence W | 160 | 105 | 70 | 81 | 100 | 105 | 91 | 79 | 77 |
| Ensemble | 640 | 378 | 262 | 309 | 366 | 378 | 310 | 294 | 292 |
| Inversions, séparées | 128 | 85 | 45 | 65 | 57 | 54 | 51 | 52 | 58 |

Les quatre conventions donnent respectivement 104, 65, 101 et 108 bases réussies avec M3, contre 64, 45, 63 et 90. Sur 1 280 présentations principales, M3 réussit 756 contre 541. Les 238 changements de trajectoire face au retrait sont tous associés à une proposition apprise et aux deux recherches identiques au moment du désaccord. 118 changent la commande initiale. 215 font gagner une présentation. Le succès sur les deux vues réclame parfois de faire gagner les deux, parfois une seule.

Le raffinement des graphes d'incidence distingue 441 signatures parmi 640 bases. Aucune ne coïncide avec une signature d'acquisition ou des trois exercices U799. Le cache exact n'a aucune égalité. Si l'on exige que **toutes** les occurrences de la même signature réussissent, on passe de 141 à 233 signatures. Cette vérification ne garantit ni 441 mécanismes indépendants ni une absence de conventions communes. Les deux ordres, apparences et inversions sont appariés.

## Ce que le modèle a appris

En partant de la seule nécessité d'un porteur présent lors de l'opération, l'induction finit avec 33 fiches locales et 11 conditions générales réparties sur quatre expériences isolées. Leurs termes effectifs sont consultables dans `forward.knowledge[].stages[].claims`. Les relations sont éprouvées dans ce périmètre, aucune n’est promue.

| Convention | X sélectionne | Y sélectionne | L'exception apprise en Z |
|---|---|---|---|
| 0 | Même porteur depuis le début | Au moins un porteur commun de proche en proche | Disponibilité sans interruption |
| 1 | Remplacement sans interruption et sans retour de l'initial | Interruption puis retour du porteur initial | Absence de l'initial à l'échéance |
| 2 | Disponibilité sans interruption et sans coexistence | Coexistence à un instant quelconque | Présence finale d'un nouveau porteur |
| 3 | Retour ou présence finale de l'initial | Relais avec recouvrement et départ de l'initial | Aucune restriction supplémentaire démontrée |

Dans la convention 0, M1 applique la permanence du titulaire à tous les cas. M2 apprend à séparer cette obligation d'un recouvrement de proche en proche par la première comparaison de marques. M3 apprend que, pour l'autre valeur de la deuxième comparaison, la seule continuité suffit. Il s'agit d'une révision de portée. L'agent maintient les deux autres applications. Le retour de Z vers les exceptions sur X et Y ajoute deux bases (`1/h.73` et `2/h.24`), de 94 à 96 sur les 160 concernées. Les autres contrôles X et Y restent à 70 sur 160. Les 21 cas de consommation définitive ne sont pas réalisables et n'obtiennent aucun crédit.

Après coup, le contrôle exhaustif des contacts à trois titulaires avec un seul initial distingue 16 profils à l'utilisation. Les 73 expressions autorisées ont 55 significations distinctes sur ces profils. Pour 560 bases, en regroupant les preuves de même contexte complet, une seule signification reste compatible avec les mesures. La relation apprise est correcte sur ces 560. Les 80 autres bénéficient de la règle initiale, faute de contraste. Sur ces dernières, 64 mesures sources restent sans spécialisation. Ce succès souligne la richesse des exemples imposés et la faible ambiguïté résiduelle. Les inversions démentent toutes la convention source.

## Premier écart, retrait et remontée

Sur `0/h.121` de W, présentation 0, la fonction doit conserver un titulaire initial tout au long de l'opération. Une première voie de cinq commandes laisse le service vide pendant trois observations. Le porteur A revient avant la tentative, qui est refusée. L'autre voie préserve A et obtient le crédit en sept commandes sur dix. Le premier geste réel passe du bouton local 9 à 10, avec les mêmes 259 développements, 3 867 transitions et deux recherches. Les identifiants ne servent qu'à vérifier la chronologie. Les deux gestes sont construits depuis les opérations et les ressources de ce monde.

Le cas `1/h.109` de Z illustre une nuance. Une réserve physiquement présente est verrouillée après la consommation. Un autre porteur peut être obtenu par la prise de relève. Les deux présentations passent en onze commandes même à froid. L’existence de ce mécanisme est vérifiée, sa résolution est indépendante de la mémoire. En revanche `1/h.73` et `2/h.24` modifient le premier geste de la première vue et réussissent en neuf et dix commandes après la révision venue de Z. Ils échouent sous M2 comme sous M0.

| Contrôle | Principal /640 | W /160 | Inversions /128 |
|---|---:|---:|---:|
| Aucune mémoire, répétition ou calcul privé de décision | 262 | 70 | 45 |
| Fiches transportées, sans les comparaisons de signes | 262 | 70 | 45 |
| Gardes inversées | 291 | 81 | 68 |
| Oubli entre familles | 308 | 86 | 61 |
| Apprentissage et usage par incidence locale seulement | 323 | 95 | 49 |
| Fusion par état visible | 336 | 91 | 59 |
| Même fusion sans autorité de la règle | 265 | 71 | 45 |
| Règle apprise et distinction pertinente des trajectoires | 378 | 105 | 54 |
| Calcul direct, registre plat ou histoire complète | 378 | 105 | 54 |
| Même usage après acquisition sans enquête | 378 | 105 | 54 |
| Confiance stricte, aucun repli si le modèle ne trouve rien | 378 | 105 | 36 |

L'interaction vaut +45 bases au total, +15 sur W. La réussite dépend conjointement des deux mécanismes sur 42 bases dont 14 sur W. Les valeurs diffèrent parce que les autres cellules ont aussi des effets. Les inversions donnent −5 et aucun cas conjoint exclusif. En retirant l'appariement des prises, la présence de deux possibilités provoque une abstention générale. Ce contrôle matérialise la dépendance au rôle fourni. Le lecteur ne reconstruit pas seul son capteur.

En ordre inverse, les étapes principales sont 262, 332, 366 et 378. La première acquisition fait à la fois 92 gains et 22 pertes puis la seconde 38 gains et quatre pertes. En ordre de référence, ces deux étapes font respectivement 50 gains et trois pertes puis 61 gains et quatre pertes. Les douze gains finaux sont sans perte dans les deux ordres. La suppression des derniers lots restitue les instantanés antérieurs puis la recharge des trois versions reproduit les commandes. Les deux ordres terminent avec les mêmes actions et retours, y compris sur les inversions. Il y a bien des interférences intermédiaires.

## Les cinq pertes face à l'imprévu

Les 128 expériences à entrée identique mais à loi différente donnent 85 cas réalisables. M3 en réussit 54 contre 45 à froid, 65 pour M1 et 68 pour l'inversion des gardes. Le premier projet complet est identique sur chaque paire avant le premier retour susceptible de l'infirmer. Une autre convention rend donc l'analogie erronée indétectable à l'ouverture. Cela laisse ouverte la question de la reprise après retour.

| Base | Loi effectivement requise | Premier désaccord avec retrait, deux vues | Diagnostic sur la première vue |
|---|---|---|---|
| 1/t.2 | Changement du titulaire | 12 et 11 | Refus au geste 9. Reset, puis nouvelle tentative de rétablir l'initial. Le retrait essaie un remplaçant et gagne au 19. |
| 1/t.19 | Changement du titulaire | 3 et 5 | Refus au 12 sur 13. La version à froid gagne en dix. |
| 2/t.10 | Disponibilité sans coexistence | 2 et 3 | Refus au neuvième et dernier geste. |
| 2/t.11 | Disponibilité sans coexistence | 2 et 4 | Refus au dixième. Nouvelle tentative qui maintient encore la coexistence et échoue au 23 sur 24. |
| 2/t.19 | Disponibilité sans coexistence | 5 et 5 | Refus au dixième et dernier geste. |

Dans quatre bases sur cinq, la **première** divergence survient avant le premier démenti. Sur deux bases, une nouvelle tentative après démenti subsiste. Le programme évite le profil exact déjà refusé mais maintient la préférence de la règle qui l'avait permis. Sur les 62 présentations réalisables perdues, 40 aboutissent à une permission erronée lors du premier essai, 12 utilisent un repli faute de parcours informé et dix n'ont pas de restriction active. Les 86 autres présentations sans crédit sont impossibles dans le délai. Enlever toute reprise garde le score de M3 et coûte moins de gestes dans ce tirage. Il faudra vérifier si suspendre localement l'implication démentie améliore une reprise, puis comparer au simple retour à froid.

## Prix de l'apprentissage et de l'usage

Sur les 512 épisodes d'acquisition en ordre de référence, l'enquête construit 77 occasions où les prévisions concurrentes divergent. Elle gagne 345 épisodes en 4 878 commandes dont 108 resets, contre 346 en 4 833 dont 103 resets sans cette recherche. Les deux apprentissages donnent ensuite les mêmes choix sur les cibles. Aucun amortissement de ces 45 gestes supplémentaires n’est démontré. Le réemploi de la connaissance commune est utile, le surcoût de la recherche d'une expérience discriminante ne l'est pas dans ces conditions.

Les 36 processus d'apprentissage de ce bras cumulent 3,77 s de mise en route, 1,98 s de CPU d'usage, 62 ms de CPU de chargement et 113 ms écoulées pour les mises à jour, vérifications de l'empreinte comprises. Ces temps peuvent se recouvrir. Les parents finaux sérialisés occupent de 3 185 à 4 635 octets par convention, les archives de contrastes de 33 575 à 40 893 octets. Sur les 1 280 présentations principales, le parent économise 313 gestes. À ce rendement constant il faudrait environ 19 949 présentations pour compenser 4 878 gestes d'acquisition entièrement facturés comme coût additionnel. Ce repère ne valorise pas les succès déjà obtenus en acquisition. Aucun amortissement en temps face au départ à froid.

Les temps suivants portent sur les 1 536 épisodes de chaque contrôle, **inversions comprises**, dans l'ordre de référence. Temps par épisode en millisecondes, somme des appels au lecteur hors échanges interprocessus et sérialisation du rapport. CPU d'usage en ms sur quatre processus, échanges compris. Pic mémoire en Kio du processus le plus chargé.

| Contrôle | Gestes | Resets | Développements | Transitions | CPU | Médiane | p95 | Max. | Pic mémoire |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Froid | 13 583 | 153 | 211 294 | 3 505 210 | 2 218 | 0,282 | 1,308 | 5,915 | 86 204 |
| M3 | 13 348 | 86 | 404 833 | 6 731 801 | 2 939 | 0,649 | 2,753 | 7,149 | 92 520 |
| Retrait du droit | 13 583 | 153 | 431 282 | 7 156 469 | 2 938 | 0,679 | 3,094 | 13,771 | 92 828 |
| Recalcul direct | 13 348 | 86 | 404 833 | 6 731 801 | 2 813 | 0,515 | 2,517 | 6,930 | 90 516 |
| Index plat | 13 348 | 86 | 404 833 | 6 731 801 | 2 860 | 0,649 | 2,740 | 7,952 | 92 432 |
| Tous les résidus | 13 348 | 86 | 449 606 | 7 498 117 | 4 220 | 1,225 | 4,680 | 17,917 | 106 992 |

M3 consulte 1 606 fois une règle apprise sur 1 820 occasions et suit 772 propositions informées. 314 diffèrent du projet à froid. Il y a 1 234 prévisions exactes sur 1 388 mesures. Les 234 abstentions avant action restent dans les dénominateurs. Aucune coupure de calcul, 22 alternatives au maximum sur 32. Le nombre de positions dans la file de recherche est un autre compteur, jusqu'à 97 simultanément pour M3.

Face à l'ensemble des résidus, la représentation ciblée économise 44 773 développements. Le calcul direct équipé des mêmes distinctions retrouve tous les gestes. Son temps cumulé dans les appels est inférieur dans les deux ordres, 1 213 contre 1 424 ms puis 1 232 contre 1 406 ms. Les mesures de CPU complet ne classent pas les deux approches dans le même ordre à chaque fois. Conserver le contrat explicite pour l'apprentissage et la vérification, prendre le calcul direct comme témoin fort.

## Vérification

Node 24, 21 tests. 632 processus isolés, 5 120 acquisitions, 104 448 évaluations avec témoins et répétitions, 931 244 commandes rejouées. Les noms par base dans `forward.cases` et `reverse.cases` permettent de retrouver les résultats de chaque condition, les échecs et les premières divergences. Les séquences, retours vérifiables et projections sont dans les archives par dictionnaire et ordre. Le diagnostic des 16 profils est ultérieur au gel et n'a aucun droit de décision.

```sh
node --test tests/unified/common-continuity-process.test.mjs tests/unified/common-temporal-induction.test.mjs tests/unified/common-service-network.test.mjs tests/unified/common-service-interval.test.mjs tests/unified/common-continuity-verdict.test.mjs
node scripts/unified/continuity-trials.mjs docs/unified/evidence/U800
node scripts/unified/continuity-verdict.mjs
node scripts/unified/continuity-contrasts.mjs
```

Niveau V4 dans une classe synthétique à conventions stables, avec échecs d'adaptation aux conventions inversées. Ces structures sont désormais exposées. Aucun motif de promotion ou de candidature D. Aucune modification du défaut, des spécialistes ou du site.
