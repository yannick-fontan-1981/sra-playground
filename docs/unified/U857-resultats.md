# U857b · Conserver une fonction et réexaminer sa portée

[Protocole](U857-protocole.md) · [Fiche du jeu](distillation/LS20-L7.md) · [Registre HK](U850-distillation.md) · [40 départs](evidence/U857b-general.json.gz) · [Retraits](evidence/U857b-cases.json.gz) · [270 niveaux](evidence/U857b-levels.json.gz)

Sur A+B exposé, **17 jeux et 131 niveaux** pour K instruit, **15 et 119** pour K sans enseignement, **40 et 270** en 7 078 gestes pour H conservé. Les 119 crédits initiaux tiennent. CATR passe du silence à six crédits, LS20 d’un à sept. Deux ruptures sont franchies puis dix niveaux supplémentaires deviennent accessibles. Les 38 autres trajectoires restent identiques. Face à l’élève U856b, un jeu partiel est achevé avec 63 gestes de plus et un niveau de plus. Sur le reliquat de 139 niveaux, 23 sont ouverts sans crédit et 116 ne sont pas encore atteints.

| Axe | Réalisation vérifiée | Limite et suite |
|---|---|---|
| G | Extension du champ, recherche de renouvellement et calcul d’une suite de onze gestes après deux rencontres. | Perdre l’information hors champ ou rester local coûte un crédit. Le prochain besoin concerne des actions dont l’effet dépend d’autres actions. |
| M | Conservation de fonctions découvertes dans la partie. Réemploi d’un déplacement secondaire et réancrage des rôles. Au 359, conserver le chemin sert deux besoins. | Critères de liaison et de maintien programmés. Tester la mobilisation d’un effet conjoint inconnu avant de l’essayer. |
| R | L’absence de preuve de présence n’invalide pas à elle seule l’existence. La mesure de mouvement au 352 dément la première portée, la prévision révisée tient au 362. | L’éditeur mobile a une autre période. Tester l’invariance contextuelle d’une prédiction et la portée de sa réfutation. |

## Attribution du dernier crédit

| Contraste à budget identique | Aucun | A seul | B seul | A et B | Interaction |
|---|---:|---:|---:|---:|---:|
| A rôles réancrés, B déplacement secondaire, échelle conservée | 6 | 6 | 6 | 7 | +1 |
| A terrain partagé, B maintien conditionnel du chemin | 6 | 6 | 6 | 7 | +1 |

Les deux contrastes concernent **la même victoire**. Le premier dépend d’acquis locaux dans la partie de K. Le second dépend de l’accès de plusieurs raisonnements au terrain courant et de la décision de continuer. Les trois retraits de ce second croisement donnent exactement la même trajectoire, premier écart au geste 359. Aucune différence de score sur les cinq autres comparaisons ciblées pour ces deux croisements. La révision de portée reste nécessaire mais ne permet pas de gagner si elle provoque une interruption injustifiée.

Sans réemploi des observations du niveau précédent, K termine le sixième niveau puis s’arrête au septième après 439 gestes cumulés. Sans remise explicite de l’échelle ou de l’ordre des encres, il conserve les 388 gestes. La mesure de surface nouvelle est ici dispensable. Le remplacement de la proposition de visibilité cumulative par son opposée restitue les 325 gestes de l’ancien cours sur le nouveau noyau. La coupure de la liaison restitue les 40 trajectoires du témoin. Le calcul passif modifie un trajet sans gagner de crédit. La formation tardive fait de nouveau perdre CATR. Le calcul direct muni des mêmes hypothèses, l’ordre inversé et le catalogue plat conservent le résultat. Le gain ne permet donc pas d’attribuer une supériorité au seul mode de consultation.

K instruit effectue 396 consultations mesurées, 237,33 ms cumulées, médiane 0,242 ms, p95 2,319 ms et maximum 31,242 ms hors coût du reste du pilote. L’extension intervient dans 353 commandes. Le redémarrage répète les décisions sans H. Il y a bien spécialisation locale et mobilisation après **enseignement explicite V1**. L’apprentissage persistant hors partie et le transfert indépendant restent à établir.

## Mesures sur 40 départs

Cinq séries appariées, 21138 gestes rejoués. Le précédent K isolé U851b est la référence des colonnes +, − et Identiques. L’égalité porte sur la trajectoire du jeu. Temps en ms, chargement médian du lecteur et durée de décision avant émission. Pic de mémoire en Kio. CPU cumulé des processus. Les exécutions concurrentes limitent la comparaison des durées. Les refus de dépense ne donnent aucun dépassement du plafond de 32 branches.

| Variante | Jeux | Niveaux | Gestes | + | − | Identiques | Nœuds | Transitions | Coupures | CPU | Chargement médian | Choix médian | p95 | max | Pic |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| empty | 15 | 119 | 4087 | 0 | 0 | 40 | 456684 | 11220483 | 3 | 119870 | 446.7 | 4.79 | 9.08 | 1818.2 | 335668 |
| active | 17 | 131 | 4442 | 12 | 0 | 38 | 471803 | 12664352 | 3 | 122906 | 442.6 | 4.59 | 9.25 | 1336.8 | 330292 |
| passive | 15 | 119 | 4080 | 0 | 0 | 39 | 458194 | 11309313 | 3 | 122152 | 446.7 | 4.91 | 9.32 | 2245.6 | 317444 |
| unlinked | 15 | 119 | 4087 | 0 | 0 | 40 | 456684 | 11227727 | 3 | 125593 | 446.2 | 5.15 | 9.77 | 2196.8 | 352280 |
| restart | 17 | 131 | 4442 | 12 | 0 | 38 | 471803 | 12664352 | 3 | 125813 | 442.3 | 4.86 | 9.61 | 1962.8 | 317740 |

