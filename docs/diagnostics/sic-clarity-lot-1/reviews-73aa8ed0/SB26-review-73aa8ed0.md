# SB26 — Du choix du jeton à la lecture des rangées

Le [run 48550003121](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48550003121) a produit le [reçu](../native-73aa8ed0/SB26-receipt.json) sur `73aa8ed06f3bfdcf2d64e071d6ae750c8faf2817`. Les [huit préfixes et la trace](../native-73aa8ed0/SB26-route-comparison.json) correspondent à F. Les 124 commandes se suivent depuis L1 sans récupération.

Le [catalogue](SB26-editorial-73aa8ed0.json) rattache les 372 paires de textes à la [preuve native](../native-73aa8ed0/SB26-source-proof.json.gz). **107 champs admis, 265 orange et aucun triplet admis.** Les 124 Observed restent orange.

| Niveau | Actions | Why admis | Check admis | Décision à suivre |
| --- | --- | ---: | ---: | --- |
| 1 | A1–9 | 1 | 8 | A1 sélectionne le bleu. A2 le place. A9 soumet les quatre couleurs dans l’ordre de la rangée. |
| 2 | A10–24 | 0 | 14 | A14–15 passent à la rangée verte du bas pour le troisième élément. A22–23 reviennent en haut pour le magenta. |
| 3 | A25–39 | 0 | 14 | Après le rouge, SIC suit la rangée verte, revient au jaune, suit la bleue puis revient à l’orange. |
| 4 | A40–54 | 0 | 13 | A44–45 installent un anneau vert. Le carré vert du bas est déjà présent. A46–49 ajoutent le bleu et le magenta à sa suite. |
| 5 | A55–71 | 0 | 14 | Les anneaux bleus d’A57–58 et A65–66 réutilisent la même suite vert, rouge, rouge. |
| 6 | A72–90 | 0 | 15 | Trois anneaux désignent chacun une rangée qui commence par un carré fixe. A86–89 complètent la rangée verte avec deux carrés magenta. |
| 7 | A91–107 | 0 | 14 | L’anneau bleu mène à la rangée bleue. Son anneau vert fait lire vert, jaune, vert avant le retour au bleu, puis au rouge. |
| 8 | A108–124 | 0 | 14 | A114–115 installent le passage vers le bas. A122–123 permettent le retour en haut. A124 teste l’ensemble. |

## Ce que le lecteur peut vérifier

**A1–2, puis A9.** L’hérité relie le bleu à la case 1. Le Why composé donne le centre de la bande entière en (32, 4) et répète trois fois la position de la case. Il faut retrouver seul le premier cadre bleu à gauche. Les deux Check améliorent en revanche la vérification visuelle. A1 attire le regard sur le contour du carré bleu en (36, 59) et maintient les quatre cases inchangées. A2 donne l’origine, la couleur et la destination exacte de la case 1 en (23, 30). Le Why d’A9 nomme Space, présenté comme un essai une fois les quatre cases remplies dans le bon ordre. Les sept autres soumissions laissent ouverte la façon de lire plusieurs rangées.

**A44–45.** Le Check d’A44 localise la bordure du jeton en (53, 59). L’attente suivante est trompeuse.

> Check whether the selected tile with the matching sequence at pixel (53, 59) leaves the inventory and the matching sequence appears at the empty slot at pixel (32, 23).

Seul l’anneau vert apparaît dans la case 3. Il indique qu’il faudra lire la rangée verte. Il reste deux cases à remplir dans cette rangée. La même confusion apparaît aux neuf autres placements d’anneau, A58, A66, A73, A79, A85, A94, A98, A115 et A123. L’hérité demande de suivre le jeton lui-même. Ces dix Check restent orange.

**A86–89.** Les positions 8 et 9 de la référence sont magenta. L’anneau posé à A85 conduit à la rangée verte, qui contient déjà son carré vert. SIC vise la première de ses deux cases vides. Deux jetons magenta conviennent. L’ordre du stock départage celui de gauche en (11, 59) et celui de droite en (32, 59). Le Why d’A86 conserve ce départage, mais la case 8 de l’hérité disparaît et le lecteur doit deviner pourquoi la case en (45, 23) vient maintenant. Le Check d’A86 isole la sélection. A87 vérifie que le carré de gauche passe dans la case visée. Le carré de droite reste disponible pour A88–89. Les quatre candidats Observed donnent des nombres de pixels sans ces effets.

**A122–124.** Le dernier anneau rouge en (41, 41) renvoie à la rangée du haut. Avec les deux anneaux, les huit emplacements permettent de lire rouge, jaune, orange, bleu, vert, violet, puis de recommencer. Cela explique les douze cadres de la référence. La phrase « All 8 slots match the reference at pixel (32, 8). » laisse le lecteur devant deux décomptes différents. Le Check perd la mention explicite du passage de niveau et l’Observed perd le contrôle des huit correspondances avant soumission. Les trois champs restent orange.

## Vérifications et note

Les 248 empreintes des observations et les 123 raccords sont vérifiés, ainsi que les références préalables, les clics, les couleurs, les contours, la disponibilité et l’état attendu au pas suivant. Les 58 sélections changent seulement les 20 pixels du cadre, qui devient blanc. Les 48 carrés pleins et les dix anneaux apparaissent dans la case dès la première des sept images du transfert et y gardent leur motif exact. Sur les 53 pixels différents entre avant et après, 36 concernent le stock, 16 la destination et un la barre horizontale. Les huit soumissions partent avec `contents` égal à `targets` et obtiennent une progression officielle. Les 124 choix ont été recomposés par `slotTransferRationale` selon le reçu. Ces contrôles portent sur les données natives.

**3,0/5** selon le [barème](../../sic-choice-rationale-109/explainability-rubric.md). Clarté **2,5**, les coordonnées des gestes sont utiles mais les répétitions masquent l’ordre des cases. Fidélité **3**, les priorités sont justes mais dix attentes confondent le lien avec son déploiement. Enchaînement **2**, les retours perdent les acquisitions et les changements de rangée restent implicites. Preuves **2,5**, les extrémités des transferts sont localisées mais le centre de la référence ne montre pas le cadre pertinent. Couverture candidate **5**, avec 21/21 moments mécaniques pour sept variantes de Why et les bornes, puis 49/49 en ajoutant chaque sélection d’anneau ou choix entre doublons et le placement suivant. La note F de 2,0/5 reste liée à ses deux échantillons.

**Suite exacte** — Conserver le numéro de case et rattacher la décision au cadre ou au segment de référence réellement visé. Distinguer l’anneau de la rangée qu’il fait lire dans les attentes et les retours. Reprendre A44–49, A86–89 et A122–124 pour vérifier le passage entre les rangées, le départage et le retour en haut.
