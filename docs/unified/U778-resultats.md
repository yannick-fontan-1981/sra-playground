# U778b · Une enquête qui aide ici peut évincer un meilleur trajet ailleurs

[Code gelé e9380d0b9](https://github.com/yannick-fontan-1981/sra-playground/tree/e9380d0b920b0decd01282eaa4457ea4675ae2f9) · [Protocole et définition des retraits](U778-protocole.md) · [Archive des 640 exécutions](evidence/U778b-native.json.gz) · [Fiche SS07](distillation/SS07.md)

**K seul passe de 52 à 60 niveaux sur 270.** Aucun des 40 départs autorisés ne perd de crédit contre U776d. Les huit jeux achevés gardent leurs gestes. K gagne deux niveaux sur chacun de SS02, SS04 et SS07, un sur SS08 et un sur SS09. Le bras qui paie le calcul sans autoriser le geste conserve 52 niveaux. Les 18 284 commandes de la matrice ont été contrôlées en rejeu natif. Les essais appartiennent au développement, sans qualification externe, transfert de mémoire entre jeux, secours ni changement du pilote.

## Décisions et attribution

Sur SS07, une traversée à pied des marques demanderait au moins trois dépenses. Deux charges sont visibles et une est à portée. Une autre voie doit intervenir si les lois supposées tiennent. Le modèle construit une expérience au site 129 et remonte aux deux fonctions de contact nécessaires à la transformation d’une charge. L’affectation change la première action de la droite vers le haut. Au geste 21, une condition se révèle, ce qui dément l’effet d’ensemble. Sans les échanges à distance, le modèle s’arrête à cette expérience. Avec eux, il franchit deux niveaux.

| Départ | Aucune des deux aides | Enquête seule | Attribution seule | Deux aides | Interaction |
|---|---:|---:|---:|---:|---:|
| SS05 | 2 | 0 | 2 | 0 | 0 |
| SS07 | 0 | 1 | 0 | 2 | +1 |
| SS09 | 0 | 1 | 1 | 1 | −1 |
| A+B | 59 | 59 | 60 | 60 | 0 |

Sur SS09, chaque aide suffit pour le même crédit. L’interaction négative mesure une redondance. Sur SS05, le trajet complet peut lui-même contenir l’expérience souhaitée. Le bras qui vise directement la fin atteint la condition au quatrième geste après un mouvement initial vers le haut. Le choix initial vers le bas atteint le contact en deux gestes, découvre également une condition puis épuise le calcul. L’égalité agrégée des bras masque ces trois phénomènes.

Sur les dix départs où la nouvelle projection intervient, K construit 407 choix dont 372 prolongent une suite revalidée. Aucun ne diverge du calcul direct ni du premier projet valide sur ces dix départs. Le retrait de la reprise oblige à consommer une recherche par geste. Il perd les huit crédits, avec huit recherches par niveau au maximum. Le retrait des échanges à distance en perd quatre. Réduire chaque rôle à une seule hypothèse, retirer la comparaison à l’issue exacte ou changer le décompte du stock n’affecte aucun geste de la série. Une seule demande comporte la perspective de libérer une nouvelle unité. La mobilisation utile du renouvellement reste à prouver.

Sur les 407 commandes, l’état précis choisi est prévu par le capteur dans 407 cas, confirmé 374 fois, contredit 25 fois et sans mesure à huit crédits. Dans dix des 25 démentis, le capteur avait inclus l’effet réel parmi les possibilités. L’évaluation porte sur la prévision qui motivait le choix. Les autres occurrences de transition comptées dans le modèle antérieur sont exclues de ce dénominateur.

| Départ | Niv. | Gestes | Occasions | Recherches | Développements | Transitions | Suites reprises | Confirmés | Démentis | Non mesurés | Autre issue prévue | Arrêt |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| SS02 | 2 | 51 | 52 | 5 | 67389 | 287590 | 47 | 47 | 2 | 2 | 2 | development-budget |
| SS03 | 0 | 16 | 17 | 2 | 59924 | 244568 | 15 | 15 | 1 | 0 | 1 | surface-budget |
| SS04 | 2 | 90 | 91 | 4 | 75268 | 323388 | 87 | 87 | 1 | 2 | 1 | development-budget |
| SS05 | 0 | 2 | 3 | 2 | 52842 | 264235 | 1 | 1 | 1 | 0 | 0 | surface-budget |
| SS06 | 0 | 0 | 1 | 1 | 47059 | 282401 | 0 | 0 | 0 | 0 | 0 | surface-budget |
| SS07 | 2 | 133 | 134 | 8 | 29607 | 207722 | 126 | 127 | 4 | 2 | 2 | abstention |
| SS08 | 1 | 55 | 56 | 3 | 41959 | 214975 | 52 | 53 | 1 | 1 | 1 | surface-budget |
| SS09 | 1 | 47 | 48 | 7 | 31276 | 284922 | 41 | 41 | 5 | 1 | 0 | surface-budget |
| SS10 | 0 | 9 | 10 | 8 | 11 | 221 | 1 | 1 | 8 | 0 | 1 | search-budget |
| SS18 | 0 | 4 | 5 | 3 | 44117 | 265740 | 2 | 2 | 2 | 0 | 2 | surface-budget |

## Coûts et conservation

A compte 10 départs et 80 niveaux, B en compte 30 et 190. Les mesures incluent la perception et le calcul. Le CPU pilote couvre la première exécution avec l’environnement. La mémoire est le maximum du processus de travail partagé entre parcours, et inclut les contrôles. La durée de campagne à quatre processus est de 261 secondes. Un seul passage chronométré par condition ne permet pas de séparer les faibles écarts. Le modèle courant consomme 449 452 développements supplémentaires dans les projections de mobilité, dont une part importante sur les arrêts sans nouvelle action. Quatorze formes apparaissent dans les consultations comptabilisées du modèle complet. Ce nombre exclut le calcul hors index et ne prouve aucune contribution du volume du catalogue.

| Bras | Niv. A | Niv. B | Jeux | Niv. | Gestes | Départs actifs | Max branches | Recherches | Développements | Arêtes débitées | CPU ms | Médiane ms | p95 ms | Max ms | Processus Kio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 14 | 46 | 8 | 60 | 1259 | 17 | 29 | 144 | 475247 | 5822813 | 34344 | 5.156 | 12.716 | 1630.659 | 1032184 |
| prior | 8 | 44 | 8 | 52 | 852 | 8 | 29 | 101 | 25795 | 2094423 | 14389 | 4.295 | 9.257 | 153.256 | 1032184 |
| paid | 8 | 44 | 8 | 52 | 852 | 8 | 29 | 111 | 92662 | 2677476 | 17094 | 4.332 | 11.63 | 1161.735 | 1032184 |
| direct | 14 | 46 | 8 | 60 | 1259 | 17 | 29 | 144 | 475247 | 5822813 | 33141 | 4.943 | 11.535 | 1572.767 | 1032184 |
| permuted | 14 | 46 | 8 | 60 | 1259 | 17 | 29 | 144 | 475247 | 5822813 | 33504 | 5.34 | 12.788 | 1528.083 | 1032184 |
| first | 14 | 35 | 6 | 49 | 1089 | 17 | 29 | 129 | 474130 | 5560104 | 31314 | 5.485 | 13.141 | 1479.676 | 1032184 |
| target | 14 | 46 | 8 | 60 | 1225 | 15 | 29 | 130 | 491406 | 5809830 | 33126 | 4.865 | 12.483 | 1484.223 | 1013448 |
| unbound | 13 | 46 | 8 | 59 | 1172 | 17 | 29 | 139 | 483719 | 5663422 | 31327 | 5.079 | 12.6 | 1512.438 | 1032184 |
| both | 13 | 46 | 8 | 59 | 1190 | 15 | 29 | 132 | 464214 | 5591349 | 32341 | 5.136 | 12.082 | 1370.053 | 1032184 |
| single | 14 | 46 | 8 | 60 | 1259 | 17 | 29 | 144 | 475246 | 5822795 | 33281 | 4.9 | 12.834 | 1482.702 | 1032184 |
| pooled | 14 | 46 | 8 | 60 | 1259 | 17 | 29 | 144 | 475247 | 5822813 | 33487 | 5.257 | 12.677 | 1523.504 | 1014332 |
| depleted | 14 | 46 | 8 | 60 | 1259 | 17 | 29 | 144 | 475247 | 5822813 | 33185 | 5.452 | 12.874 | 1490.271 | 1032184 |
| unassisted | 13 | 46 | 8 | 59 | 1130 | 17 | 29 | 136 | 465880 | 5637267 | 32552 | 5.004 | 12.566 | 1512.009 | 1032184 |
| axial | 10 | 46 | 8 | 56 | 1047 | 16 | 29 | 131 | 498137 | 5151786 | 30314 | 4.711 | 11.452 | 1590.568 | 1032184 |
| nominal | 14 | 46 | 8 | 60 | 1259 | 17 | 29 | 144 | 475250 | 5822456 | 33545 | 5.249 | 12.431 | 1582.252 | 1032184 |
| restart | 8 | 44 | 8 | 52 | 914 | 17 | 29 | 166 | 294376 | 4164010 | 23652 | 4.494 | 14.207 | 1456.604 | 1032184 |

Le retrait complet reproduit chaque événement de U776d. La permutation reproduit toutes les trajectoires. Le calcul direct reproduit tous les événements une fois les seules consultations du catalogue omises. La matrice est archivée sans entrée supplémentaire pour le modèle. Les 321 tests communs avant campagne, puis les trois tests ciblés de l’archive passent.

```sh
node --max-old-space-size=5300 scripts/unified/surface-projects-verdict.mjs
node --test tests/unified/common-surface-verdict.test.mjs
node scripts/unified/distillation-register.mjs
```

**Suite.** Mettre en concurrence un trajet susceptible de produire lui-même l’information et une recherche d’information séparée. Une représentation fausse peut également détourner un projet valide. Contrôler quand une superposition prive le modèle d’un indice visuel, puis réexaminer l’indice lorsqu’il redevient lisible. Aucun nouvel essai réservé.