| Source de développement | K sans leçon | K instruit | H conservé |
|---|---|---|---|
| 5 officiels locaux | 3 jeux, 21/33, 415 gestes | 4 jeux, 27/33, 739 gestes | 5 jeux, 33/33 |
| 35 créations | 12 jeux, 98/237, 3672 gestes | 13 jeux, 104/237, 3703 gestes | 35 jeux, 237/237 |

## Contrôles ciblés

11782 gestes rejoués sur six cas de développement. Les deltas de cette table se rapportent à l’élève instruit précédent. La colonne Formation agrège les compteurs de perception, de mobilisation et de construction enregistrés par l’extension avant décision. Les nœuds et les transitions couvrent le moteur entier. Les mesures n’impliquent aucun avantage sur le coût tant que les suites obtenues diffèrent.

| Variante | Niveaux | Gestes | + | − | Choix avec l’extension | Formation | Nœuds | Transitions | CPU ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| previous | 15 | 414 | 0 | 0 | 277 | 183944 | 15683 | 1739743 | 11743 |
| immediate | 15 | 414 | 0 | 0 | 277 | 192507 | 15683 | 1758489 | 13526 |
| fresh | 15 | 528 | 0 | 0 | 404 | 279177 | 15842 | 1934267 | 13902 |
| schema | 15 | 528 | 0 | 0 | 404 | 275916 | 15842 | 1932173 | 14198 |
| roles | 15 | 474 | 0 | 0 | 350 | 224339 | 15880 | 1834416 | 11465 |
| motion | 15 | 529 | 0 | 0 | 405 | 278512 | 15889 | 1936054 | 15806 |
| joined | 16 | 477 | 1 | 0 | 353 | 224824 | 15810 | 1837346 | 15604 |
| derive | 16 | 477 | 1 | 0 | 353 | 228088 | 15810 | 1840610 | 15041 |
| unordered | 16 | 477 | 1 | 0 | 353 | 224824 | 15810 | 1837346 | 14977 |
| erased | 15 | 529 | 0 | 0 | 405 | 285184 | 15673 | 1932271 | 14276 |
| local | 15 | 514 | 0 | 0 | 390 | 235442 | 15598 | 1879145 | 13370 |
| clock | 15 | 470 | 0 | 0 | 346 | 219172 | 15857 | 1826401 | 13932 |
| supply | 16 | 477 | 1 | 0 | 353 | 224591 | 15813 | 1837115 | 13855 |
| last | 16 | 477 | 1 | 0 | 353 | 224824 | 15810 | 1837346 | 13478 |
| solid | 15 | 466 | 0 | 0 | 342 | 218940 | 15820 | 1822293 | 13074 |
| range | 15 | 480 | 0 | 0 | 356 | 235218 | 15863 | 1850343 | 13353 |
| separate | 15 | 525 | 0 | 0 | 401 | 257126 | 15766 | 1914484 | 14121 |
| cancel | 15 | 525 | 0 | 0 | 401 | 258198 | 15782 | 1911590 | 13416 |
| cancelapart | 15 | 525 | 0 | 0 | 401 | 257126 | 15766 | 1914484 | 13118 |
| ignored | 16 | 477 | 1 | 0 | 353 | 224824 | 15810 | 1837346 | 12496 |
| direct | 16 | 477 | 1 | 0 | 353 | 185807 | 15810 | 1798329 | 12888 |
| reverse | 16 | 477 | 1 | 0 | 353 | 224824 | 15810 | 1837346 | 12448 |
| flat | 16 | 477 | 1 | 0 | 353 | 229840 | 15810 | 1842362 | 13041 |
| first | 4 | 122 | 0 | 11 | 0 | 30505 | 691 | 396019 | 9260 |
| late | 10 | 446 | 1 | 6 | 320 | 175598 | 15702 | 1298039 | 11885 |

## Reproduction

Le premier lancement des contrôles ciblés a été refusé par le banc avant toute partie à cause d’une majuscule dans le nom d’un bras. La [correction du nom](https://github.com/yannick-fontan-1981/sra-playground/commit/77c3f70f0e8635c86c89537a5929ecd6d4333046) et le test associé ont précédé la reprise **des deux séries** sur ce même gel. Les 200 trajectoires et les 200 empreintes de décision de la série générale initiale sont identiques après reprise. Le bilan compte une seule fois les 21 138 gestes de cette série. Avec les contrôles, **32 920 gestes** sont vérifiés.

[Options](../../scripts/unified/transmission/visibility.mjs) · [Relecture et assertions](../../scripts/unified/transmission/visibility-results.mjs) · [Règle commune de reprise](../../scripts/unified/transmission/matched.mjs). Avec Node 24, depuis la racine du dépôt.

```powershell
node --max-old-space-size=6212 scripts/unified/transmission/visibility-results.mjs
```

La prochaine famille prélevée sur les dossiers autorisés oppose l’alignement direct à une combinaison conditionnelle. Le dossier du professeur reste séparé de l’élève. Aucun lancement du jury ni changement du pilote, des exclusions ou du site.
