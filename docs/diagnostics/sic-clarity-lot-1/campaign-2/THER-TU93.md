# THER et TU93 · Deuxième lecture

La [série contact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48631980656/job/149458041581) utilise `5fc2bedb56e2d42db65f5400a2ba16d5a442765c`. L’ancienne lecture est celle de `7deb0a6a`. Le rejeu conserve les 47 et 205 commandes sur 6 et 9 niveaux. Les 170 tests ciblés ont réussi. La revue porte sur les paires héritées et composées de la même commande, rapprochées des faits d’origine. Le comparateur contrôle l’égalité des images, animations comprises. Les anciens verdicts restent valables seulement à texte, clause et preuve inchangés. Les lectures expérimentales sont des témoins. Chaque proposition de la nouvelle source a son verdict propre. Les références internes de la grille des tubes sont (colonne, ligne), celles des mobiles (ligne, colonne). Les pixels des nouvelles phrases sont toujours affichés (colonne, ligne) à partir de 1.

## Décisions par champ

Les plages ci-dessous incluent les anciens blancs conservés. Le reste demeure orange. Les numéros désignent les commandes depuis le niveau 1 de chaque partie.

| Jeu | Champ | Blancs | Commandes |
|---|---|---:|---|
| THER | Why | 22 | 26–47 |
| THER | Check | 31 | 11–16, 20–32, 34–39, 41–44, 46–47 |
| THER | Observed | 22 | 26–47 |
| TU93 | Why | 89 | 5, 8–9, 11, 13–30, 37–45, 72–81, 83–84, 115–122, 124–125, 127–130, 133, 136–141, 178–192, 194–202, 205 |
| TU93 | Check | 126 | 1–12, 36, 55–56, 61, 69–84, 86–155, 164, 178–189, 192, 194–195, 198–205 |
| TU93 | Observed | 26 | 178–189, 191–195, 197–205 |

THER passe de 17 à **75 blancs sur 141**. Les 61 textes modifiés et 5 attentes conservant leur texte mais changeant de preuve ont été rapprochés des propositions de la première campagne. TU93 passe de 23 à **241 blancs sur 615** après 397 modifications, dont 172 attentes nouvellement présentes. Cinq attentes composées restent absentes à A62–64, A177 et A193. Les scellés des comparaisons natives sont `7693ab7d716c48e91fba215dc0ae31b63ddae1a7636753a3c3b456b719811474` et `c5ec31960eb522b60c81a6f977dd0e9659fd1a21c75c3e8bf366f5ac3b384acf` respectivement.

## THER

À A21–24, les retours de clics contribuent au modèle d’extension et de retrait. Les clauses dynamiques du premier niveau n’expliquent pas encore comment SIC distingue la bande distante qui change de la forme cliquée. Les attentes approuvées d’A11–16 et A20–25 restent localisées. A25 illustre la limite de la seule progression officielle, qui perd la disparition de la couleur sur la bande de 3 × 12 pixels.

Entre A26 et A47, `desiredLengths` exige déjà que les domaines des longueurs soient réduits chacun à une valeur. La justification s’appuie sur les chemins effectivement mesurés et ce vecteur unique. Elle vérifie les deux axes avant de désigner le premier écart et retire seulement les cellules de l’édition actuelle pour tester la cellule suivante. Une autre édition future ne justifierait pas de parler de dépassement maintenant. L’essai antérieur porte sur le mode de remplissage, jamais sur le clic exact du niveau courant.

Les attentes intermédiaires donnent la longueur du tube et séparent désormais les deux repères. A33, A40 et A45 restent orange. Dire « 1 filled cell » fait perdre le fait qu’une seule cellule suffit pour atteindre le quota. Pour ces cas, composer la relation de satisfaction du quota sur l’axe concerné. Les cinq attentes terminales ont été revalidées avec les chemins ajoutés à la preuve. Elles gardent le double contrôle de la longueur et des comptes. Les 22 retours identifient la quantité ajoutée et préservent les autres longueurs et marques, ou identifient l’image du remplissage complet.

Les cinq éditions qui terminent un niveau sont A28, A32, A36, A41 et A47. Les contrôles de fin exigent la longueur du tube et l’accord de tous les comptes. L’image 1 du retour permet alors de vérifier les longueurs et les marques avant de parler du changement de niveau. À A42, le premier tube satisfait déjà sa longueur nulle. À A47, six tubes conviennent. La dernière courbe remplit trois cases de la colonne 4 et une de la colonne 5. Ajouter ensuite la case de ligne 3, colonne 5 dépasserait les deux quotas. L’observation de l’image 1 vérifie les sept longueurs, les cinq lignes et les cinq colonnes.

## TU93

À A1–4, SIC teste chaque direction depuis le même point. Après le déplacement vers la droite à A4, A5 teste à nouveau la droite depuis (22,16). Le refus local ne réfute pas la réussite d’A4. Les mêmes comparaisons interviennent à A7–9 et A10–11. Une amélioration possible consiste à relier explicitement le départ antérieur de (16,16) et l’arrêt à (22,16) au test de la même commande. Le registre `measuredEdges` conserve déjà ces deux positions et la direction. Le texte ne doit employer le blocage que dans le résultat.

