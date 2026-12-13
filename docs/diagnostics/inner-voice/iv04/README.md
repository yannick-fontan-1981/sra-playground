# IV-04 · Ce que le SRA peut expliquer avant le premier pas

[Reprise](../REPRISE.md) · [Expériences IV-03](../iv03/README.md) · [Lecture comparative](lecture.md) · [Prompt IV-05](../PROMPT-IV-05.md)

**Dans SS11, le SRA sait déjà quel essai conclura chacun des trois trajets.** Avant A36, il peut aussi retrouver un résultat acquis en poursuivant un autre but. Cette connaissance est visible dans le panneau ordinaire du code de la branche. Elle ne détourne aucune commande. Après 80 gestes, le L1 reste ouvert.

## Voir le moment de la décision

![L'offre de Right et le rappel d'A27 avant A36](SS11-A36-before.png)

Après A35, ouvrir *Current decision → Present* et choisir *Prepare next action*. Le compteur reste à 35. Le SRA distingue deux historiques. Au titre du test de contact il a essayé Left à A25. Au titre des transitions physiques, Right avait déjà permis l'entrée à A27. L'entrée n'établit pas que le but du test de contact est atteint. La révision proposée demande ce qu'il reste à apprendre.

![Le geste immédiat et l'essai terminal dans le résumé de A54](SS11-A54.png)

Dans *Resolution summary → Full timeline*, aller à A54. La ligne est postérieure au premier pas. Son encadré *Before the action* reproduit les mots saisis avant l'envoi. Right déplace la pièce vers la colonne 7. Space sera essayé depuis la colonne 13. Le retour d'A54 répond au seul déplacement immédiat. Les coordonnées affichées commencent à 1.

> **Question** — I have taken this route before. What would I try from row 15, column 13?
>
> **Answer** — I tried Left at A25 and Right at A43. The plan now ends with Space, a command I have not tried from that view.
>
> **Proposed revision** — Keep the approach. Wait for the final command before judging the test.

À A61, la réponse change une fois Space effectivement essayé.

> **Question** — Does staying here rule out reaching the mark?
>
> **Answer** — Space left the piece at row 15, column 13. At A43, Right took the piece onto the mark from this same view.
>
> **Proposed revision** — Keep the result specific to this command and position. Leave access to the mark open.

## Lecture par jeu

| Témoin | Informations disponibles et limites | Réemploi constaté dans la branche |
| --- | --- | --- |
| [SS11 L1](ss11-browser.json) | A17 offre déjà Left et autorise seulement la sélection. A18–24, A36–42 et A54–60 préparent les tests. Left à A25 éloigne la pièce, Right à A43 permet l'entrée, Space à A61 laisse la pièce sur place. A16 interrompt un autre préfixe. À A70, la comparaison pertinente est A53 depuis l'autre côté. | A17 → A18 reprend le test avec la pièce sélectionnée. A62 cite A61 comme observation courante. Le retrait expérimental laisse Right. Aucun lien de consommation attribué à cette citation. |
| [PRSM](prsm-browser.json) | A2 change de lecteur pour ne pas relire la même source. A6 réutilise le même lecteur car la source a changé. A17 sépare les connexions sans mesure validée. A18 ne remet pas la séparation à l'épreuve. À A20 la règle large échoue lorsqu'une lecture est déjà connue. | Le rôle a des lecteurs à A5, A9, A13 et A17. À A24 le sélecteur intact n'emploie pas la révision proposée à A17. Six crédits en 4 + 4 + 4 + 4 + 7 + 6 gestes. |
| [LIFE L1–3](life.json) | 14 + 14 + 18 gestes. La sélection A34 porte la demande initiale. Les deux premiers tours réussissent sans correspondance. A37 ajuste, A38 livre sans crédit. A44–46 conduisent à l'ajustement, l'arrivée puis au crédit. | A37 → A38 et A45 → A46 comparent les marques au modèle d'une livraison antérieure. L'observateur contrôle le même cadre. La dépendance parent V6 historique est distincte de la voie SIC. |
| [SS10 L1–5](ss10.json) | 73 + 114 + 62 + 40 + 18 gestes, une récupération, cinq crédits. T198 établit l'appui, T199 prépare le passage, T200 confirme l'accès. T295 attribue le maintien au réflecteur. T301 confirme le transfert et T307 le crédit. | T244 → T245 reprend la pièce sélectionnée. T295 → T296 exploite l'accès maintenu. Les 63 verdicts protégés concordent. Les 31 fins de série restent silencieuses. T254, hors de ces 31 fins, signale une prédiction contredite avant la récupération. |

Pour LIFE, deux variantes construites sur les images de l'épisode déplacent le cadre ou en montrent deux ailleurs. La réponse « Several frames match the pattern. None is the original frame. » est accompagnée de « Suspend delivery until I can identify the original frame. ». [Chromium](life-projection.json) vérifie *No action issued*, aucune ligne d'action, aucun champ de résultat et aucun lien. La suspension spécialisée est démontrée par injection du constat dans l'historique. En jeu, un refus natif sans commande peut afficher la suspension générale. Aucun geste de déplacement du cadre n'a eu lieu.

Les [preuves de SS11 L2](../iv03/ss10.md) proviennent toujours d'une entrée directe. Appuis aux gestes 17 et 31, utilisation à 31 et 32, crédit à 35. L'ancien L1 à 160 commandes et le L1 courant à 80 demeurent séparés. Aucune progression L1 → L2 revendiquée.

## Ce qui est vraiment branché

1. [L'interface](../../../../src/main.ts) interroge [l'observateur](../../../../src/sic/inner-voice.ts) à la préparation visible et avant l'envoi. Il vérifie l'index, l'identité de commande et de clic, l'observation et son empreinte. Il garde les termes Why et Check présents à cet instant. Une offre peut dépasser le préfixe autorisé. Une extrémité manquante laisse la question ouverte.
2. Au retour acquis, il vérifie session, numéro, niveau, révision suivante et image. [Acteurs et appuis](../../../../src/sic/inner-voice-actors.ts), [liaisons](../../../../src/sic/inner-voice-displays.ts) et [matière](../../../../src/sic/inner-voice-material.ts) relient les preuves à des propositions. Le [contrôleur commun](../../../../src/sic/inner-voice-common.ts) distingue confirmation, contradiction, absence d'épreuve, incertitude et suspension. Aucun identifiant de jeu, niveau, trajet, index de geste ou pixel fixe ne déclenche ces opérations. Les adaptateurs connaissent les contrats de leurs familles.
3. [L'historique](../../../../src/sic/resolution-summary.ts) conserve le dialogue avec le ticket et le retour, y compris lorsque la file d'affichage est réduite. Les liens sont recalculés sur l'historique disponible. Un choix doit citer le retour et lire le même fait confirmé, avec sujet, portée, propriété, version et deux références correspondantes. Un plan sans choix structuré peut valider un franchissement. Il ne reçoit aucun droit de créer une lecture. *Used at* signifie que la comparaison a lu la preuve. Il faut un retrait contrôlé pour attribuer une différence de décision.
4. [La vue](../../../../src/sic/inner-voice-view.ts) place la question initiale entre Why et Check, puis la critique du retour après Observed. Les compléments restent repliables. Lorsqu'une explication du résumé développe les mots initiaux, *Wording at selection* permet de les retrouver. Toute nouvelle phrase préécrite porte le marquage orange. Les admissions et le calcul antérieur restent intacts. La voix propose des révisions et ne modifie aucun registre du solveur.

## Mesures

Les deux premières lignes correspondent à de vraies sessions dans le Playground compilé avec Vite, en Chromium 141. Les deux suivantes emploient le moteur natif, le pont CPython pour LIFE et les historiques acquis rendus dans le composant ordinaire sous Chromium. Ces dernières comparent le rendu avec et sans voix sur les mêmes données. Les références physiques natives antérieures sont vérifiées séparément. Le mode panneau fermé de l'application complète reste à mesurer pour LIFE et SS10.

| Jeu | Why | Check | Observed | Question | Answer | Proposed revision | Used at |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SS11 | 0/80/0 | 0/80/0 | 0/80/0 | 11/69 | 11/69 | 7/73 | 1/79 |
| PRSM | 0/29/0 | 0/29/0 | 0/29/0 | 12/17 | 12/17 | 3/26 | 4/25 |
| LIFE | 5/41/0 | 9/37/0 | 0/46/0 | 2/44 | 2/44 | 2/44 | 2/44 |
| SS10 | 0/308/0 | 1/246/61 | 1/307/0 | 62/245 | 62/245 | 0/307 | 2/305 |

Les trois colonnes historiques indiquent les champs qualifiés, préécrits et absents. Elles incluent la récupération de SS10, soit 308 positions. Les quatre autres comptent les gestes avec champ préécrit puis sans champ, détails compris. Un geste compte une fois par champ. A17 de PRSM porte deux échanges, soit 13 questions sur 12 gestes. Les 61 Check absents de SS10 n'ont pas été complétés après coup. [Détail du rendu SS10](ss10-projection.json).

| Sessions en Chromium | Avec voix | Sans voix | Panneau fermé | Écart avec voix − sans voix |
| --- | ---: | ---: | ---: | ---: |
| SS11, commandes | 23 680 ms | 23 203 ms | 20 618 ms | +477 ms |
| SS11, trois préparations | 1 075 ms | 733 ms | 569 ms | +342 ms |
| PRSM, commandes | 69 787 ms | 69 396 ms | 68 584 ms | +391 ms |
| PRSM, une préparation | 357 ms | 275 ms | 260 ms | +82 ms |

À l'ouverture du résumé, SS11 demande 164 ms avec voix contre 152 ms sans voix. PRSM demande 207 ms contre 198 ms. Les séquences de commandes, images, animations, crédits, budgets et clôtures sont identiques dans les trois conditions, avec 20 préfixes clos sur SS11 et 29 sur PRSM. Aucun écart de décision ni erreur de session relevé. Les appels directs à la préparation et à l'acquisition totalisent 136,447 ms sur LIFE et 913,979 ms sur SS10, hors mise en page. Les sessions instrumentées durent respectivement 14 778 et 68 895 ms.

Les chronométrages muraux intègrent les animations et la charge du navigateur. Un seul passage par condition sur la révision finale ne permet pas d'attribuer causalement les écarts de temps. Le coût direct des appels de l'observateur est mesuré séparément sur les campagnes natives. Les 462 gestes de référence sont conservés. Les 240 champs SS11 et 87 champs PRSM concordent avec les archives y compris leur statut. Pour les deux jeux, les 218 Why et Check concordent avec les propositions interceptées avant le geste. Aucun lien injustifié identifié parmi les cas audités. Aucun test avec de nouveaux lecteurs n'a été mené. Le protocole est [prêt](lecture.md).

## Échecs et corrections

- Les premières compilations et campagnes locales ont subi des sorties 137. Les travaux complets ont été déplacés sur GitHub Actions. Le [premier passage](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48932657800) a aussi révélé une dépendance Python manquante, la directive Vite déplacée sous deux imports et trois diagnostics TypeScript de valeurs optionnelles. Le test SS11 attendait à tort « Used at A62 ». Il exige désormais l'absence de ce lien.
- Au [deuxième passage](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48933414067), les trajectoires concordaient, mais seules 24 des 31 fins silencieuses de SS10 avaient réellement été évaluées. Neuf contrôles manquaient au total. La lecture du plan lié au préfixe a rétabli les deux crédits et les sept tickets de construction ou de franchissement concernés. Le [troisième passage](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48933812214) vérifie 63 sur 63 et refuse toute lacune.
- La capture A54 exposait encore une confusion dans Plan. La commande d'approche Right figurait comme instrument du test final. La [projection du but](../../../../src/sic/resolution-reasoning.ts) utilise désormais la destination immédiate de la proposition. Les 21 pas et les trois commandes de fin sont contrôlés séparément, avec et sans voix.

## Portée et limites

La distinction entre effet local et objectif, le contrôle temporel et la liaison d'une preuve à un lecteur se retrouvent dans plusieurs familles. Les détecteurs physiques et les phrases restent écrits pour des structures connues. Cette étape teste le raccordement en observation. Elle ne démontre ni apprentissage autonome, ni transfert aveugle, ni gain de score. Les retraits et interventions restent ceux des [bancs IV-03](../iv03/README.md). PRSM atteint 28 gestes seulement avec la révision active, SS11 avance Space de 18 gestes d'un côté et le retarde de quatre de l'autre sans gagner, LIFE protège une livraison, SS10 récupère les 41 gestes perdus par effacement artificiel. Aucune de ces interventions ne s'exécute depuis le panneau.

## Sources et reproduction

Branche `docs/inner-voice-20261211`. Code [27ad31e1](https://github.com/yannick-fontan-1981/sra-playground/commit/27ad31e175ffcbb276251b1712baeb32b729190f), [qualification des quatre jeux](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48934152205). Base IV-03 `e6fd3546`. Arbres du moteur `4f8973ca` et du runtime `9e5c7f88` inchangés, empreinte de source V6 des deux sessions navigateur `3afcb44669c400545fa3089e8a96a1c84aaa62169c88824d924089f7cbeb5758`. Les registres de lecture, d'acceptation exacte et de motivations ont les mêmes objets Git que sur la base. Le main observé `0831c47d` diffère sur d'autres sources de projection. La branche est poussée et reste séparée de main et du site. Aucune version hébergée IV-04.

Le [contrôle de continuité SIC](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48933414067) a produit sur `a55ba3e6` [26 lots et leurs manifestes](continuity.zip) depuis le premier niveau. Ils couvrent 27 jeux, 175 niveaux, 8 551 commandes dont 4 945 en continuation de série. Les campagnes complètes SS08 et SS09 sont contrôlées séparément dans le même workflow et exclues de ces comptes. Les corrections suivantes portent sur le contrôle des retours et la projection du plan. Sur le code `27ad31e1`, le [vérificateur local](continuity.py) a relu les empreintes, les trajectoires SS10 et les tickets archivés avec `npm run test:sic-continuity`, sans rejouer ces 27 jeux. Les [reçus des quatre témoins](https://github.com/yannick-fontan-1981/sra-playground/commit/944976dd2221b63824686d50997b82daedfd274b) ont été déposés après la qualification de ce code.

Depuis la racine avec Node 24, les dépendances npm, Python 3, NumPy, Pydantic 2 et Playwright Python 1.56 avec Chromium, utiliser la vérification compacte en premier. Elle contrôle aussi les [empreintes](SHA256SUMS).

```bash
D=docs/diagnostics/inner-voice/iv04
python3 -B "$D/receipts.py"
python3 -B "$D/continuity.py"
node --test --test-concurrency=1 tests/inner-voice-*.test.ts tests/sic-resolution-summary.test.ts
npm run typecheck
```

Pour un rejeu, utiliser quatre répertoires neufs. La première paire de commandes emploie le site applicatif compilé. La projection isolée des deux autres campagnes utilise les modules de la branche. Les indicateurs `innerVoice=off` et `sicDisplay=off` s'ajoutent à l'URL du Playground. Ne lancer `receipts.py --extract` que pour renouveler les reçus sur une source explicitement qualifiée.

```bash
D=docs/diagnostics/inner-voice/iv04
OUT=$(mktemp -d)
npx vite build
for game in SS11 PRSM
do
  python3 -B "$D/browser.py" dist "$OUT/iv04-$game" --game "$game"
done
node "$D/browser-build.mjs" "$OUT/app"
for game in life ss10
do
  dir="$OUT/iv04-$game"
  mkdir "$dir"
  node "$D/native.mjs" "$game" --levels "$dir/levels.json"
  cp "$D/$game.json" "$dir/"
  python3 -B "$D/projection.py" "$OUT/app" "$dir" "$game"
done
```

Pour extraire à nouveau les mêmes preuves, décompresser les artefacts du run 48934152205 dans un dossier contenant `iv04-SS11` (16599388064), `iv04-PRSM` (16599478834), `iv04-life` (16599965234) et `iv04-ss10` (16599402676). Passer ce dossier à `python3 -B "$D/receipts.py" --extract`. Les captures PNG sont les pixels affichés dans Chromium.

Le [workflow](../../../../.github/workflows/inner-voice.yml) produit les reçus complets avant expiration des artefacts. Les fichiers conservés ici sont les extractions compactes. Les données sources de la BCA restent réservées à leur protocole. [Suite IV-05](../PROMPT-IV-05.md).
