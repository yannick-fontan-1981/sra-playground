# Lot 2 — COMB : catalogue, provenance et dernière carte

## Résultat vérifié et reprise

**Source relue : `d693e56307b373918d39644c2491a4cbe6c23afd`. Rejeu depuis L1 réussi : six niveaux, 90 actions, mêmes commandes et même trace que F.** Run [48482544000](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48482544000), job `148933437044`, artefact `16371366380`, SHA-256 `5f83de94492e63ba850b1bfab3ba5eb5ac9c24657862e070b8108e1681b9a9b0`. Aucun Why absent, choix invalide, fait futur ou preuve introuvable.

Les niveaux comptent 8/7/11/15/23/26 actions ; fins globales A8/15/26/41/64/90. La trace de comparaison vaut `80c6811d4aa24dc191d81b44e45949e23dea345b57f40eb5d3ff846703cad585`, identique au témoin F dans le reçu. Ne pas la confondre avec l’eventTrace historique.

La [revue initiale c410](comb-field-review-c410d7e4.json) avait relu les 90 actions / 270 champs. Le [delta d693 complet](comb-field-review-d693e563.json) conserve chaque action et les nouveaux ancrages natifs. **Les 74 Why modifiés ont été relus dans l’ordre, de A9 à A90. Les 16 Why restants, les 90 Check et les 90 Observed sont strictement identiques et réutilisent leur verdict c410.** Les faits de décision conservés dans cette revue, y compris le contrôle choisi et les visites, restent égaux ; `cycleSupport` ajoute la provenance effective.

| Champ | Favorables | Hérité orange conservé |
| --- | ---: | ---: |
| Why | 86 | 4 |
| Check | 86 | 4 |
| Observed | 5 | 85 |

Les neuf Why anciennement retenus à cause d’un soutien attribué à tort au contrôle courant sont corrigés : A9,10,16,17,27,28,42,43,45. Aucun registre d’admission, rendu ou producteur commun n’a changé. Le statut favorable est une proposition de relecture indépendante, pas un basculement automatique en blanc.

## La provenance réellement utilisée

La famille `visible-configuration-coverage.ts` comparait la séquence de valeurs du contrôle courant à un enregistrement antérieur. Le booléen « connu » ne prouvait ni que **ce contrôle actuel** avait été essayé ni que **tout son cycle** avait été parcouru. Les neuf premières réutilisations transférées rendaient cette différence décisive.

Le correctif conserve l’enregistrement réellement trouvé par le même prédicat : `FactorEvidence { values, input, ref }`. Il utilise `.find` au lieu du seul `.some`, sans modifier le critère de choix. Le producteur vérifie l’égalité des valeurs et la présence de la référence parmi les preuves. Il dit que les séquences correspondent, ce qui est exactement le fait utilisé.

Source dédiée vérifiée : `src/sic/choice-visible-configuration-rationale.ts`, blob `22d9cc9b7b33d28e16ac485307c41db21e0da600` ; raccord propre `src/sic/visible-configuration-coverage.ts`, blob `ac3210cc3bec34e8d3015649c512e763ffe74c27`. Les deux émetteurs conservent ce témoin. La recherche de la carte, le départage gauche→droite, les commandes et les mises à jour de visites ne changent pas.

## Même action : première réutilisation, A9

COMB L2 action 1 / globale 9. Hérité :

> 1 of 8 cards are marked as visited, leaving 7. 3 unvisited cards need only one click. SIC tries the controls from left to right to choose among equally short routes.

Ancien composé c410, clause fautive :

> The earlier returns supported the cycle of 2 swatches for the first control at pixel (18, 21).

Nouveau composé d693 :

> 1 of 8 cards has a recorded visit. 7 unvisited cards remain. The planned route requires 1 click to reach the unvisited card at pixel (17, 46). This route requires the fewest clicks among the compared routes. The rightward order of the controls ranks the selected route first among 3 shortest routes. The swatch sequence of the first control at pixel (18, 21) matches a recorded sequence of 2 swatches. The first control at pixel (18, 21) should change from the first swatch at pixel (16, 31) to the last swatch at pixel (20, 31) with a click to reach the unvisited card at pixel (17, 46).

Le témoin est `cycleSupport.values=[4,9]`, `input=ACTION1`, acquis à la référence `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:2:frame:71b21a301a92f194`. Il vient du niveau précédent et d’une commande directionnelle, alors que le geste courant est un clic. Le nouveau texte n’attribue plus un test préalable au contrôle courant. Les comptes 1/8 et 7 restants, les trois routes d’un clic et le départage gauche→droite restent explicites. Why est favorable.

Check est identique au reçu initial : contrôler le passage du premier au dernier échantillon, les autres valeurs préservées et la carte cible qui rejoint les visites. Observed est toujours orange : ses pixels modifiés ne nomment pas ce changement physique.

Décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:9:frame:83e45baf852970ca` ; faits `7d3b833e7fca7cdcee9f62f4f54853e8be3cfe6620e3b290ab0877586306241a` ; choix `28bd0c94a07a5abcc187e94d1a24f7140ef114ae20ceaa7e51453fee4245b21a`. Ligne `COMB/native.jsonl.audit.jsonl`, offset 1010408, 211067 octets, SHA-256 `5b0408bbe1634c71ec4061df041130a9f6d737450a4fe3959488c7d3ff27b9c4`.

## La dernière carte : A90 conserve la bonne portée

COMB L6 action 26 / globale 90. Le défaut F parlait d’une carte non visitée sur un total de 27, en laissant l’étendue du parcours à deviner. Le composé natif dit maintenant :

> 26 of 27 cards have a recorded visit. 1 unvisited card remains. The planned route requires 1 click to reach the unvisited card at pixel (7, 52). This route requires the fewest clicks among the compared routes. The swatch sequence of the first control at pixel (18, 21) matches a recorded sequence of 3 swatches. The first control at pixel (18, 21) should change from the last swatch at pixel (22, 31) to the first swatch at pixel (14, 31) with a click to reach the unvisited card at pixel (7, 52).

Check natif :

> Check whether the first control at pixel (18, 21) changes from the last swatch at pixel (22, 31) to the first swatch at pixel (14, 31). The other controls should keep the current values. Check whether the unvisited card at pixel (7, 52) becomes active. All 27 cards should have a recorded visit. Check whether the game completes this level.

Le contrôle au pixel (18,21) passe du **dernier** échantillon au pixel (22,31) au **premier** au pixel (14,31), donc 3→1 dans une palette à trois valeurs. Les deux autres contrôles restent à leurs valeurs courantes. La carte cible est au pixel (7,52) ; 26/27 ont déjà une visite, une seule reste.

Observed hérité :

> The winning animation shows the final listed combination active and the other 26 cards marked as visited. The game recorded another completed level.

Chaque alternative composée dit seulement :

> SIC completed level 6.

Le contrôle cyan qui redevient gris, les autres contrôles conservés et la dernière combinaison active disparaissent de ce candidat. La fin officielle ne remplace pas ces constats ; **Observed reste orange**.

Décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:90:frame:9ebde83141c37627` ; faits `4c503a4de0829afcf3550b52b06d5dc7e7b900e2b3163f6ec62f1062a3cbe746` ; choix `00ca107a8c74a59a177d7c682013c21a7ec70fd5cf447e33e8a81c3ffbaa2a6b`. Ligne `COMB/native.jsonl.audit.jsonl`, offset 23863448, 375340 octets, SHA-256 `d49294592ee680c6d6b9a8a033f630aebc5993bbff546706eaab98241eccc7eb`.

## Relecture chronologique du delta

La correspondance de séquence est maintenant bornée aux valeurs réellement conservées à chaque étape :

- **L2 A9–15** : les palettes à deux valeurs des deux premiers contrôles sont transférées depuis L1. Le troisième contrôle, encore non vérifié à A12, garde son essai incertain et son Why inchangé.
- **L3 A16–26** : les deux premières palettes restent reconnues ; A19 essaie la nouvelle palette de trois valeurs, puis A23 peut citer son enregistrement acquis. Les passages dernier→premier ne deviennent pas une preuve de cycle intégral ancien.
- **L4 A27–41** : A27/A28 reprennent les deux palettes antérieures à de nouvelles positions. A30 puis A34 testent les nouveaux facteurs. Les compteurs et le départage restent liés aux cartes encore non visitées.
- **L5 A42–64** : la troisième palette connue à A45 n’est pas un test préalable de ce contrôle dans L5. A49 teste la nouvelle palette de trois valeurs du dernier contrôle ; les phrases ultérieures citent son acquisition.
- **L6 A65–90** : les trois palettes ont trois valeurs. A65/A67/A73 gardent leur statut de nouveau cycle ; les pas suivants réutilisent l’enregistrement acquis et ses valeurs. A68/A76/A88 passent du dernier au premier échantillon ; A90 ferme le catalogue.

Aucune perte utile nouvelle n’a été trouvée dans ces 74 Why. Le résultat commun reste le principal lien manquant entre le changement du contrôle, la combinaison active, la carte visitée et le nombre restant.

## Preuves inspectées et limite de l’export

Les plateaux publics avant/après ont été inspectés pour **A1,2,4,12,13,14,15,19,20,41,42,60,64,78,80,89,90**, avec leurs quinze preuves de retour disponibles ; A2/A4 n’ont pas de crop de retour. L’animation entière A90, trames 0–7, a aussi été inspectée.

Export sans replay : run [48486786372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48486786372), job `148947548786`.

