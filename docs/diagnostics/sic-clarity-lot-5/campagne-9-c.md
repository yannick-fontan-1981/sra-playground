# Série C · LS20 · Le transfert et le contact suivant

La relecture suit les 37 décisions de L4 A102–138 et les 30 de L5 A145–174. Le comparatif part du [rendu de campagne 8](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48803174819) et des [reçus natifs](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48799627269) du groupe LS20, LS19, TR87. Les pixels sont indiqués en colonne puis ligne à partir de 1. Les positions désignent le coin supérieur gauche de la pièce.

## Why

À A102, le modèle reprend un coût de deux pixels par mouvement. Le premier geste en consomme un seul. À A103, la route est recalculée avec les 41 mouvements mesurés. À A145, le coût passe au contraire de un à deux pixels, ce qui laisse 20 mouvements. Les deux Check exposent une hypothèse que les retours hérités corrigent. Les Why de ces deux gestes restent hérités.

Le texte hérité des dix transferts donne le budget et une destination, sans situer l’entrée. L’ancienne proposition de composition laisse l’arrivée entièrement indéterminée. La nouvelle raison indique la commande et les deux positions. À A108, Left vise (35, 21) et la carte initiale prédit une arrivée en (55, 21). Up teste à A113 une autre entrée, dont l’arrivée en (35, 26) permet le premier contact de couleur.

À A114, Down teste la station (35, 31) avec du vert affiché et du bleu demandé. Le premier essai donne du rouge, puis A116 donne de l’orange. Chaque retour confirme une transformation qui préserve la forme et justifie la prochaine tentative tant que la couleur diffère. À A118 le budget passe à 27 mouvements projetés contre 26 en réserve, avec une recharge prévue. Le bleu est obtenu au retour de cette action.

À A120, Up vise l’entrée de A108 depuis une direction différente. Cette fois la condition porte sur la répétition d’un transfert observé. A122–123 et A127–128 restent des projections à partir des bandes de la carte. À A129, la forme affichée diffère de celle de la sortie. Le contact en (25, 31) la corrige. À A130 le déficit justifie la recharge. A131 réemploie le transfert mesuré à A127 depuis une autre direction. La réserve couvre 13 mouvements sur les 14 prévus. Il reste huit mouvements avant la recharge qui devrait faire passer la réserve de 6 à 42. A132–138 conservent le décompte à partir du geste courant.

À A154, le déplacement vers (35, 6) devrait conduire en (35, 26). La route de quatre gestes s’arrête à un test de station. À A155 l’orange devrait devenir bleu si la transition de A118 se reproduit. Le rouge demandé reste à obtenir. A157 teste l’effet du contact depuis le bleu, couleur de départ encore inconnue pour cette transformation. Le résultat vert permet à A159 de réemployer la transition vert vers rouge de A114. Cette prédiction exige que le motif de départ corresponde au précédent et que le changement de couleur antérieur ait préservé la forme. À A161, Right vise (40, 26) et la carte suggère (40, 6). La recharge est alors prévue dans deux mouvements. Les dix gestes projetés portent toujours sur un test de station.

À A170, Left change la forme et préserve le rouge. A171–172 conduisent à la recharge. À A174, le constat du premier contact concorde encore avec la forme affichée et celle-ci diffère de la sortie. Right retente le contact en (20, 11). L’orientation reste à traiter après ce geste.

## Check et Observed

Les dix Check de transfert séparent l’entrée déduite de la commande, la destination à rechercher, le motif qui doit rester stable et la jauge à comparer avec la réserve projetée après le geste. Le texte des 57 Check antérieurs est conservé. Les neuf contacts de couleur ou de forme nécessitent de renouveler la signature de leur Check à l’identique puisque le choix justifié a changé.

Les 67 Observed restent hérités. Les deux corrections de coût, les résultats de couleur, l’orientation et les positions mesurées conservent ainsi leurs éléments vérifiables. La case d’entrée n’est pas une image intermédiaire attestée. L’association issue de la carte demeure conditionnelle.

## Contrôle

La sélection porte sur 19 Why et 10 Check nouveaux, plus 9 renouvellements identiques. [verify-c9-c.py](verify-c9-c.py) réutilise le contrôle physique de campagne 8, recalcule huit destinations depuis la bande et le sol de la première image du niveau, puis rapproche deux autres destinations de leur retour antérieur. Il compare cinq reprises avec leur contact précédent et deux prévisions avec les couleurs acquises au niveau précédent. Avec `--rendered`, le contrôle porte sur les 201 champs des deux plages. Les vérificateurs C7 et C8 gardent leurs contrôles des séries précédentes, dont les deux rotations encore nécessaires, les contacts sans rotation, la recharge et le transfert de fin de parcours.

La note proposée reste partielle à 4,4/5. L’alternance des approches et des contacts bénéficie de repères plus précis. Le lecteur doit encore rapprocher les retours successifs pour comprendre le déplacement de la station et la révision de la route.
