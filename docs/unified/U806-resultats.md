# U806b · Préparer une expérience quand le trajet complet manque

[Protocole](U806-protocole.md) · [Code gelé](https://github.com/yannick-fontan-1981/sra-playground/tree/1ad70d9d73f222831fcc0eae5b6ce3c9283d86cd) · [Preuves A+B](evidence/U806b-native.json.gz) · [Vérification](../../scripts/unified/activation-verdict.mjs) · [Registre de distillation](distillation/registre.md)

**K passe de 10 à 12 jeux terminés et de 84 à 95 niveaux sur les 270 des 40 parties ouvertes.** A passe de 2 à 4 jeux et de 32 à 43 niveaux. B garde ses 8 jeux et ses 52 niveaux, commandes inchangées. Aucun jeu ni niveau perdu dans le bras principal. Les 12 jeux terminés sont AMZE, CAVA, DIM6, DNOI, FT09, SB26, SS02, SS04, SS05, SS07, SYME et ZIPP. H U722 termine déjà les 40 parties. Les deux reconstructions supplémentaires concernent des diagnostics de développement. Le jury reste fermé. Aucun gain indépendant établi.

## Première décision et test causal

| Jeu | K antérieur | K7 | Premier écart de commande | Ce qui a changé |
|---|---:|---:|---|---|
| [SS02](distillation/SS02.md) | 8 | 8 | 10, 3 devient 1 | Autre réalisation du même besoin en 502 commandes |
| SS03 | 0 | 6 | 1, 4 devient 2 | 141 développements produisent un projet complet de 40 pas. Le septième départ épuise la recherche |
| [SS04](distillation/SS04.md) | 6 | 8 | 140, 4 devient 1 | Étapes utiles et accès avec contournement plus cher. Les crédits supplémentaires arrivent aux gestes 327 et 412 |
| [SS05](distillation/SS05.md) | 6 | 8 | 282, abstention puis 2 | Un contact de secours révèle un effet. Une seconde expérience confirme son état intermédiaire, réfute l'état complet puis permet la reprise |
| SS06 | 0 | 1 | 1, abstention puis clic (12, 30) | Quatre pas d'enquête. Une charge arrive en 250 et le réflecteur en 251 au lieu de 249 et 250. Nouveau trajet de 29 pas et crédit. Au départ suivant, échec après onze pas |

Les deux interventions sont la reprise d'un contact libre après l'échec de la première recherche et l'organisation d'une expérience sur une activation conjointe. Sur SS05, U795, le premier mécanisme et le second isolément obtiennent chacun six crédits, les deux réunis huit. Interaction **+2 niveaux et +1 partie**, entièrement sur cette source. Le second seul suffit aux neuf autres gains de niveaux. Il n'existe pas de preuve que la reprise tardive soit le seul moyen d'organiser cette expérience. La politique qui prévoit déjà un contact dès le manque d'appui local retrouve tous les gestes avec moins de calcul.

Onze recherches orientées vers l'activation produisent cinq projets atteignant la destination et deux projets intermédiaires utilisables. Trois enquêtes de conjonction atteignent leur dernier geste. Toutes confirment les contacts attendus, toutes réfutent une autre partie de la projection. Le troisième cas est [SS07](distillation/SS07.md), dont une suite trouvée par la recherche existante remplit le nouveau contrat. Ses gestes sont inchangés. Une qualification nouvelle de l'intention ne suffit pas à démontrer un gain.

## Comparaisons réelles

Durée CPU du parcours dans le pilote de chaque bras, cumulée en secondes. P95 de la durée de considération, d'engagement et de retour par occasion en millisecondes. Quatre travailleurs en concurrence, une campagne de 505,7 s. Les rangs de vitesse demandent confirmation sur séries alternées.

| Bras | Jeux | Niveaux | Gestes | Développements | Arêtes débitées | CPU s | P95 ms |
|---|---:|---:|---:|---:|---:|---:|---:|
| prior | 10 | 84 | 2 716 | 455 962 | 7 719 035 | 51,3 | 13,364 |
| contact | 10 | 84 | 2 719 | 515 840 | 7 977 583 | 51,2 | 13,374 |
| activation | 11 | 93 | 3 171 | 405 961 | 8 475 047 | 51,8 | 13,05 |
| model | 12 | 95 | 3 277 | 448 095 | 8 891 508 | 55,5 | 12,566 |
| watch | 11 | 93 | 3 171 | 405 964 | 8 475 309 | 51,2 | 12,091 |
| complete | 11 | 92 | 3 130 | 487 668 | 8 637 967 | 54,1 | 12,978 |
| early | 11 | 93 | 3 177 | 465 327 | 8 796 426 | 53,5 | 12,313 |
| transient | 12 | 95 | 3 277 | 448 150 | 8 891 596 | 56,2 | 13,967 |
| unsupported | 12 | 95 | 3 277 | 438 045 | 8 848 680 | 53,4 | 12,406 |
| immediate | 12 | 95 | 3 297 | 425 404 | 8 848 680 | 55,5 | 12,41 |
| cut | 11 | 87 | 2 892 | 506 852 | 8 342 895 | 53 | 12,524 |
| adjacent | 11 | 87 | 2 902 | 492 812 | 8 320 016 | 52,5 | 12,323 |
| all | 12 | 95 | 3 273 | 434 535 | 8 679 673 | 57,1 | 12,915 |
| distance | 10 | 85 | 2 771 | 496 784 | 8 168 582 | 54,6 | 13,55 |
| occupancy | 9 | 88 | 2 806 | 512 173 | 8 369 765 | 51,9 | 11,95 |
| breadth | 10 | 85 | 2 763 | 503 435 | 8 217 723 | 51,9 | 12,504 |
| direct | 12 | 95 | 3 277 | 448 095 | 8 891 508 | 54,4 | 13,573 |
| permuted | 12 | 95 | 3 277 | 448 095 | 8 891 508 | 57,6 | 14,986 |

* Le seul refus de l’expérience partielle retire les gains de SS05 et SS06. L'interruption à la première activation retire les deux gains de SS04. La préférence qui ignore l'approche de l'acteur fait perdre trois niveaux historiques de SS07.
* La suppression de l'analyse marginale ou la seule proximité enlève huit crédits par rapport au modèle. **Admettre toutes les causes éligibles égale le score et économise quatre commandes et 211 835 arêtes.** L'avantage de la sélection sur ce témoin n'est pas démontré. Ce dernier conserve le calcul de comparaison, puis en ignore le verdict. Le tester sans ce calcul et avec des distracteurs.
* Le calcul direct et la permutation reproduisent les 40 suites. Le direct utilise aussi les nouvelles déductions. Cette comparaison ne permet pas de les attribuer au volume de l'atlas. Les traces du modèle citent 16 formes. Maximum de 29 branches. Pointe à 1 498 ms. 233 recherches, 116 enquêtes, 131 sondes, aucune annulation ni remise à zéro pour le bras principal. La campagne vérifie 55 173 gestes sur 720 parcours.

## Portée et reprise

La famille des effets possibles, l'optimisation de l'ordre de recherche et le partage du budget sont programmés. Les groupes utiles, les bénéficiaires possibles, les trajets et les révisions dépendent des lectures du modèle. La mémoire d'une condition testée est limitée à la scène. Aucun apprentissage durable supplémentaire déclaré. Les spécialistes sont conservés. Les témoins H et U447z, la procédure par défaut et les droits restent inchangés.

Le lecteur trouve un premier geste sur 18 parties. Il s'arrête faute d'opération reliée à l'observation sur 21, faute d'écart exploitable sur une et par limite de capacité sur six autres. Priorités de contrôle, mesurer la cession d'autorité après le nouveau projet et tester comment un mobile peut quitter un appui sans perdre la fonction. Un contact dans un cul-de-sac peut demander une opération indirecte de placement.

```sh
node --test --test-concurrency=2 tests/unified/common-activation.test.mjs tests/unified/common-access-cuts.test.mjs tests/unified/common-surface-program.test.mjs tests/unified/common-surface-facts.test.mjs tests/unified/common-reachable.test.mjs tests/unified/common-regional-access.test.mjs tests/unified/common-surface-lineage.test.mjs tests/unified/common-inquiry-record.test.mjs tests/unified/common-inquiry.test.mjs tests/unified/common-mobility.test.mjs tests/unified/common-initiative.test.mjs tests/unified/common-commitment-window.test.mjs tests/unified/common-receiving-seal.test.mjs tests/unified/common-initiative-relay.test.mjs tests/unified/common-activation-verdict.test.mjs
node --max-old-space-size=8192 scripts/unified/activation-verdict.mjs
node scripts/unified/distillation-register.mjs
```

51 tests passés. Génération des parcours à la révision indiquée dans le protocole, puis construction de l'archive une fois depuis les sorties gelées avec `node --max-old-space-size=8192 scripts/unified/activation-verdict.mjs docs/unified/evidence/U806b-native.json.gz ../u-lab/U806-matrix` à la révision des preuves, vers un fichier encore absent. Relecture indépendante de l'archive et contrôle du registre réussis.
