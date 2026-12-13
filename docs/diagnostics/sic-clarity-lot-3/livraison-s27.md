# S27 · Une seule famille de Why sur ELAS

Le joueur peut continuer de déplacer la pièce sélectionnée ou en sélectionner une autre. Le texte situe les deux pièces et la couleur visée sur l’exemple. Une commande déjà observée permet d’annoncer la ligne ou la colonne suivante et la distance qui resterait. Un détour, une case intermédiaire occupée, une cible ambiguë ou une preuve absente excluent cette lecture. Aucun accès au retour du geste courant.

Sur 128 mouvements d’alignement, 61 franchissent ces contrôles et la lecture éditoriale. Ils se répartissent entre L4 (10), L5 (23) et L6 (28). Les blancs passent de 1 à 62 pour Why. Check reste à 173 et Observed à 114. Sur les 61 gestes, 32 disposent déjà des trois champs après la conversion. Pour les 29 autres, les deux autres champs restent orange. La vérification porte sur chaque signature et chaque texte des [61 lectures](bindings-27.json), sur les empreintes des 743 champs inchangés et sur le retour à l’orange sans les preuves.

## Résultats

Le lot conserve 141 niveaux, 3 909 gestes et 11 727 champs. Les vingt autres lignes reprennent les évaluations et les mesures de [S26](https://github.com/yannick-fontan-1981/sra-playground/blob/5de9c616bddf0a4d0396ac7c27ea247a2cdaf5ae/docs/diagnostics/sic-clarity-lot-3/livraison-s26.md). Aucun nouveau panel de ces jeux. Le total S27 additionne ces mesures et le parcours ELAS requalifié.

| Jeu | Note sur 5 | Blancs S26 → S27 | Orange S26 → S27 |
| --- | ---: | ---: | ---: |
| AMZE | 4,18 | 96 → 96 | 6 → 6 |
| CAVA | 3,78 | 26 → 26 | 223 → 223 |
| CLRS | 3,70 | 156 → 156 | 96 → 96 |
| DAME | 3,74 | 59 → 59 | 136 → 136 |
| **ELAS** | 3,68 → **3,80** | 288 → **349** | 516 → **455** |
| KA59 | 3,62 | 106 → 106 | 827 → 827 |
| LF52 | 3,78 | 409 → 409 | 1 730 → 1 730 |
| LIFE | 3,60 | 77 → 77 | 340 → 340 |
| LKEY | 3,64 | 122 → 122 | 235 → 235 |
| LP85 | 3,88 | 134 → 134 | 433 → 433 |
| POLA | 4,06 | 49 → 49 | 71 → 71 |
| PRTL | 3,60 | 73 → 73 | 251 → 251 |
| SIGN | 3,86 | 338 → 338 | 475 → 475 |
| SMLP | 4,40 | 22 → 22 | 155 → 155 |
| SS01 | 4,76 | 1 260 → 1 260 | 72 → 72 |
| SS05 | 4,76 | 1 103 → 1 103 | 76 → 76 |
| STCK | 4,00 | 25 → 25 | 131 → 131 |
| SU15 | 3,62 | 108 → 108 | 258 → 258 |
| SYME | 4,60 | 195 → 195 | 39 → 39 |
| TN36 | 4,06 | 225 → 225 | 189 → 189 |
| WEAV | 4,42 | 155 → 155 | 442 → 442 |
| **Total** | | **5 026 → 5 087** | **6 701 → 6 640** |

La note éditoriale ELAS passe de **3,68 à 3,80**. Clarté 3,2 → 3,4 grâce aux deux couleurs et aux positions, fidélité 3,9 maintenue, enchaînement 2,9 → 3,2 pour le choix et la distance restante, preuves 3,4 → 3,5 pour le renvoi à la commande mesurée, couverture des repères 5,0 maintenue. Les 206 Why encore orange limitent la progression. Le score de couverture des repères n’est pas la part des champs blancs.

## Exemples

**L4 A57**

- Avant — The piece matches the example's color at row 3, column 2. The measured controls give it a route of 3 steps there. The measured response to Left predicts a move from row 3, column 5 to row 3, column 4. SIC can continue moving the selected piece. Moving the piece at row 2, column 6 toward row 4, column 3 would start with a new selection.
- Après — The example calls for green at row 3, column 2. Switching to the purple piece at row 2, column 6 would take another click. The green piece at row 3, column 5 is already selected. Based on the earlier move, Left should take it to column 4, leaving 2 steps to the target.

**L5 A100**

- Avant — The piece matches the example's color at row 5, column 3. The measured controls give it a route of 2 steps there. The measured response to Right predicts a move from row 5, column 1 to row 5, column 2. SIC can continue moving the selected piece. Moving the piece at row 2, column 8 toward row 2, column 5 would start with a new selection.
- Après — The example calls for cyan at row 5, column 3. Switching to the blue piece at row 2, column 8 would take another click. The cyan piece at row 5, column 1 is already selected. Based on the earlier move, Right should take it to column 2, leaving 1 step to the target.

**L6 A242**

- Avant — The piece matches the example's color at row 6, column 2. The measured controls give it a route of 6 steps there. The measured response to Down predicts a move from row 1, column 1 to row 2, column 1. SIC can continue moving the selected piece. Moving the piece at row 1, column 7 toward row 4, column 3 would start with a new selection.
- Après — The example calls for red at row 6, column 2. Switching to the cyan piece at row 1, column 7 would take another click. The red piece at row 1, column 1 is already selected. Based on the earlier move, Down should take it to row 2, leaving 5 steps to the target.

## Qualification

- Reçu [49008148776](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49008148776), s26-native-2, contrôlé avec `node scripts/check-sic-lot3-s27.mjs <dossier-ELAS>`. Nouveau rejeu sur 227fa415 puis sur 43ec2e4da94c22af2d9cd7240764758a6f2932af avec les mêmes 268 commandes, retours, préfixes, budgets et séries. L’empreinte est `60f1961c0557e740671c286ea1fac6f4c1ffb8f48e41cdaa71d9737fd0303782`. Le premier essai local interrompu au niveau 6 est exclu.
- [Chromium 49157876492](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49157876492), artefact 16695092620 sur 227fa415c8cd1af0795240870b73af5737347aa8. Sur 62 gestes avec le témoin orange A53, 186 champs, 127 blancs, 59 orange, 186 images et 393 liens vérifiés. Le lecteur et les admissions sont inchangés après intégration de #350. Le contrôle de Chromium porte sur le composant de production alimenté par les reçus retenus.
- 23 tests ciblés et TypeScript réussis. Le premier candidat 227fa415 a passé la continuité 49157903514 et les rejeux stricts 49157903893. Les exécutions sur 43ec2e4d après #350 ont passé 49165426050 et 49165426037. Après #352, le candidat final `c7ea3d10ccd2431a5f555f1eda10c53811029a33` a passé la [continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49169982446) et les [rejeux stricts](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49169982415). Le fichier des 62 cas Chromium régénéré sur ce dernier arbre est identique octet par octet. Les 804 champs ont été revérifiés sur le reçu natif.
- Les 28 600 signatures exactes préexistantes sont conservées. Seules 61 cases vides de Why ont été remplies. La régénération du registre historique perdait 204 variantes sur la v408, y compris sans S27. La PR #352 a actualisé les empreintes. La compilation standard sur le commit intégré restitue les 204 variantes sans différence. Les ressources Python vérifiées par empreinte proviennent de la construction S26 49113889320. Un premier essai de compilation a été interrompu par la machine. Le second `npm run build` a réussi avec une limite de mémoire Node ajustée. Aucun changement des budgets SIC.

## Livraison et contrôle ordinaire

**S27 livrée sur [ELAS v410](https://sra-playground.yannick-fontan.chatgpt.site/?game=ELAS&level=1)**. [Bilan, compteurs et vérification du site](livraison-s27.md). La [PR #348](https://github.com/yannick-fontan-1981/sra-playground/pull/348) intègre #350 et #352. Candidat `c7ea3d10ccd2431a5f555f1eda10c53811029a33`, branche `codex/sic-clarity-lot-3` synchronisée avec main à `fdb46e3cd8d0992f42abb2b601365ab14ae73001`, source Sites `0711ac80928fe06eff3397638be39e2646a197e3`, arbre commun `59880ea58a5f0f075a328c60317717496711b6c2`. Contrôles finaux [continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49169982446), [rejeux stricts](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49169982415), [Chromium ciblé](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49157876492) et reçu 49008148776 s26-native-2.

Le commit intégré a été vérifié localement et sur GitHub, puis construit sans changement suivi. La source de la version déployée et son arbre ont été comparés à GitHub. Les accès privés sont inchangés.

Partie ordinaire lancée depuis le niveau 1 en mode SIC par **Solve All**. Le site indique **WIN**, six niveaux, 2, 9, 22, 46, 82 et 107 commandes, 268 actions et aucune reprise. Dans **Current decision → Resolution summary → Full timeline**, le décompte indépendant des 804 champs des six niveaux concorde avec la table de couverture de session.

| Champ | S26 qualifié B / O | S27 qualifié B / O | v410 observée B / O | Absents |
| --- | ---: | ---: | ---: | ---: |
| Why | 1 / 267 | 62 / 206 | 62 / 206 | 0 |
| Check | 173 / 95 | 173 / 95 | 150 / 118 | 0 |
| Observed | 114 / 154 | 114 / 154 | 92 / 176 | 0 |
| Total | 288 / 516 | 349 / 455 | 304 / 500 | 0 |

Les 61 nouveaux Why apparaissent en blanc, avec 32 triplets blancs et 29 retours dont le Check et l’Observed demeurent orange. Le témoin L4 A53 est orange pour Why avec deux autres champs blancs. Le contrôle groupé des numéros, variantes signées, textes et premières destinations visibles des 61 gestes concorde avec les reçus (FNV-1a sur leurs tableaux JSON ordonnés, `f21b541a`). Les couleurs relevées sont `rgb(227, 225, 223)` et `rgb(232, 149, 56)`. Chaque geste comporte les trois images attendues. Les quatre premiers liens suivants ont été activés et la destination vérifiée à l’écran.

| Départ | Commande | Preuve atteinte |
| --- | --- | --- |
| L4 A57 | Left | L3 A31 |
| L4 A67 | Up | L3 A32 |
| L5 A100 | Right | L2 A6 |
| L6 A242 | Down | L3 A28 |

Le renvoi de L4 A58 à A57 a également été suivi. Sur A57, le plateau de décision de 64 × 64 pixels et les deux images de 19 × 4 pixels sont visibles. La ligne *Dynamic explanation quality* affiche toujours 2,1/5, note provisoire F.

### Écart restant entre les reçus et la partie

Les 23 Check sont A4, A5, A6, A8, A10, A11, A13 à A15, A17 à A19, A21 à A24 et A26 à A32. Les 22 Observed sont aux mêmes positions sauf A11. Ces champs étaient déjà qualifiés dans les reçus S26. Sur L1 à L3, la partie publiée ne montre aucun blanc. Sur L4 à L6, tous les statuts concordent. Les signatures préexistantes sont inchangées sur Git. Le mécanisme à l’origine de cet écart reste à établir. Aucun comptage en ligne de la version précédente n’autorise une comparaison directe avant/après de deux sessions. Le gain de 61 est mesuré sur les reçus à parcours identique et vérifié champ par champ dans la version livrée.

Empreintes de présence du blanc sur les 268 gestes, bit de poids fort pour A1. Ces données permettent une comparaison ultérieure sans journal volumineux.

- Why `00000000000000cf3c0000001339ce790004f8000000000004926673c3e07ce0001`
- Check `000000007ffffdfffdfdffffff7ffffafffffbff5555554aa924888410080101001`
- Observed `000000002bff6aefbefcaabd5bbdef7c6aaefdff000000000000000000000000000`

**Suite proposée**. Pour S28, traiter seulement l’écart des transferts sur supports mesurés de L2 et L3. Commencer par A4 et A6 avec A11 en négatif pour Observed. Si les différences ont plusieurs causes, isoler la cause la plus fréquente. Une restauration de visibilité ne constitue pas une nouvelle admission native.