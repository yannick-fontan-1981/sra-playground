# U794b · SS02 entièrement reconstruit par K

[Protocole](U794-protocole.md) · [Révision 8045db1a1](https://github.com/yannick-fontan-1981/sra-playground/tree/8045db1a16af046ebb897a0880d6fd4a974a97e2) · [Fiche de distillation](distillation/SS02.md) · [Preuve native](evidence/U794b-native.json.gz)

**SS02, 8/8 en 502 gestes par K seul.** H, le pilote intact, gagne déjà les huit niveaux en 444 gestes. L’écart de 58 gestes est de 13,1 %. L’intérêt du résultat est que K retrouve la réussite complète en partant de ses propres mesures, intentions, recherches et commandes. C’est une réussite du modèle isolé sur une ouverture de développement travaillée. Aucun nouveau succès indépendant.

## Premières ruptures

Les 51 premières commandes de H et K sont identiques. À la 52ᵉ, H choisit 4 et K choisit 1. Les trajectoires divergent ensuite. Le lecteur se trouve dans le graphe privé de U794a. Il reçoit les pixels publics, le menu et le budget. Le mode solo n’instancie aucun proposant historique. Le calcul d’affectation de permutation est borné aux lignes 36–66 et le module de projets de l’atlas aux seuls budgets des lignes 11–18. La méthode spécialisée de traitement des matières est absente. Le second lecteur rejoue le parcours obtenu et vérifie l’ensemble des événements à l’identique.

| Niveau | Gestes de K | Cumul | Ce qui permet la suite |
|---|---:|---:|---|
| 1 | 24 | 24 | Contact, support créé puis emprunté et changement d’accès observé |
| 2 | 27 | 51 | Pas de condition de passage à maintenir dans la lecture |
| 3 | 47 | 98 | [U791](U791-resultats.md), charge gênante et position de l’opérateur |
| 4 | 86 | 184 | [U792](U792-resultats.md), ressources disponibles et entrave révisable |
| 5 | 118 | 302 | [U793](U793-resultats.md), besoins de livraison et d’arrivée à couvrir ensemble |
| 6 | 68 | 370 | Recalculer le stock après avoir réservé les porteurs et leurs accès |
| 7 | 40 | 410 | Affectations sur terrain praticable et coût des changements de côté |
| 8 | 92 | 502 | Réfuter une affectation insuffisante et en réaliser une autre |

### Ce qui a réellement été construit au cours du jeu

- Au geste 303, pour rendre les deux occupations possibles, l’hypothèse de départ demande trois transformations aux endroits 167, 190 et 210. L’analyse des charges qui peuvent les réaliser révèle à son tour la nécessité de 166 dans cette hypothèse. Les quatre objets libres suffisent. La simulation consacre 61 gestes au maintien et sept à l’arrivée.
- Au geste 371, trois placements doivent être simultanés sur terrain sec. Un changement d’axe exige de revenir sur un autre côté d’un objet. Le traitement tient compte de ce déplacement et ne considère pas chaque occupation précoce comme un progrès permanent. 32 gestes puis huit pour sortir.
- Au geste 411, la première combinaison de porteurs est 124, 152 et 231. Elle exige sept conversions, alors qu’il ne reste que six charges. K réexamine ses hypothèses. En réservant la charge placée en 252 à la place de 231, il trouve six demandes compatibles. La charge en 231 peut désormais fournir un des appuis. La simulation livre en 71 gestes puis atteint le but en 21.

Les indices de cellules sont locaux aux observations et figurent dans les preuves pour permettre l’inspection. L’attribution est une hypothèse révisable qui ordonne la simulation. L’identité permanente des objets interchangeables n’est pas déduite des seules images. Les occupations et les supports produits sont contrôlés après chaque livraison. Les marques restent occupées sur les 6, 7 et 20 images intermédiaires des trois reprises. Les trois gestes terminaux donnent des crédits sans nouvelle image.

## Départager les explications

Chaque retrait repart de la première image. Les échecs ci-dessous sont des arrêts de proposition après un préfixe de commandes identique. Ce sont des dépendances à cette politique et à ces budgets. L’impossibilité d’un meilleur plan n’en découle pas.

| Calcul | Jeux | A sur 80 | B sur 190 | SS02 sur 8 | Gestes A+B |
|---|---:|---:|---:|---:|---:|
| U793 | 9 | 32 | 49 | 5 | 2 516 |
| Autoriser le passage par une marque réservée, omettre l’accès initial ou les deux | 9 | 32 | 49 | 5 | 2 516 |
| Sans affectation à sec ou sans coût des changements de côté | 9 | 32 | 50 | 6 | 2 584 |
| Première attribution imposée ou emprunt d’un porteur réservé | 9 | 32 | 51 | 7 | 2 624 |
| K, direct et ordre permuté, chacun | **10** | **32** | **52** | **8** | **2 716** |
| Première offre admissible | 8 | 25 | 41 | 8 | 2 230 |

Le contraste factoriel sur les occupations promises et l’accès du porteur vaut 8 − 5 − 5 + 5 = **+3 crédits** sur un parcours séquentiel. Une seule rupture est ainsi établie au niveau 6, les deux crédits suivants dépendent de son franchissement. Les contrôles des niveaux 7 et 8 arrivent aux préfixes de 370 et 410 commandes, respectivement. La première offre fonctionne sur SS02 mais coûte deux jeux à l’échelle des 40 départs. Le direct et l’inversion de l’ordre reproduisent toutes les commandes du modèle. Aucun avantage spécifique attribué à la représentation sur le direct.

| Première décision | Commande | Budget de gestes | Développements du nouveau calcul | Développements totaux | Unités de transitions totales |
|---|---:|---:|---:|---:|---:|
| 303 | 2 | 116 | 121 | 9 778 | 131 314 |
| 371 | 2 | 65 | 301 | 9 289 | 93 558 |
| 411 | 1 | 101 | 75 | 7 618 | 123 493 |

Les six derniers niveaux commencent chacun par une tentative de 7 500 développements qui échoue. Sur les 502 gestes, huit projets commencent et 494 suites sont revérifiées. L’économie à tester concerne donc la mobilisation de la méthode au bon moment autant que le coût de l’opérateur. Le fait d’obtenir un crédit après un nouvel ordre de recherche n’établirait pas à lui seul l’intérêt de la mémoire. Il faudra comparer à un ordre fixe, à un calcul direct et à la même décision sans lecture du souvenir.

### Bilan de la campagne

480 départs, 30 858 gestes vérifiés en 302,05 secondes sous quatre travailleurs. Pour le modèle, 2/10 jeux dans A et 8/30 dans B. Quatorze premiers crédits, 17 départs avec action, 328 arbitrages multiples. Les parcours de 39 jeux sont identiques entre U793 et K. Les dix réussites de K sont AMZE, CAVA, DIM6, DNOI, FT09, SB26, SS02, SS07, SYME et ZIPP. Aucune annulation ou réinitialisation. Les résultats de H et des relais antérieurs demeurent séparés.

493 585 développements, 7 824 364 unités de transition et 85 348 tests, largeur maximale 29 sur 32. Médiane 6,58 ms, p95 12,39 ms, maximum 1 622 ms sur 2 746 événements. Temps CPU mesuré du pilote 49,47 s. Les 16 formes présentes dans les comptes rendus ne résument pas les calculs procéduraux ajoutés. Le coût des six recherches initiales, la politique de reprise et l’absence de transfert indépendant restent ouverts. U447z et les droits de développement sont inchangés.

```sh
node scripts/unified/joint-approach-verdict.mjs
node --test tests/unified/common-joint-approach.test.mjs tests/unified/common-joint-approach-verdict.test.mjs
node scripts/unified/distillation-register.mjs
```
