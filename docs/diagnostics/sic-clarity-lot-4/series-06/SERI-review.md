# Série 6 — SERI : reprise de la lecture

## État sauvegardé

- Historique relu : F, source `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`.
- Comparaison des producteurs avec la branche au SHA `822f7bb72ed008baf0704e9d6761283b1546147c` : blobs identiques pour `visual-pattern.ts`, `choice-family-rationales.ts`, `choice-input-rationale.ts` et `resolution-reasoning.ts`. Hashes complets dans les JSON.
- Parcours historique : 6/6 depuis L1, 54 actions, aucune récupération ; trace `86232174c7290c862f386faef5e13b3fd7e9d7599866b3127ded9eba5d2d726f`.
- Périmètre relu : **les 54 actions / 162 champs dans l’ordre**. L1 A1–4, L2 A5–8, L3 A9–12, L4 A13–16, L5 A17–20, L6 A21–54.
- Preuves : 20 lignes natives extraites et vérifiées par offset, longueur et SHA256 ; quatre images avant/après inspectées, A1/A21/A23/A54. Les autres images ne sont pas revendiquées comme lues.
- Aucun producteur commun modifié ; aucun nouveau replay lancé.
- Prochaine action exacte SERI : intégrer `SERI-C1` et `SERI-C3` sur A1 puis A18/A29 pour conserver la loi de couleur, la position manquante et la carte témoin. Ensuite traiter les autres cas de `SERI-common-cases.json.gz`, tester les lois variées et rejouer depuis L1 seulement après cette correction.
- Suite de la série : lire la préparation, l’apprentissage et la fin de SKBN, puis les chaînes de contrôle/placement de SS02.

## Verdict séparé des champs

| Champ | Éligible éditorialement | Hérité orange | Motif principal |
|---|---:|---:|---|
| Why | 0 | 54 | Les 21 choix de motif perdent position/carte témoin ou loi ; les 33 sondages conservent le classement mais perdent la question précise qui donne son but au test. |
| Check | 28 | 26 | Les clics exploratoires conservent local/autre région, animation/retour stabilisé et commandes. Les 21 choix de motif sont absents ; les cinq sondages direction/Space deviennent trop généraux sur la forme à comparer. |
| Observed | 12 | 42 | Douze retours inchangés sont précis et prouvés ; les autres perdent l’objet, la localisation, le transitoire ou une observation de fin de niveau. |

Les douze Observed éligibles sont A26, A27, A30, A32, A33, A34, A35, A44, A46, A47, A48, A49. Chaque reçu a exactement une frame égale au plateau précédent, le même retour stabilisé et les sept mêmes commandes. Le nombre d’autres essais vient du certificat de choix courant. L’éligibilité ne change pas les registres communs : aucune admission blanche en production.

**Note 2,3/5 sur ce seul périmètre F** : clarté 2,5 ; fidélité 2,5 ; continuité 2 ; utilité des preuves 3 ; présence aux moments décisifs 1,3 (5/20, compteur historique inchangé). La note historique 2,2 sur A1/A54 reste conservée avec son ancien périmètre. La couverture ne mesure pas l’admission.

## Chaînes lues et défauts

### A1→A4 : la loi doit désigner la bonne carte

À A1, l’ancien Why dit : « The color repeats every 2 cards. At the gap it should match card 4. … Only one of the 3 available cards fits at position 6. »

Le composé dit : « The shape stays unchanged among the visible cards and 1 of 3 cards fits the measured pattern. »

Le fait décisif existe : `color_laws[0]={law:finite_cyclic_value,period:2,support_ranks:[0,1,2,3,4]}`, `missing=5`. Le producteur commun `patternLawClause` traite `model=mask_cycle` mais pas la loi de couleur sans `model`. Il retire donc précisément ce qui distingue l’option. L’image A1 montre la rangée rouge/bleu et sa case manquante à droite ; la description ne dit plus au lecteur de comparer la sixième carte à la quatrième.

A2 conserve la période géométrique mais perd la couleur constante et le témoin. A3 conserve une formule vague « measured count / spacing » alors que le modèle a `start=1,step=1`. À A4, « a quarter turn clockwise » devient « 1 quarter turn » : le sens a disparu. Les Check de ces quatre actions sont absents. Les Observed ne disent plus que la carte choisie remplit la case pendant que les autres restent fixes.

Tests communs : période 2 puis 3, trou déplacé au milieu, palette permutée, rotation horaire puis antihoraire, modèle de comptage avec valeurs initiales et pas différents. Construire la phrase à partir de la loi réellement choisie et de ses rangs de soutien ; ne pas fabriquer une loi lorsque le certificat reste insuffisant.

### A9→A20 : conserver des relations différentes

