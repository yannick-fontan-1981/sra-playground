# SIC · Lot 2 · C14 · Transport et remise

[PR #333](https://github.com/yannick-fontan-1981/sra-playground/pull/333) · code `012b9c07083e827aef140d3cff0d22d441ae111d` · main avant intégration `180c8213941a24358a4680f39386bac57af3c449`. L’arbre contrôlé est `cd6dae706bdb0e9a55c4374bc5049a048cee6e66`.

## Résultat du résumé ordinaire

| Étape | Composés | Orange | Why | Check | Observed | Part composée |
|---|---:|---:|---:|---:|---:|---:|
| C13 livrée, v387 | 10 369 | 1 295 | 425 | 109 | 761 | 88,90 % |
| Après main | 9 696 | 1 968 | 669 | 345 | 954 | 83,13 % |
| C14 vérifiée | 10 420 | 1 244 | 398 | 109 | 737 | 89,33 % |

Les 22 parties commencent au premier niveau. Leurs 143 niveaux sont gagnés en 3 888 actions, sans annulation ni redémarrage. Les 11 664 champs sont présents. Le [relevé](counts.json) distingue les restaurations des gains neufs par jeu. Les trajectoires, les préfixes, les budgets et les décisions ont été comparés aux reçus F. Les niveaux de CGWL utilisent 15, 16, 15, 18, 61 et 42 commandes.

## Pourquoi 724 replis de moins correspondent à 51 gains neufs

Les runs 49004061618 et 49006644833 ont fourni les rendus de contrôle synchronisés. Leur comparaison à la v387 échoue à juste titre. La nouvelle projection des décisions a fait perdre 673 qualifications sur onze jeux, sans gain. Neuf propositions sur les trois transferts de CGWL A32, A126 et A127 retrouvent la projection typée historique. Les 664 autres nécessitent à la fois le certificat antérieur et la nouvelle signature exacte. Le [contrôle de rapprochement](join.mjs) compare la décision, ses faits, les références, la proposition et le texte. Les 595 textes identiques et les 69 reformulations de main sont documentés dans [le relevé des projections](synchronization.json). Une altération de la clause, des faits ou des justificatifs invalide le rapprochement. Les registres d’origine et les 219 positions communes de SS07 restent intacts.

## Deux mécanismes sur CGWL

1. Au contact d'un cadre de même couleur, les limites du groupe de pixels mélangent parfois le motif et le bord. À A25, le coin (43, 25) ne désigne pas la charge. Le lecteur voit désormais pourquoi essayer Space, où repérer le débord en bas à gauche, puis ce qui confirme le dépôt. La forme est intégralement dans le cadre (48, 24), son coin supérieur gauche en (50, 27), le porteur inchangé en (38, 38). Les deux textes déjà composés ont été corrigés. Seul Observed compte pour un gain.
2. Pendant la prise et le transport, la direction, les objets repérés, la distance et le projet de retour expliquent le mouvement. À A21 il reste huit pixels pour rejoindre la ligne 38, puis quatre après le déplacement conjoint. À A29 le point de départ est atteint. A55 confirme ce même déplacement pour une autre couleur. Le retour à vide A26 ne permet pas de déduire le déplacement conjoint. Son Observed reste préécrit et orange.

La composition utilise la décision et le plateau antérieur pour les intentions. Une observation exige en plus le retour de la même commande, sa référence, son empreinte et une transition compatible. [Contrôles négatifs](read.mjs) sur commande, faits, preuves, images, contradiction et frontière de niveau. [Les 53 avant/après](verdicts.json) comprennent 27 nouveaux Why, 24 nouveaux Observed et les deux corrections. CGWL passe de 397/104 à 448/53, avec 6 Why et 47 Observed orange. UPST A26 et A43 restent témoins. Aucun autre jeu n'a été réévalué.

## Lecture et mesure

Le [barème historique](../../sic-choice-rationale-109/explainability-rubric.md) donne à CGWL 4,5 pour la clarté, 4,8 pour la fidélité, 4,6 pour la continuité, 4,8 pour les preuves et 5 pour la couverture des moments décisifs. Moyenne 4,74, note arrondie maintenue à 4,7/5. Le contact est mieux expliqué, mais les retours et les transitions de trajet demandent encore de rapprocher plusieurs gestes. Les autres notes sont reconduites.

- Preuves ciblées 49009144357, archive 16631263978. Conservation 49009144364, archive 16631941520, build de comparaison 16631807039. Les 40 tests locaux complètent ces contrôles.
- [22 jeux en Chromium et en natif](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49009144345), archive 16633661184. SHA-256 `75a00c95ee04c2dcffc36f568cf63c5c02ef9e45934fcdec1690da899ed62681`. Du premier journal à la fin de l’agrégat 1 950,670 s, pic de cinq groupes, dont deux en phase de rejeu natif simultané. Natif cumulé 1 228,441 s, décompté 1 176,375 s. Chromium cumulé 1 946,112 s, pic de trois. Les heures sont détaillées dans le relevé.
- Le groupe 10, archive 16632312578, vérifie les triplets et les couleurs à A21, A25, A26, A29 et A55 sur Chromium 141.0.7390.37. Quinze images et 29 navigations vers les observations antérieures. Blanc RVB (227,225,223), orange (232,149,56).
- [Rejeux stricts de la PR](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49009190963), archive 16633082297. 10 jeux, 69 niveaux, 3 308 actions, 1 455,301 s du premier journal conservé à l'agrégat, pic de quatre groupes, cumul 1 653,889 s. SNAR et SK48 relancés après erreur réseau au téléchargement.
- [Continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49009190918) sur la même intégration de test `300d4048a8e9619d29151db24bc832f90f50fd2c`. Les téléchargements interrompus ont été relancés sans changer les seuils.

## Suite proposée

SK48, famille P07 de vérification de l'ordre de contact. Les [preuves C13](../campaign-13/checks/proofs.json) identifient 41 observations décisives seules en orange. Commencer par A105 et A112–115, puis A118–119, A121, A122 et A124 si le même mécanisme suffit. Distinguer une correspondance constatée entre les pièces et leurs guides d’une réussite encore hypothétique. Vérifier les doublons à A157 et garder A158 comme témoin. Reçu F du run 48653889696, archive 16460451199. Aucun nouveau dossier de campagne n’a été ouvert.
