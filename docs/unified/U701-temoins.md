# U701 · Ce que les témoins renforcés changent dans l’attribution

[Sources gelées](https://github.com/yannick-fontan-1981/sra-playground/commit/377467161a0a40efdf9797d49aba2ddada42d4f0) · [1 380 parcours](evidence/U701b-order.json.gz) · [Résultat initial](U700-traversee.md).

**Le supplément de résolution de la modélisation complète face au meilleur témoin est nul.** Les deux contrôleurs gagnent 13/190 niveaux, 2/30 jeux et produisent les mêmes gestes sur les 30 départs. La protection prospective reste utile. La reconnaissance de la trace après l’action peut modifier un choix utile en son absence. La conservation anticipée de tous les contours n’est pas nécessaire sur ces diagnostics.

## Un raisonnement effectivement modifié

Sur ZIPP dans l’ordre 1, le départage local choisit d’abord (32,12). Le modèle qui attend de mesurer la trace découvre deux tons communs aux emplacements touchés et absents des témoins. Il génère un projet de couverture dès le deuxième choix. Avec ou sans influence de cet indice, les trois premières commandes produisent les mêmes résultats. Après le troisième geste, le contraste porte sur quatre positions touchées et quatre témoins.

Au quatrième choix, le projet d’atteinte va en (48,44). L’arrivée prévue est démentie. Le projet de couverture va en (32,28), départ et arrivée confirmés. Le premier reste à zéro niveau, le second en atteint trois. Dans l’ordre 2, le même premier contraste donne quatre niveaux au second. Ici, l’indice change la planification puis la commande et le résultat. Ce gain dépend de l’accès à une première mesure utile. Sous quatre ordres sur huit elle arrive trop tard et aucune des huit variantes apprenant seulement après coup ne termine le jeu.

La précaution antérieure au premier geste choisit (32,12) dans les huit cas et termine les six niveaux. La règle directe qui n’interprète pas la trace et qui conserve cette même précaution y arrive aussi. Le programme suggère déjà l’idée de devoir tout visiter. Le lecteur n’a pas inventé cette finalité de toutes pièces.

## Contrôles des cinq niveaux et des quatre niveaux

- **ZIPP.** Après un unique pronostic de contour erroné, une vérification tardive des correspondances sur le geste réel suffit deux fois, aux commandes globales 9 et 24, en (14,34) et (26,10). Le rejeu retrouve les 101 gestes du traitement complet. La prévision perd ses deux confirmations. Le déficit de cinq niveaux du premier contour seul disparaît. La compétence utile est de retrouver une identité mobile encore plausible.
- **AMZE.** La conservation d’un échec exhaustif de couverture sert 28 fois. On n’hérite de l’exclusion que pour un préfixe valide sans répétition du même graphe, dans le même budget ou au-dessous. On ne l’applique ni à une interruption de recherche ni à une nouvelle possibilité. On retrouve les 34 gestes et les six crédits sans lire la trace. Les quatre niveaux du premier croisement viennent d’une dépense de recherche évitable.
- **CAVA.** Le premier niveau est franchi dans toutes ces conditions. Le deuxième ne se débloque jamais. Une insuffisance sur les conditions de franchissement demeure, distincte de l’ordre des voisins.

## Résultats sur les seuls départs B autorisés

| Politique | AMZE | ZIPP | CAVA | Total | Gestes | Arrivées vérifiées / mesurées | Branches max. | p95 total / hors capteurs et recherche, ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Complète | 6 | 6 | 1 | 13 | 146 | 132/133 | 12 | 8,471 / 0,617 |
| Direct à hypothèses égales | 6 | 6 | 1 | 13 | 146 | 132/133 | 12 | 6,710 / 0,362 |
| Échec conservé sans trace | 6 | 6 | 1 | 13 | 146 | 132/133 | 11 | 7,648 / 0,294 |
| Premier contour seul | 6 | 1 | 1 | 8 | 54 | 44/46 | 8 | 6,578 / 0,430 |
| Premier puis correspondance tardive | 6 | 6 | 1 | 13 | 146 | 130/133 | 9 | 6,586 / 0,480 |
| Deux simplifications | 6 | 6 | 1 | 13 | 146 | 130/133 | 8 | 7,169 / 0,288 |

Les six politiques d’origine sont suivies de cinq politiques sous huit ordres des voisins. Seul le départage change, sans transformation des pixels. Chaque cellule indique les niveaux cumulés sur les mêmes 30 jeux, sans indépendance statistique entre colonnes.

| Politique | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Protection puis lecture | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 |
| Protection puis échec conservé | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 |
| Protection seule | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 |
| Lecture seule | 7 | 10 | 11 | 7 | 7 | 10 | 11 | 7 |
| Atteinte seule | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 |

46 conditions, 5 070 gestes rejoués. Les trois contrôles communs avec U700, complet, direct, premier contour, retrouvent les 90 empreintes. Les profils complets et à deux simplifications font les mêmes 557 développements et 27 recherches. CPU des boucles 2,485 s et 1,827 s respectivement, en un passage, plusieurs processus. Les mesures ne qualifient pas une accélération globale. Aucun changement au pilote ou au témoin. Deux priorités, faire naître une hypothèse de dépendance quand le trajet simple échoue, puis mesurer la qualité de ce choix lorsque la ressemblance visuelle est trompeuse.

Vérification avec Node 24 via `node scripts/unified/order-study.mjs docs/unified/evidence/U701b-order.json.gz active check` et `node --test tests/unified/address-reader.test.mjs tests/unified/address-recovery.test.mjs`. Les commandes de régénération sont inscrites à U701a dans le registre.
