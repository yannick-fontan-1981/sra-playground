# Ce que le lecteur peut déduire du geste

[Tableau des notes et des décisions](README.md) · [Côte à côte en anglais](examples.md) · [Repères écran](playground.md) · [Preuves de transport](transport.md)

Le rang après la barre est local au niveau. Les coordonnées de pixels sont écrites (colonne, ligne). Les cases sont désignées par ligne puis colonne. Le lecteur voit l’hypothèse avant la commande, les positions mesurées ensuite. Un accord du contrôle natif ne suffit pas à identifier l’acteur.

## Les trois ruptures de raisonnement initiales

### AS66 · Départ, arrivée et franchissement

À L7 A126/10, le texte hérité ne parvient pas à apparier les pièces. Le retour permet de laisser le motif de (47, 39) en place et de suivre l’autre de (39, 23) à (39, 15). À A127/11, Down sert à tester un passage entre bords opposés. Avant même la commande, la couleur du centre ligne 4 colonne 9 contredit le départ supposé. Le centre ligne 2 colonne 9 possède déjà la couleur attendue et la conserve pendant l’animation. L’hérité affirmait une arrivée. La nouvelle observation explique pourquoi le franchissement reste indéterminé, y compris lorsque le contrôle technique retourne vrai.

À L6 A91/12, A95/16 et A110/31, examiner d’abord le départ. À A99/20 et A103/24, le départ est compatible mais le point d’arrivée contredit la projection. Dans les deux groupes il faut préserver cette différence. Les 58 contrôles auparavant manquants ont un candidat. Les descriptions qui perdent le centre d’un obstacle, son orientation ou la phase utile restent orange. Exemple à L9 A147/1. À A153/7, l’animation fournit une traversée pour la pièce bleue, mais la dernière réserve du texte ne précise pas suffisamment à quel acteur elle s’applique. Avec 397 champs encore orange, AS66 reste le moins convaincant. La prochaine correction doit rattacher chaque mesure de phase et chaque réserve à l’acteur concerné.

### LS19 · Les pièces fixes permettent d’écarter une première interprétation

L6 A174/1 teste Up. Les motifs de (9, 37) et (25, 41) ne bougent pas. Un motif distinct passe de (17, 37) à (17, 33). C’est ce point qu’il faut retrouver au départ de A175/2. Le résultat protège le lecteur d’une confusion entre apparence semblable et commande effective. Une association incertaine reste une hypothèse.

À L6 A204/31, la recharge en sept mouvements se situe sur le trajet vers la sortie, à dix-sept mouvements. Les vingt-deux disponibles couvrent cette distance. La phrase précise le gain prévu au contact sans affirmer qu’il serait nécessaire. Le cas opposé se trouve en L3 A66/30 et A71/35 avec quatre mouvements manquants. En L7 A225/5 et A227/7, l’égalité entre réserve et distance ne tranche pas la règle du passage à zéro. En L8 A317/39, la réserve passe effectivement de 2 à 22 à (13, 21). Les 19 prévus à (25, 21) correspondent à un instant ultérieur. A320/42 montre la rotation, la forme et la couleur. La reproduction exacte du tour précédent reste à démontrer. La distinction entre ces instants est indispensable pour rapprocher cette famille de LS20.

### SS02 · Marcher pour pousser et mesurer l’ouverture séparément

L5 A226/40 pose une pièce sur l’appui en (33, 21). Le passage est encore fermé. A227/41 amorce le détour qui permet de se placer en (15, 39), au-dessus du bloc en (15, 42). Vingt-cinq déplacements sur les 86 commandes du trajet précèdent la poussée. Il en reste dix à A242/56, neuf sur 70 à A243/57. À A252/66 le personnage passe de (15, 39) à (15, 42). Le bloc quitte cette case pour (15, 45). L’appui reste occupé. La nouvelle position du personnage ne suffit donc pas à décrire le résultat.

Sur treize dépôts, six ouvertures sont mesurées, aux actions 93, 179, 295, 401, 454 et 525. À L8 A525/63, le troisième appui est pris, les deux autres restent occupés et le passage s’ouvre en (27, 30). À A526/64, le personnage s’écarte et les trois occupations se maintiennent. La formulation de A45/5 en L2 confond encore deux emplacements dans la conséquence d’une direction écartée. Garder le Why hérité. Les 35 contrôles manquants de L1 A6/6 à A40/40 se répartissent entre l’approche, l’essai de séparation, le classement des contacts et la couverture des marques. Repartir de A6–9 et des observations successives avant de verbaliser le changement d’identité. À A8 la prédiction est contredite. Un nombre de pixels ne l’explique pas.

## Préparer la manipulation, choisir et comparer

### SKBN