Les quatre réutilisations d’une direction, A5, A8, A9 et A11, nomment la commande et la nouvelle case. Les autres Why de sondage perdent la possibilité d’un blocage. Leurs Check séparent en revanche mouvement et immobilité et permettent de repérer la pièce. A32–35 et A65–68 réitèrent trop souvent les positions des deux pièces. Le Why perd parfois la direction précédemment testée et son absence d’effet.

À A13, la cible et les 18 commandes du trajet sont à nouveau reliées au premier geste. Le niveau suivant reprend ce raisonnement à A37. Les Check de trajet obligent à déduire la direction et les six pixels du pas en soustrayant les deux coordonnées. La version héritée reste plus directe. À A46–54 et A57–60, les deux « at pixel » successifs ne séparent pas clairement le garde et la case qu’il surveille. Pour lever cette ambiguïté, faire du garde le sujet et de la case en face l’objet, puis relier le détour au contact latéral. Le contact d’A55 ne révèle le sol qu’au départ d’A56. Les Check de contact situent les deux cases et distinguent l’arrivée de l’observation au départ suivant. Les Why doivent encore expliquer l’intérêt d’obtenir une case libre.

A69–71, A85 et A114 servent à mesurer le mouvement des patrouilles. La prédiction d’A72 compare l’arrivée choisie à la position actuelle et à la suivante. A85 comporte plusieurs formations compatibles. Les nombreuses coordonnées réunies dans la même phrase rendent le choix difficile à saisir. Mieux vaut donner le motif du passage dans Why et conserver les prévisions séparées dans Check sans attribuer une identité à chaque marque superposée. Les contrôles des positions et des marques restent précis en dehors d’A85. Pour une patrouille au niveau 4 ou deux au niveau 6, le Why des passages distingue clairement les emplacements actuels des emplacements futurs. Pour les cartes plus chargées du niveau 5, la justification reste noyée dans les listes. À A142–155, l’immobilité possible du garde fait partie des hypothèses. Le changement de sa marque à A143 reste utile. Le Check indique où chercher le garde après le geste. Le Why ne distingue pas assez l’option de rester sur place de celle de se déplacer.

À A156–160 le trajet de retour est préparé avant la diversion. À A161 le garde change de marque sur place. Le premier déplacement attendu est celui d’A162. À A173 la pièce traverse le passage (39,21), à A174 elle le quitte et à A175 le garde doit l’occuper de nouveau. « Keep the passage open » serait faux à A175 et prématuré à A162. Comparer `guard.position`, `expected`, `passage`, l’origine et l’arrivée de la pièce. Distinguer le déclenchement, la libération, le franchissement et le retour du poursuivant. Contrôler aussi la marque et la position indépendamment.

A177 recherche l’ordre des mouvements. Dès A178, la prévision de fin de geste permet de comparer la destination de la pièce aux positions simultanées des patrouilles et du poursuivant. À A190 et A196, le poursuivant coïncide avec une patrouille dans le modèle. Il n’est pas distinguable à lui seul. A191 et A197 le localisent de nouveau sans conforter rétrospectivement une position initiale cachée. À A190 et A196, « unconfirmed » seul perd la précision de l’hérité sur l’impossibilité de distinguer le poursuivant à la position attendue. Les deux Observed restent orange. Les attentes d’A190–191 et A196–197 doivent à l’avenir préciser que l’absence d’un deuxième marqueur sur la même case n’est pas une contradiction. À A193, la case de contact est couverte. A194 révèle le sol en la quittant. A203–204 rencontrent encore des gardes fixes qui demandent un récit de contact. À A205, la prévision autorise la droite vers la cible (34,41). L’image 12, accessible seulement après la commande, situe les patrouilles en (22,17) et (46,17) et le poursuivant en (28,47). Le lecteur peut vérifier que les quatre positions sont simultanées.

## Quatre axes éditoriaux provisoires

| Jeu | Clarté | Fidélité | Enchaînement | Preuves |
|---|---|---|---|---|
| THER | 3,5. Deux axes distincts, rappel parfois répétitif. | 4. Premier écart et dépassement vérifiés sur les faits présents. | 3. De la longueur aux comptes, mais les essais de L1 restent peu expliqués. | 3,5. Longueurs et repères de l’image 1 vérifiables. La bande distante manque encore à L1. |
| TU93 | 3. Le trajet est situé, mais les longues listes gênent la lecture. | 3. Projections simultanées correctement anticipées, avec une erreur sur la réoccupation du passage. | 2,5. L’incertitude à A193 est levée à A194. Les retours des huit premiers niveaux restent lacunaires. | 3,5. Images communes et positions traçables. Les contrôles de superposition manquent encore. |

Le cinquième axe de couverture décisive doit être calculé séparément sur le nouveau catalogue. Le taux de migration n’intervient pas dans la note.
