# GRAV — revue différentielle native 599f4c67

## Résultat et périmètre

Source **`599f4c6785c1e1cefb8dbe58b7fac452e008109e`**, run **48478941113**. GRAV a terminé les six niveaux en 80 commandes, exactement comme F. Le même run a échoué sur KATA après A2 ; cet échec séparé est conservé dans `kata-599f4c67-regression.md`. Il ne constitue aucune validation KATA.

La lecture complète des 80 actions et 240 champs du reçu efef857a est réutilisée uniquement pour les textes demeurés identiques. Les 80 commandes, niveaux et formulations héritées ont été comparés et sont identiques. Les 80 jeux de faits de choix de base sont inchangés ; seuls les marqueurs éditoriaux de cible et de couloir ont été ajoutés. Les 32 mesures de retour sont identiques, sauf quatre indices d’image, désormais assez tardifs pour montrer simultanément toutes les pièces nommées.

Ont été relus dans leur ordre : les **7 Why**, **5 Check** et **7 retours propres** modifiés. Les 80 lignes natives ont leur SHA256 vérifié, ainsi que les 15 JSON pointers des retours publiés à la clôture du préfixe. Douze nouvelles paires d’images ont été examinées directement : A44/A45/A53/A64/A66/A71/A72/A74/A75/A76/A77/A80. Les textes inchangés ne sont pas présentés comme une nouvelle lecture intégrale.

| Champ courant | Passe | Orange |
|---|---:|---:|
| Why actif composé | 58 | 22 |
| Check actif composé | 58 | 22 |
| Observed actif composé | 21 | 59 |
| Observed propre proposé, séparé | 32 | 0 |

Les 32 retours propres sont 17 retours immédiats et 15 retours différés. Ils ne sont toujours pas crédités à Observed actif. Les verdicts n’activent aucune admission automatique.

## Corrections vérifiées

**La préparation suit la bonne pièce.** À A53 et A64, Why et Check nomment désormais la pièce qui doit établir le prochain contact : jaune puis verte. Le mouvement présenté est celui de cette même pièce avant son futur contact. Le lecteur n’a plus à remplacer mentalement un acteur par un autre entre les deux phrases. Les positions, le nombre de contacts maintenus et le coût de la route sont conservés.

**Le dégagement a une utilité explicite.** À A66, la jaune quitte le couloir horizontal devant la bleue. La géométrie réellement utilisée vérifie la case vacante, la destination de la bleue, l’absence de bloqueurs et l’absence d’une autre pièce dans ce couloir. Le retour mesure la même disposition et peut donc confirmer le dégagement qui prépare A67. La vignette agrandie montre la bleue et l’ensemble du couloir.

**Le contact physique et son maintien sont distincts.** La chaîne A74–A77 explique la libération, le déplacement horizontal, le contact rouge immédiat à A76, puis l’attachement qui le conserve à A77. Les annonces « après 4/3 gestes » désignent bien le contact maintenu. A76 ne prétend plus que le premier contact physique surviendrait seulement deux gestes plus tard ; A77 ne promet plus un nouveau contact à la position déjà occupée. Les Check et retours A75/A76 conservent explicitement l’attachement désactivé.

**La pièce décisive est dans le retour et dans sa preuve.** A44/A45/A71/A72 gardent les deux mouvements utiles hérités et ajoutent le rouge ou le bleu qui établit réellement le contact annoncé. Les nouveaux frames de preuve sont respectivement **8, 7, 4, 7** (ordinaux affichés), au lieu de 5, 4, 2, 4. Les images natives montrent ces positions. Il ne s’agit pas d’un changement du parcours.

## Exemples avant/après sur la même action

### L3 geste 1 — contact rouge

Composé efef :

> The yellow piece at pixel (29, 13) moved to pixel (29, 9) at frame 5. The blue piece at pixel (29, 29) moved to pixel (29, 13) at frame 5. 2 of 5 pieces touch the matching edges. The confirmed positions allow the next step of the planned route.

Composé ou retour propre 599 :

> The yellow piece at pixel (29, 13) moved to pixel (29, 9) at frame 8. The blue piece at pixel (29, 29) moved to pixel (29, 13) at frame 8. The red piece at pixel (49, 37) moved to pixel (49, 9) at frame 8. The red piece at pixel (49, 9) touches the red top edge. 2 of 5 pieces touch the matching edges. The confirmed positions allow the next step of the planned route.

Ancre native de la même action :

```json
{
  "beforeRef": "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:44:frame:bb4e0a794eea44dd",
  "afterRef": "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:45:frame:8f0a87680ed4afad",
  "cited": [
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:44:frame:bb4e0a794eea44dd",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:42:frame:62a4663227bdd0cb",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:43:frame:26da8933d6ece8de",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:33:frame:d94079a3e74b01f6",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:34:frame:47b83eaa4ac39ed7",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:39:frame:351686e5da6dbfe7",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:40:frame:3b9bc734eb96d146",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:36:frame:b4a6e958d17e1fcb",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:37:frame:351686e5da6dbfe7"
  ],
  "file": "lot5-artifacts/series-34-final.jsonl.audit.jsonl",
  "offset": 12598206,
  "bytes": 401564,
  "sha256": "3b2babcc25fd81bc6e14931a657b43fc12e99a74b8002e76ebcbf669d02e13cd"
}
```

### L5 geste 9 — dégager la route bleue

Composé efef :

> The return of action 65 supported the prediction. The model predicts that the yellow piece at pixel (13, 49) moves to pixel (13, 9). The plan projects that the blue piece at pixel (9, 49) touches the blue rightmost edge after 2 moves at pixel (53, 49). The modeled gravity of Up moves 2 pieces. The attachment preserves 2 matching contacts. The model projects 2 of 6 matching contacts without the current step. The search found the shortest route of 5 commands to preserve all 6 matching contacts.