À L5 A89/20, gagner la case ligne 4 colonne 5 en laissant tous les blocs en place. À A90/21, la pièce contrôlée doit atteindre la colonne 4 et la caisse la marque de la colonne 3. Les deux Check deviennent explicites. Le dernier retour ne mesure pas l’occupation. À L6 A109/19, l’hérité garde aussi une information d’animation que la victoire seule ferait disparaître. Le [témoin SK48 L2 A52/33](transport.md) vérifie la réfutation d’un point d’arrivée, sans lui attribuer le déplacement préparatoire de SKBN.

### SERI

Les Why proposés passent de 7 à 21. À L5 A18/2, la forme grise se répète toutes les deux cartes et renvoie à la deuxième. Les trois autres se répètent toutes les trois cartes et renvoient à la première. Une seule des six options les combine. En L6 A29/9, il faut combiner la couleur de la première carte, le contour tourné d’un quart de tour horaire et le remplissage de la deuxième. La quatrième option satisfait les trois relations. À A54/34, le choix est encore exploratoire. Quand plusieurs hypothèses tiennent, il manque le détail permettant d’écarter chaque concurrente.

### PIPE

Les 77 réutilisations de rotation, dont 71 éloignées, nomment le clic qui a établi le sens horaire dans ce niveau. Les 71 Why éloignés rejoignent les 12 proposés précédemment. À L5 A49–51/8–10, retrouver l’expérience du pixel (23, 9) à A42/1. En L6, A84/24 renvoie à A61/1. Les 48 observations radiales restaurées restent disponibles. L3 A13/1 garde trois champs orange. Pour la première mesure, une règle réutilisée plus tard ne peut justifier rétroactivement le choix initial.

### WA30

La note de deuxième passe portait sur 334 champs. Cette fois, la relecture ciblée porte sur 155 formulations modifiées (9 Why, 3 Check, 143 Observed) et les trois champs de 18 gestes prioritaires, soit 197 champs distincts après recoupement. Les 613 commandes ont toutes été comparées. Les deux notes ont des périmètres différents.

- À L2 A71–73/45–47, le contrôle nomme les deux motifs en (13, 33) et (41, 25). La recherche du pas régulier s’est perdue. Les trois Check restent orange. À A81/55, passer du noir au gris foncé ne suffit pas pour conclure que la pièce est au repos et le porteur libre. Le texte hérité garde l’usage de cette information.
- À L7 A379/9, le seul compteur est insuffisant. A380/10 situe le second porteur qui rejoint la ligne 8 colonne 14 depuis la ligne 9. Le premier n’a pas bougé. Le contact peut maintenant être testé. À A381/11, la disparition ne restitue pas l’expérience antérieure utile. Même réserve à A338 et A596. À A403/33, le dégagement nécessaire reste mal expliqué.
- À L8 A451/39, le porteur tourne du bas vers la droite en restant ligne 14 colonne 10. L’autre apparaît ligne 12 colonne 11 au lieu de la ligne 14 prévue. À A452/40, reprendre la comparaison depuis cette position observée. À A487/75, suivre le décalage constant de la pièce tenue. À A512–513/100–101, le noir et le gris foncé séparent les objets suivis.
- À L9 A557–559/10–12, une pièce à bord noir en ligne 4 colonne 13 invalide la case supposée libre. À A612/65, le porteur descend de la ligne 8 à la ligne 9 en colonne 9. Une pièce remonte de la ligne 7 à la ligne 6 en colonne 8. L’occupation passe de 8 à 9 sur 13. À A613/66, la victoire laisse encore le dernier changement physique indéterminé.

Bilan de 419 Observed proposés sur 613, contre 288. Quand le retour permet seulement de situer un rapprochement, le texte garde le contact à vérifier. L’interprétation de la bordure seule ne suffit pas à établir un attachement.

### GRIL

L6 A40–42/1–3 transpose trois essais de sélecteurs du niveau précédent. Les liens ramènent aux A29/3, A32/6 et A35/9 de L5. À A43/4, l’objectif passe à la comparaison des dispositions. À A72/33, la comparaison de A61/22 exclut la cinquième carte jaune. Neuf contrôles supplémentaires nomment ce qui reste à identifier après acceptation. À L5 A37/11, les cartes et le vide à découvrir sont nommés. La conclusion sur le fond reste incomplète. À L6 A47/8, le contrôle de la forme cyan est lisible, mais le retour disperse neuf exclusions en trois groupes de 3, 1 et 5 sans en donner le total. A74/35 laisse le détail du dernier choix ouvert. Sur 50 champs orange, 41 subsistent.

### GARE

