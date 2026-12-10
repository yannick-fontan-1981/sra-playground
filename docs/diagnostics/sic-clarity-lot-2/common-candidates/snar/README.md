# SNAR · Contrôle indépendant de Observed

Depuis la racine du dépôt, donner à Node 24 le dossier décompressé de [l’artefact 16408142183](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48548855768/artifacts/16408142183) de `8216c070`. Laisser le journal interne des événements compressé.

```sh
node docs/diagnostics/sic-clarity-lot-2/common-candidates/snar/observed.mjs /chemin/vers/artefact > /tmp/snar-observed.json
```

Le contrôle vérifie les deux fichiers utilisés par empreinte, associe chaque décision au reçu de son geste et mesure les images publiques avec la grille connue au départ. Il ne consulte aucune action ultérieure. Le rapport sépare mesures, hérité et alternatives composées exclusives. Les coordonnées du rapport partent de zéro, dans l’ordre [x, y].

| L5 | Fait à conserver dans le constat |
| --- | --- |
| A103 (4) | La pièce reste ligne 8, colonne 6 malgré le déplacement d’un motif. Elle n’entre pas dans la case du haut. |
| A104 (5) | La pièce reste sur place, l’obstacle reste en haut, la réserve baisse et la porte à droite s’ouvre. |
| A105–106 (6–7) | Right atteint d’abord la colonne 7, puis la colonne 8 de la ligne 8. |
| A114–115 (15–16) | L’obstacle quitte la ligne 7, colonne 12. Aucune porte ne s’ouvre. Down atteint cette même case. |

**A104.** L’hérité dit « The pulse changed a closed passage into an opening. » Chaque candidat composé dit « 1131 pixels changed. » La proposition éditoriale à tester au commun est la suivante.

> The piece stayed at row 8, column 6. The obstacle is still in the cell above it. After Space, the passage to the right at row 8, column 7 opened and the pulse count fell from 3 to 2.

Les deux attentes gardent un contrôle indéterminé. Le constat décrit le retour visible sans prédire le prochain geste. Le test ne juge pas automatiquement l’anglais et ne modifie aucune admission.

**Exécution vérifiée.** Six retours conformes. Les six permutations sont rejetées en échangeant séparément le reçu, l’image finale ou la cible entre les deux Space (A104 et A114), puis entre les deux Right (A105 et A106). Aucun rejeu.
