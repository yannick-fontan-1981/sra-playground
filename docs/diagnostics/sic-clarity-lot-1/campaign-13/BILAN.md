# REGN · C13 · Résumé ordinaire

Campagne limitée à REGN. Depuis L1 en SIC, la victoire requiert 132 actions sur 6 niveaux. Le chemin, les effets, les budgets et le verdict correspondent au témoin. Aucun changement de stratégie, de victoire, de seuil d’admission, de couleur ou de règle de repli.

## Pourquoi il faut deux références

La mesure historique [16548220317](../campaign-10/BILAN-21.md) comptait 35 champs composés. Sur le main 49a59e1a, [le témoin](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49157043823/artifacts/16695087119) ne retrouve que 10 champs composés. Le contrôle du témoin a bien signalé l’écart. La mesure avant modification est conservée dans [REGN-before.json](REGN-before.json).

| Champs orange | Historique | Témoin synchronisé | C13 | Gain net historique | Récupérés | Gain sur témoin |
|---|---:|---:|---:|---:|---:|---:|
| Why | 130 | 130 | 22 | 108 | 0 | 108 |
| Check | 113 | 131 | 23 | 90 | 18 | 108 |
| Observed | 118 | 125 | 40 | 78 | 7 | 85 |
| Total | 361 | 386 | 85 | 276 | 25 | 301 |

La baisse atteint 76,45 % sur l’historique et 77,98 % sur le témoin synchronisé. Les 25 réadmissions concernent les mêmes positions que des champs composés historiques. Chacun des 301 textes diffère du repli d’origine. Les 10 champs déjà admis sur le témoin et les 85 replis restants sont conservés. Les 311 champs composés se répartissent en 110 Why, 109 Check et 92 Observed.

| Niveau | Actions | Orange du témoin | Orange C13 | Gain net historique | Récupérés |
|---|---:|---:|---:|---:|---:|
| 1 | 2 | 6 | 1 | 5 | 0 |
| 2 | 7 | 21 | 1 | 18 | 2 |
| 3 | 10 | 28 | 1 | 26 | 1 |
| 4 | 59 | 174 | 50 | 102 | 22 |
| 5 | 26 | 75 | 23 | 52 | 0 |
| 6 | 28 | 82 | 9 | 73 | 0 |

Sur L4, 124 champs du témoin ont changé. Les deux pages A20–59 et A60–78 conservent 15 Why, 16 Check et 19 Observed orange.

## Deux familles de décisions

1. Tester une direction ou revenir à une configuration connue pour poursuivre une mesure. Le motif provient du choix consigné, des essais disponibles et de la distance connue. Le lecteur distingue le geste immédiat de la commande à éprouver ensuite. Quand le retour correspond à une configuration antérieure, le résultat peut mettre à jour la distance restante.
2. Éprouver à nouveau un déplacement déjà observé vers un repère. La forme, le repère et les autres silhouettes sont comparés sur les grilles disponibles. Sur 25 essais, quatre résultats contredisent la prédiction (A3, A41, A56 et A57) et 21 laissent l’arrivée ouverte faute de correspondance certaine. Une absence de suivi ne prouve pas l’échec du déplacement.

Les deux lecteurs utilisent les éléments de la décision pour Why et Check. Observed peut exploiter le retour effectif. Les signatures sont distinctes par champ. L’analyse [probe-audit.json](probe-audit.json) permet de revoir les motifs. Les tests exercent les cas valides, absents, ambigus et contradictoires ainsi que le transfert sur d’autres scènes.

### Replis

Les 85 champs gardent la mention anglaise « Prewritten explanation » et leur orange. Seize observations ne permettent pas la même conclusion, notamment lors d’une transition de niveau ou sans comparaison probante. Soixante-trois champs portent sur des préparations ou comparaisons plus spécifiques, par exemple les séquences finales communes et les approches de mécanismes. Les six champs de A83 et A84 restent sans signature en l’absence de la décision dans le reçu d’origine. A32 conserve ses trois replis et n’a aucune différence à encadrer entre les deux images stabilisées.

## Exemples affichés

### A126 · Why

Avant

> Prewritten explanation · The closest known board with a pending test of Right is 5 known steps away. Right is the only remaining input in this comparison at that distance.

Après

> 5 known steps remain before the test of Right, so use Left to restore the next layout.

### A95 · Check

Avant

