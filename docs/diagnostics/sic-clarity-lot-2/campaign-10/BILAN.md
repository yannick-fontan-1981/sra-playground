# SIC · Lot 2 · Bilan de la campagne 10

**Huit nouveaux champs blancs et quatre contrôles reformulés sur 43 gestes relus.** La note de CWSE passe de 4,4 à 4,5. RE86 reste à 4,8 et SK48 à 4,6. Sur les 22 jeux, la moyenne passe de 4,39 à 4,40 sur 5 et la clarté de 3,88 à 3,90.

[Départ](https://github.com/yannick-fontan-1981/sra-playground/commit/f37a475fe74f4f3c4b5cb87b691b48bc0b8d566c) · [Code qualifié](https://github.com/yannick-fontan-1981/sra-playground/commit/69491465ac3511f0f5d14b43fdd1098a4f01bf69) · [Reçu de qualification](checks/qualification.json) · [Intégration](INTEGRATION.md)

## Ce que le lecteur peut vérifier

- **[RE86](re86.md)**. À A25, le point rejoint (19, 10) et le support visible recouvre la marque en (25, 10). Deux positions projetées sortent du champ. La suite peut repartir du point visible, sans supposer le contour complet. A26 ne sert pas à justifier A25. À A78 et A139, Space reste un essai. À A164, le point apparaît sans origine visible. Ces quatre Observed deviennent blancs. A356 reste orange car une extrémité masquée à l’intérieur du champ ne prouve aucune sortie.
- **[SK48](sk48.md)**. Après trois marques atteintes sans passage de niveau, A96 vise une marque orange avec la pièce rouge et A97 une marque verte avec la bleue. Le sujet change malgré deux grilles finales identiques. Le Check localise chaque cible et l’Observed permet d’écarter le contact prévu pour cet essai. Les quatre champs deviennent blancs. Les Why hérités gardent leurs précisions sur les pièces. Ces deux retours ne suffisent pas pour exclure Right dans un autre contexte.
- **[CWSE](cwse.md)**. À A51, le lecteur peut repérer le cyan en (8, 4), seule correspondance gagnée, puis vérifier que le récepteur en (7, 4) demande encore du violet. Le Check passe de 90 à 67 mots. A51–52 et A113–114 conservent les quatre admissions avec un texte plus direct, sans toucher aux Why ni aux Observed.

Les [douze décisions](verdicts.json) sont prises champ par champ. Les 36 gestes des trois jeux réévalués sont complétés par sept témoins sans nouvelle note, BP35 A5–6, A28 et A47, puis SS07 A347 et A367–368. Les 19 notes reportées conservent les cinq axes, le périmètre, l’empreinte et le SHA de leur dernière revue.

## Notes sur 5

Le [barème commun](../../sic-choice-rationale-109/explainability-rubric.md) pondère les cinq axes à parts égales. La couverture décisive vaut ici 5,0 pour chaque jeu, avec les trois candidats étayés aux 1 120 moments décisifs. La couleur à l’écran est vérifiée séparément. Les notes évaluent les échantillons indiqués. Les [motifs de C10](axes.json), le [registre complet des notes](quality-c10.json) et les [SHA de revue par jeu](checks/qualification.json) distinguent les versions éditoriales des [sources natives](../campaign-4/sources.json).

| Jeu | C9 | C10 | Δ | Clarté | Fidélité | Enchaînement | Preuves | Décisifs | Périmètre de la note | SHA de revue |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
| SS07 | 4,5 | 4,5 | 0,0 | 3,9 | 4,5 | 4,3 | 4,8 | 5,0 | C9 · A347, 367–368 | ed26a001 |
| M0R0 | 4,2 | 4,2 | 0,0 | 3,6 | 4,1 | 3,9 | 4,4 | 5,0 | C7 · A48–58, 60–64, 66–71, 106–108 | 65b49920 |
| BP35 | 4,5 | 4,5 | 0,0 | 4,1 | 4,5 | 4,3 | 4,7 | 5,0 | C9 · A4–7, 27–29, 46–48 | ed26a001 |
| RE86 | 4,8 | 4,8 | 0,0 | 4,5 | 4,8 | 4,8 | 4,9 | 5,0 | C10 · A14–18, 24–26, 77–79, 138–140, 163–165, 355–357 | 69491465 |
| SK48 | 4,6 | 4,6 | 0,0 | 4,2 | 4,7 | 4,4 | 4,7 | 5,0 | C10 · A92–99 | 69491465 |
| CGWL | 4,5 | 4,5 | 0,0 | 4,2 | 4,4 | 4,5 | 4,5 | 5,0 | C8 · A76–77, 93–94 | adb559af |
| AR25 | 4,6 | 4,6 | 0,0 | 3,8 | 4,8 | 4,5 | 4,7 | 5,0 | C5 · A4, 18, 64, 149, 209–210, 255 | 0681ed52 |
| DNOI | 4,3 | 4,3 | 0,0 | 3,6 | 4,5 | 4,0 | 4,2 | 5,0 | C5 · A1–3, 41–43, 59 | 0681ed52 |
| SNAR | 4,6 | 4,6 | 0,0 | 3,8 | 4,8 | 4,7 | 4,8 | 5,0 | C5 · A101–105, 110–111, 144–147, 163 | 0681ed52 |
| COMB | 4,2 | 4,2 | 0,0 | 3,6 | 4,3 | 4,0 | 3,9 | 5,0 | C5 · A1–3, 8, 14–15, 89–90 | 0681ed52 |
| CWSE | 4,4 | 4,5 | +0,1 | 4,2 | 4,5 | 4,3 | 4,5 | 5,0 | C10 · A50–53, 112–115 | 69491465 |
| CATL | 4,4 | 4,4 | 0,0 | 3,6 | 4,5 | 4,3 | 4,5 | 5,0 | C5 · A1–2, 8, 41, 48 | 0681ed52 |
| UPST | 4,0 | 4,0 | 0,0 | 3,5 | 4,1 | 3,6 | 3,7 | 5,0 | C5 · A13–23, 27–28, 48, 70, 72 | 0681ed52 |
| CATR | 4,1 | 4,1 | 0,0 | 3,7 | 4,0 | 3,7 | 4,0 | 5,0 | C6 · A68–70, 109 | aef7f570 |
| COLM | 4,4 | 4,4 | 0,0 | 4,1 | 4,3 | 4,1 | 4,3 | 5,0 | C8 · A11–12, 18, 22–23, 28–29, 32–33, 35, 43, 61–62, 65–66, 74–75, 78–79, 82–83, 86, 94, 97, 101–102 | adb559af |
| SELE | 4,2 | 4,2 | 0,0 | 4,0 | 4,0 | 4,0 | 4,0 | 5,0 | C5 · A1–2, 20, 24, 44–46, 82 | 0681ed52 |
| CONN | 4,1 | 4,1 | 0,0 | 4,0 | 4,0 | 3,5 | 4,0 | 5,0 | C5 · A2, 34–35, 40–44 | 0681ed52 |
| RECR | 4,2 | 4,2 | 0,0 | 3,9 | 4,1 | 3,9 | 4,1 | 5,0 | C7 · A26, 95 | 65b49920 |
| MEMO | 4,5 | 4,5 | 0,0 | 4,0 | 4,5 | 4,5 | 4,5 | 5,0 | C5 · A7, 31–34 | 0681ed52 |
| LOGI | 4,4 | 4,4 | 0,0 | 3,9 | 4,5 | 4,3 | 4,5 | 5,0 | C6 · A8–30 | aef7f570 |
| SEQN | 4,6 | 4,6 | 0,0 | 4,0 | 4,5 | 5,0 | 4,5 | 5,0 | C5 · A3–5, 21–23 | 0681ed52 |
| R11L | 4,5 | 4,5 | 0,0 | 3,5 | 4,5 | 5,0 | 4,5 | 5,0 | C5 · A4–5, 42–44, 52, 55 | 0681ed52 |

## Conservation et lecture dans Chromium

Les 22 parcours couvrent 143 niveaux et 3 888 gestes. Les [comptes](account-c10.json) et le contrôle du rendu concordent sur 10 142 blancs sur 11 664 champs (86,95 %), 1 522 orange et 2 634 gestes entièrement blancs. Sur les 10 134 blancs de C9, 10 130 gardent leur texte et les quatre Check de CWSE sont reformulés. Les 11 336 signatures externes restent identiques. Aucun renouvellement à texte identique.

| Champ | Blanc C9 | Blanc C10 | Orange C10 | Nouvelles admissions | Reformulations |
|---|---:|---:|---:|---:|---:|
| Why | 3 376 | 3 376 | 512 | 0 | 0 |
| Check | 3 721 | 3 723 | 165 | 2 | 4 |
| Observed | 3 037 | 3 043 | 845 | 6 | 0 |

- [Campagne et Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48718117651) · [Artefact 16488887354](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48718117651/artifacts/16488887354). Les 586 tests passent, ainsi que la construction, TypeScript et la continuité sur 27 jeux, 175 niveaux et 8 551 commandes. Chromium vérifie les 11 664 champs, 11 656 images, 544 liens, 726 sauts et 62 captures sans erreur. Le contrôle distinct de SS07 ajoute huit images de passages sans déduire de loi durable à A368. Le parcours Solve All de R11L depuis le niveau 1 rapporte WIN sur six niveaux en 97 gestes.
- [Conservation](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48718116497) · [Artefact 16487904370](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48718116497/artifacts/16487904370). Les 20 tests historiques passent. Les 127, 101, 83 et 51 avis de C6 à C9 demeurent protégés. Les 71 comparaisons C9 conservent leurs 139 absences de candidats facultatifs.
- [Témoins interlots 16489486926](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48718117651/artifacts/16489486926). Les onze gestes SS01 et SS05 vérifient 33 champs, 33 images et 73 liens sans erreur avec le même registre. Les trois archives téléchargées ont les empreintes SHA-256 annoncées par GitHub.
- Du début du premier journal à la fin du dernier, 10 min 48 s de temps mural, avec un pic de trois jobs. Les dix archives natives existantes sont réutilisées sans nouveau rejeu intégral des 22 jeux. La durée propre de R11L n’est pas isolée. Le bilan repose sur les contrôles GitHub après l’interruption de l’environnement local.
- Sur `codex/sic-clarity-lot-2`, le [SHA avant et après vérification](https://github.com/yannick-fontan-1981/sra-playground/commit/69491465ac3511f0f5d14b43fdd1098a4f01bf69) reste `69491465ac3511f0f5d14b43fdd1098a4f01bf69`. Le `main` vérifié `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` est entièrement inclus, avec 81 commits d’avance et zéro retard à cette étape. La clôture documentaire suit cette source. Aucune fusion vers main ni publication du site.

## Reprise

Les Observed représentent 845 des 1 522 champs orange. Pour C11, chercher les enchaînements où le lecteur ne peut pas distinguer l’effet attendu, le changement obtenu et le prochain choix. M0R0 conserve 82 Observed orange et une clarté de 3,6. Sur BP35, distinguer la position native, la position affichée et le coin de la fenêtre. La comparaison de chaque champ doit préserver le texte antérieur quand la précision ou la preuve manque.
