# TRCP — revue chronologique complète du reçu 5816893f

## Périmètre et résultat vérifié

Source `5816893f05203f89f96ed6cbf6d56ae3f9e5a780`, run `48475743095`, archive SHA256 `077873a2b883d6cfcda57e4554bc8917e9cd9a435901bcd9740ecde62b8d5bce`. Six niveaux, 240 actions, parcours identique à F. Répartition par niveau : 24, 30, 37, 46, 54, 49 actions. Les 240 actions ont été relues dans l’ordre, soit 720 comparaisons héritage/composé ; les 186 retours propres candidats ont été relus séparément. Les 240 lignes brutes ont été vérifiées par offset, longueur et SHA256.

Les 54 actions L1/L2 sont exécutées par l’exploration commune. Leur Why et Check viennent cependant du producteur channels du lot. Aucun retour propre n’y est transporté. Les 186 actions L3–L6 disposent d’un retour propre immédiat. Aucun n’est encore branché à Observed dans le rendu commun.

| Champ au SHA relu | Passe éditorialement | Orange |
|---|---:|---:|
| Why actif composé | 209 | 31 |
| Check actif composé | 235 | 5 |
| Observed actif composé | 0 | 240 |
| Retour propre proposé, séparé | 184 | 2 |

« Passe » qualifie le contenu sur cette action et ses preuves ; ce verdict n’active aucune admission automatique. Le texte hérité reste disponible en orange. Les 186 propositions Observed ne sont pas créditées au rendu actif.

## Les liens que le lecteur devait deviner

Aux 23 premières ouvertures non fusionnantes, la route est nommée par sa sortie et son coût, mais son point de départ coloré reste implicite. Les faits utilisés contiennent pourtant les sources choisies, les sorties et leurs boîtes. Pour 17 de ces débuts de circuit, la phrase `The earlier selection opened the cell` perd aussi le lien hérité : un clic déjà efficace peut être essayé sur la nouvelle connexion. Elle peut faire croire que la cellule encore fermée du geste courant a déjà été ouverte.

Ces 17 reprises sont A7, A19, A33, A44, A65, A79, A104, A115, A126, A145, A152, A163, A176, A197, A206, A226 et A236. Les six autres débuts sont les entrées des six niveaux. Les deux circuits commençant directement par un mélange (A77 et A216) nomment déjà leurs deux sources.

Le dernier geste d’un circuit doit aussi expliquer ce que la sortie remplie autorise ensuite. Le retour propre actuel localise correctement les sorties et les éventuelles cases restantes, mais ne relie pas encore la fin complète du circuit au début du suivant. La correction ajoute ce lien seulement si toutes les sorties de ce circuit ont la couleur planifiée, aucune case planifiée n’est encore fermée, les autres sorties gardent leur couleur dominante et le jeu n’a pas annoncé de fin de niveau.

## Projections du correctif propre — pas un nouveau reçu natif

Le fichier `trcp-editorial-exemplars.json` conserve les textes complets avant/après calculés localement sur les faits immuables du reçu 5816893f. Il compte 23 Why modifiés, aucun Check et 15 retours propres modifiés. Ces textes ne sont pas attribués rétroactivement à la source 5816893f.

### L1 geste 1 — but du premier canal

Avant composé :

> The planned route of the marked outlet at pixel (40, 41) requires 6 openings. The click tests the opening of the selected cell at pixel (24, 29). The planned route should preserve the separation of 2 other channels. The initial layout required 24 openings. The selected layout minimizes the count of the openings among the compared layouts.

Proposition propre :

> The planned route should connect the yellow source at pixel (24, 25) to the marked outlet at pixel (40, 41). The planned route of the marked outlet at pixel (40, 41) requires 6 openings. The click tests the opening of the selected cell at pixel (24, 29). The planned route should preserve the separation of 2 other channels. The initial layout required 24 openings. The selected layout minimizes the count of the openings among the compared layouts.

Preuve native de la même action :

```json
{
  "beforeRef": "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:03590df58a79831a",
  "afterRef": "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:2:frame:a93d1b081ef1456c",
  "cited": [
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:03590df58a79831a"
  ],
  "file": "lot5-artifacts/series-6.jsonl.audit.jsonl",
  "offset": 104532885,
  "bytes": 109392,
  "sha256": "5e0081694e17ddee3b3b1f471bffcc04975a75a12e9cca546f467acbc2ca5e4a"
}
```

