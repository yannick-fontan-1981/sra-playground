# VC33 / VOIS — prochaine petite série, source préparée

## Reprise

Inspection et checkout isolé : `b458cf9af5346b6952867536f338bfaabe653128`,
`/tmp/sic-valv-followup`. Les fichiers de cette série ne sont pas encore rejoués.
Le coordinateur doit inscrire le SHA qui les intègre, puis rejouer chaque jeu depuis
le niveau 1, en série. Aucun changement de sélection, de recherche, de résultat natif
ou de continuation ; seules les métadonnées de choix et de retour sont ajoutées.

Les reçus F et l’inventaire ont été lus avant le travail. Source F :
`4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`.
VC33 : 7/7 niveaux, 192 actions, répartition 5/9/23/21/65/20/49.
VOIS : 6/6 niveaux, 196 actions, répartition 14/18/34/23/36/71.
Les deux trajectoires restent à vérifier sur le prochain SHA.

**Prochaine action exacte :** intégrer les six fichiers source/test et les deux
notes de cette série sur `codex/sic-clarity-lot-5`, inscrire le SHA, exécuter les
11 tests et `tsc --noEmit`, puis rejouer VC33 et VOIS depuis L1. Exporter les
lecteurs/compositeurs ci-dessous séparément du rendu Observed courant.

## Ce qui change

### VC33 — transfert, quantités et marqueurs

`band-alignment.ts` appelle désormais son module propre
`band-alignment-clarity.ts`. La décision retient le contrôle, les points de mesure
de chaque bande, les quantités avant/projetées, les objectifs distincts, la longueur
de route et les refus déjà utilisés. Pour un passage, elle retient aussi les
compartiments porteurs avant/projetés. Une bande est désignée à son point visible
de mesure ; ces coordonnées viennent des rayons du lecteur natif, sans palette ni
indice de jeu codé en dur.

Why commence par le transfert immédiat, puis les deux changements de longueur,
les cibles de chaque bande et le reste du plan. Check demande ce transfert et la
comparaison des marqueurs mobiles avec les références fixes. Un clic exploratoire
demande la direction du transfert sans prétendre la connaître. Un clic de passage
demande le changement de compartiment du marqueur et la conservation des quantités.

Dernière relecture avant gel : le modal de prévision reste dans Why (« material
should transfer »), alors que Check demande le fait au présent (« Check whether
the material transfers… »). Le test familial distingue ces deux questions sans
modifier la grammaire commune. L’entrée F VC33 L7 A144 est ajoutée au contrôle du
prochain reçu : `[20,8,8,6,10]` → `[18,8,10,6,10]`, objectifs distincts aux bandes
2 et 3, route de 49 transferts ; le terme unique « selected region » perdait ces
objets. L’entrée VOIS L6 A126 est un clic de sélection avant le mouvement vers
row 4,column 10 : une marque seule ne prouve pas que la case a déjà été libérée.

Le retour mesure les mêmes rayons et les marqueurs dans le raster réel. Il distingue
transfert égal, refus, transfert inversé, variation inégale et marqueur absent. Le
plan n’est autorisé à continuer que si les quantités ET les marqueurs concordent.
Une fin avec compteur seul ne confirme pas l’alignement ; le candidat utilise
exclusivement le témoin de fin existant situé avant le changement de scène.

Exports du report : `readBandAlignmentReturn(value, beforeRef, afterRef)` et
`composeBandAlignmentReturn(facts)`.

### VOIS — sélectionner, déplacer, comparer les couleurs

`population-placement.ts` appelle désormais son module propre
`population-placement-clarity.ts`. Le choix conserve la pièce, son arrivée prévue,
sa destination, le prochain geste réellement prévu, les cases libres de ce pas,
les pièces ex æquo dans leur ordre observé et les voisins dont la couleur a déjà
changé. La preuve de ce changement conserve son véritable `neighborEffectRef` ;
elle n’est pas renommée « dernier retour » si plusieurs actions se sont écoulées.

Why d’un clic explique la sélection nécessaire avant le déplacement. Check exige
la marque sur la pièce choisie et les positions conservées. La première égalité de
distance (A1 : deux pièces à trois cases) est explicitée comme départage par ordre
observé. Pour le mouvement, Check désigne l’arrivée immédiate et les voisins à
comparer ; une expérience de voisinage reste incertaine.

Le retour relit les pièces et la référence dans les deux rasters. Il constate
séparément la marque de sélection, un seul déplacement cardinal, les changements
de couleur des voisins immobiles, puis l’occupation et la couleur requises dans un
même témoin final. Une pièce manquante, une référence changée ou une arrivée
différente ne permet aucune assurance de continuation. Les coordonnées des pixels
de la marque sont conservées et validées dans la case cliquée.

Exports du report : `readPopulationPlacementReturn(value, beforeRef, afterRef)` et
`composePopulationPlacementReturn(facts)`.

## Comparaison sur les mêmes actions F

