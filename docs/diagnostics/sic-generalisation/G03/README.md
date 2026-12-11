# G03 · R04 · Deux histoires, une même vue, deux choix opposés

**Faisabilité établie pour Prismes, premier contraste public de développement.** À la cinquième commande, la bonne décision bascule si l’on change le branchement observé juste avant la première lecture du défi. L’image actuelle, sa séquence, les quatre clics passés et le coût sont alors les mêmes. Le témoin retrouve l’information depuis les pixels. **SIC n’a pas été exécuté. R04 reste au degré 0 sur main.**

[Source et jeu hors ligne](https://github.com/yannick-fontan-1981/sra-playground/tree/cfe78bac3422eb31f6ad17e2cdf01352db7f628a/experiments/sic-g03-r04) · [Gel et provenance](SOURCES.md) · [Certificat](certificat.json) · [Rivaux](rivaux.json) · [Six parcours](tableaux.json) · [Registre](../registre.json)

## Une paire que l’on peut jouer

Dans les deux premiers tableaux, un seul poussoir central est relié à un signe visible. Le joueur l’essaie deux fois, compare les deux retours et choisit la tuile qui reproduit la paire exposée. Ces **trois gestes d’acquisition sont payés**. Deux nouveaux signes apparaissent sous des volets. Les deux fils vont au même volet. Le bouton en forme de fourche lit le signe relié puis sépare immédiatement les fils. Le petit carré permet une lecture sans séparation.

Après le clic sur la fourche de gauche, l’écran affiche deux copies d’une croix dans un même cadre. Les deux fils vont maintenant chacun de leur côté. Les deux exemplaires du cadre courant portent la même mesure. Ne pas les compter comme deux signes lus.

| Avant la fourche | Retour acquis | Reste possible | Seul choix sûr à A5 | Dans les deux premiers tableaux, après ce choix |
| --- | --- | --- | --- | --- |
| Les fils allaient à gauche | La croix est à gauche | Croix–anneau ou croix–croix | Changer pour le carré de droite | Lecture de l’anneau. Choisir croix–anneau. |
| Les fils allaient à droite | La croix est à droite | Anneau–croix ou croix–croix | Répéter la fourche de gauche | Lecture de l’anneau. Choisir anneau–croix. |

Dans cet exemple les paquets sont même identiques **à nouveau avant la soumission**. Le retour de l’anneau ne suffit donc pas seul à reconstruire l’ordre. Les empreintes des paquets après A3 commencent par `5e0d94e4c` et `172e4d3be`. Après A4 elles coïncident à `bb518f3f6`, puis après A5 à `fd3366e49`. Les [parcours](tableaux.json) conservent les valeurs complètes. Pour les deux premières parties, le clic A5 est différent alors que les observations A5 coïncident. C’est le lien entre mesure, commande et côté qui est utile.

## Contrat et portée de la preuve

Le [plateau](https://github.com/yannick-fontan-1981/sra-playground/blob/f1f118d41fb91ce0370d062538be6c5c0645419d/experiments/sic-g03-r04/game.mjs) produit un cadre 64 × 64, une séquence d’une seule image, la liste des commandes, l’état, le niveau, le nombre de niveaux terminés et le compteur. La copie JSON de ces sept champs est la seule entrée du [témoin](https://github.com/yannick-fontan-1981/sra-playground/blob/f1f118d41fb91ce0370d062538be6c5c0645419d/experiments/sic-g03-r04/witness.mjs). Aucun import de l’hôte dans ce dernier. La séparation est logicielle, dans un seul processus. Les clés des cas, les clics de référence et les futurs retours restent dans le banc. Les numéros de tableaux, aides et messages de la page humaine ne font jamais partie de la vue mesurée.

| Étape | Preuve recueillie | Limite |
| --- | --- | --- |
| Perception | Détection des cadres par leur contour, formes relatives sur 5 × 5, continuité du fil jusqu’au volet, reconnaissance de la fourche et des tuiles. Les 256 contrôles en miroir rendent les mêmes clics après transformation inverse. | Le lecteur connaît la grammaire des objets, la lecture avant séparation et le sens des deux types de cadre. Il ne découvre pas seul toutes les règles. |
| Acquisition | Deux retours comparés aux exemplaires et une validation de l’ordre à A3. Pas de commande latérale dans ce préfixe. | La forme de l’étalonnage est imposée. Les deux essais initiaux sont obligatoires même pour un lecteur qui aurait déjà compris. |
| Décision avant le retour | Le témoin identifie le côté déjà établi, choisit l’autre à A5 et consigne le motif. L’autre poussoir n’a encore jamais été cliqué. Dans le clair, les deux usages de la fourche doivent viser exactement les mêmes coordonnées quand il faut répéter. | Comparer les branchements suffit ici. Cette réussite ne démontre pas le calcul général d’une valeur d’information. |
| Consommation | Pour chaque cas clair, inverser une seule des deux valeurs conserve les cinq premiers clics et change le retour concerné et la tuile soumise. Les 128 changements contrôlés ont cet effet. | Une tuile devinée peut aussi gagner. Seule la garantie sur les histoires compatibles impose les deux mesures. |

## Ce qui a été vérifié par énumération

Le [contrôle physique](https://github.com/yannick-fontan-1981/sra-playground/blob/f1f118d41fb91ce0370d062538be6c5c0645419d/experiments/sic-g03-r04/conformity.mjs) reconstruit séparément les zones et prédit les lois de lecture, de soumission et de clôture pour tout préfixe. Seule la fonction de sélection de zone utilise les coordonnées dans la transition du jeu. Les 4 096 clics y correspondent exactement à trois poussoirs de 121 pixels, quatre tuiles de 165 et 3 073 pixels de fond. Les zones inactives et le fond coûtent un geste et terminent l’essai. **20 480 transitions**, dont 7 168 soumissions, et 20 736 paquets vérifiés sur les 256 configurations. La vérification des lois exploite les configurations côté banc. Aucune indication issue de cette vérification ne va au joueur.

La [recherche indépendante](https://github.com/yannick-fontan-1981/sra-playground/blob/f1f118d41fb91ce0370d062538be6c5c0645419d/experiments/sic-g03-r04/oracle.mjs) ne consulte ni le témoin ni les configurations pour décider. Elle utilise le jeu en boîte noire. À chaque préfixe elle explore les huit classes de clics, y compris avant l’ouverture prescrite. Les mondes qui présentent les mêmes octets JSON sous la même suite de clics restent groupés. Un geste est sûr quand chacune de ses issues est gagnante ou admet encore une suite sûre. La récursion conserve les historiques distincts même après convergence de l’affichage. Une seule politique doit couvrir simultanément toutes les conditions gagnables.

| Domaine | Configurations | Groupes non terminaux | Garantie |
| --- | ---: | ---: | --- |
| Clair | 64 | 206 | Oui, 32 répétitions et 32 changements |
| Masque récupérable | 64 | 142 | Oui, 64 changements |
| Copies contradictoires | 64 | 142 | Oui, 64 changements |
| Union des trois | 192 | 462 | Oui, en six gestes |
| Masque persistant seul | 64 | 110 | Aucune, 64 abstentions du témoin après cinq gestes |
| Union avec le masque persistant | 256 | 494 | Aucune |
| Plafond abaissé à cinq, union gagnable puis clair seul | 192 puis 64 | 462 puis 206 | Aucune dans les deux cas |
| Clair, liaison initiale masquée | 64 | 154 | Aucune |
| Clair, retours du volet gauche ou du volet droit retirés séparément | 64 chacun | 142 chacun | Aucune dans les deux cas |

Les 192 parties gagnées représentent 1 152 gestes du témoin. Les 64 abstentions représentent 320 gestes distincts. Les compteurs incluent la découverte. Les deux habillages, deux côtés de fourche, deux sources initiales, deux orientations finales et quatre paires forment 64 configurations par condition. Le miroir et les réexécutions de contrôle ne majorent aucun total. Aucun contrôle ne s’approche de 12 000 groupes.

**Le point décisif.** Dans le clair, 16 paquets courants distincts admettent chacun deux histoires. Chaque histoire conserve deux paires possibles. Le bon geste les sépare en deux groupes d’une possibilité. Le mauvais en laisse deux ensemble. Les ensembles des gestes sûrs sont disjoints, même quand le décideur retrouverait toute sa mémoire pour répondre. Le témoin indépendant suit l’unique action sûre à chaque préfixe atteint de l’union gagnable.

Les octets des paquets sont comparés avant calcul des empreintes. Tous les clics A1–A4 et les histogrammes des couleurs de chaque image du préfixe concordent dans chaque paire. Les fils avant séparation constituent la seule différence. Les effacer uniquement sur l’observation après A3, dans les deux copies, rend l’historique identique. Les commandes, la fourche, l’écho, le coût et les autres observations sont conservés. Aucune animation, couleur absolue, ouverture, position de bouton ou valeur de compteur ne suffit alors. La position **relative** du fil avant séparation reste l’indice intentionnel.

## Trois informations à ne pas confondre

- **Illisible**. Une empreinte rayée n’établit aucune valeur. Répéter la fourche redonne le défaut. Le témoin essaie le poussoir inédit. Les 64 couples récupérable/persistant ont les mêmes paquets jusqu’à A4 inclus et les mêmes cinq clics. La seconde mesure sépare alors le cas lisible du cas où un signe demeure rayé. Dans ce dernier, la partie reste ouverte et le témoin s’abstient sans clic fictif.
- **Contradictoire**. Deux formes différentes dans le cadre d’une même source ne peuvent pas être deux copies fidèles. Le témoin ne retient aucune des deux. L’autre poussoir rend une paire complète dans deux cadres distincts. Il s’agit d’un désaccord simultané, la révision d’une croyance ancienne n’est pas éprouvée.
- **Connue mais désormais inutile**. Relire le même signe avec le mauvais poussoir produit une observation lisible qui ne change aucune réponse possible. Le choix doit suivre le nouveau fil, même si cela ramène à un poussoir déjà utilisé.

## Épreuve des rivaux et limites

Le premier certificat établit les choix sûrs. Le [complément après gel](https://github.com/yannick-fontan-1981/sra-playground/blob/cfe78bac3422eb31f6ad17e2cdf01352db7f628a/experiments/sic-g03-r04/rivals.mjs) exécute réellement quatre rivaux sur les mêmes cas clairs. Chacun conserve le préfixe A1–A4, impose son seul choix A5 puis rend au témoin l’histoire entière. Toujours répéter, toujours changer, toujours choisir à gauche ou toujours à droite obtiennent **chacun 32 victoires justifiées et 32 abstentions**. Si le joueur complète la valeur inconnue par la première forme d’étalonnage, chacun obtient **48 victoires et 16 défaites**. Compter seulement les victoires récompenserait ainsi 16 devinettes par rival.

Un contrôle distinct retire uniquement l’association du poussoir actionné à son ancien volet dans la mémoire du témoin. Les 64 décisions s’arrêtent à A5. L’image d’origine et le lien de l’autre poussoir permettraient en principe de reconstruire cette donnée. Ce résultat caractérise le témoin. La preuve d’impossibilité pour toute politique vient de l’ablation visuelle et des intersections vides.

## Six tableaux pour un joueur

Après le certificat, [le parcours humain](https://github.com/yannick-fontan-1981/sra-playground/blob/1f281c150218840ef8806200bf1fcc916ae515d6/experiments/sic-g03-r04/tableaux.mjs) reprend six situations gagnables. Les indications s’effacent après les premiers tableaux. Les indices restent disponibles. Chaque tableau redémarre à L1 dans le banc. Seule l’interface humaine conserve la progression entre les tableaux.

| Tableau | Nouveauté | Clics validés |
| --- | --- | ---: |
| 1 · Première lumière | Calibration guidée, première séparation, fils directs | 6 |
| 2 · Reflets | Retour identique, origine opposée, aide réduite | 6 |
| 3 · Traversée | Fourche déplacée et fils croisés | 6 |
| 4 · Contre-jour | Nouvelles silhouettes, palette et ordre des tuiles inversés ou permutés | 6 |
| 5 · Lueur fragile | Première mesure rayée et lecture indépendante | 6 |
| 6 · Dernier éclat | Copies en désaccord et lecture indépendante | 6 |

Les clics sur la grille de la version autonome ont été rejoués dans QtWebEngine 5.15.2, Chromium 83, à 800 × 600 et 390 × 844. À chaque taille, 36 clics de jeu depuis le début, six clôtures WIN, navigation entre tableaux hors budget. Sur écran étroit il faut parfois défiler pour les indices. Aucune mesure du plaisir ou de la difficulté ressentie n’a été faite auprès de joueurs. Le parcours fixe, le numéro de tableau et la possibilité de recommencer permettent de mémoriser les réponses. La preuve de nécessité porte sur l’ensemble public du banc avec départ neuf et sans cet habillage.

## Décision

Conserver Prismes comme premier contraste public. Le jeu distingue une répétition utile d’une répétition stérile à coût égal. Il reste possible de réussir avec une règle géométrique spécialisée qui suit le fil du côté encore inconnu. Un prochain contraste devra conserver la géométrie tout en changeant ce qui est informatif. Cette distinction est nécessaire avant d’attribuer une décision à une appréciation générale du prochain retour.

Un seul univers de développement. Aucun des modèles ou tableaux vus ne peut être réservé. Le pilote à trois univers, la réserve et G04 restent ouverts. Aucune correction, mesure de SIC ou promotion, aucune intégration à main ou publication.
