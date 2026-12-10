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


## Reprise après lecture complète de 9b66471f

**Source relue : `9b66471fdae9020a0db9c597f8833c41bc6ca8e6`**, run `48479033426`, job `148922555953`, artefact `16369442671`, SHA256 `37731270549f177cdfea98b1f4f96978a0de98f342e8af5e50de3289e88593e6`. Les **388 actions / 1 164 champs affichés** et **388 candidats typés** ont été lus dans l’ordre. Les rasters, localisateurs d’audit, publications différées et crops ont été vérifiés avant déconnexion. Les mêmes couples exacts ont ensuite été récupérés depuis `LOT5_ROW` pour persister les ledgers.

| Jeu | Rejeu source9b | Why / Check / Observed affiché admissibles | Texte candidat / candidat avec preuve adéquate | Note9b affichée / hypothèse typée |
| --- | --- | --- | --- | --- |
| VC33 | 7 niveaux / 192 actions, exact F | 70 / 50 / 0 sur 192 | 35 / 7 sur 192 | 2,7 / 3,1 |
| VOIS | 6 niveaux / 196 actions, exact F | 97 / 168 / 0 sur 196 | 164 / 124 sur 196 | 3,3 / 3,8 |

Aucune admission UI n’a été activée. Les notes portent uniquement sur 9b et le périmètre complet relu ; elles ne créditent pas les modifications ultérieures. Voir `vc33-9b66471f-field-review.json`, `vc33-9b66471f-review.md`, `vois-9b66471f-field-review.json`, `vois-9b66471f-review.md`.

Défauts confirmés : VC33 confond seuils de passage et références finales, perd l’usage futur du réapprovisionnement, prétend parfois préserver un alignement momentanément sacrifié, omet les marques qui suivent le remplissage et leurs pixels dans 185 preuves non finales. VOIS omet 28 changements de couleur du mobile, appelle auxiliaires et cibles du même nom, laisse un voisinage inconnu non localisé, et coupe des voisins ou origines dans huit preuves ; les 39 crops de sélection ne prouvent pas l’immobilité de tous les autres pions.

**Source suivante gelée : `db10012306fd4073935c873605ff823b8c02942f`**. Les corrections portent uniquement sur les deux producteurs familiaux, leurs lecteurs/compositeurs et tests. Les 18 premiers tests ont passé localement avant déconnexion ; le typage global a passé sur `72ce3f1f`. Les deux derniers garde-fous sont : expliquer un sacrifice même si une autre cible progresse ; ne pas vérifier une couleur dans la cellule que le mobile quitte. La CI db100 doit vérifier **20 tests familiaux**, le typage et les rejeux depuis L1 avant de qualifier ces corrections.

**Prochaine action exacte** : attendre le reçu db100 VC33/VOIS, vérifier les 388 mêmes commandes/effets F, les nouveaux cadrages et les faits précédents, puis relire uniquement les champs modifiés et noter cette nouvelle source séparément. Ne pas recopier une qualification de 9b sur un texte modifié. Inspecter les PNG : VC33 A26/38/40/46/98/105/114/178/192 ; VOIS A27/59/70/116/125/152/170/182/184/196. Fin VC33A192 et VOISA125/A196 : frame native 1 (index0), ancien plateau. Aucun rejeu local, merge main ou publication.
