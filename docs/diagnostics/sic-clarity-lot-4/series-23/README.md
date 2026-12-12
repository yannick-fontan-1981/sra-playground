# PORT, SERI et TICT · le prochain choix après le retour

Les 228 gestes des trois jeux sont comparés à la référence intégrée. Les Why et Check, inchangés, gardent leurs décisions de lecture sur les mêmes commandes et preuves. Les notes portent sur la lecture des retours dans ce contexte. Aucun changement de registre. Les matrices conservent aussi les phrases rejetées.

| Jeu et source du rejeu | Why | Check | Observed | Orange | Note et axes |
|---|---:|---:|---:|---:|---|
| [PORT](PORT-review.json.gz) · [a2a65831](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48612507907) | 110 | 116 | 110 | 12 | 4,6 · 4,5 / 4,5 / 4,5 / 4,5 / 5 |
| [SERI](SERI-review.json.gz) · [a2a65831](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48612507907) | 7 | 49 | 33 | 73 | 4,0 · 3,5 / 4 / 3,5 / 4 / 5 |
| [TICT](TICT-review.json.gz) · [c0b8c90f](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48615755273) | 51 | 54 | 49 | 20 | 4,3 · 4 / 4 / 4 / 4,5 / 5 |

## PORT · les deux paires d’ouvertures

Lire L2 A26–27 (10–11) pour un aller et un retour puis L6 A101–105 (3–7) et A107 (9). Sur A104 l’hérité donne une arrivée en (35, 15) et deux ouvertures portant désormais le même signe. Les coordonnées internes commencent à zéro. Le texte composé donne les pixels du lecteur, à partir de un.

> The white square entered the opening at pixel (20, 16). It reached the marked tile at pixel (36, 16) beyond the opening at pixel (32, 16). The opening at pixel (20, 16) and the opening at pixel (32, 20) share the same mark. The indicators changed.

Le carré ressort donc en passant par (32, 16). Le lecteur voit la paire qui vient de se former sans attribuer à A104 la sortie de A107. À A107, le passage débouche effectivement au-delà de (32, 20). Les six retours génériques d’immobilité ne gagnent pas en clarté. Voir les [décisions](PORT-decisions.json).

## SERI · associer la carte et la case vide

Sur L5 A18 (2) et L6 A29 (9), l’hérité indiquait que la case montrait la carte choisie et que les autres cartes restaient fixes. La lecture de A29 donne les deux emplacements.

> The selected card at pixel (37, 55) filled the empty space at pixel (38, 28). The other cards stayed unchanged.

Les 21 placements rejoignent les douze retours déjà qualifiés. L6 A54 (34) ne conserve que « SIC completed level 6 » dans la version composée. Elle perd les zones modifiées et la condition de victoire encore inconnue. Le repli reste nécessaire pour A54. Les essais sans comparaison explicite restent la principale limite de la note. Voir les [décisions](SERI-decisions.json).

## TICT · ne pas attribuer la réponse à SIC

L5 A34 (2) et A40 (8) montrent la même marque jaune en (ligne 3, colonne 1). La réponse rouge se trouve en ligne 1 puis en ligne 3, colonne 3. L’ancien retour distingue déjà les rôles sans leurs couleurs. En L6 A48 (4), la nouvelle grille présente des cases libres. Les rôles restent à tester.

> The controlled yellow mark appeared at row 3, column 2. The separate grid at pixel (39, 6) has 3 rows and 3 columns. It has free squares. Check whether the marks keep the same roles in the new grid.

À A49 (5), la marque jaune est au centre et la réponse rouge au-dessus. Ce retour devient disponible après le geste. A58 (14) identifie les trois cases de la diagonale dans la première image de l’animation. Les neuf autres retours, dont les simples nombres de pixels, restent orange. Voir les [décisions](TICT-decisions.json).

Les [repères détaillés](../playground-pass-2.md) comprennent les cas de contrôle et les numéros locaux.
