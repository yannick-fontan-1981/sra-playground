# GABA · la prise dément le groupe prévu

[Rejeu depuis L1](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48615755273), gel `c0b8c90f9e15e70577770b6514ec1b2f13724ac3`. [Décisions par champ](GABA.json) et [matrice chronologique](GABA-review.json.gz). Les deux anglais du [dossier initial](../series-11/GABA-6568ecba.md) se retrouvent sur les 447 actions de la campagne commune. Le premier [contrôle commun avec GRIL](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48613939492) ne conservait que 31 retours de transport sur 439. La mesure de chaque commande est maintenant produite pendant le trajet. Seule la séparation d’un groupe attend le calcul de son nouveau plan, effectué en traitant la même commande. Les coordonnées du texte comptent à partir de un, ligne puis colonne.

## Suivre le changement de plan dans Playground

**L6 A356 locale 11.** À l’arrivée du pion cyan en ligne 1, colonne 2, quatre tuiles roses se touchent juste en dessous. La décision retient un seul groupe, de la ligne 2 à la ligne 5. Le Check demande si les quatre tuiles changent de couleur sans bouger. C’est le neuvième geste de la séquence engagée. SIC contrôle encore les cases attendues avant de l’exécuter. Aucun groupe séparé ne figure dans cette prévision.

L’hérité dit “Only 1 of the 4 touching tiles took on the attachment color. The rest kept their color and position. SIC now treats them as separate groups. It found a new route with 91 commands from this arrangement.” Le composé antérieur résumait l’échec à 24 pixels modifiés. Le nouveau retour donne les emplacements et les deux couleurs.

> 1 of 4 tiles changed from pink to magenta. The tile at row 2, column 2 attached to the cyan piece. The tiles at row 3, column 2, row 4, column 2, and row 5, column 2 kept their color and their positions. SIC divided the group into 2 separate groups. SIC found a new route with 91 commands.

Le centre blanc reste en place. Le pourtour de la première tuile passe de l’encre 7 à 6, celui des trois autres reste à 7. Le système accepte cette mesure pour corriger le groupe, alors que la prévision d’une prise des quatre tuiles est réfutée. Les 91 commandes proviennent de la recherche effectuée au traitement du retour de A356. Aucune lecture de A357 n’est nécessaire pour en rendre compte. L’Observed est proposé en blanc indépendamment du Why, qui remplace encore deux plages simples par de longues listes.

**L6 A357 locale 12.** Descendre immédiatement obligerait la tuile tenue à entrer dans la case occupée en ligne 3, colonne 2. Le détour retenu commence à gauche. Commencer à droite atteint aussi la position de libération en neuf mouvements. Le Why conserve cette égalité. Les neuf mouvements concernent l’approche, les 91 commandes couvrent le nouveau plan complet. L’hérité localisait déjà l’arrivée et disait que le décalage avait été conservé. Le composé montre pourquoi on peut maintenant descendre.

> The cyan piece moved from row 1, column 2 to row 1, column 1. The held tile directly below the cyan piece moved from row 2, column 2 to row 2, column 1. The tile kept its offset.

**L6 A358 locale 13.** La pièce tenue est désormais dans la première colonne. La ligne 3 y est disponible et le mouvement vers le bas conserve la relation entre la tuile et le pion. Le Why reste orange car le simple accord avec A357 laisse cette disponibilité implicite.

> The cyan piece moved from row 1, column 1 to row 2, column 1. The held tile directly below the cyan piece moved from row 2, column 1 to row 3, column 1. The tile kept its offset.

À L6 A366 locale 21, la tuile retrouve sa couleur de repos en ligne 9, colonne 2. Les trois tuiles restées en colonne 2, lignes 3 à 5, n’ont pas suivi ce premier trajet. À L6 A383–384 locales 38–39, elles changent de couleur puis se déplacent ensemble.

## Autres repères de contrôle

