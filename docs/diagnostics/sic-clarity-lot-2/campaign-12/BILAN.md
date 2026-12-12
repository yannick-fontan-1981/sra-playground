# SIC · Lot 2 · Campagne 12

**Les 28 gestes entièrement orange de C11 ont chacun trois champs blancs.** Les 84 admissions s’ajoutent aux 10 175 précédentes. Les textes et les signatures de tous les champs blancs antérieurs sont conservés. Les 1 405 champs encore orange gardent leur texte. Les lecteurs s’appliquent à des décisions déjà prises, sans modifier le plan, les commandes ou les budgets.

[Les 28 gestes en anglais](LECTURE.md) · [Les 84 avis liés aux observations](verdicts.json) · [Reproduction des contrôles](INTEGRATION.md) · [Campagne 11](../campaign-11/BILAN.md)

## Ce que le lecteur apprend

| Série | Why | Check | Observed et conséquence |
|---|---|---|---|
| [RECR A10–15 et A44–49](recr.md) | Les deux clics restent à essayer. L’ordre d’examen les départage. | À A10, viser le coin bleu (57, 51), puis surveiller le carré complet et le reste de la grille. | Rien ne change. L’autre clic garde son intérêt. À A15 et A49, il vise respectivement une région grise et une région noire. |
| [SS07, six poussées](ss07.md) | La pièce est à côté du poids. Une poussée similaire a déjà produit un appui. | Distinguer la place libérée par le poids de la case située un cran plus loin. | Un damier apparaît. Il faut encore marcher dessus pour éprouver l’appui. A250 bifurque, A273 éprouve le nouvel appui. |
| [SS07, six réflexions](ss07.md) | La pièce est en position pour réutiliser Space. | Garder sa case en vue et chercher l’effet à distance. | Le passage reste fermé à A287 puis s’ouvre à A293. A392 laisse l’identité d’un objet incertaine. |
| [BP35 A361](isolated.md) | Une tuile semblable a déjà inversé la chute. | Suivre la pièce et l’appui pendant le changement de vue. | Les deux remontent ensemble dans l’image. La direction reste à éprouver. |
| [COLM A39](isolated.md) | Down suit un essai de Up sans mouvement. | Retrouver les deux carrés après la commande. | Trois carrés correspondent. Impossible d’attribuer un déplacement à chacun des deux premiers. |
| [CWSE A10](isolated.md) | Le clic sur la marque au niveau précédent fournit un témoin. | Comparer le départ et la marque après l’animation. | La pièce recouvre la marque. La prédiction est confirmée dans cette configuration. |
| [CATR A110](isolated.md) | Modifier la bande suivante sans perdre les deux précédentes. | Surveiller la bande cliquée et les deux bandes inférieures. | Les trois bandes sont cyan. Les deux bandes acquises ont conservé leur couleur pendant les huit images. |

## Affichage vérifié

| Champ | Blanc C11 | Blanc C12 | Orange C12 | Admissions |
|---|---:|---:|---:|---:|
| Why | 3 387 | 3 415 | 473 | 28 |
| Check | 3 734 | 3 762 | 126 | 28 |
| Observed | 3 054 | 3 082 | 806 | 28 |
| **Total** | **10 175** | **10 259** | **1 405** | **84** |

Sur 3 888 gestes, **2 673 ont trois champs blancs**, 1 025 gardent un champ orange et 190 en gardent deux. Parmi les 1 120 moments décisifs, 749 ont les trois champs blancs, contre 743 en C11. Les six gains concernent RECR A10, SS07 A115, A174 et A287, CWSE A10 et COLM A39. Les [mesures indépendantes](checks/proofs.json) permettent de retrouver chaque cas.

## Qualité de lecture sur 5

La moyenne des 22 jeux passe de **4,41 à 4,46**. La clarté moyenne passe de 3,92 à 3,99. Les 63 gestes relus comprennent 28 gestes modifiés et 35 gestes de contexte. Les 16 autres jeux conservent leur dernière lecture, avec son périmètre, son empreinte et son SHA. Les notes sont des évaluations partielles.