> Prewritten explanation · Compare the positions of visible shapes. Check whether the input moves a shape, changes its appearance, or changes the available commands.

Après

> Watch the red shape at pixel (22, 11) and the blue shape at pixel (10, 58). Check whether an outline shifts after Right or the appearance of a shape changes. Check whether the available commands change.

### A47 · Observed

Avant

> Prewritten explanation · All 3 pixels of the tracked silhouette are still visible at its starting position. The original marker pixels are still visible at the indicated position. 0 of 3 matching shapes kept their visible patterns at their earlier positions. SIC could not match the tracked piece in this return. Its arrival at column 58, row 62 remains open.

Après

> All 3 pixels kept the same color in the blue outline at pixel (8, 62). All 9 pixels changed color across 3 other outlines. All 32 pixels kept the same color in the white marker at pixel (58, 62). SIC lost track of the piece, so the predicted arrival remains unconfirmed.

## Qualification Chromium 141

[Exécution 49161205654](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49161205654) sur `5259c6d152e42b5f7afbc96cff3a00f05d5593d8`. [Archive 16697365144](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49161205654/artifacts/16697365144) et distribution 16696631975. Les tentatives 49158737757 et 49159111670 signalaient à A18 une attente erronée dans le contrôle visuel. La première différence réelle forme un rectangle de neuf pixels [52,60–54,62] en coordonnées internes. La vérification compare le masque recalculé aux deux grilles. Les lecteurs de REGN restent ceux de aed14be2. La première qualification Chromium et les rejeux stricts ont réussi. Une tâche de continuité de cette tête a été annulée pendant la synchronisation avec la PR #350. Les exécutions de la tête suivante font foi.

La PR concurrente #350 apporte 26 fichiers distincts de ceux de C13 et la v408. La qualification finale [Chromium 49165010533](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49165010533) sur `541bf7ef5f0c1d083e292a9677411e41ca8e88b4` livre [l’archive 16698701053](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49165010533/artifacts/16698701053) et la distribution 16698118999. Les six empreintes de la chronologie correspondent à la qualification précédente. Les tests de transfert passent (22/22), ainsi que [la continuité SIC 49165015780](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49165015780) et [les rejeux stricts 49165015816](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49165015816).

[Chronologie](REGN-browser.json) · [Statistiques](REGN-stats.json) · [Contrôle des écarts](audit.json) · [A16](REGN-A16.png) · [A47](REGN-A47.png) · [Empreintes de la distribution](bundle.sha256)

Les 132 plateaux, 262 extraits, 92 paires et 564 liens, dont 68 comparaisons, ont été contrôlés par Chromium. Les 957 champs des admissions communes, les 132 champs témoins du lot 3 et les 21 tests protégés passent. Les [empreintes de sept producteurs](producers.json) sont actualisées dans douze références de quatre catalogues. Leur inversion restitue les fichiers initiaux. Les contrôles du registre navigateur et des admissions de récupération sont maintenus.

Les tests ordinaires conservent exactement deux échecs sur neuf, dans `sic-lot1-circuit` et `sic-lot1-input-ordinary`. Les deux libellés sont contrôlés et le rapport d’échec est conservé dans l’archive. Aucun nouvel échec sur ce panel.

- Changed input grammar preserves each witnessed click and rejects a changed comparison
- The thirty circuit comparisons and twelve shape probes recompute from their decisions

Les reçus conservés distinguent la prise non confirmée à DC22 L5 A195 du transport de quatre pixels à A196. Le reset SS04 L4 reste entre A130 et A131 et renvoie à A120. Les 179 propositions temporelles d’EVAS correspondent à C12 (16657253841). A63 conserve 60 intervalles, l’image 61 et le lien A59. Ces témoins reposent sur les contrôles et les archives, sans lancer un autre jeu sur le domaine privé.

## Publication et vérification privée