Les six paires, faits de choix, offsets/tailles/SHA256 des preuves et formulations
héritées disponibles sont conservés dans `vc33-vois-preflight.json`. Les phrases
de retour décrites ci-dessous sont les effets attendus de la correction ; elles
ne constituent **pas** un reçu natif du nouveau SHA ni une admission.

| Action | Avant composé F | Lacune et correction traçable |
| --- | --- | --- |
| VC33 L1 A1 | Why : « selected control connects 2 regions » ; Check absent ; Observed : « 265 pixels changed. » | Le choix ne connaît pas le sens du transfert. Comparer les deux bandes réellement reliées et leurs marques ; le retour doit donner les longueurs mesurées. F conservait `before=[32,12]`, cible bande 2=24. |
| VC33 L3 A16 | « reference requires 16 fills at the selected region ... 18 ... 10 » ; Check absent ; « 51 pixels changed. » | Hérité : « The return transferred 2 pixels of filled length from band 5 to band 4, counted from the left. » F : `[4,2,4,8,26]` → `[4,2,4,10,24]`, cibles bande 1=16, bande 4=18, bande 5=10, route 22. Le nouveau candidat devra localiser la bande qui perd 26→24, celle qui gagne 8→10, et ce qui reste à atteindre. |
| VC33 L7 A192 | « 0 projected mismatches ... 4 observed mismatches » ; Check absent ; « SIC completed level 7. » | F : `[0,18,12,16,6]` → `[0,18,10,18,6]`, cibles bandes 3=10, 4=18, 2=18. Exiger les trois marques et leurs références visibles ensemble, pas seulement les trois quantités ou le compteur. |
| VOIS L1 A1 | Why minimise la distance ; Check absent ; « 1 pixel changed. » | F : pièce `[5,3]`, distances `[3,3]`, aucun déplacement prévu. Le clic doit produire la marque sur row 6,column 4, toutes les pièces restant en place ; il autorise ensuite une mesure de direction. |
| VOIS L6 A152 | « earlier return changed 2 neighbors » ; Check absent ; « 36 pixels changed. » | Hérité : la pièce bleue passe de row 6,column 10 à row 6,column 11 ; le voisin row 5,column 10 passe orange→bleu et celui row 6,column 12 brun→vert. Ces couleurs retournées doivent être comparées à la référence avant de préparer les placements restants. Le nouveau retour conserve chaque lieu et chaque couleur, sans inventer une loi générale. |
| VOIS L6 A196 | Why rappelle cinq voisins ; Check absent ; « SIC completed level 6. » | F : départ `[4,8]`, arrivée/destination `[4,9]`, une case libre. Le candidat final doit vérifier toutes les positions de référence et leurs couleurs dans le même raster, même si l’occupation seule semble complète. |

## Why / Check / Observed : limites de la présente relecture

La revue source confirme que les faits nouveaux proviennent des variables utilisées
avant le geste ou des lecteurs de retour existants. Elle ne qualifie aucun champ
du prochain replay. Les notes F **restent** 1,7/5 pour VC33 et 2,0/5 pour VOIS,
sur les trois échantillons historiquement notés de chaque jeu. Les échantillons
d’entrée L7 A144 et L6 A126 présents dans le corpus ne sont pas crédités comme
revue chronologique complète ici.

Les deux producteurs communs `choice-access-rationales.ts` et
`choice-visual-rationales.ts` sont intacts. Le rendu commun de `resolutionObservation`
est aussi intact. Observed hérité reste orange ; le candidat doit être exporté
comme `proposedObserved` et évalué séparément. Un test d’intégration commun devra
router chaque schéma, vérifier les deux références et conserver le repli hérité
pour tout reçu absent, mal formé, étranger ou insuffisant. Il devra aussi vérifier
que la preuve affichée correspond au même témoin d’animation, avant la transition.

## Validation de source et actions à ouvrir

11/11 tests ciblés passent, `tsc --noEmit` passe. Les tests changent le raster et les
retours : quantités inversées/inégales, marqueur absent, passage refusé, sélection
absente ou accompagnée d’un déplacement, pièce absente, mauvaise arrivée, référence
changée, quantité/occupation correcte avec marqueur/couleur incorrects, compteur
seul. Ils vérifient aussi le lien de preuve antérieur et l’incertitude d’un nouveau
voisinage. Journaux locaux : `/tmp/sic-vc33-vois-tests.log` et
`/tmp/sic-vc33-vois-tsc.log`, à conserver dans les artefacts CI du gel.

Après le replay, ouvrir dans Playground, dans l’ordre :

- **VC33** L1 A1–5 ; L3 A15→A16→A17 ; L7 A191→A192. Vérifier la même direction,
  le compte des bandes depuis la gauche ou le haut, puis les trois références.
- **VOIS** L1 A1→A2 ; L6 A151→A152→A153 ; L6 A195→A196. Vérifier la sélection
  avant le mouvement, les deux voisins de A152 et le témoin final complet.

Sauvegarder ensuite SHA, parcours vérifié, verdict indépendant des trois champs,
exemples anglais réellement émis, références des preuves et prochaine action exacte.