### L1 geste 7 — reprise du clic sur une nouvelle connexion

Avant composé :

> The planned route of the marked outlet at pixel (16, 41) requires 12 openings. The earlier selection opened the cell. The planned route should preserve the separation of 2 other channels. The initial layout required 24 openings. The selected layout minimizes the count of the openings among the compared layouts.

Proposition propre :

> The planned route should connect the cyan source at pixel (48, 17) to the marked outlet at pixel (16, 41). The planned route of the marked outlet at pixel (16, 41) requires 12 openings. The earlier selection opened a cell, so SIC can test this connection with Click. The planned route should preserve the separation of 2 other channels. The initial layout required 24 openings. The selected layout minimizes the count of the openings among the compared layouts.

Preuve native de la même action :

```json
{
  "beforeRef": "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:7:frame:0c011317156d4682",
  "afterRef": "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:8:frame:266b31baeb09bc35",
  "cited": [
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:7:frame:0c011317156d4682",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:4:frame:a48e3440db3c0c0f",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:5:frame:8690843241281b52",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:6:frame:519072542f3c3bf5"
  ],
  "file": "lot5-artifacts/series-6.jsonl.audit.jsonl",
  "offset": 105417159,
  "bytes": 191379,
  "sha256": "5d7359371dea0d2af8f6d75f123f6dc933d8b10c051f9b473c6898a1522b87f4"
}
```

### L4 geste 12 — circuit à deux sorties terminé

Avant composé :

> The selected cell at pixel (44, 29) opened. All 4 other outlets kept the same color with the largest count of the pixels. The marked outlet at pixel (48, 21) showed pink. The marked outlet at pixel (40, 29) showed pink.

Proposition propre :

> The selected cell at pixel (44, 29) opened. All 4 other outlets kept the same color with the largest count of the pixels. The marked outlet at pixel (48, 21) showed pink. The marked outlet at pixel (40, 29) showed pink. 2 of 6 marked outlets showed the planned colors. SIC can test the next connection.

Preuve native de la même action :

```json
{
  "beforeRef": "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:103:frame:3ccbc14b91d0343c",
  "afterRef": "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:104:frame:78a40eb2e917d2c0",
  "cited": [
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:103:frame:3ccbc14b91d0343c",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:99:frame:14e9628e8e856adb",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:100:frame:a772e919bf2002a9",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:101:frame:04e2f2b72e929888",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:102:frame:399b3c7ba6ec5a4e",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:98:frame:34dd6e03b3d6da5a",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:97:frame:0347d74e76aebd25"
  ],
  "file": "lot5-artifacts/series-6.jsonl.audit.jsonl",
  "offset": 136447230,
  "bytes": 381816,
  "sha256": "69ed5561199d5946b2ce7970b99cdf297bbbbc80bb8a30beba940826705d832a"
}
```

## Preuves visuelles et limites

Les images publiques avant/après ont été examinées directement pour A1, A7, A37, A55, A72, A100, A103, A143, A192, A216 et A240. Pour A240, c’est bien l’image 3 de l’animation de l’ancien niveau qui prouve le remplissage des sept sorties, distincte du compteur officiel. Les faits de fin ont le même ordinal et les références natives correspondantes. Le contact sheet de travail et son registre d’ancres restent dans les artefacts.

A100 est le premier remplissage d’une sortie du circuit à deux branches : la sortie (48,21) est rose, tandis que trois ouvertures restent sur l’autre branche. A103 remplit la sortie (40,29), confirme les deux sorties roses et garde les quatre autres sorties à leur couleur dominante. Les vignettes natives 5816893f ne montrent pourtant que la cellule cliquée. Le correctif propre conserve dans `resolutionAnimation` la cellule et toutes les sorties mesurées lorsqu’une sortie vient d’être remplie. Le témoin est un vrai frame de l’animation identique aux régions mesurées du retour ; aucune image n’est inventée en son absence.

Les champs qui répètent une sortie déjà remplie ont encore leur image publique entière et leurs mesures typées, même lorsque la petite vignette du reçu ancien se limite à la cellule. Le registre JSON distingue ces limites de vignette des verdicts de fidélité du texte. Les coordonnées nouvelles désignent un pixel central de la cellule, en base 1 ; elles ne prétendent pas être exactement le pixel brut du clic lorsque le côté de la cellule est pair.

