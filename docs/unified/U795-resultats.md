# U795b · La mémoire économise des recherches, la règle fixe fait aussi bien ou mieux

[Gel e2edb92f5](https://github.com/yannick-fontan-1981/sra-playground/tree/e2edb92f56f0d25547c1ad4a449b30913fd3143d) · [Protocole](U795-protocole.md) · [Preuve](evidence/U795b-native.json.gz) · [Dossier de SS02](distillation/SS02.md)

**Aucune commande modifiée.** Les 14 bras depuis l’ouverture ordinaire produisent les mêmes séquences et les mêmes scores jeu par jeu. K isolé finit 2/10 jeux et 32/80 niveaux sur A, 8/30 et 52/190 sur B, soit 10/40 et 84/270 en 2 716 gestes. Aucun undo ou reset. Le pilote intact et le relais n’ont pas été changés. Les 560 exécutions ont totalisé 38 024 gestes rejoués en 357,17 s de campagne sur quatre travailleurs. Aucune mesure du jury.

## Premier changement causal

L’effet porte sur le choix d’une méthode dans SS02. Dans l’ouverture du troisième niveau, la recherche ordinaire dépense 7 500 développements avant de céder la place à la décomposition. Au geste local 5, une charge laisse un appui. Le mobile y entre au 22 et en sort au 23. Au 25 il active une marque. La présence des charges seules ne rend pas compte de ce changement. Au 34, une charge assure l’occupation qui permet l’entrée au 44. Au 47, le crédit confirme le parcours sans fournir d’image supplémentaire. Le crédit est le geste global 98.

Dès le 99, le modèle retrouve le besoin de maintien, les rôles, l’orientation du contact et les signes, puis change la priorité. Il explore 181 états sur cette ouverture. La préférence intervient encore aux gestes 185, 303, 371 et 411. Cinq consultations utiles à la recherche, une seule induction. Les 502 commandes demeurent celles de U794. Le cache de disposition réapprend cinq fois sans reconnaître un nouvel usage. Ni la suppression de la lecture du support, ni celle de la lecture de l’accès ne laissent naître la préférence.

| Bras | Première priorité SS02 | États SS02 | États A+B | Unités de transition A+B | CPU pilote en s |
|---|---:|---:|---:|---:|---:|
| prior | — | 57 968 | 493 585 | 7 824 364 | 49,19 |
| observe | — | 57 965 | 493 582 | 7 871 321 | 49,33 |
| cargo | 185 | 27 845 | 463 462 | 7 749 023 | 46,53 |
| model | 99 | 20 345 | 455 962 | 7 719 035 | 49,30 |
| early | 52 | 12 845 | 448 462 | 7 689 047 | 50,22 |
| fixed | 52 | 12 845 | 448 462 | 7 688 977 | 50,36 |
| plain | 52 | 12 845 | 448 462 | 7 688 977 | 49,17 |
| surface | — | 57 965 | 493 582 | 7 871 272 | 48,90 |
| passage | — | 57 965 | 493 582 | 7 871 272 | 48,33 |
| cache | — | 57 965 | 493 582 | 7 871 321 | 48,61 |
| forget | — | 57 965 | 493 582 | 7 871 272 | 49,95 |
| flat | 99 | 20 345 | 455 962 | 7 719 035 | 48,45 |
| direct | 99 | 20 345 | 455 962 | 7 719 035 | 46,78 |
| permuted | 99 | 20 345 | 455 962 | 7 719 035 | 49,08 |

Le retrait de la présence transitoire du mobile retarde l’induction d’un crédit. Le témoin anticipé admet une analogie sur les seuls événements publics du premier épisode avant d’avoir observé une coupure. La règle fixe restreinte et la priorité inconditionnelle obtiennent le même minimum en développements et économisent encore 70 unités de transition. La dernière engage sept tentatives supplémentaires suivies d’un retour immédiat sur SS04, SS05 et SS07. Il n’y a pas de pénalité visible de ces refus dans le débit de transitions. Toutes les variantes actives, y compris les règles fixes, conservent l’instrumentation de l’expérience. Le bras antérieur l’omet.

**Plafond de preuve.** Les 37 623 développements évités face à U794 représentent 7,62 % du total et 64,90 % des développements de SS02. Seuls 37 620 de ces développements sont isolés contre l’observation sans effet. Les trois restants varient avec les unités déjà débitées par la mesure. L’économie totale est de 105 329 unités de transition face à U794. Le coût CPU ne suit pas ce rapport. Une seule série partagée, 49,30 s pour le pilote contre 49,19 s précédemment, ne démontre aucune accélération générale.

Le nouveau suivi a commencé sur SS02, SS03 et SS04. Sur SS04 deux épisodes sont écartés pour divergence de loi. Sur SS03 le lecteur s’arrête avant de pouvoir apprendre. La méthode ne produit de rappel utile que sur SS02. L’examen direct avec les mêmes prémisses, le catalogue plat et la permutation reproduisent l’ordre et les gestes. Le mécanisme d’apprentissage a donc une conséquence mesurée, sans supériorité établie de la hiérarchie ou du souvenir sur une règle fixe. La compétence et les hypothèses de portée sont fournies. Le modèle lie une expérience à un ordre de consultation pour la durée d’un univers.

## Périmètre de K

19 ouvertures ont fourni une lecture, 17 une action, 14 un premier crédit. Les 30 arrêts comprennent 21 absences d’opérateur relié à la situation, sept limites de capacité, un défaut de différence exploitable et un échec de réalisation du mouvement. 328 occasions de choix multiples et 2 367 continuations. Le maximum est de 29 branches sur 32. Sur 2 746 événements, médiane 6,65 ms, p95 12,12 ms, pointe 1 608 ms. Maximum du processus de travail communiqué par le banc 984 772 Kio. Le prochain test doit distinguer l’initiative de K et les crédits de H dans une partie réellement partagée.

```sh
node scripts/unified/service-order-verdict.mjs
node --test tests/unified/common-service-history.test.mjs tests/unified/common-service-order-verdict.test.mjs
```
