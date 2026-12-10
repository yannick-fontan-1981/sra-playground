# Lot4 — série03 : FOGW, GABA, HANO

## Source, reçus et périmètre

Revue de F, source **4f9d2632957dfafcb9752a870435ca91d6ac4bc4**, run
**48395000648**. Avant toute relance, les trois reçus natifs et les notes
F conservées dans l'inventaire du lot ont été relus. Les sept fichiers
producteurs/composeurs concernés ont exactement les mêmes blobs dans F
et dans la branche **ed3accf70678e8e32a7cafe601a9e7b56dbef820** ; les hashes
sont dans `review.json`. Cette identité ciblée ne prétend pas que tout le
dépôt ni un nouveau parcours seraient identiques. Aucun rejeu de ces trois
jeux n'a encore été lancé pendant cette revue.

| Jeu | Actions lues dans l'ordre | Nombre | Note limitée à ce périmètre |
| --- | --- | ---: | ---: |
| FOGW | L1 A1–18 ; L4 A44–72 | 47 | 1,9/5 |
| GABA | L1 A1–14, première chaîne attache→transport→rotation→transport→dépôt | 14 | 3,0/5 |
| HANO | L1 A1–6 ; L4 A31–46 puis A55–60 | 28 | 2,0/5 |

Les A sont les séquences globales. HANO A47–54 n'a pas été relu ici ; aucun
jeu n'est présenté comme intégralement relu. Les reçus F couvraient bien
les parcours entiers : FOGW173actions/6 niveaux, GABA447/6, HANO60/4.
Les notes F précédentes (1,9/3,5/2,0) restent attachées à leurs trois
échantillons respectifs, séparément de cette revue plus large et différente.

Les89actions ont été comparées sur **Why, Check et Observed séparément**.
Les faits, références, coordonnées d'artefact, offsets, tailles et hashes
de chaque ligne sont dans `review.json`. Aucun audit invalide, futur,
étranger ou non traçable n'apparaît dans ce périmètre. Cela ne qualifie
pas la clarté du texte.

## FOGW : distinguer l'objet commandé, la marque et le lieu d'arrivée

La lecture de L1 montre une chaîne d'apprentissage utile, que les textes
composés réduisent trop : A1 tente une direction inconnue mais ne retrouve
pas sûrement la forme ; A2 annule et la retrouve ; A3–11 apprennent les
déplacements et étendent la frontière ; A12–15 suivent une route mesurée ;
A16–18 maintiennent la position pour tester la réception. Les comptes
31/33/etc. de pixels ne disent pas si SIC a perdu ou retrouvé la forme.
Le Why doit conserver son motif de coins et son rapport à la demande,
le Check doit garder les alternatives observable/déplacé/immobile/non retrouvé,
et Observed doit garder l'incertitude lorsqu'elle subsiste.

Le défaut le plus précis apparaît à **L4 A44–46**. À A44, l'hérité dit :

> SIC approaches the enclosed mark at row 43, column 43 to test whether contact changes that cue.

Le composé F dit :

> Check whether the contact of the enclosed mark activates the support at pixel (42, 42).

**(42,42) est la marque à toucher, pas le support à activer.**
`reception-access.ts#offerActivation` passe `target: step.target`, dont
le rôle est explicitement la marque pendant `approach/contact` et le lieu
d'arrivée pendant `route/hold`. Le composeur définit pourtant un même
`support` à cette position avant de distinguer les étapes. À A45, la marque
se décale ; à A46 elle disparaît et le retour hérité désigne le support
bleu à **(50,10)**. La confusion de référent prive le débutant du bon objet.

La suite rend un second manque visible : A48 rétablit la scène initiale,
A49–51 réactivent, A54 échoue de nouveau, A55–57 réactivent ; A58 reste en
place avant la route A59–69. Le texte doit relier cette nouvelle tentative
au changement de route ou de timing effectivement retenu, sans prétendre
que le retour seul les départage. A70/A71 restent explicitement sans arrivée
vérifiée ; A72 possède un changement de demande dans l'animation gagnante.
`Check whether ... receives the moving piece` et `SIC completed level 4`
ne remplacent pas ces distinctions.

