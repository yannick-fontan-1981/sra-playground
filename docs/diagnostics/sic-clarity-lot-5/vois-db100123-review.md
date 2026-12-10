# VOIS — revue finale du reçu db100123

Source relue : `db10012306fd4073935c873605ff823b8c02942f`, branche `codex/sic-clarity-lot-5`.
Run [48486866050](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48486866050), job `148947813644`.
Artefact `16373074394`, 28 941 493 octets ; SHA256 `936bad451f31f2fdb9b8d1d8149b09171d2c0144b5ea33ec11699de5f9e77edb`.
Le gel passe le typage et 41/41 tests des trois familles VC33/VOIS/GMAP.
VOIS repart du niveau 1 : **6 niveaux, 196 actions**, répartition 14/18/34/23/36/71 ; les neuf contrôles du reçu F sont vrais.

## Portée exacte et résultat

La revue complète 9b couvrait les 196 actions / 588 champs, plus 196 retours candidats.
Le delta db100 est relu dans l’ordre, avec les actions voisines : **99 Why, 157 Check et 32 candidats Observed modifiés**.
Les 196 hérités, les 196 Observed effectivement composés et tous les champs non modifiés ont été comparés par identité avant de transférer les verdicts.
Les positions, couleurs, cibles, sélections, géométrie, références d’observation et frames de complétion sont identiques ; seul `intent.unconfirmedColors` est nouvellement retenu dans les faits.
Ce champ vient de la configuration de voisins déjà utilisée pour le plan, avant l’action.

| Champ | Éligibles sur ce SHA | Limite |
| --- | ---: | --- |
| Why | 196/196 | Le niveau 6 reste long et répétitif. |
| Check | 196/196 | L’atterrissage et la couleur propre de la pièce sont désormais distingués des couleurs voisines. |
| Observed réellement affiché | 0/196 | La résolution commune n’utilise pas encore le retour familial ; conserver l’hérité orange. |
| Candidat Observed séparé | 196/196 | 66 immédiats et 130 publiés dans une trace ultérieure ; pas d’admission UI automatique. |

Aucun registre de qualification ni renderer commun n’a été changé. Le JSON `vois-db100123-field-review.json` garde l’hérité, le composé exact, le candidat, le verdict de chaque champ, le verdict précédent et les localisateurs de preuve de chaque action.

## Avant / après et faits vérifiés

**L1 A6–8 et A11–14, puis L2 A16–32 — conserver l’accessibilité.**
Le précédent composé conservait seulement « The selected assignment preserves the distinct destination for each piece. »
Il ajoute « Each piece can reach its assigned destination. »
Ce détail utile de l’hérité correspond à l’affectation atteignable réellement sélectionnée ; il ne vient pas d’une optimisation supplémentaire.

**L3 A59 (geste 27) — la couleur de la pièce déplacée.**
L’hérité et l’ancien candidat décrivaient la pièce brune qui allait de (ligne 7, colonne 6) à (6,6), puis le voisin rouge devenu orange.
Le candidat db100 insère : « The color of the moving piece at row 6, column 6 changed from brown to red. »
Le Check demande explicitement de comparer sa couleur à l’arrivée.
Les faits `before.bodies` / `after.bodies` donnent 13→8 pour cette pièce et 8→12 pour son voisin (6,7) ; la palette et les rasters publiés donnent bien brun→rouge et rouge→orange.
A60 peut alors parler de « The red piece » sans exiger du lecteur qu’il invente le changement précédent.

**L4 A67–70 (geste 4 à l’arrivée), L5 A90–95, L6 A169–170 et A183–184 — destination auxiliaire.**
Le précédent composé appelait ces cases « reference slot ». Le candidat A70 disait « The moving piece occupies the reference slot at row 4, column 8. »
Il dit maintenant « ... the planned position at row 4, column 8. »
Cette case ne fait pas partie des quatre cases du modèle ; son rôle dans l’arrangement des voisins est expliqué par le Why.
La correction distingue la position choisie pour préparer les couleurs de la position finale du modèle, sans modifier le trajet.