Le [barème](../../sic-choice-rationale-109/explainability-rubric.md) donne le même poids aux cinq axes. Les [motifs de notation](axes.json) justifient les quatre jugements éditoriaux renouvelés. La dernière dimension mesure la présence de trois candidats étayés aux moments décisifs. Elle atteint 5 dans les 22 jeux, même lorsque le panneau conserve un champ orange. Le [registre des 22 jeux](checks/notes.json) donne les cinq axes avant et après, la version de chaque lecture et le nombre de moments effectivement blancs.

| Jeu | C11 | C12 | Clarté | Fidélité | Enchaînement | Preuves | Décisifs | Périmètre de la dernière lecture | SHA |
|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| SS07 | 4,5 | 4,6 | 4,2 | 4,6 | 4,5 | 4,8 | 5,0 | C12 · A114–116, 161–163, 173–175, 179–183, 203–205, 248–250, 271–273, 286–288, 292–294, 330–332, 391–393 | 24dac89a |
| M0R0 | 4,5 | 4,5 | 4,0 | 4,4 | 4,3 | 4,6 | 5,0 | C11 · A114–119, 163–168 | 4643d86e |
| BP35 | 4,5 | 4,6 | 4,2 | 4,6 | 4,3 | 4,7 | 5,0 | C12 · A360–362 | 24dac89a |
| RE86 | 4,8 | 4,8 | 4,5 | 4,8 | 4,8 | 4,9 | 5,0 | C10 · A14–18, 24–26, 77–79, 138–140, 163–165, 355–357 | 69491465 |
| SK48 | 4,6 | 4,6 | 4,2 | 4,7 | 4,4 | 4,7 | 5,0 | C10 · A92–99 | 69491465 |
| CGWL | 4,6 | 4,6 | 4,3 | 4,6 | 4,5 | 4,7 | 5,0 | C11 · A23, 31–33, 76–77, 93–94, 103–104, 125–128 | 4643d86e |
| AR25 | 4,6 | 4,6 | 3,8 | 4,8 | 4,5 | 4,7 | 5,0 | C5 · A4, 18, 64, 149, 209–210, 255 | 0681ed52 |
| DNOI | 4,3 | 4,3 | 3,6 | 4,5 | 4,0 | 4,2 | 5,0 | C5 · A1–3, 41–43, 59 | 0681ed52 |
| SNAR | 4,6 | 4,6 | 3,8 | 4,8 | 4,7 | 4,8 | 5,0 | C5 · A101–105, 110–111, 144–147, 163 | 0681ed52 |
| COMB | 4,2 | 4,2 | 3,6 | 4,3 | 4,0 | 3,9 | 5,0 | C5 · A1–3, 8, 14–15, 89–90 | 0681ed52 |
| CWSE | 4,5 | 4,6 | 4,4 | 4,7 | 4,4 | 4,7 | 5,0 | C12 · A9–11 | 24dac89a |
| CATL | 4,4 | 4,4 | 3,6 | 4,5 | 4,3 | 4,5 | 5,0 | C5 · A1–2, 8, 41, 48 | 0681ed52 |
| UPST | 4,0 | 4,0 | 3,5 | 4,1 | 3,6 | 3,7 | 5,0 | C5 · A13–23, 27–28, 48, 70, 72 | 0681ed52 |
| CATR | 4,1 | 4,4 | 4,1 | 4,5 | 4,1 | 4,5 | 5,0 | C12 · A109–111 | 24dac89a |
| COLM | 4,4 | 4,5 | 4,2 | 4,6 | 4,1 | 4,6 | 5,0 | C12 · A38–40 | 24dac89a |
| SELE | 4,2 | 4,2 | 4,0 | 4,0 | 4,0 | 4,0 | 5,0 | C5 · A1–2, 20, 24, 44–46, 82 | 0681ed52 |
| CONN | 4,1 | 4,1 | 4,0 | 4,0 | 3,5 | 4,0 | 5,0 | C5 · A2, 34–35, 40–44 | 0681ed52 |
| RECR | 4,2 | 4,6 | 4,3 | 4,6 | 4,3 | 4,6 | 5,0 | C12 · A9–16, 43–50 | 24dac89a |
| MEMO | 4,5 | 4,5 | 4,0 | 4,5 | 4,5 | 4,5 | 5,0 | C5 · A7, 31–34 | 0681ed52 |
| LOGI | 4,4 | 4,4 | 3,9 | 4,5 | 4,3 | 4,5 | 5,0 | C6 · A8–30 | aef7f570 |
| SEQN | 4,6 | 4,6 | 4,0 | 4,5 | 5,0 | 4,5 | 5,0 | C5 · A3–5, 21–23 | 0681ed52 |
| R11L | 4,5 | 4,5 | 3,5 | 4,5 | 5,0 | 4,5 | 5,0 | C5 · A4–5, 42–44, 52, 55 | 0681ed52 |