Toutes les références de recettes antérieures citées ont été résolues vers un geste plus ancien dans le même reçu. Par exemple A143 utilise bien le mélange mesuré A131 : les deux références avant/après de A131 sont dans les preuves citées de A143. L’ordre des deux pigments peut s’inverser, comme le permet le test de paire réellement utilisé.

## Cas à réserver à l’intégration commune

1. **Observed actif.** Les 234 comptes de pixels et six simples annonces de niveau terminé ne répondent pas aux questions du geste. Raccorder `readPairedChannelsReturn` / `composePairedChannelsReturn` aux 186 retours propres et prévoir le transport depuis les 54 opérations d’exploration commune. Tester indépendamment mélange, sortie partielle, dernière ouverture, stabilité des autres sorties et ancien frame de victoire. Aucun raccord commun n’est modifié ici.
2. **Couleurs visibles.** `colorName` classe le vert visible `#88CEA3` (ink14) en `light gray`. Il nomme aussi `#68ACEB` (ink9) et `#76DBD8` (ink10) tous deux `cyan`. A143 parle donc de cyan produit par cyan et light gray alors que les images distinguent bleu, vert et cyan. Les coordonnées et les inks sont fidèles, les noms ne guident pas correctement le novice. Les huit Why concernés dans le reçu relu sont A72/A77/A131/A143/A148/A169/A211/A216 ; les cinq Check sont A18/A32/A54/A72/A76 ; les deux retours propres sont A72/A76. Tester les trois vrais codes hexadécimaux ensemble, puis une palette différente avec les mêmes indices, afin de ne pas figer les noms sur les indices. Aucun changement de palette, grammaire ou rendu commun n’est effectué.
3. **Grammaire du dominant.** `same color with the largest count of the pixels` reste exact mais lourd. Le lot n’affirme pas que tous les pixels ou tout le circuit sont inchangés. Toute simplification commune doit conserver cette limite de mesure.

## Note courante sur le seul périmètre relu

**3,5/5**, moyenne des cinq axes existants : clarté 3,5 ; fidélité 3 ; continuité 2,5 ; preuves 3,5 ; couverture décisive 5. Cette dernière vient du calcul exact `selectDecisiveMoments` : 20/20, dix variantes, 240 opérations. Elle mesure la présence des justifications, pas leur admission éditoriale. Le score historique F de 1,9/5, limité aux trois exemples A1/A143/A240, est conservé ; il ne devient pas rétroactivement une note des 240 actions.

Le score courant ne crédite pas les 186 propositions Observed non intégrées et ne crédite pas non plus le correctif local qui doit encore être rejoué. Les motifs et chaque verdict sont dans `trcp-5816893f-field-review.json`; les détails des cinq axes sont dans `trcp-5816893f-quality-rating.json`.

## Tests propres et gel

Onze tests passent localement, dont les vrais `propose` → `record` de A100/A103, l’égalité des faits de retour aux reçus natifs, la présence des sorties dans la preuve, la correspondance exacte des pixels au frame choisi, le refus d’inventer une image absente et le passage des faits par `splitNativeState`. Les cas négatifs interdisent d’annoncer le circuit suivant si une sortie manque, si une autre sortie change ou si le niveau est terminé. Le test du premier geste n’autorise pas la reprise sans `tested`. La recherche, les commandes, les gardes et la mémoire d’apprentissage ne sont pas changées.

## Reprise et actions exactes à ouvrir

Le SHA vérifié de cette revue reste `5816893f05203f89f96ed6cbf6d56ae3f9e5a780`. Le correctif propre est désormais figé avec TEQU/TR87 à `2d8988713d4fcee5ed7ddcdd08f516218a7a9848`. Prochaine action : obtenir son reçu TRCP depuis le niveau 1 et exiger les six niveaux et 240 actions identiques à F. Comparer les 23 nouveaux Why, les 15 nouveaux retours et les vignettes des nouvelles sorties aux présents verdicts ; conserver les autres lectures.

Dans Playground : **L1 geste 1 (A1)** pour le but source→sortie ; **L1 geste 7 (A7)** pour la reprise du clic ; **L2 geste 13 (A37)** pour le premier mélange ; **L3 geste 18 (A72)** pour le cas de couleur commune ; **L4 geste 9 (A100)** puis **L4 geste 12 (A103)** et **geste 13 (A104)** pour le passage de la sortie partielle au circuit suivant ; **L5 geste 6 (A143)** pour la recette citée ; **L6 geste 49 (A240), frame 3**, pour la preuve terminale.
