# Série B · Du pas immédiat au test suivant

La relecture des reçus hérités du [run 48709073205](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48709073205) précède tout nouveau rejeu. Les quatre critères totalisent 785 Why orange dans les trois parcours au début de la campagne. On relève 321 suivis de route, 139 alignements, 149 maintiens d’accès et 176 essais de réponse. Un même critère couvre des décisions différentes.

## Continuité, alignement et transfert

Le jeu de références comprend 19 approches sur SS06, 9 sur SS08 et 27 sur SS09. À SS09 A335, l’hérité donne la case de lancement mais tait l’arrivée du pas. La campagne 5 rétablit la destination et le compte. La campagne 6 garde le déplacement en premier puis compte les mouvements **de cette pièce après le geste actuel**, transfert compris. L’origine du transfert est désormais placée avant son arrivée. Cette position dans la phrase évite de confondre la destination finale et la case de départ.

> Down should move the orange piece to row 8, column 16. It needs 11 more moves to reach the marked destination at row 16, column 16. Space may transfer it from row 12, column 14 to row 15, column 17.

Pour ces 55 décisions le transfert est à une distance de 2 à 31 commandes dans le plan. Le test de la variante immédiatement alignée est synthétique. Aucune prime de lecture ne lui est accordée. Le changement de plan reste explicite quand la preuve de révision est présente. Il n’existe pas de souvenir supposé du texte lu par le lecteur. Le premier pas et les suivants peuvent donc rester proches.

## Sélection de 91 nouveaux Why

Les listes de [verify-c6-b.py](verify-c6-b.py) ont été fixées avant la qualification du rendu. Chaque décision est contrôlée dans l’ordre des observations. Les coordonnées du masque de la pièce sont relues sur l’image qui précède la commande. La direction citée doit avoir été mesurée auparavant. Ces listes sont réservées aux diagnostics.

- **58 alignements.** À SS06 A17 le geste avance la pièce rouge à la colonne 11, puis il reste une commande pour la placer en colonne 12. À A18 la case atteinte est précisément celle du départ projeté. Le réflecteur, la case possible d’arrivée et le gain de distance sont donnés séparément. Le gain géométrique ne garantit aucune économie de commandes. La relecture recalcule la distance aux buts libres et vérifie le réflecteur. Le Check pointe encore le prochain retour et la prévisualisation attendue.
- **28 approches d’un contact.** À SS09 A373–377, aller en ligne 11, colonne 7 place la pièce à côté du motif de la ligne 12. Le trajet précède le test. A378 prépare Up. Le déplacement d’A379 ne fait pas entrer la pièce dans le motif. A380 ramène la pièce en position pour essayer Down. L’orientation de la commande d’essai seule ne constitue pas la preuve d’une poussée.
- **5 tests depuis la case voisine.** SS08 A363 et SS09 A50, A381, A479 et A501. Le geste vise la case du motif selon une direction mesurée. Le lecteur peut distinguer l’entrée de la pièce et le déplacement du motif. Les deux effets peuvent coexister. Les Check et Observed gardent leur décision séparée et la possibilité d’autres changements visibles.

## Limites constatées

Les positions annoncées puis abandonnées dans SS09 A85–110 et les cycles de A529–540 ne suffisent pas pour admettre tout un trajet. À A531 Space est envisagé mais Up est joué ensuite. À A487 et A509 la case désignée appartient à la pièce magenta. Le mot « object » serait moins précis. Les entrées qui perdraient la confirmation de sélection ou le motif d’une nouvelle tentative restent orange, notamment SS08 A54 et SS09 A315–321. Le mouvement de retrait et les commandes sans direction mesurée demandent un autre raisonnement.

Dans une traversée conditionnelle, une commande déjà occupée ne prouve ni l’identité de celui qui la tient, ni son maintien dans le prochain état. À SS08 A184, la prévision d’un contact neuf commandes plus loin ne suffit pas pour décrire la traversée comme acquise. Aucun nouveau dossier de maintien n’est qualifié.

La vérification des 55 témoins conserve les exigences de campagne 5. L’option supplémentaire `--campaign6` contrôle l’ordre révisé des deux points du transfert. Les ZIP natifs sont comparés aux ZIP Chromium links, gates et relay avec `--extend --published --rendered`. Les deux vérificateurs contrôlent indépendamment les entrées admises et n’écrivent aucune signature.
