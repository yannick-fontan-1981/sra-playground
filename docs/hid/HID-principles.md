# HID · Décider avec une compréhension partielle

**Un niveau supplémentaire sur DIM5, aucune perte de niveau sur les 137 jeux.** Les nouvelles décisions interviennent sur les sept jeux retenus après [l'analyse des acquis de CAVA](HID-impact.md) et sur trois autres jeux. Sur les 130 jeux hors du groupe initial, on observe des changements de comportement mais aucun gain de score.

## Résultats des parties autonomes

| Mesure | Témoin | Avec principes indépendants |
|---|---:|---:|
| Jeux terminés sur 137 | 16 | 16 |
| Niveaux gagnés sur 923 | 151 | 152 |
| Niveaux effectivement abordés | 272 | 273 |
| Actions demandées au moteur | 8 764 | 8 840 |
| Actions laissant la grille inchangée | 3 580 | 3 544 |
| Durée cumulée du jeu, en secondes | 700,582 | 686,416 |

Les 151 niveaux gagnés en commun ont les mêmes commandes et états publics, y compris les 83 clics de CAVA. Les 76 gestes supplémentaires proviennent de DIM5. Les temps sont mesurés sur machines partagées, une seule fois par configuration. Ils ne démontrent pas une accélération.

| Jeu | Niveaux avant → après | Premier geste différent depuis L1 | Gestes des nouveaux principes | Grille inchangée, avant → après |
|---|---:|---:|---:|---:|
| **DIM5** | **1 → 2** | 30 | 80 | 62 → 59 |
| DIM6 | 3 → 3 | 96 | 4 | 60 → 56 |
| RSWP | 0 → 0 | 1 | 2 | 5 → 0 |
| SS16 | 0 → 0 | 15 | 1 | 60 → 64 |
| SS21 | 0 → 0 | 31 | 1 | 44 → 44 |
| SS24 | 0 → 0 | 5 | 1 | 68 → 69 |
| SS25 | 0 → 0 | 5 | 1 | 65 → 69 |
| DIM2 | 2 → 2 | 80 | 36 | 54 → 30 |
| DIM4 | 0 → 0 | 1 | 8 | 62 → 59 |
| DIMS | 1 → 1 | 41 | 1 | 53 → 47 |

Les sept premières lignes constituent le groupe initial. Le pilote a ensuite reproduit leurs trajectoires lors de la campagne du catalogue. Les 127 jeux absents du tableau ont les mêmes trajectoires que le témoin. Sur SS16, SS24 et SS25, les séquences comportent respectivement quatre, un et quatre gestes supplémentaires laissant la grille inchangée. Ce décompte porte sur toutes les décisions, y compris celles qui suivent une sonde. Une grille modifiée ne signifie pas nécessairement que l'objectif se rapproche.

## Ce que le pilote sait désormais faire séparément

1. **Tester une sélection ou un déplacement sans connaître la sortie.** En l'absence de plan retenu, [l'enquête locale](../../src/gsa/local-inquiry.mjs) réemploie la géométrie des déplacements et conserve les origines concurrentes. Avec des directions, elle peut tester la sélection du mobile. Sinon, elle sonde une destination commune. Deux points au maximum sont testés par niveau. Un changement local reste ambigu. La confirmation d'un déplacement demande notamment un départ unique, une arrivée compatible et un repère stable.
2. **Poursuivre une obligation locale.** [La simulation](../../src/gsa/subgoals.ts) peut prévoir une livraison, une arrivée, la préparation d'un appui ou sa sortie. Quand l'ensemble reste hors de portée, elle peut proposer une séquence améliorant le nombre d'obligations satisfaites selon le modèle courant. Les retours sont vérifiés à chaque action par [le raisonnement sur les rôles](../../src/gsa/roles.ts).
3. **Composer les obligations en une prévision complète.** Le pilote combine les séquences simulées, compte les changements de mobile, maintient les autres objets dans la simulation et envisage une traction comme hypothèse rivale de la poussée. La recherche est bornée. Son échec ne démontre pas que le niveau est impossible.

Les 49 actions de plans locaux donnent 47 confirmations, une réfutation et un changement indéterminé. Les huit sondes de sélection donnent quatre réfutations et quatre changements indéterminés. Les deux sondes de déplacement sur RSWP modifient la grille sans établir un déplacement. Seule la composition des objectifs apporte un niveau de plus dans cette campagne. Les principes n'ont pas tous été isolés par des campagnes de retrait distinctes.

## Vérification sur DIM5

Le premier niveau reprend exactement les 29 actions du témoin. Au niveau 2, le témoin commence par une direction et finit par épuiser ses 80 actions. Le nouveau plan commence par changer de mobile. Il prévoit 76 gestes, dont 13 changements de mobile et 63 directions. Les 75 premiers retours concordent avec le modèle et le moteur accorde le niveau au geste 76.

La relecture des observations publiques confirme la progression du modèle. Les six emplacements de livraison se remplissent aux gestes 3, 9, 19, 23, 46 et 67 du niveau. Les trois mobiles doivent encore rejoindre leurs positions finales. Au niveau 3, le premier plan local prévu sur sept gestes est réfuté au quatrième et sa suite est abandonnée. Le niveau reste non résolu.

## Contrôles et reproduction

- [Campagne GitHub Actions](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51387525540) sur les révisions `ebe2ff03` (GSA avec HID complet de CAVA) et `1b532634` (nouveaux principes). Les 48 lots sont terminés en 184 secondes avec un pic de 20 lots simultanés. Les 137 trajectoires témoins correspondent à la précédente campagne.
- Le banc utilise le même moteur natif et les mêmes grilles initiales, graines, groupes d'exclusion et plafonds par niveau dans chaque paire. Un processus de décision anonyme par jeu, un seul worker, démarrage au niveau 1, aucune commande du solveur SIC, aucun oracle ni intervention humaine ou de Codex dans les décisions. GSA réutilise ses primitives communes d'observation et de transition. Les parcours historiques n'entrent pas dans le pilote.
- Le développement s'est appuyé sur les observations publiques des sept jeux. Les identifiants ne servent qu'au banc et au rapport. Les 650 niveaux inaccessibles au candidat depuis L1 n'ont pas été évalués. Une seule graine par jeu. Aucune conclusion sur d'autres ouvertures.
- Compilation TypeScript réussie, parité des 50 cas historiques, 53 tests HID et 4 tests de simulation locale réussis. Le rapport régénéré depuis [les 274 reçus](HID-principles-receipts.tar.gz) est identique au [résultat enregistré](HID-principles.json). Une copie volontairement altérée a été rejetée.

Depuis la racine du dépôt sous Node 24, utiliser un nouveau répertoire de données.

```sh
mkdir principles-data
tar -xzf docs/hid/HID-principles-receipts.tar.gz -C principles-data
node scripts/hid/principles-report.mjs principles-data rapport.json
node --test tests/hid/local-inquiry.test.mjs tests/gsa-subgoals.test.mjs
```

Prochain essai recommandé sur les jeux SS, comparer la réaction du mobile à une direction après sélection avec celle que prédit l'hypothèse concurrente. Une sélection visible seule ne suffit pas à prouver qu'on a repris le contrôle.
