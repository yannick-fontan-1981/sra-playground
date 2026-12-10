# SC25 • Relecture complète du reçu antérieur

Le [reçu 48479717980](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48479717980) provient de `b525faabad37ac45a63c6fc51a8fb4ca7983f799`, artefact `16370232344`. SHA-256 du ZIP vérifié `d0d6c31518310c6c00a5bb83743de938a3f5e7fa7f66a61d9510082eb0c82aa8`. La [matrice](SC25-full-b525faab.json.gz) complète la [revue de 62 gestes](../SC25-review-b525faab.md) avec 91 gestes supplémentaires, dont tout L5. Elle contient les textes exacts, leurs empreintes, les faits, les références de décision et de retour et les jugements séparés pour chaque champ. Les 153 entrées du journal, les 306 états publics et l’identité des 62 choix historiques ont été vérifiés sans nouvelle exécution. Les trames avant, premier retour et après ont été relues pour chaque action.

## Périmètre et révision

Rejeu propre depuis L1. Les six niveaux prennent 153 gestes, avec mêmes trace, effets, budgets et préfixes que F, sans récupération. La note de **3,7/5 sur 153 actions** est fondée sur clarté 3,5, fidélité 3,5, enchaînement 3, preuves 4 et couverture mécanique 4,7 (36/38). La note antérieure de 3,7 portait sur 62 actions seulement. Les textes proposés ici ne modifient aucune couleur publique.

| Champ | Blanc proposé | Orange |
| --- | ---: | ---: |
| Why | 116 | 37 |
| Check | 151 | 2 |
| Observed | 0 | 153 |

Sept Why du premier échantillon sont reclassés en orange pour cette revue, sans réécrire la note précédente. À A107–111, « for the next route » oblige à deviner que la nouvelle taille prépare le transfert. À A123 et A140, les coordonnées précises ne suffisent pas à préserver le lien de la recharge avec la plateforme d’arrivée. Le Check A111 reste recevable. Il invite à comparer la direction sans inventer une prédiction absente.

## L5 enfin relu dans l’ordre

| Global | Local | Ce que le lecteur doit pouvoir suivre |
| --- | --- | --- |
| A62–66→70 | 1–5→9 | Le motif réduit la largeur de 4 à 2 avant le premier transfert. Le fait disponible est `nextUse=transfer`. |
| A71–77 | 10–16 | À A71, l’héritage indique « The route to the inset at row 45, column 5 takes 9 moves. SIC chooses the shorter approach. » La composition « 7 moves are less than 9 competing moves. » perd la cible concurrente. Le Check distingue la prochaine position (28, 40) vers la gauche de l’alignement en (18, 38) vers le haut. |
| A81→89 | 20→28 | Les encoches (17, 13) puis (5, 45) permettent de tester les passages (53, 18) et (53, 22). Les couleurs des deux couples sont différentes. |
| A90→91 | 29→30 | Le premier geste approche la réserve (13, 41) sur la plateforme d’arrivée. Les pixels verts de jauge passent de 76 à 72, puis de 72 à 92 au contact. |
| A92–96→100 | 31–35→39 | L’empreinte s’élargit de 2 à 4 avant le transfert suivant. L’héritage A96 dit à tort « A smaller footprint can fit the next alignment. » La composition retrouve le bon sens du changement et laisse son but implicite. |
| A101→104→106 | 40→43→45 | Les références de A81 et A89 justifient le passage. A101 distingue quatre gestes jusqu’à l’ouverture en (53, 22) et six jusqu’à la sortie en (53, 13). A106 confirme le niveau sans attester le contact. |

## Prochaine action

Conserver le rectangle de la seconde encoche à partir de la route concurrente, expliciter le transfert déjà prévu et rattacher la réserve mesurée à la région d’arrivée si un trajet de transfert l’a précédée. Tester l’égalité des longueurs, les deux sens du redimensionnement et l’absence de preuve de transfert, puis rejouer depuis L1. Les cas de démonstration, de retour et de contact préparé restent à intégrer en commun.
