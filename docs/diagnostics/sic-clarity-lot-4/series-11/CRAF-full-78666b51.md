# CRAF • Relecture intégrale avant conservation du consommateur

Reçu natif `78666b5195d8e41e6f8d094ecdf0677781bf1d03`, [rejeu 48482958716](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48482958716), artefact `16370364577`. ZIP vérifié par SHA-256 `62e761c2ac701e2a39bf18061bd26ec3ec0b612544a3274ed1db5dbb3f3da2a7`. La [matrice complète](CRAF-full-78666b51.json.gz) conserve les six textes, les empreintes, l’emplacement du journal, les preuves de choix et de retour, les liens et les jugements pour les 106 gestes.

## Reprise et résultat

La [revue de la série 02](../series-02/CRAF-native-review-78666b51.md) portait sur 63 actions et laissait ouvertes les 43 actions de L4 et L5. Les 189 décisions historiques sont conservées, après vérification des textes, des faits et des références, et 129 jugements ont été ajoutés pour A37 à A79. Les octets des 106 entrées natives et les 212 états publics ont été vérifiés directement depuis l’archive. Le parcours de L1 à L6 prend 106 actions, sans récupération. Trace, effets, préfixes et budgets correspondent à F. Aucune nouvelle exécution n’a été nécessaire pour relire cette source.

**3,6/5 sur 106/106** avec clarté 3,5, fidélité 3,5, enchaînement 2,5, preuves 3,5 et couverture mécanique 5 (24/24). La note antérieure de 3,6 concernait seulement 63 gestes. Les nouveaux niveaux confirment les mêmes forces et limites. Les sélections et les chargements sont repérables, mais les 26 choix d’ingrédient et les huit transformations intermédiaires obligent encore à reconstruire le plan. La première recette guidée ne conserve pas ses valeurs. Les comptes de pixels ne permettent pas de vérifier les retours.

| Champ | Blanc proposé | Orange |
| --- | ---: | ---: |
| Why | 71 | 35 |
| Check | 106 | 0 |
| Observed | 0 | 106 |

## Moments supplémentaires à ouvrir dans Playground

| Niveau | Global | Local | Lecture du plateau |
| --- | --- | --- | --- |
| 4 | A37–40 | 1–4 | Bleu et cyan trouvent directement les demandes (54, 45) et (48, 51). |
| 4 | A41→45→48→53 | 5→9→12→17 | Le jaune et le bleu produisent du vert. Le rose fournit deux bleus. Un vert et un bleu entrent dans la recette du magenta. |
| 4 | A54→55 | 18→19 | La demande magenta se remplit en (48, 45) avant le passage au niveau suivant. |
| 5 | A58→60→65→67 | 3→5→10→12 | Un bleu produit deux jaunes. Un jaune et un bleu permettent de tester la recette verte avant livraison. |
| 5 | A68→72→77→79 | 13→17→22→24 | Il faut refaire du vert pour la recette bleu et vert donnant le magenta. |

À A48, l’héritage donnait « A later recipe needs the symbol this operation can produce. » La composition indique « The operation at pixel (53, 22) may produce 2 blue symbols. 2 blue symbols do not match the open requests. » Elle gagne la quantité et le bouton, mais perd le but. Le verdict Why reste orange. Le Check mentionne « Check whether 2 blue symbols appear in the stock. » Le stock et la quantité justifient un blanc proposé pour ce champ. Le constat « 80 pixels changed. » suivi d’une confirmation générique ne permet pas de contrôler l’apparition des deux bleus. Observed reste orange.

La chaîne visible dans le parcours sert à détecter la lacune. Le certificat d’A48 conserve la recette rose → bleu + bleu et `intermediate=true`. Il n’atteste pas la recette consommatrice. La suite du parcours ne peut servir de preuve disponible au moment du choix.

## Précision sur les images de fin

À A9 (L1, action 9), la branche guidée conserve la soumission et l’acceptation officielle sans numéro de trame de remplissage. Les trames publiques 4 et 5, numérotées depuis zéro, montrent pourtant le carré cyan rempli en (51, 51) et la disparition du contour de sélection. À A106 (L6, action 27), le chemin transféré retient également la preuve animée. La distinction porte sur l’attestation produite par SIC. Elle ne signale pas une absence de pixels dans le retour public.

## Prochaine action

Conserver dans le producteur privé la paire guidée unique à A5 puis la recette choisie et le besoin démontrable sur son chemin. Sur A91 et A99, exiger la preuve que la recette ultérieure demande deux verts alors qu’au plus une autre copie est disponible. Refuser d’attribuer une consommation à une source s’il existe assez de symboles interchangeables. Tester puis rejouer depuis L1. Pour l’intégration commune, conserver les Observed en orange et distinguer les preuves de A9 et A106.