| Planche | SHA-256 PNG |
| --- | --- |
| `COMB-A1-12.png` | `a3e61b1f43e31e25a87b878f8fda5e2ecb092e664746871b3af6b8fa1453a575` |
| `COMB-A13-19.png` | `5426cf41449702e4fc96d4e653a5fb7393edc688e442a09aa4f409812d20ea8b` |
| `COMB-A20-60.png` | `4c67e7e3b9c3a1c3d73b296b5efa148f4e6bceb18182e05125ef8946d8e41101` |
| `COMB-A64-89.png` | `1396ab057b4cdf3dd668952ad868a6c796916929719e88a5a3a63f808c7ae6f8` |
| `COMB-A90-90.png` | `502cb74b74f90868cabe9381d17d92b455bb588b74d55e6c4975c7ec6d2f39c5` |
| `COMB-A90-animation-0.png` | `adcfdbcfdd4fdad43b93555152b5b4a02ccddda1deb6feb3c25d4d08f709ca75` |

Les **hashes des plateaux avant/après et les dimensions des crops de retour sont identiques à c410 pour les 90 actions**. Le correctif n’a donc pas agrandi ces images de résultat. Il a changé le **focus de décision** : quatre régions au maximum, comprenant contrôle choisi, union de ses échantillons, carte cible et contexte des contrôles/cartes. Le code exact est relu ; l’export présent contient le retour et ne permet pas de revendiquer l’inspection d’un nouveau rendu séparé de ce focus. Cette limite est conservée dans la note.

Les captures montrent bien à A90 la valeur du premier contrôle revenue au premier échantillon et la dernière carte courante, avec les autres contrôles préservés. Ce fait physique doit accompagner la fin officielle lors de l’intégration commune.

## Note actualisée sur d693 seulement

**3,7/5**, contre 3,4/5 pour la revue c410, dont la note historique reste inchangée.

| Axe | Note | Motif |
| --- | ---: | --- |
| Clarté | 3,5 | Contrôles, échantillons, cible, visites et départage concrets. Les quatre Why directionnels communs perdent encore leur question sur les objets. |
| Fidélité | 4 | Les neuf attributions transférées sont corrigées ; les 74 correspondances citées ont leurs valeurs et référence exactes. Observed perd toujours un détail physique utile. |
| Enchaînement | 2,5 | Le choix de la prochaine carte est clair ; les résultats génériques ne referment pas le lien contrôle → combinaison → carte → compteur. |
| Preuves | 3,5 | La provenance exacte est capturée et les nouveaux reçus sont indexés. Dix-sept plateaux et quinze retours inspectés ; le focus de décision corrigé est vérifié dans la source, pas comme rendu exporté séparé. |
| Couverture décisive | 5 | 44/44 moments avec triplet candidat, faits et preuve préalable. Aucune admission sémantique n’en découle. |

Le sélecteur exact conserve les mêmes **34 moments mécaniques** ; les **10 ajouts chronologiques** restent A17,28,34,43,49,68,73,76,82,88. Le total est 44/44 sur le nouveau reçu, et non une moyenne des 90 gestes routiniers.

Les tests causaux propres couvrent le total 26/27, le changement de facteur, la palette encore inconnue, la route de deux clics sans visite anticipée, les données incohérentes, la capture immuable, l’intégration native de famille et la provenance transférée. Les huit tests ciblés et le typecheck font partie de la CI ayant produit ce reçu ; leurs journaux restent dans les artefacts.

## Prochaine action exacte / intégration commune

Aucun autre défaut de producteur propre ne ressort de ce delta. Garder l’hérité orange pour les 85 Observed qui perdent un fait physique, et préparer le témoin commun : facteur changé, nouvel échantillon, autres valeurs conservées, carte active/visitée, compte courant puis résultat officiel.

Test commun proposé : garder la fin officielle mais supprimer le changement de facteur ou la marque de carte ; le résultat ne doit plus affirmer ces faits. Garder le même compteur de pixels tout en changeant l’autre facteur ; le texte doit suivre le facteur réellement acquis.

Dans Playground, lancer **COMB / SIC depuis L1**, puis ouvrir :

| Niveau / action du niveau | Action globale | Vérification |
| --- | ---: | --- |
| L1 / 1 et 5 | 1, 5 | Question d’exploration et constat physique encore à préserver. |
| L2 / 1 | 9 | Correspondance de palette transférée, sans test antérieur inventé du contrôle courant. |
| L3 / 4 | 19 | Nouvelle palette de trois valeurs, essai encore incertain. |
| L5 / 1 et 4 | 42, 45 | Palettes connues à des positions nouvelles. |
| L6 / 1 | 65 | Premier test de la nouvelle palette. |
| L6 / 24–26 | 88–90 | Retours dernier→premier, dernière combinaison, 26/27 puis fin officielle. |

Le SHA d693 et le résultat vérifié sont les points de reprise de COMB. L’intégration sur main et la publication attendent le rapprochement commun des cinq lots.
