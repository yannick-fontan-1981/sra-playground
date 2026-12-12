# Chromium · Le panneau ordinaire en observation

Le *Resolution Summary* expose la voix d’IV-04 sur la branche. Les simulations d’IV-06 sont isolées. Les clics du pilote utilisent le Playground compilé, ses boutons et son sélecteur de niveau du résumé. Chaque départ se fait au niveau 1, avec 600 commandes de budget par niveau. SS11 est interrompu après 80 commandes. Les autres parcours vont jusqu’au sixième, troisième et cinquième crédits respectivement pour PRSM, LIFE et SS10. Le pilote copie les messages du worker pour examiner transitions, animations, retours et clôtures.

## Vérification sur GitHub

Les huit tâches du [run 48989264683](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48989264683) à `8e6e8168ba7665ea9e97d313b12dd32fbf66310e` ont réussi. Les six lots Chromium 141.0.7390.37 fournissent douze journaux. Leur relecture produit un [rapport](browser-reports.json) identique octet par octet à l’artefact `comparison-chromium` 16623347047. Les rapports reproduisent les douze témoins IV-05, abstraction faite des durées et de la version du navigateur. Les commandes, retours, animations, récupérations et clôtures coïncident entre modes, soit 462 gestes par mode. Les textes historiques concordent entre les deux panneaux ouverts. Le panneau fermé n’est pas utilisé comme source de textes.

| Jeu | Gestes | Crédits | Séries closes | Avec voix (ms) | Sans voix (ms) | Fermé (ms) | Ouverture avec / sans voix (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| SS11 | 80 | 0 | 20 | 23 417 | 22 982 | 20 417 | 237 / 154 |
| PRSM | 29 | 6 | 29 | 74 366 | 73 533 | 72 790 | 237 / 267 |
| LIFE | 46 | 3 | 46 | 35 272 | 34 845 | 34 756 | 458 / 585 |
| SS10 | 307 | 5 | 115 | 83 722 | 75 332 | 73 516 | 69 / 60 |

Les durées des commandes incluent les animations et excluent la préparation explicite de la décision ainsi que la lecture. Sur SS10, l’écart de 8 390 ms entre les deux modes ouverts reste inexpliqué. Un tirage par mode sur des machines différentes ne permet pas de mesurer le coût propre des dialogues.

## Ce que montre la lecture

À la préparation d’A36 dans SS11, la première ligne indique le prochain **Right** vers la colonne 7. La question vise la commande finale depuis la colonne 13, après les sept pas. L’écran indique en orange *“At A27, Right already took this piece onto the mark from the same view under a different goal.”* La révision proposée demande ce qu’un autre contact révélerait. Aucun résultat futur n’apparaît à la préparation. À A54, la réponse indique que **Space** termine cette fois l’approche. À A61, le constat porte sur cette commande précise. A62 ne reçoit aucun lien d’usage depuis A61. Les touches Entrée sur *Used at A18* puis *Evidence · A17* ramènent bien à la sélection initiale.

Les trois approches rendent 21 pas et 80 gestes × 3 champs historiques inchangés. Le contrôle lit **Why** et **Check** avant chaque geste et les compare à leur restitution dans le résumé. Il examine **Observed** au moment de la consultation du résumé. L’enrichissement à la clôture relève du banc natif.

Dans PRSM, *“Should I click the same reader again?”* reçoit deux réponses opposées. À A2, *“No. It would measure the same source again. The other reader points to the unread right source.”* À A6, *“Yes. It now points to the unread left source.”* À A17, la réponse annonce la séparation et l’absence de mesure, puis propose de garder la forme. Cette proposition n’a pas été appliquée dans le panneau ordinaire. Aucun *Used at A24* à A17. À A24, la formulation visible donne la limite exacte de la mémoire du spécialiste, *“Both point to the same unread source. I have no recalled switch to break this tie.”* Le laboratoire mesure séparément la décision modifiée.

À A37 et A45 de LIFE, *“The piece is still where I selected it. The original frame is still open.”* Les boutons conduisent aux deux livraisons A38 et A46 puis reviennent à la preuve. Seule la seconde termine le niveau. Sur SS10, T254 garde son statut *contradicted* et la récupération est distincte du prochain geste. Les renvois T244 → T245 et T295 → T296 fonctionnent dans les deux sens. T301 indique *“The piece landed on the outline. The destination test is still open.”* T307 reçoit le crédit final.

## Couverture affichée

Pour les trois premiers champs, chaque cellule donne les nombres qualifiés, préécrits et absents. Pour les quatre suivants, les nombres préécrits et absents sont décomptés par geste. Toutes les formulations préécrites portent la mention orange *Prewritten explanation*. Le résumé de SS10 compte une réinitialisation en plus des 307 commandes pour ses trois champs historiques. Les 61 attentes manquantes restent absentes. PRSM a 13 questions sur 12 gestes, car A17 comporte un échange avant et un échange après le clic.

| Jeu | Why | Check | Observed | Question | Answer | Proposed revision | Used at |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SS11 | 0/80/0 | 0/80/0 | 0/80/0 | 11/69 | 11/69 | 7/73 | 1/79 |
| PRSM | 0/29/0 | 0/29/0 | 0/29/0 | 12/17 | 12/17 | 3/26 | 4/25 |
| LIFE | 5/41/0 | 9/37/0 | 0/46/0 | 2/44 | 2/44 | 2/44 | 2/44 |
| SS10 | 0/308/0 | 1/246/61 | 1/307/0 | 62/245 | 62/245 | 0/307 | 2/305 |

Les [28 empreintes par champ et par jeu](browser-fields.json) sont calculées sur les lignes de dialogue de la session avec voix, dans l’ordre des gestes. Elles conservent les doublons, les statuts et les absences. Sur SS10, la présence de deux échanges à T254 explique 63 questions sur 62 gestes. Les 61 mentions *Structured choice rationale unavailable* valent absence de **Check**. Les journaux complets permettent de recalculer ces empreintes avec [le vérificateur](browser-verify.py).

Le contrôle des textes, des couleurs et des liens au clavier établit des propriétés de l’interface. La compréhension par un nouveau lecteur et le temps de lecture restent à mesurer avec le [protocole humain](../iv04/lecture.md).

## Reproduction

La commande de vérification du rapport compact nécessite seulement Python 3. Pour relancer les douze sessions en série depuis la racine, utiliser Node 24, Python 3, Playwright Python 1.56 et Chromium installé, ou un exécutable compatible indiqué par `CHROMIUM_PATH`. Lors de la reprise locale, le lanceur système ne trouvait pas son binaire et le téléchargement direct de Chromium par Playwright a échoué. Chromium 141.0.7390.0 fourni par `@sparticuz/chromium` a permis de reprendre le contrôle local. Les mesures du tableau viennent exclusivement des journaux GitHub.

```bash
D=docs/diagnostics/inner-voice/iv06
python3 -B "$D/browser-verify.py"
npm ci
node scripts/prepare-python.mjs
npx vite build
OUT=$(mktemp -d)
bash "$D/browser-run.sh" "$OUT"
```
