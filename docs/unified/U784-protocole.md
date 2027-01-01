# U784a · Construire les moyens d'un accès indirect

[Comparaison précédente](U783-resultats.md) · [Fiche SS07](distillation/SS07.md) · [Filiation et apprentissage](GSA-filiation-specialisation-apprentissage-continu.md)

## Hypothèse et origine du travail

Sur une partie de développement connue, K estime qu'il faudrait quatre unités pour atteindre par la marche une région distante. Il en reste trois. Le spécialiste historique sait terminer la partie. Ses trajectoires publiques ont servi à comprendre les obstacles, les changements de matière et la possibilité d'un transfert à distance. Il s'agit d'une distillation travaillée, sans indépendance expérimentale de la source.

Le calcul à fournir au modèle est une relation inverse entre une zone à atteindre et un moyen déplaçable. Si la marche manque de ressources, quelles positions peuvent relier les deux zones par l'un des effets déjà représentés ? Quels participants doivent pouvoir atteindre cette position ? Quelles fonctions perdraient leur support dès qu'ils quitteraient leur place actuelle ?

Dans cette réalisation l'opérateur disponible est un échange selon deux directions à distance égale. Les règles physiques et les classes d'intervention sont fournies. Le besoin, la possibilité de déplacer le moyen, les régions, les coordonnées, le rayon, les contrôles à réserver, les acteurs, les actions et leurs ordres proviennent du calcul. L'inversion suppose des composantes optimistes. Une seule configuration est approfondie, avec préférence pour la plus petite translation. Une impasse ne prouve donc aucune impossibilité.

## Substitution et retour

Quand un groupe d'appuis rétractables sépare un participant du moyen, tester si la fonction pourrait subsister après le départ du dernier porteur. Une charge fixe sur le contrôle ou une transformation durable de la traversée sont des possibilités. Progresser par états qui satisfont une exigence supplémentaire. La valeur d'une transformation tient compte de l'accès du porteur et du contrôle qui modifie son effet. Les réalisations sont calculées dans le même état global. Un programme incomplet ne permet aucune commande. La géométrie est réévaluée, la suite est testée après chaque mesure et une divergence déclenche une révision.

Un objet peut cacher un appui établi. Conserver provisoirement l'appui si toutes les projections encore compatibles avec le reste de l'image le conservent. Ne rien en apprendre de nouveau sous le masque. Contrôler la réapparition et les démentis. Rapporter à part les accords partiels.

Le comparateur de terrain travaille sur les champs typés, leurs longueurs et chaque coordonnée. Le modèle antérieur développait ces informations en caractères décimaux. Le compteur incrémente le nombre de valeurs comparées dans la nouvelle représentation. Il continue de débiter les transitions et la vérification du trajet. Comparer en plus à l'ancien tarif, à la comparaison textuelle et à la même représentation compacte sans le nouvel opérateur. Ce changement de tarification ne doit pas être confondu avec une augmentation de capacité de raisonnement. Les plafonds historiques restent identiques.

## Témoins annoncés

Mise au point sur SS07 depuis l'ouverture en solitaire, huit niveaux en 567 gestes et rejeu identique. La dernière lecture est précédée d'une expérience de 25 gestes puis d'une suite de 111. L'appui masqué au geste 523 réapparaît au geste suivant. Le résultat final de la comparaison reste à établir.

- À représentation compacte et protection égales, croiser récupération du matériau et construction du moyen (`initial`, `compact`, `present`, `model`). `prior` reprend U783. `inherited` retire la lecture supplémentaire au présent. `unread` paie la reconstruction et n'utilise ni celle-ci ni la lecture supplémentaire.
- `fixed` garde les axes à leur position. `separated` retire la valeur de proximité du contrôle. `together` demande d'emblée la stabilisation des appuis. `local` omet la dépendance de l'accès. `paid` paie la découverte et interdit son usage.
- `exposed` ignore les masques. `refused` les détecte sans conserver la valeur provisoire. `characters` rétablit le comparateur textuel, `tariff` son débit. `forget` retire l'association entre rôle et participant des niveaux antérieurs. Direct, permutation et premier projet complètent les vingt conditions.

Quarante parties ouvertes A+B par condition et relecture native intégrale. Les scènes élémentaires de test sont construites séparément. Ni entraînement sur le jury, ni échange entre parties natives, ni changement des références. Une première réussite de K sur un jeu de H donne lieu aux deux verdicts de distillation. Aucun gain indépendant ne peut en être déduit.

```sh
node --test tests/unified/common-crossing-realization.test.mjs
node scripts/unified/crossing-realization-projects.mjs ../u-lab/U784-matrix model,prior,initial,compact,present,inherited,direct,permuted,first,fixed,separated,together,local,paid,exposed,refused,characters,tariff,forget,unread 6
```