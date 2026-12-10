# Vérification indépendante des observations natives

Le [témoin 046](README.md) couvre cinq gestes où les alternatives anglaises de `Observed` perdent l’effet utile. Les séries 17 et 18 contrôlent le transport de la preuve. Le [contrôle](verify-native.py) lit les journaux, les pixels et les décisions sans appeler les producteurs, le rendu ou le moteur.

| Rejeu depuis le niveau 1 | Parcours identique à 046 | Preuves nouvelles revues |
|---|---|---|
| [17](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48550034475) · `4373f85f21e7e3b9359c5aad32abb1598c49d92a` | R11L 97, UPST 72, CATR 121 | 110, dont trois comparaisons CATR à corriger |
| [18](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48551471206) · `cb1edceabd04ab5cf431d932367d3a9a02271fd6` | CATR 121 | 36 revérifiées, aucun écart de périmètre |

Les commandes, les niveaux, les plateaux, les animations et le parcours jusqu’à la victoire concordent avec 046. Chaque mesure est liée aux empreintes des deux plateaux du geste, à la décision, à un événement unique `sic_resolution_observation` et au retour enregistré. Les données de revue restent identiques hors SHA, y compris `Why`, `Check`, les alternatives distinctes de `Observed`, l’hérité et l’admission. Aucun passage en blanc ni changement de note ne découle du contrôle.

## Ce que prouvent les plateaux

- **R11L L4 A42–44.** Le motif de 21 pixels manque en (33, 56) et reste en (47, 45). A42 désactive le premier marqueur. A43 active celui de (47, 53) sans déplacer les trois centres. A44 amène le même motif en (25, 44). Sur les 73 mesures, les pixels confirment 41 sélections, 31 déplacements et un refus. Les quatre coins du carré peuvent contenir des traits de liaison et sont exclus du motif.
- **UPST L3 A28.** Le passage (50, 35) s’ouvre et la réserve descend de 9 à 8. Le rouge passe de (32, 35) à (46, 35) sur le plateau stabilisé. Le sol donne accès à une salle de plus, où deux pièces étaient visibles. La carte apprise à partir d’A25 omet des deux côtés une salle déjà accessible par (50, 14) depuis A24. Conserver le gain d’une salle, sans donner de total absolu ni annoncer une rencontre.
- **CATR L5 A111.** Les carrés bleu et orange restent de leur côté du contrôle (11, 48). Leur écart horizontal passe de 5 à 11 pixels. Deux pièces changent de place et le nombre de cadres occupés passe de 4 à 5 sur 7. Sur les 36 retours, 20 paires s’écartent et 16 se rapprochent. Les 429 positions de pièces comprennent 101 déplacements. A121 est une victoire, hors de ces 36 mesures.

## Cibles reconnues par SIC avant le clic

En série 17, `positions[].target` décrivait les cibles reconnues au retour alors que `seated` et `targets` comptaient celles connues à la décision. En série 18, `positions[].targetBefore` suit désormais la même référence que les deux comptes. Le contrôle retrouve ce périmètre sur les 36 gestes.

| Action Playground | Cadre supplémentaire reconnu au retour | Occupation sur les cadres connus avant | Avec le cadre reconnu ensuite |
|---|---|---|---|
| CATR L4 A44, geste 3 | (26, 6) | 1/5 | 2/6 |
| CATR L4 A45, geste 4 | (35, 18) | 2/6 | 3/7 |
| CATR L5 A49, geste 2 | (23, 24) | 2/4 | 3/5 |

## Reproduire

Depuis ce dossier, passer les racines des trois archives décompressées dans l’ordre. Le test utilise la bibliothèque standard de Python 3.10 ou ultérieur. Le contrôle a réussi sous Python 3.12.16. Les positions internes commencent à zéro. Les coordonnées de cette note commencent à un.

```sh
python3 verify-native.py /chemin/046 /chemin/serie17 /chemin/serie18
```

- L’archive 046 est identifiée dans la [note initiale](README.md).
- L’artefact 17 `16406863294` a pour SHA-256 `9cec3d6843f0cee8b05e72bcfcc8482bf09593f818d27d3240308553d526f6bf`.
- L’artefact 18 `16406359189` a pour SHA-256 `d88dfb1e73c053606a8cdc744532963a8a4546bb043de5c8a1bd3a43307d65c5`.