**Verdicts** :47 Why orange,47 Check absents/orange,47 Observed orange.
Aucune nouvelle inspection visuelle FOGW n'est revendiquée ; les défauts
de référent/texte sont établis par le contrat source et les lignes exactes
du reçu. L'ouverture des frames reste un contrôle requis pour une admission.

**Cas/test prioritaire** : A44 doit situer la marque à(42,42), jamais un
support à cette même coordonnée ; A45 doit pouvoir constater une marque
déplacée sans support activé ; A46 puis A47 doivent relier l'activation réelle
à(50,10) avec sa référence. Ajouter le négatif A70/A71 : occupation stable
ne doit pas devenir réception réussie. Conserver `failure` et la question
ouverte route/timing après A48/A54. Les fonctions se trouvent aujourd'hui
dans un fichier partagé ; leur usage effectif doit être vérifié avant de
les classer comme communes ou de les isoler dans un module propre.

## GABA : Why perd les lieux du plan ; Check est déjà meilleur

La chaîne A1–14 prend les trois tuiles verticales de la colonne10, les
amène au pivot **ligne1/colonne9**, les tourne dans les cellules libres
**ligne1/colonnes6–8**, les transporte vers les cellules de réception
**ligne1/colonnes2–4**, puis les dépose. Le Why composé conserve la
distinction entre opération modélisée et opération acquise, mais perd
presque tous ces lieux ainsi que les distances utiles et les alternatives.

À A2, l'hérité relie explicitement pivot, cellules libres et placement final.
Le composé dit seulement :

> The modeled route preserves the free cells so the actor may reach the marked cell to change the orientation of the tiles.

Les données ne manquent pas : `explainCargoChoice` transmet `nextInteraction`,
`approach`, `placement`, `at/next`, `floor`, `destinations` et `pivot`.
Le composeur omet ces positions. À A9, le lecteur sait qu'une rotation
convient, mais doit deviner quel pivot et quelles réceptions elle sert.
À A14, la formule générique sur les récepteurs perd le fait que les trois
tuiles sont **déjà** superposées aux cellules correctes, ce qui justifie
le dépôt maintenant. A1 perd aussi le rôle du premier placement pour
préserver l'accès aux groupes suivants.

**Check passe séparément sur les14actions relues.** Exemple A9 :

> Check whether the cyan piece stays at row 1, column 9. Check whether the clockwise rotation moves all 3 tiles to occupy the cells between row 1, column 6 and row 1, column 8. Check whether 2 other groups stay in place.

Il est plus clair et plus complet que l'hérité : acteur cyan, rotation,
trois cellules précises et conservation des deux autres groupes. A1
situe les trois changements de couleur ; A14 vérifie le retour au jaune
sur les trois cellules de réception. Le choix `whether/that` suit les
opérations non mesurées/mesurées et leurs reçus. Le forecast avant commande
est la même pose que celle consommée par le garde de retour ; il n'est
pas réécrit à partir du résultat suivant.

Les images publiques de **A1/A9/A14** ont été extraites du ZIP F lot20,
dont le SHA256 est `79b431e5cad0f14b55787c17899d6030db0aed75e49bd887fb1ca59db8879a76`.
Les lignes natives ont été retrouvées à leurs offsets et hashes exacts.
Les trois panneaux avant/après ont été inspectés : changement de couleur
sur place, rotation horaire autour de l'acteur immobile, puis retour au
jaune sur les réceptions ; les deux autres groupes restent en place.
`GABA-proof/manifest.json` conserve la dérivation et les hashes. Les autres
actions ont été jugées sur les textes, faits et contrats source, sans
prétendre à de nouvelles images pour elles.

