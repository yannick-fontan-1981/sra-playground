# Pièces suivies, formes masquées et transport

Les [matrices de départ](../pass-3/README.md) permettent la comparaison à geste égal. Cette revue décrit les critères retenus pour examiner les nouvelles matrices. Le décompte final et le rendu de production sont suivis séparément dans le [bilan de campagne](README.md).

## AS66

Sur 161 commandes, 58 relèvent de la glissade projetée. Leurs anciens retours se répartissent en 48 descriptions de carrés, six désaccords de couleur et quatre fins de niveau. Les 90 autres essais de déplacement et les 13 comparaisons de pièces couplées restent essentiels pour apprécier le jeu entier. Un compte de pixels explique mal un déplacement.

- **L6 A91, A95 et A110.** Avant la commande, le modèle place déjà la pièce sur une case dont la couleur centrale diffère. Le Why confronte les deux indications. Le Check demande de vérifier le départ et l’arrêt. Le retour distingue ce qui était déjà faux avant la commande de ce qui échoue à l’arrivée. À A99 et A103, il faut au contraire une case pleine au départ pour confirmer la première position. Le désaccord porte alors sur la destination. Une case de couleur différente suffit pour contredire une prévision. Elle ne localise pas la pièce perdue.
- **L7 A126–127.** Le premier retour garde le témoin en (47, 39) et le déplacement de (39, 23) à (39, 15). Le Down suivant part d’une position supposée. La case ligne 2 colonne 9 présentait déjà la couleur attendue. Pour décrire sa stabilité, il faut retrouver la même mesure dans chaque image de l’animation. Le passage reste ouvert.
- **L9 A147.** Le Why indique le rôle de l’attente. L’obstacle devrait avancer pendant que les deux pièces gardent leur place. La première pose projetée et l’occupation simultanée des ouvertures comptent respectivement sept et quinze commandes à partir du même instant. Après l’action, aux deux constats « matched the prediction » s’ajoute « The obstacle had its center at row 15, column 6 and a rightward heading. » Cette clause exige l’empreinte complète et le repère contrasté sur le bon bord. À défaut, aucune direction n’est déduite du seul centre.
- **L9 A153.** La traversée de la pièce bleue de la ligne 17 à la ligne 1 ne suffit pas à suivre la seconde. L’ancienne conclusion « The crossing of the border remained unconfirmed » semblait annuler la première mesure. La réserve désigne maintenant la pièce cyan ligne 15 colonne 12. Si deux pièces de même couleur occupent le même axe, la transition n’est attribuée à aucune d’elles.

Proposer séparément les contrôles de départ, de couleur finale et d’orientation lorsque toutes les positions restent lisibles. Un retour qui ne localise ni le désaccord ni l’acteur, ou une simple fin de niveau qui perd le détail physique, reste orange. Le modèle peut encore partir d’une mauvaise position. Le texte le signale sans inventer l’emplacement réel.

## GRIL

- **L5 A36–38.** Après « 2 purple cards fit the new view », le lecteur devait inférer ce que le fond avait permis d’écarter. A37 ne sépare toujours pas les deux cartes. La nouvelle composition compte les retraits de l’ensemble retenu. Elle réserve « exposed » aux couleurs relevées pendant ce geste, et « measured » au fond déjà connu. Il reste donc une raison de chercher une autre vue à A38.
- **L6 A46–48.** A46 sélectionne le cyan sans déplacer les formes. A47 vérifie ensuite la translation avant de compter les possibilités disparues. La somme observée se calcule indépendamment du gain prévu. Les trois constats séparés deviennent « The shift excluded 9 possible arrangements for 3 shapes. The new view excluded 3 red cards, 1 blue card, and 5 cyan cards. » Une carte dupliquée ou absente des possibilités antérieures invalide ce compte. La sélection du violet à A48 reste un autre geste.
- **L6 A74.** Le retour peut nommer la cinquième carte cyan et le niveau terminé si les coordonnées du clic, la carte unique du modèle et le catalogue relu avant la commande concordent. Une progression officielle à elle seule ne prouve pas l’apparition d’une marque sur la carte. Garder l’orange si le nouveau texte ne restitue que le numéro du niveau.

## WA30

- **L2 A71–73.** La comparaison des motifs en (13, 33) et (41, 25) se termine par « Measure the displacement of each moving pattern to check whether the size of the step stays unchanged. » Le pas reste à vérifier. Un pixel modifié sur le bord ne désigne aucun acteur. À A81, le noir devient gris foncé sur le récepteur. La pièce peut avoir l’apparence du repos alors que le contact à distance reste sans preuve. Ne pas présenter le porteur comme libéré sur cette seule base.
- **L7 A379–381.** L’attente, le rapprochement vers la ligne 8 colonne 14 et la disparition visible sont trois faits distincts. Le retour de contact reste insuffisant s’il perd la référence utile au prochain essai. **A403** remplace « The selected route has the clearance of the carrier and the held cargo » par « The carrier should move to row 9, column 11, so the held piece can move to row 9, column 12. » La seconde destination est précisément la case que le porteur doit quitter. Le décalage doit être conservé dans la prévision.
- **L8 A451–452, A487, A512–513.** Reprendre la pièce observée en ligne 12 colonne 11 après le désaccord de A451. À A487, le mouvement de la pièce depuis la ligne 12 vers la ligne 11 en colonne 13 permet de vérifier son décalage. Aux A512–513, la différence de bordure ne garantit aucune identité à elle seule.
- **L9 A557–559 et A612–613.** Rattacher le désaccord à la case présumée libre ligne 4 colonne 13. À A612, séparer les deux mouvements et l’occupation de neuf récepteurs sur treize. À A613, conserver le détail hérité de l’animation si le candidat se limite à la réussite officielle.

## Contrôles complémentaires

Les 64 tests locaux réussis couvrent les deux nouveaux fichiers de tests, la projection des glissades, les pas des motifs, les contacts, les trajets et révisions de livraison, les décisions et les vues conjointes de catalogue. Les scénarios synthétiques transposent la traversée sur l’autre axe, retirent le repère de l’obstacle, réemploient une case occupée, faussent le gain prévu, dupliquent une option et modifient le décalage de la pièce tenue. Les six producteurs et points de branchement ont également été contrôlés séparément par le compilateur TypeScript. Les résultats des rejeux natifs font foi pour les parcours.

## Évaluation de travail

Appréciation des formulations étudiées, à rapprocher des [notes finales](README.md) et des matrices rejouées. La couverture reprend les moments complets du barème. Elle ne mesure pas la part de texte admise.

| Jeu | Clarté | Fidélité | Enchaînement | Preuves | Couverture | Avant | Estimation /5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| AS66 | 2,8 | 3,4 | 2,8 | 3,9 | 5,0 | 3,3 | 3,6 |
| GRIL | 3,7 | 4,1 | 4,2 | 4,5 | 5,0 | 4,2 | 4,3 |
| WA30 | 3,6 | 4,0 | 4,1 | 4,5 | 5,0 | 4,2 | 4,2 |

AS66 bénéficie du rattachement aux acteurs et à la phase, mais les retours des essais exploratoires limitent la note. GRIL permet de comprendre le résultat d’une comparaison sans additionner mentalement les exclusions. WA30 gagne sur la continuité entre le porteur et sa charge. L’attribution des contacts et le dernier placement restent fragiles. La base précédente de WA30 concernait 197 champs.
