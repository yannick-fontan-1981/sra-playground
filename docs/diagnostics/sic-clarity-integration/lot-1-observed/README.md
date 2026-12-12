# Observed pour les pièces qui orientent un flux

Le [lecteur expérimental](branch-return.ts) compose des propositions anglaises avec les nœuds de `reasoning-english.ts`. Il prend le choix capturé et les deux observations publiques de la commande, animation comprise. Le [test](branch-return.test.mjs) fixe l’empreinte de la [preuve native](../../sic-clarity-lot-1/native-9cd99f85/SP80-source-proof.json.gz) du [run 48573161532](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48573161532), source `9cd99f85155c81c634eeffa58b0069ca8324604b`. Il rattache chaque paire de matrices à ses références natives et vérifie le rendu avec `resolutionSentence`. Ce travail de recomposition hors moteur ne change aucun verdict.

## Ce que permettent les 110 retours

| Cas | Propositions | Fait mesuré |
| --- | ---: | --- |
| Apprentissage | 8 | La commande déplace le masque complet et conserve la sélection. |
| Déplacement | 65 | La position réelle découle de la translation du masque surligné. La comparaison avec la position prévue vient ensuite. |
| Sélection | 12 | Le surlignage change de pièce. Les deux emplacements et chaque silhouette sont contrôlés. |
| Déclenchement | 6 | Le front précède l’entrée dans chaque ouverture. Les quatre côtés utiles sont vérifiés, soit trois parois et une entrée. |
| Abstention | 19 | De A35 à A53, des barres se superposent. Le retour ne garantit plus que toutes les pièces sont restées visibles et immobiles. |

À **A82**, le premier pixel du surlignage se décale d’une case vers le bas. Le masque vertical entier et les trois autres pièces concordent. Le plan capturé comptait douze mouvements pour cette barre, y compris celui qui vient d’être confirmé. La suite provient de ce plan. Le plateau ne montre aucun lancement.

> The vertical bar moved from row 6, column 14 to its predicted position at row 7, column 14. 3 other pieces stayed in place. The plan requires 11 additional moves to reach row 9, column 5.

À **A100**, le coude sélectionné commence sur la première case occupée, ligne 15, colonne 10. Le coin supérieur gauche de son rectangle en colonne 9 est vide. Le même repère donne la colonne 8 à **A109**, ligne 12. Les positions en pixels des barres linéaires et les cases des autres modèles sont affichées en base 1.

À **A110**, les ouvertures se remplissent aux images 4, 18, 19 et 22 du retour. Le lecteur exige la couleur de la source dans toute la case d’entrée sur l’image précédente, une ouverture alors encore vide et les trois parois d’une même teinte distincte du fond et du flux. Les quatre ouvertures contiennent ensemble le flux dès l’image 22 sur 24. Le progrès officiel est vérifié séparément.

> The flow filled all 4 openings by frame 22. The game confirmed level completion.

Le premier remplissage complet des six lancements apparaît aux images 17, 19, 22, 27, 25 et 22 pour A8, A19, A29, A54, A75 et A110. Les numéros affichés commencent à 1. Les indices de preuve commencent à 0.

## Raccordement proposé

Sur `main` à `8ba33093`, conserver les producteurs de retours existants. Dans `projectResolutionReasoning` de `src/sic/resolution-reasoning.ts`, appeler le lecteur après validation du certificat de géométrie du choix et des références avant et après. Fournir les limites réelles du niveau et les images ordonnées du seul retour. Le prototype accepte des observations publiques de confiance. Le raccordement natif devra transmettre les époques natives au filtre de changement de scène et conserver chaque indice d’arrivée avec le reçu. Éviter de recalculer le plan ou de lire la commande suivante.

La variation linéaire suppose une source alignée juste après le capuchon de bord. Une source incompatible, un surlignage ambigu, une ouverture partielle ou une scène suivante ne justifient aucune confirmation. Une position effectivement mesurée différente de la prédiction peut être expliquée, mais elle interdit de reporter les mouvements restants. Les deux tests de calibration synthétiques et la variation de palette ne qualifient aucun transfert natif.

Pour intégrer une phrase, figer la nouvelle source, comparer les parcours et les budgets depuis L1, vérifier la continuité et relire chaque Observed face à l’hérité et à l’image correspondante. En attendant, les 91 formulations restent des propositions isolées. Les contrôles de reproduction se lancent depuis la racine du dépôt.

```sh
D=docs/diagnostics/sic-clarity-integration/lot-1-observed
node --test "$D/branch-return.test.mjs"
node node_modules/typescript/bin/tsc --strict --noUncheckedIndexedAccess --noEmit --allowImportingTsExtensions --target ES2022 --module esnext --moduleResolution bundler --skipLibCheck "$D/branch-return.ts"
```