Les 16 raisons retrouvées restent produites. Quinze formulations ont été révisées sans modifier les décisions de couleur. À L5 A39/5, aligner la réception en (35, 34) sur le bras en (35, 29) prépare une opération future. L’horizon de deux gestes mène à A41/7 et celui de quatre gestes à A43/9. Les deux partent de A39. Suivre la charge jusqu’à A47/13 permet de distinguer un alignement d’une réception. À L6 A52–54/2–4, la phrase énumère encore trop de transferts. Elle doit mieux hiérarchiser le prochain bras et le créneau libéré avant de demander une nouvelle admission.

### GABA

À L6 A356/11, la case ligne 2 colonne 2 s’attache. Les autres, colonne 2 lignes 3 à 5, gardent couleur et position. Le groupe se sépare et justifie la nouvelle route. Le générateur ne réunit que les cases adjacentes d’une même ligne ou colonne. Les 150 passages compactés retrouvent après expansion les mêmes coordonnées, doublons compris. Les 439 mesures restaurées sont préservées. Parmi les 365 champs orange, 131 Observed deviennent proposés. Les six fins sans détail du changement physique restent orange. La concision ne résout pas à elle seule l’ambiguïté sur l’identité après une séparation.

### CN04 et SC25

À **CN04 L6 A202/11 puis A203/12**, la cellule blanche suit la ligne 11 de la colonne 8 à 10, puis à 12. Le reste de la pièce occupe trois nouvelles cases puis deux. Le lecteur peut ainsi suivre son repère sans croire que toute la forme s’est translatée. Douze observations bénéficient de cette distinction.

À **SC25 L6 A152/46**, le contrôle distingue le déplacement attendu de l’objet, ligne 4 vers 3 en colonne 9, et celui de la pièce contrôlée, ligne 5 vers 4. À A153/47, vérifier le contact avec la marque puis la progression du niveau. Les deux Check sont proposés. Les Observed restent orange quand le retour ne démontre pas ces deux faits.

## Neuf autres jeux

- **HPDL L5 A32/9 et A33/10**. Le sixième récepteur attend du vert clair. Le premier clic change le réglage bleu en rouge. Le second doit achever le réglage avant le lancement. Neuf Why gagnent ce repère. Le résultat du lancement reste à observer.
- **TICT L4 A23/1**. Le clic antérieur en (7, 30) a produit une arrivée en (49, 30.5). Le nouvel indicateur est en (49, 43), le clic à essayer en (15, 30). Séparer les deux commandes évite d’attribuer au second clic la preuve du premier. Le suivi des autres pièces reste incomplet sur certains retours.
- **PORT L4 A61/1**. L’essai Up avait abouti en (17, 37). L’indicateur actuel marque (17, 9). Refaire Up vérifie si la même relation se transfère. Le seul mouvement d’une pièce ne garantit pas la stabilité des autres.
- **ZIPP L3 A24/1**. Le clic en (15, 35) appartient à l’expérience précédente. Celui en (27, 11) vérifie l’hypothèse sur le nouvel indicateur. Un Why supplémentaire est proposé. Il reste à documenter les changements de cadre insuffisamment identifiés.
- **CRAF L1 A7/7 et A9/9**. À A7, le symbole vert remplit la demande sans faire progresser le niveau. À A9, la correspondance cyan se lit avant la soumission. L’acceptation est officielle. Le texte n’invente aucune image finale. Douze observations révisées distinguent ainsi les deux instants.
- **FOGW L6 A136/26 à A138/28**. La modification du badge en (25, 58) est visible puis disparaît avec le retour au plateau initial. Le point (51, 19) est exclu au tour 17 de cette traversée. La révision porte sur cette projection. Une commande suivante ne suffit pas à déclarer le point toujours interdit.
- **HANO L4 A42/12 puis A44/14**. La pièce jaune de onze pixels de large est posée temporairement au centre pour recevoir celle de sept pixels. Cette seconde opération expose ensuite celle de dix-neuf. Les 86 phrases retouchées gardent l’ordre et la largeur. La répétition des positions et des transferts restants alourdit encore les Why.
- **MIND L6 A93/24**. Avant Space, les cinq emplacements portent rose, rouge, rose, bleu et orange. La réponse antérieure à Space justifie la commande. La nouvelle réponse ne peut être connue qu’ensuite. Dix-sept formulations précisent la séquence soumise. Les notes de MIND et HANO ne montent pas du seul fait que tous les champs sont proposés.
- **S5I5 L2 A26/13 et A42/29**. La première version juxtapose deux fois « at pixel ». Le choix identifie désormais le repère puis indique où il finirait si l’appui était omis. À A26, sa position mesurée est (17, 38), la cible (53, 32), la position prévue après cet appui (20, 38) et la fin du trajet sans cet appui (50, 32). Le résultat de A26 reste orange car il se limite à 45 pixels et à un accord technique. À L7 A194/23, le pivot, le sens antihoraire, les deux barres et le repère fixe expliquent au contraire le résultat. La série 37 modifie 62 Why sans changement de couleur proposé.