- [PR #352](https://github.com/yannick-fontan-1981/sra-playground/pull/352) intégrée sur main au [de98078520e6f097c1e9edcd7dafca1942df3e04](https://github.com/yannick-fontan-1981/sra-playground/commit/de98078520e6f097c1e9edcd7dafca1942df3e04) après vérification du parent `b070125c21fde42742e332a56dfaf4891d00baa9`.
- [REGN en accès privé](https://sra-playground.yannick-fontan.chatgpt.site/?game=REGN&runThrough=6#playground) · v409 · source `704f0954f7236f99fcc628e645dec0eb3084f6a5`. Paramètres d’accès inchangés. L’arbre `e47357202961ce7c5b8679ce2febc29e06f10aa9` est commun au candidat, à main et à la source déployée.
- Les deux contrôles postfusion sont réussis, [continuité SIC 49169753109](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49169753109) et [rejeux stricts 49169753087](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49169753087).

Le premier onglet du navigateur distant s’est interrompu en L3. Une nouvelle exécution depuis L1 en SIC affiche VICTORY, 6 niveaux résolus, 132 actions et 132 plans terminés. Le résumé ordinaire indique zéro récupération et zéro absence. [Relevé du domaine privé](served.json).

Dans Current decision → Resolution summary → Full timeline, les 396 champs des sept pages ont été relevés dans l’ordre. Le contrôle FNV-1a de chaque niveau sur les actions, canaux, statuts, textes normalisés et couleurs CSS correspond à Chromium. Les 85 champs orange rgb(232, 149, 56) gardent chacun leur mention. Les 311 composés sont en rgb(227, 225, 223). Six renvois essayés directement aboutissent à la bonne action, A16→17, A16→12, A60→22 entre pages, A47→7 entre niveaux, A126→108 et A47→48. Les grilles de A18 sont accessibles. A47 affiche l’état initial et l’image 34, avec les repères sur les bandes de 57 × 5 pixels. Les 564 liens ont été parcourus dans la qualification Chromium.

## Note de lecture ordinaire · 4,5/5

Le parcours explique le geste immédiat et le but à plus longue échéance (A126). Les cibles visuelles sont identifiables et les mesures défavorables sont distinguées des résultats ambigus. Les répétitions freinent encore la lecture. « Check whether the available commands change » revient 52 fois et « Direct control remains unconfirmed » 29 fois. Il faut souvent déduire la suite du plan à partir de l’action suivante. Les 50 replis de L4 renforcent cette discontinuité. L’objectif de 4,7 n’est donc pas atteint. Le libellé affiché « Dynamic explanation quality · 2.0/5 · provisional · candidate F » est une estimation antérieure distincte de cette relecture et de C10.

## Lot 1 · bilan mixte

C / O désigne les champs composés et orange. Les autres jeux gardent leurs derniers reçus. Les 21 jeux totalisent 136 niveaux, 3 886 actions et une récupération autonome, soit 11 661 champs. Le solde est de 7 323 composés et 4 338 orange (37,20 %). Seuls les 276 gains nets sont ajoutés à C12.

| Jeu | C10 | Ordinaire / 5 | v384 C / O | Dernier C / O |
|---|---:|---:|---:|---:|
| CD82 | 4,7 | — | 151 / 182 | 151 / 182 |
| DC22 | 4,8 | — | 1509 / 381 | 1509 / 381 |
| ETAG | 4,7 | — | 690 / 132 | 690 / 132 |
| EVAS | 4,8 | 4,5 (C12) | 40 / 218 | 219 / 39 |
| FITE | 4,7 | — | 71 / 121 | 71 / 121 |
| FUIT | 4,7 | — | 294 / 276 | 294 / 276 |
| G50T | 4,8 | — | 284 / 619 | 284 / 619 |
| GIGO | 4,7 | 4,6 (C11) | 27 / 183 | 198 / 12 |
| GORI | 4,7 | — | 99 / 39 | 99 / 39 |
| HOLE | 4,7 | — | 182 / 52 | 182 / 52 |
| ISOS | 4,7 | 4,5 (C11) | 11 / 88 | 89 / 10 |
| KEYD | 4,8 | — | 209 / 250 | 209 / 250 |
| KLOT | 4,7 | — | 262 / 38 | 262 / 38 |
| REGN | 4,8 | 4,5 (C13) | 35 / 361 | 311 / 85 |
| SB26 | 4,8 | — | 223 / 149 | 223 / 149 |
| SP80 | 4,7 | — | 234 / 96 | 234 / 96 |
| SS03 | 4,8 | — | 1285 / 188 | 1285 / 188 |
| SS04 | 4,7 | — | 466 / 866 | 466 / 866 |
| SWCH | 4,7 | — | 214 / 380 | 214 / 380 |
| THER | 4,8 | — | 82 / 59 | 82 / 59 |
| TU93 | 4,8 | — | 251 / 364 | 251 / 364 |
