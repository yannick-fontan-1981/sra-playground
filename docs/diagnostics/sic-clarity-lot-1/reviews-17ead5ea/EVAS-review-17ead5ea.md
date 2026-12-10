# EVAS — attendre une répétition et traverser au bon moment

La [revue des 258 champs](EVAS-editorial-17ead5ea.json) porte sur les 86 actions de la source `17ead5ea26d49f15c37a1e45d2ae9bf143feacda`, [run 48473060324](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48473060324). Les textes exacts et leurs preuves figurent dans le catalogue. **35 champs passent, 223 restent orange.**

| Niveau | Actions | Why admis | Check admis | Observed admis | Arrivée sur les rayures de sortie |
| --- | --- | ---: | ---: | ---: | ---: |
| L1 | A1–A3 | 2 | 2 | 0 | A3, image 13 |
| L2 | A4–A7 | 0 | 2 | 0 | A7, image 5 |
| L3 | A8–A20 | 3 | 2 | 0 | A20, image 85 |
| L4 | A21–A36 | 3 | 3 | 0 | A36, image 49 |
| L5 | A37–A63 | 4 | 5 | 0 | A63, image 61 |
| L6 | A64–A86 | 4 | 5 | 0 | A86, image 17 |
| **Total** | **86** | **16** | **19** | **0** | **6/6** |

## Les décisions qui changent la suite

**L1.** A1 choisit un arrêt en (35, 23). À exposition nulle, un trajet de 11 cases laisse 6 cases jusqu’à la sortie, contre 7 pour un trajet de 10 cases. A2 réutilise cette priorité. À A3, le mot « guard » masque la vérification du nouveau couloir de trois cases. Check perd aussi la progression officielle attendue.

**L2.** A4 essaie directement la sortie. A5 choisit un arrêt voisin. Les deux tentatives reviennent en (11, 47) après un changement transitoire, ce que le compteur global ne raconte pas. À A5, deux solutions à 18 cases restent à égalité. À A6, seule la destination (47, 11) reste à 18 cases parmi les solutions de même exposition et de même distance finale. Le lecteur ignore pourquoi l’autre possibilité a disparu. A7 termine par la case voisine.

**L3.** A8–A17 construisent la première série continue. A17 permet d’établir la période de 192 images, qu’Observed passe sous silence. Les Why de A18–A20 distinguent cette répétition des traversées de 16, 24 et 84 images. Les Checks intermédiaires situent les deux extrémités du mouvement. Le dernier perd la sortie rayée.

**L4 et L5.** A23 puis A42 interrompent la série malgré le maintien de la pièce à sa position attendue. « The return supported the prediction after Space. » donne à ce contrôle local une portée trompeuse. Le lien manquant est la nécessité de reprendre la mesure ailleurs, à A24 puis A43. À A49, la pièce a aussi quitté son poste. A50 écarte alors deux sites. Les attentes aboutissent à A33 et A59 à une période de 160 images. Les 60 Checks d’attente de l’ensemble du jeu ajoutent le point à surveiller mais passent des patrouilles au pluriel à « the moving patrol » alors que les scènes contiennent trois à cinq groupes distincts. L’hérité reste orange.

**L6.** A67 puis A72 interrompent à nouveau la mesure. A73 prépare un troisième poste. A82 permet enfin de prévoir la répétition de 160 images. A83, A84 et A85 utilisent respectivement 48, 24 et 24 images du cycle. A86 part en (39, 7) à la phase 116 et vise la sortie en (55, 7) à la phase 132. La prédiction distingue correctement les 160 images de la période et les 16 de la traversée. Le mot « patrol » dans cette prévision désigne l’exposition collective du trajet, calculée sur l’union des positions. Le Why passe. Le Check perd le repère des rayures, Observed la preuve de leur remplacement.

## Preuves et note

Les [preuves natives](../native-17ead5ea/EVAS-source-proof.json.gz) permettent de recalculer les 172 empreintes publiques et les 258 empreintes de texte. Les 85 jonctions de parcours correspondent. Pour les 55 attentes sans rupture, les masques d’exposition ont été reconstruits sur les images publiques et comparés aux séquences conservées. Les 14 traversées chronométrées ont été vérifiées sur **544 pas d’une image**. À chaque pas, les 16 pixels de la pièce restent hors du masque prédit et les rayures horizontales sont à la position projetée dans l’animation. Les images d’arrivée ci-dessus commencent à 1, image initiale incluse. Ces contrôles sur pixels ne constituent pas une inspection visuelle intégrale du viewer.

**Note dynamique de 3,1/5.** Selon le [barème](../../sic-choice-rationale-109/explainability-rubric.md), la clarté obtient 2,5 pour la distinction des durées mais les attentes abstraites, la fidélité 3 pour les phases vérifiables et la portée excessive de certains retours, l’enchaînement 1,5 pour les ruptures inexpliquées et les preuves 3,5 pour les positions et masques conservés. Couverture candidate de 5 sur les 21 moments mécaniques et les 31 compléments chronologiques. Aucun triplet intégralement admis. La note F de 1,8 sur trois exemples est inchangée.

**Suite exacte.** Contrôler A1, A23–A24, A49–A50 et A86 dans le viewer. Pour la correction suivante, distinguer au retour le maintien de la position et la continuité des mesures. Rétablir le pluriel des patrouilles et les rayures de la sortie.