| Niveau | Global | Local | Vérification |
| --- | --- | --- | --- |
| L1 | A1, A8–9, A14 | 1, 8–9, 14 | Premier essai de prise, arrivée au pivot, passage d’une colonne à une ligne, dépôt. L’explication héritée repère plus vite la plage des trois tuiles. |
| L1 | A30–31, A39 | 30–31, 39 | Rotation d’une tuile, déplacement solidaire, retour à la couleur de repos. |
| L2 | A58, A64, A78 | 11, 17, 31 | Deux placements isolés puis rotation d’un groupe. |
| L3 | A89, A97, A135 | 5, 13, 51 | Une colonne provisoire redevient une ligne. Plus loin, c’est la tuile au-dessus du pion qui empêche la remontée. |
| L4 | A186–187, A191 | 35–36, 40 | Trois cases coudées à distinguer. Une plage unique introduirait une case absente. |
| L5 | A249–251, A281, A284–285 | 10–12, 42, 45–46 | Trois rotations successives d’une tuile. Plus loin, une orientation correcte ne garantit pas que le groupe se trouve du bon côté du pion. |
| L5 | A292–293, A329 | 53–54, 90 | La raison de différer un mouvement libre à court terme reste incomplète. Conserver les Why orange. |
| L6 | A346–347, A355 | 1–2, 10 | Deux contrôles indépendants de préparation, puis dernière position avant le test du groupe. |
| L6 | A409, A417, A430, A437 | 64, 72, 85, 92 | Rotation puis libération d’une tuile. Deux autres rotations préparent la dernière livraison. |

## Contrôle et portée

Sur les six niveaux, les décisions Why et Check de la première passe sont conservées après comparaison des textes, des critères et des preuves avant chaque geste. La reprise porte sur tous les Observed, avec lecture des trois champs aux ruptures du plan, en particulier A356–358. Sur 439 retours de transport en cours de niveau, 308 localisent mieux le résultat. Ils couvrent 164 déplacements du pion seul, 99 avec une tuile, 11 avec un groupe coudé, 14 prises dont celle qui sépare le groupe, 10 rotations et 10 libérations. Les 131 autres remplacent une plage courte par une énumération plus lourde. Les deux retours de préparation à L6 A346–347 restent proposés en blanc.

| Champ | Blanc proposé | Orange |
| --- | ---: | ---: |
| Why | 219 | 228 |
| Check | 447 | 0 |
| Observed | 310 | 137 |
| Ensemble | 976 | 365 |

Note **4,2/5** sur cette relecture. Clarté 3,5, fidélité 4, continuité 4, preuves 4,5 et couverture mécanique 5 (54 moments complets sur 54). La première passe donnait 3,9/5. Le lien entre la prise effective et le détour suivant devient lisible sur le plateau. La longueur des listes et le manque d’un retour physique composé en fin de niveau limitent encore la progression. Toutes les propositions restent éditoriales. Les champs orange conservent l’hérité avec « Prewritten explanation ».

Les six changements de niveau restent orange pour Observed. L’animation contient un témoin du placement final à L1 A47 locale 47, L2 A84 locale 37, L3 A151 locale 67, L4 A239 locale 88, L5 A345 locale 106 et L6 A447 locale 102. La formule de réussite officielle perd cette information.

Le [contrôle des trames](check-cargo.py) se lance depuis ce dossier avec `python3 check-cargo.py /chemin/vers/archive-native.zip`. Il vérifie l’empreinte de l’archive, les deux textes de chaque champ, les positions et les couleurs sur les images publiques. Il vérifie aussi le déplacement du pion, le maintien de l’écart, les rotations horaires et la libération sur les réceptions. Il utilise la première image d’animation pour les fins de niveau. Les mesures ne changent ni les commandes, ni les effets publics, ni les préfixes, ni les budgets.

Prochaine action commune, comparer la colonne contiguë de L6 A383 locale 38 et le groupe coudé de L4 A187 locale 36. Une plage doit préserver toutes les cases consécutives et ne jamais remplacer la liste d’un coude ou d’une ligne trouée.