**L6 A126–196 — préciser l’incertitude qui accompagne le plan.**
« 1 neighboring arrangement remains unconfirmed » devient deux faits localisés : le modèle demande une pièce violette en (5,10), mais sa réponse avec des voisins prévus en (4,10), (6,10), (5,11) reste inconnue.
Ces sites correspondent au masque 11 déjà retenu et à `rawChoice.facts.unconfirmedColors[0]`.
À A150/A180/A196, le Check compare la couleur à violet au moment où une pièce entre dans cette case.
À A170/A184, la pièce la quitte pour la case auxiliaire (5,11) : le garde-fou évite de demander la couleur d’une pièce dans la case devenue vide.
Les retours observés restent distincts de cette incertitude avant action. A180 donne violet ; A182 montre que les voisins et cette même pièce redeviennent orange ; A184 prépare de nouveau les voisins ; A196 confirme finalement les huit couleurs requises ensemble.

**L5 A116 et L6 A170/A182/A184 — montrer tous les voisins nommés.**
Le crop A116 coupait deux des quatre voisins ; A182/A184 coupaient trois des cinq.
Le producteur fournit maintenant l’origine, l’arrivée et toutes les pièces stationnaires dont la couleur change.
La liste commune de surlignages peut afficher seulement ses quatre premiers libellés ; le crop réel contient tous les sites fournis.
Les planches finales montrent le voisinage complet et les transitions propres de la pièce déplacée.

**A32, A89, A125 et A196 — complétion sur le plateau d’origine.**
Les témoins comprennent aussi les pièces auxiliaires extérieures au modèle et l’origine de la dernière pièce.
Le candidat nomme les transformations de couleur et ne conclut au succès géométrique que lorsque toutes les positions du modèle ont leurs couleurs dans la même frame 1.
A196 montre également la pièce auxiliaire devenue cyan ; huit positions requises correspondent au modèle, tandis que neuf pièces sont présentes.

## Vérification des preuves

Le script CI `LOT5_PROOF_COMPARE` compare 196 lignes anciennes et nouvelles, vérifie **392 empreintes de lignes brutes**, et ne trouve aucune différence de commande, frame publique ou palette.
**47 crops** ont changé, précisément les 39 sélections globales et les huit retours dont le témoin était incomplet ; les 196 couples de crops sont retrouvés dans les matrices publiques, sans manquant.
Les anciennes mesures pixel par pixel restent utilisables par identité des rasters et des faits.

Deux planches ont été lues visuellement :

- `review-images/vois-final-part1.png` : A27,59,70,116,125,152 ; SHA256 `ec3718d91b56f79b2fe78b493a62f3008a5a690852b3df1d2ff2d9ee926af730`.
- `review-images/vois-final-part2.png` : A170,182,184,196 ; SHA256 `2a9f9f22df875d6cf7272f58f5a5ffc229492b37ab2c0f37824d26f22648e510`.

Elles proviennent des rasters et palettes du reçu, agrandis sans interpolation.
La portée de la lecture visuelle est ces dix actions ; la vérification des matrices, des empreintes et des sites fournis porte sur les 196.

## Note et prochaine action

**Rendu courant : 3,9/5**, sur les 196 actions / 588 champs de ce SHA : clarté 3,5 ; fidélité 4 ; enchaînement 3 ; utilité des preuves 4 ; présence décisive 5.
**Chaîne hypothétique avec les retours candidats : 4,4/5**, séparément : 3,5 / 4,5 / 4,5 / 4,5 / 5.
La présence décisive est recalculée par `selectDecisiveMoments` : **58/58, 52 variantes** (9b avait 57/57 et 51 variantes).
Elle ne mesure pas la qualité sémantique et ne blanchit pas l’Observed générique.
Les longues répétitions au niveau 6 et l’absence de branchement du retour familial limitent la note réelle ; la note F historique sur trois échantillons reste inchangée.

Dans Playground, ouvrir dans cet ordre **L2 A26→27→28**, **L3 A58→59→60**, **L4 A67→70**, **L5 A115→116→117**, **A124→125**, puis **L6 A150→152**, **A168→170**, **A180→184**, **A195→196**.
Au rapprochement commun, brancher le retour immédiat ou différé en respectant son couple beforeRef/afterRef et sa date réelle de publication ; revalider les trois champs et les deux images dans le viewer avant toute qualification blanche du résultat.
Aucun rejeu VOIS supplémentaire n’est nécessaire pour ces sources inchangées.