Composé ou retour propre 599 :

> The return of action 65 supported the prediction. The model predicts that the yellow piece at pixel (13, 49) moves to pixel (13, 9). The projected movement of the yellow piece at pixel (13, 49) can clear the route of the blue piece at pixel (9, 49). The plan projects that the blue piece at pixel (9, 49) touches the blue rightmost edge after 2 moves at pixel (53, 49). The modeled gravity of Up moves 2 pieces. The attachment preserves 2 matching contacts. The model projects 2 of 6 matching contacts without the current step. The search found the shortest route of 5 commands to preserve all 6 matching contacts.

Ancre native de la même action :

```json
{
  "beforeRef": "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:66:frame:dcf5a787790b8457",
  "afterRef": "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:67:frame:720e2fa9bc209f09",
  "cited": [
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:64:frame:6483262348a1abf1",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:58:frame:30a39ba4e0b60553",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:59:frame:63355221a4cade69",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:60:frame:3c43c362306868dd",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:61:frame:6511bc0af21165bb",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:62:frame:8de837fc78188c2d",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:63:frame:c5ad88c45a24706e"
  ],
  "file": "lot5-artifacts/series-34-final.jsonl.audit.jsonl",
  "offset": 22039482,
  "bytes": 522680,
  "sha256": "003dc0b810caa30331d5ae91d11760d5c0dc86995cbd3013db4ba6ed41a412dc"
}
```

Le retour propre A66 est publié à la clôture du préfixe, dans le reçu A70. Ce décalage de publication ne devient pas une preuve disponible avant le geste. Le registre garde son `jsonPointer`, ses références avant/après et le SHA256 de la ligne A70.

### L6 geste 6 — toucher maintenant, maintenir ensuite

Composé efef :

> The return of action 75 supported the prediction. The model predicts that the red piece at pixel (41, 53) moves to pixel (41, 9). The plan projects that the red piece at pixel (41, 53) touches the red top edge after 2 moves at pixel (41, 9). The modeled gravity of Up moves 8 pieces. The model projects 3 of 8 matching contacts without the current step. The search found the shortest route of 5 commands to preserve all 8 matching contacts.

Composé ou retour propre 599 :

> The return of action 75 supported the prediction. The model predicts that the red piece at pixel (41, 53) moves to pixel (41, 9). The model predicts that the red piece at pixel (41, 9) touches the red top edge. The plan requires the attachment to preserve the matching contact. The modeled gravity of Up moves 8 pieces. The model projects 3 of 8 matching contacts without the current step. The search found the shortest route of 5 commands to preserve all 8 matching contacts.

Ancre native de la même action :

```json
{
  "beforeRef": "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:76:frame:571d348426b0e791",
  "afterRef": "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:77:frame:b8e23ffe89dbe8dc",
  "cited": [
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:71:frame:690cc44ac6a83c7d",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:70:frame:38557fda48127e76",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:68:frame:cfc72dfa18605f8f",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:69:frame:fc6c3114eb218b9a",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:67:frame:720e2fa9bc209f09",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:63:frame:c5ad88c45a24706e",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:64:frame:6483262348a1abf1",
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:62:frame:8de837fc78188c2d"
  ],
  "file": "lot5-artifacts/series-34-final.jsonl.audit.jsonl",
  "offset": 27192606,
  "bytes": 544270,
  "sha256": "2c6e5a2f7712e1ca441ba1cba5d37ded7206d1fef0e90d100530d99a253ed374"
}
```

## Note sur le seul périmètre relu

**3,7/5** pour le rendu actif composé des 80 actions : clarté 3,5 ; fidélité 3,5 ; continuité 3 ; preuves 3,5 ; couverture décisive 4,8. Cette couverture a été recalculée avec le même `selectDecisiveMoments` : **27/28, 20 variantes**, contre 26/27 et 19 variantes sur efef. Elle est une mesure de présence, sans admission sémantique automatique. Le détail exact du calcul et les empreintes textuelles sont joints au registre.

La note efef de 3,3/5 et la note historique F de 2,8/5 sont conservées avec leur périmètre propre. Les 32 candidats Observed non intégrés ne gonflent pas la note courante.

## Reste commun et reprise

Les défauts propres identifiés dans cette série sont corrigés et vérifiés. Les 22 Why et 22 Check encore orange appartiennent aux explorations communes : treize essais directionnels ou de Space omettent la forme visuelle dont la réponse est cherchée ; neuf relectures de panneau omettent pourquoi cette vérification intervient maintenant ou ne fournissent pas la vérification attendue. Les 59 Observed actifs orange perdent encore une réponse propre ou un détail utile hérité. Les 21 absences de réponse qualifiées restent inchangées.

Prochaine action exacte : rapprocher avec les autres lots les cas d’exploration et le raccord `readMatchingEdgesReturn` / `composeMatchingEdgesReturn`, en conservant les 15 retours différés liés à leurs vrais gestes. Tester la résolution de ces faits après clôture du préfixe, sans les attribuer à une action antérieure. Aucun fichier commun n’est modifié par cette revue.

Dans Playground, ouvrir **L3 geste 1 (A44)** puis **geste 2 (A45)** ; **L4 geste 4 (A53)** ; **L5 geste 7 (A64)** et **geste 9 (A66)** ; **L6 gestes 4–7 (A74–A77)**, puis **geste 10 (A80), frame 2**, pour la preuve terminale. A66 doit montrer la jaune libérant le couloir de la bleue ; A76 puis A77 doivent séparer contact et maintien.