## Qualification sur GitHub

[Source 24dac89a](https://github.com/yannick-fontan-1981/sra-playground/commit/24dac89a1085a61895925e26fd35749ae5360801) · [Reçu complet](checks/qualification.json) · [Comparaison interlots](checks/overlap.json)

- [Campagne et Chromium 48798820631](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48798820631) · [Artefact 16529724470](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48798820631/artifacts/16529724470). Les 620 tests, TypeScript et la construction passent. Les dix archives natives couvrent 22 jeux, 143 niveaux et 3 888 gestes. Le contrôle de continuité retrouve les mêmes 175 lignes de niveau sur 27 jeux et 8 551 commandes. Le nouveau Solve All de R11L depuis le niveau 1 rapporte WIN en six niveaux et 97 commandes.
- [Conservation 48798820623](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48798820623) · [Artefact 16529286668](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48798820623/artifacts/16529286668). Les 25 contrôles historiques passent. Les 10 175 signatures du lot et les 11 336 externes sont préservées, avec les 219 Check SS07 distincts du lot 5.
- Chromium vérifie 11 664 champs, 11 656 images de parcours, huit images de passages SS07, 33 095 destinations, 854 liens activés, 1 036 sauts et 94 captures. Le contrôle local des 63 gestes retrouve les mêmes champs sur Chromium 141.
- [Témoins SS01 et SS05 48798820631](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48798820631) · [Artefact 16530020918](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48798820631/artifacts/16530020918). Les 33 champs, 33 images et 73 liens restent vérifiés. Les onze captures sont identiques à celles de C11.
- Les journaux mesurent 1 308,567 secondes entre le début du premier job et la fin du dernier, avec un pic de 2 tâches simultanées. Aucun rejeu natif intégral des 22 jeux. La durée du seul essai R11L n’est pas isolée.

## Synchronisation et C13

Le commit de main `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` était inclus. La synchronisation depuis main a conservé la source qualifiée `24dac89a1085a61895925e26fd35749ae5360801`. L’affichage et le registre combinés ont été revérifiés sur cette source. Les 84 changements ne recouvrent aucun changement de signature des quatre autres lots. Des conflits de code subsistent entre les branches de travail. Aucune fusion vers main ni publication du site.

Parmi les 190 gestes avec deux champs orange, 113 attendent Why et Observed, 65 attendent Why et Check et 12 attendent Check et Observed. **53 sont décisifs.** Pour C13, commencer par les cinq gestes décisifs d’UPST A20, A21, A24, A27 et A42. Quatre retours annoncent une baisse de ressources. A27 décrit seulement des zones de pixels modifiées. Utiliser A26 et A43 comme témoins. Comparer séparément le passage, les petites pièces et les ressources encore visibles avant d’attribuer la baisse à une utilisation précise. Poursuivre par COLM A56–58 et BP35 A311, où les nouveaux lecteurs proposent déjà un plan à relire.
