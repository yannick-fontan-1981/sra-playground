# TICT / ZIPP — deuxième correction privée après lecture native

Source relue : `d6af95037f371627148990af41a02c7880a2aa41`, run 48474969792. Les revues jointes gardent leurs verdicts sur cette source : TICT 58 actions / 174 champs ; ZIPP 42 actions / 126 champs (A1–8, A24–27, A65–70, A78–101). Les notes sont laissées ouvertes jusqu’au second reçu et à la relecture des champs changés.

## Défauts et faits effectivement utilisés

- TICT A6 : quatre placements à même prévision ; les cellules de coin ont trois lignes possibles, les cellules latérales deux. Après cette préférence, les deux coins restent à égalité. L’ancien `else if` arrêtait l’explication avant le départage final. La composition suit désormais toutes les comparaisons appliquées par le choix, jusqu’à l’ordre colonne puis ligne. Le test retire un coin et exige la disparition de ce dernier départage. Les listes initiales de nombreux placements sont remplacées par leur nombre ; le dernier couple à égalité reste localisé.
- TICT : les lignes horizontales ou verticales sont nommées à partir des trois cellules réellement utilisées ; les trois positions demeurent explicites. Le mot « diagonal » absent du lexique commun est consigné pour intégration, sans enrichir arbitrairement le vocabulaire ici. A58 Why reste à juger séparément du Check.
- TICT A1–3 : le nombre de contrôles changés ne doit pas devenir un nombre de carrés changés sur tout l’écran ; le contrôle cliqué et les zones distantes restent distincts. L’apparence identique est une observation, l’effet distant suivant reste à vérifier.
- ZIPP : rétablissement de `covered / total`, déjà présent dans l’héritage, et de la position actuelle `path[covered-1]` avant la prochaine cellule. Les alternatives qui partagent le même témoin résiduel sont regroupées sans fusionner des témoins différents. Quand deux connexions sont nécessaires, la phrase explique l’entrée et la sortie. Le Check demande le nouveau lien entre les deux cellules et le maintien des liens antérieurs.
- ZIPP A83 : l’extrémité atteinte immédiatement laisserait 18 autres cellules non visitées ; le chemin choisi conserve ces 18 cellules avant l’extrémité, soit 19 cellules à visiter en comptant celle-ci. A101 distingue les 25 cellules connectées et le retour officiel de fin.

## Limites gardées ouvertes

Le motif exact de certaines connexions forcées, la résolution des références d’actions anciennes, les rôles des objets préparés et les résultats Observed relèvent du commun. Le mot `conflict` reçoit dans ce producteur un complément `with`, sans modification de la grammaire. Les phrases perdant encore une preuve ou un repère utile restent orange. Les cartes de couleur et les coordonnées communes ne sont pas modifiées.

Les exemples JSON réunissent héritage, texte natif d6af et nouvelle recomposition privée à partir des mêmes faits, références et positions. Cette dernière n’est pas présentée comme un reçu exécuté ; le run demandé par ce commit doit la confirmer depuis L1. TypeScript ciblé et 15 tests locaux passent. Les commandes, leur ordre, les gardes et la recherche sont inchangés. Aucune admission blanche automatique.

## Prochaine action exacte

Après le run TICT/ZIPP demandé, comparer les 159 actions, leurs effets et les préfixes de niveau à F ; relire les textes modifiés des 58 actions TICT et des 42 actions ZIPP ; réutiliser seulement les champs identiques par empreinte ; publier la note du périmètre relu et les liens d’images.
