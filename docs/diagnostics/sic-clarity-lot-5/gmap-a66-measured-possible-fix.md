# GMAP A66 — distinguer le mesuré du possible

## Source et périmètre

Le défaut appartient au retour proposé de GMAP, niveau 6, action globale 66, source `2d56bdb4a55e144d15b8ce7b8aa3588c0d9d1343`. Le ledger de cette source reste immuable et garde sa réserve orange. La correction part des mêmes fichiers, identiques sur `72ce3f1fafd481640a036b3a843b289280abccb0`, et devra être qualifiée sur un nouveau SHA.

Le reçu 2d vérifie 6 niveaux et 69 actions identiques à F (run `48482008654`, job `148933783795`, 51 tests et typage passés). Ce reçu ne valide pas la présente modification. Aucun nouveau blanc et aucune nouvelle note sur 5 ne sont attribués ici.

## Lacune précise et preuve retenue

Le retour disait :

> The returned map showed 6 additional rooms and 10 additional connections.

La fin ajoutait « The route includes an unconfirmed connection. » Cette dernière phrase qualifie la route suivante, mais laisse croire que les dix connexions ajoutées sont toutes mesurées.

Les faits déjà conservés contiennent six salles supplémentaires, dix connexions supplémentaires non orientées et dix-huit clés orientées dans `revelation.unconfirmed`. Ces dix-huit clés décrivent **neuf connexions seulement possibles**, avec annotation `-1`. Une seule connexion ajoutée est mesurée : `[47,20] ↔ [52,20]`, annotation `12` (orange). Les coordonnées de faits sont indexées depuis zéro ; les pixels du texte sont indexés depuis un.

La prochaine exploration reste la même : depuis la salle au pixel (48,21), Up teste la marque orange au pixel (48,16). La route de ce test reste provisoire. Aucun déplacement futur ni aucune confirmation de cette connexion n'est déduit.

## Correction proposée

> The returned map showed 6 additional rooms and 1 additional connection. 9 possible connections remain unconfirmed.

Le composeur propre croise les liens orientés non confirmés avec l'identité non orientée déjà utilisée pour les ajouts. Il compte chaque possibilité une fois. La mesure, le choix, les faits conservés, la mémoire, le parcours et le rendu commun ne changent pas. Aucun nouveau fait n'est inventé.

### Retour complet attendu après correction

> The game did not record the completion of level 6. The returned map showed 6 additional rooms and 1 additional connection. 9 possible connections remain unconfirmed. The alignment of the maps at the initial mark at pixel (13, 36) matches 18 visible connections. The returned position cue confirms the room at pixel (48, 21). The room at pixel (48, 21) matches the projected room at pixel (54, 20) on the earlier map. SIC keeps 2 open connections and 2 recorded visits for the next route. The color of the orange mark at pixel (48, 16) matches the color of the unverified connection. The visible slots do not contain orange. Up can begin the route of 1 move from the room at pixel (48, 21) to test the orange mark at pixel (48, 16). The route includes an unconfirmed connection.

Ce texte est la cible de composition et de test. Il reste à produire et à relire dans le prochain rejeu ; il n'est pas présenté comme un résultat natif déjà obtenu.

## Validation ciblée

Le calcul indépendant sur les faits retenus confirme la partition suivante :

| Action | Salles ajoutées | Connexions ajoutées mesurées | Connexions ajoutées possibles |
|---|---:|---:|---:|
| 33 | 6 | 8 | 0 |
| 42 | 5 | 6 | 0 |
| 44 | 0 | 0 | 0 |
| 47 | 6 | 8 | 0 |
| 49 | 0 | 0 | 0 |
| 56 | 10 | 12 | 0 |
| 58 | 0 | 0 | 0 |
| 66 | 6 | 1 | 9 |

Le test natif de cinq révélations conserve les dénombrements bruts et le prochain choix. Un test dédié à A66 vérifie le compte 1/9, l'absence du compte affirmatif 10, l'absence d'un double compte 18, l'invariance à l'orientation et aux clés répétées, le rejet de faits qui effacent l'incertitude malgré les annotations `-1`, puis les mêmes faits, la même mémoire et le même ACTION1 vers la même marque orange.

Commande ciblée : `node --test tests/sic-chart-route-explanation.test.ts tests/sic-chart-route-continuation-explanation.test.ts` (18 tests prévus sur les deux fichiers, dont 12 dans continuation). **Tests et typage de ce candidat non exécutés : environnement d'exécution indisponible.** Les calculs de dénombrement ci-dessus et la lecture des sources ont été effectués ; la CI du coordinateur reste le gate.

## Ancre de preuve de la source 2d

- Audit : `lot5-artifacts/series-235-final.jsonl.audit.jsonl`, offset `136044129`, longueur `485954`, SHA-256 `6db952dea5044cba89be1c64163b34b241b2f0ba8db666b92dad0f0358c7a800`.
- Avant : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:66:frame:5c0c6ea84d9f4d7b`.
- Après : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:67:frame:2d9bf7c54a09cfdf`.
- Le JSON compagnon conserve l'héritage, la composition courante, la proposition avant/après, les faits de choix, la preuve et les neuf arêtes possibles.

## Prochaine action exacte

Geler ces deux fichiers avec la petite série VC33/VOIS sur un nouveau SHA, exécuter le test ciblé et le typage, puis rejouer GMAP depuis L1. Vérifier les 6 niveaux / 69 actions et les neuf comparaisons F. Ouvrir ensuite **GMAP, niveau 6, actions globales 66 puis 67** : comparer Why, Check et Observed séparément, contrôler la distinction 1 mesurée / 9 possibles et le lien vers le prochain Up. La réserve et la note 2,9/5 du ledger 2d restent attribuées exclusivement à leur source.