**Verdicts** :14 Why orange ;14 Check passent cette comparaison éditoriale
sur ces actions précises ;14 Observed orange. Cela autorise une admission
précise du canal après rapprochement, pas une règle générale `cargo.*`.
Aucun registre n'est modifié ici. Le `Observed` A9 «150 pixels changed»
perd toujours la rotation ; A1/A14 perdent l'attache/le dépôt ; les
déplacements nomment un motif sans identifier l'acteur et le groupe.

**Cas/tests proposés** : dérouler A2→9 avec pivot/free cells/placement
dans le Why, puis A10→14 avec lieu de dépôt et alignement déjà atteint.
Garder les14Check indépendants et tester une couleur/destination incorrecte
comme réfutation. Pour les alternatives de route, relire le fait réellement
utilisé par le comparateur avant de composer un «shorter» ; `approach`
seul ne prouve pas une comparaison. La première route complète et sa
compatibilité avec les placements suivants ne doivent pas devenir une
affirmation d'optimalité globale.

## HANO : les indices de supports portent la causalité

L1 montre les paires sélection/placement. L4 A31–46 prépare le transfert
du plus grand élément ; A55–60 achève la pile cible. Le composé conserve
souvent «exposer la pièce suivante», mais omet les supports source,
récepteur et cible et transforme leurs largeurs en simples nombres de pixels.

À **A39/A40**, le Why hérité donne le support cible3, le déplacement de la
pièce de largeur7 sur le support1 plus large(19), puis l'exposition de la
pièce11 sur le support3. Le composé commence :

> 7 exposed pixels are less than 19 receiving pixels so the selection of the exposed piece enables the next transfer.

Le lecteur ne sait plus quel élément sélectionner ni pourquoi l'éloigner
temporairement du support cible. Les faits retenus donnent pourtant
`source=2`, `destination=0`, `target=2`, `extent=7`, `receiving=19`,
`nextExposed=11`, ainsi que les piles avant/après et la route exacte.
A43/A44 expose ensuite la pièce19 sur le support1 ; A45/A46 la place
sur le support cible3. Ces deux liens doivent être nommés avec les mêmes
supports reconnaissables et en séparant sélection et déplacement.

**Verdicts** :28 Why orange,28 Check absents/orange,28 Observed orange.
Le résultat final A60 doit garder les quatre pièces ordonnées du plus
large au plus étroit sur le support marqué, seulement sur la base de
l'animation effectivement observée. A59 reste une sélection ; la
complétion deA60 ne prouve pas rétroactivement la pose àA59.

**Cas/tests proposés** : A39/A40 doivent donner les largeurs et les
supports1/3 correctement, avec deux Check différents ; A43→46 doit relier
l'exposition de19 à son transfert ; A55→60 doit garder la cible et l'ordre
sans inventer de transfert lors de la seule sélection. Les indices et
largeurs sont déjà dans `SupportChoiceFacts` et son appelant.

## Prochaine action exacte

Vérifier les consommateurs sémantiques dans les109compacts et les appels
source de `supportChoiceRationale` (navigation/progress) et
`cargoChoiceRationale`. La simple cohabitation dans un fichier `choice-*`
ne suffit pas à en faire un composant commun. Isoler les fonctions propres
FOGW/GABA/HANO si nécessaire, corriger depuis les faits déjà utilisés,
écrire les tests causaux ci-dessus, puis rejouer les trois jeux depuisL1.
Les vrais changements de grammaire/rendu/Observed restent des cas pour
l'intégration commune. La présente revue et ses notes restent historiques.

À ouvrir dans Playground : **FOGW L1 A1–3 et A12–18, L4 A44–58 et A69–72** ;
**GABA L1 A1–14**, en particulierA2/A9/A14 ; **HANO L1 A1–6,
L4 A39–46 et A55–60**. Aucune publication ni intégration main à cette étape.
