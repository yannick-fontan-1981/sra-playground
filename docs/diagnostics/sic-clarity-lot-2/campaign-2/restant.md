# LOGI, RECR, SELE et SK48 · Les informations perdues dans le retour

Ces quatre jeux totalisent 26 niveaux et 629 actions de la [source commune fb3ba515](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590). Le registre conserve 1 228 champs blancs et 659 orange. Sur les 83 actions ciblées, 104 champs orange ont fait l’objet d’une comparaison détaillée. Pour l’ensemble des 659 champs, aucun nouveau texte dynamique n’apporte un gain justifiant le remplacement. Les phrases anglaises suggérées ici sont des propositions à construire et à contester sur des variantes. Les couleurs et les notes restent inchangées.

| Jeu et archive | Actions | Why blanc / orange | Check blanc / orange | Observed blanc / orange | Note avant → après sur 5 |
|---|---:|---:|---:|---:|---:|
| [LOGI · 12](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16420591458) | 30 | 30 / 0 | 30 / 0 | 0 / 30 | 4 → 4 |
| [RECR · 18](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16419626606) | 134 | 107 / 27 | 121 / 13 | 61 / 73 | 3,7 → 3,7 |
| [SELE · 15](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16420245596) | 117 | 88 / 29 | 93 / 24 | 27 / 90 | 3,8 → 3,8 |
| [SK48 · 19](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573613590/artifacts/16420600536) | 348 | 332 / 16 | 338 / 10 | 1 / 347 | 4 → 4 |

## LOGI

À A19, « 185 pixels changed. » masque le changement des composants en ligne 31, colonnes 10 et 33, et des sorties en ligne 5, colonnes 9 et 31. À A20, ce sont les colonnes 10 et 56 pour les composants puis 9 et 53 pour les sorties. A21 exige de retrouver toutes les sorties actives dans l’animation avant la transition. A27–29 donnent 152, 167 puis 66 pixels, sans rappeler que la sortie en ligne 5, colonne 9 garde sa couleur. Pour A29, une meilleure composition devrait donner « The component at row 31, column 33 switched state. The indicator at row 5, column 9 kept its color. » Distinguer l’effet interne et l’effet terminal explique pourquoi chercher un autre réglage. A30 doit aussi établir que la dernière sortie s’est activée.

## RECR

À A1, les 269 pixels masquent l’ordre cyan puis cyan et l’unique renfort disponible. À A5, le Why départage Space et le clic mais ne permet pas encore de rattacher l’essai au plan. Le résultat signale une image transitoire sur deux. L’hérité situe ses trois pixels. « Only frame 1 changed, along row 25 from column 10 to column 12. After Space the board settled back to its previous state and the same three commands remained available. » Cette proposition exige de comparer le masque dans l’animation et la liste des entrées. À A10, garder la question de l’effet sur la forme seule, son groupe ou une autre zone. Le retour doit rendre compte des six autres formes intactes.

## SELE

À A14, le composé donne une modification dans 14 images sur 16 mais perd la position du changement transitoire décrit sur la deuxième image, ligne 25, colonnes 8 et 9. Nommer simultanément ce repère, la forme sélectionnée et le plateau stabilisé. À A44–46, relever la sélection du relais, le changement d’aspect puis le premier aspect reconnu qui permet d’associer une direction. Les trois totaux de 102, 5 et 7 pixels suggèrent à tort des constats interchangeables. À A82, le signal n’est visible que sur deux des quatre tronçons prévus. À A117, les cinq sont visibles. La victoire seule ne décrit pas cette différence.

## SK48

À A12, le contact déplace une chaîne. SIC interrompt sa route et tient compte du mouvement conjoint. « 240 pixels changed. » supprime la cause de la révision. À A13 puis A43, vérifier séparément la position du support, de sa pointe et des pièces. À A19, vérifier dans l’animation le dernier ordre visible indépendamment de la victoire. À A96–97, « The board did not change after Right. » perd le contrôle de la liste des entrées disponibles. « Right left both the settled board and the available commands unchanged. » exigerait l’égalité des deux listes en plus de celle des images. A98 revient à une prédiction de positions, impossible à vérifier avec le seul compte de 85 pixels.