- A9 combine couleur périodique et rotation ; le composé perd couleur et sens.
- A11/A29 ont des lois distinctes d’outline et de remplissage. Dire seulement « observed outline and observed fill » laisse le rapport à deviner. L’ancien est lui aussi vague ici ; ce n’est pas une nouvelle régression quantitative, mais une lacune de compréhension non résolue.
- A12 garde le centre, mais retire les dimensions qui changent. Les faits portent largeur/hauteur réfléchies entre 1 et 5 par pas de 2 ; ne pas présenter les deux signes compatibles comme deux causalités certaines.
- A13/A14/A19 perdent l’identification des sous-suites par couleur. Le certificat actuel ne conserve que `relation=interleaved_patterns` : il faut remonter au témoin source avant d’ajouter des détails.
- A15 garde la rotation autour des centres individuels, mais perd toujours le trou en position 6.
- A16 perd le sens horaire et le parcours sur l’anneau. `orbit` retient couleur, différence et période ; la direction doit rester reliée au calcul source, pas déduite de la victoire.
- **A18** garde correctement les périodes par couche. Ce sont les cartes témoins et la position 4 qui disparaissent : gris période 2 → carte 2 ; rouge/bleu/jaune période 3 → carte 1. Ce cas ne doit pas être confondu avec la loi de couleur ignorée à A1.
- **A20** parle de compte/espacement sans dire que le bleu augmente de 1 depuis 0 et le jaune diminue de 1 depuis 6. Ces deux lois existent dans les faits mais restent abstraites dans les deux versions.

### A21→A30 : objet déplacé, sondage et reprise d’un motif

A21 Up et A23 Down changent la rangée à contour blanc ainsi que les cartes proposées. Le texte hérité décrit un contour blanc, respectivement 33 pixels vers le bas puis vers le haut, en gardant ouverte la question du contrôle direct.

Le composé A21 dit : « A pattern moved from pixel (54, 35) to pixel (54, 2). » Le reçu `translation` porte un contour **gris foncé** (palette 4, intérieur noir 5), depuis `[53,34,61,42]` vers `[53,1,61,9]`, à la place d’un contour précédemment blanc. Les images A21/A23 montrent l’échange. **Ce n’est pas une inversion de coordonnées établie : les formulations ne suivent pas le même motif.** Le composé ne nomme pas ce motif et perd l’incertitude sur le contrôle ; Observed reste orange.

A26 sélectionne le séparateur gris de 60 pixels avant la zone noire de 49 pixels. Le classement est traçable, et son Check préserve local/autre région. Why dit seulement que l’effet est inconnu : il ne rappelle plus quelle relation le clic cherche à tester. A26/A27 ne changent rien ; leurs Observed sont éligibles après vérification des frames. A28 provoque un changement éloigné. A29 retrouve un choix de motif, mais ne dit plus que la couleur au trou en position 4 doit correspondre à la carte 1 ; A30 recommence un sondage. Ne pas attribuer après coup au clic A28 un apprentissage qu’il n’a pas certifié.

### A31→A54 : garder la portée réelle du résultat

La longue séquence alterne sondages inchangés, changements de contour et retours transitoires. À A36/A50, le composé conserve deux frames changées sur cinq et le retour stabilisé inchangé, mais perd la première frame transitoire et la localisation de sa zone de 32 pixels. À A41, il apporte des transitions de couleur locales utiles, puis dit seulement que 69 régions changent ; la grande zone éloignée de 50 pixels identifiée dans l’ancien disparaît. Le nouveau détail local ne suffit pas à supprimer cette information.

À A54, l’ancien Observed signale le plateau final visible, le changement de la dernière case et l’incertitude sur la condition gagnante. Le composé se limite à « SIC completed level 6. » L’image confirme le changement de la case de la quatrième rangée et les cadres verts. L’action était encore un sondage dans le choix natif. Ne pas réécrire Why comme si SIC connaissait déjà la règle gagnante.

## Actions exactes à ouvrir dans Playground

Utiliser l’historique F du run `48395000648`, source et trace ci-dessus.

| Relation à comprendre | Actions globales | Niveau / actions locales |
|---|---:|---|
| Cycle de couleur puis géométrie/rotation | A1→A4 | L1 / 1→4 |
| Centre et dimensions | A11→A12 | L3 / 3→4 |
| Carte témoin différente selon la couche | A17→A18→A19→A20 | L5 / 1→4 |
| Contour blanc / contour gris, sondage puis motif | A21→A30 | L6 / 1→10 |
| Transitoire et changement ailleurs | A35→A36→A37 puis A40→A41→A42 | L6 / 15→17 puis 20→22 |
| Derniers sondages et victoire sans règle certifiée | A49→A54 | L6 / 29→34 |

## Preuves et intégration

`SERI-review.json.gz` contient les 162 décisions de champ avec les deux textes, le certificat, les références et les localisations natives. `SERI-common-cases.json.gz` contient les dix cas et leurs tests proposés, exemples inclus. Les JSON complets et les 20 reçus restent dans la remise locale.

Archive F `f-lot-08.zip`, artefact `16332945108`, SHA256 `1b52e81625b2f55cec432639209f74e47b052963dacac0dfeb6e56dd0ff90717`. Aucun résultat de ce document n’est présenté comme un nouveau replay sur la branche.
