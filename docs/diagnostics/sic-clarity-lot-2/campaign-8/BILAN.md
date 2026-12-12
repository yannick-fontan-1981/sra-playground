# SIC · Lot 2 · Campagne 8

Sur 98 gestes relus, 77 Observed passent au blanc. Quatre Why et deux Check déjà blancs ont été réduits de 1 105 à 483 mots. Les 15 champs laissés orange dans ces fenêtres ont conservé l'anglais hérité. Sur les 22 jeux, la note moyenne passe de 4,33 à 4,37/5 et la clarté de 3,79 à 3,85/5.

Départ [2646d1dd](https://github.com/yannick-fontan-1981/sra-playground/commit/2646d1ddf19afaf60765cdd6d0dfd2726b4cf54c). [Code et registre qualifiés](https://github.com/yannick-fontan-1981/sra-playground/commit/adb559af3c176092e2fef0861d8f1d1a743052b0) sur codex/sic-clarity-lot-2. Les [dix reçus](../campaign-4/sources.json) couvrent 143 niveaux et 3 888 actions, dont SS07 sur bfd83733 et les 21 autres jeux sur bdb3c184. Les changements interviennent uniquement dans l'explication et sa vérification. Les commandes, les choix capturés et les grilles proviennent des mêmes parties. Les preuves futures sont exclues du Why et du Check.

## Notes provisoires

Le [barème commun](../../sic-choice-rationale-109/explainability-rubric.md) donne le même poids à chaque axe. Le [projecteur](project.mjs) appelle [sic-explainability-rating.mjs](../../../../scripts/sic-explainability-rating.mjs) avec les [gestes relus](readings.json) et les [motifs des notes](axes.json). La couverture porte sur les candidats disponibles et traçables. Le blanc exige une décision supplémentaire. La note ne se calcule jamais à partir du blanc.

Les sept jeux C8 sont réévalués sur des fenêtres partielles. Pour les quinze autres, la note, les axes, le périmètre, l'empreinte et la version antérieure sont conservés. Les numéros exacts de chaque échantillon figurent dans le [registre des notes](quality-c8.json). La dernière colonne donne la version de revue, distincte du SHA de la partie native.

| Jeu | C7 | C8 | Δ | Clarté | Fidélité | Enchaînement | Preuves | Décisifs | Périmètre et version |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| SS07 | 4,3 | 4,4 | +0,1 | 3,9 | 4,5 | 4,3 | 4,5 | 72/72 | A347, 367–368 · C8 · adb559af |
| M0R0 | 4,2 | 4,2 | 0,0 | 3,6 | 4,1 | 3,9 | 4,4 | 86/86 | A48–58, 60–64, 66–71, 106–108 · C7 · 65b49920 |
| BP35 | 4,3 | 4,4 | +0,1 | 3,9 | 4,4 | 4,2 | 4,6 | 85/85 | A3–4, 7, 13, 37–38, 42, 61–62 · C8 · adb559af |
| RE86 | 4,7 | 4,7 | 0,0 | 4,2 | 4,8 | 4,7 | 4,9 | 74/74 | A1–9, 27–33, 35–36, 64, 74–77, 79–80, 82–83, 85, 104, 120, 135–138, 140–141, 187–197, 215, 356 · C8 · adb559af |
| SK48 | 4,4 | 4,5 | +0,1 | 4,0 | 4,6 | 4,3 | 4,5 | 173/173 | A52, 212, 286, 293, 301 · C8 · adb559af |
| CGWL | 4,4 | 4,5 | +0,1 | 4,2 | 4,4 | 4,5 | 4,5 | 52/52 | A76–77, 93–94 · C8 · adb559af |
| AR25 | 4,6 | 4,6 | 0,0 | 3,8 | 4,8 | 4,5 | 4,7 | 40/40 | 7 gestes · C5 · 0681ed52 |
| DNOI | 4,3 | 4,3 | 0,0 | 3,6 | 4,5 | 4,0 | 4,2 | 24/24 | 7 gestes · C5 · 0681ed52 |
| SNAR | 4,6 | 4,6 | 0,0 | 3,8 | 4,8 | 4,7 | 4,8 | 62/62 | 12 gestes · C5 · 0681ed52 |
| COMB | 4,2 | 4,2 | 0,0 | 3,6 | 4,3 | 4,0 | 3,9 | 34/34 | 8 gestes · C5 · 0681ed52 |
| CWSE | 4,1 | 4,3 | +0,2 | 3,8 | 4,2 | 4,1 | 4,2 | 77/77 | A113–114 · C8 · adb559af |
| CATL | 4,4 | 4,4 | 0,0 | 3,6 | 4,5 | 4,3 | 4,5 | 25/25 | 5 gestes · C5 · 0681ed52 |
| UPST | 4,0 | 4,0 | 0,0 | 3,5 | 4,1 | 3,6 | 3,7 | 29/29 | 16 gestes · C5 · 0681ed52 |
| CATR | 4,1 | 4,1 | 0,0 | 3,7 | 4,0 | 3,7 | 4,0 | 37/37 | A68–70, 109 · C6 · aef7f570 |
| COLM | 4,2 | 4,4 | +0,2 | 4,1 | 4,3 | 4,1 | 4,3 | 36/36 | A11–12, 18, 22–23, 28–29, 32–33, 35, 43, 61–62, 65–66, 74–75, 78–79, 82–83, 86, 94, 97, 101–102 · C8 · adb559af |
| SELE | 4,2 | 4,2 | 0,0 | 4,0 | 4,0 | 4,0 | 4,0 | 35/35 | 8 gestes · C5 · 0681ed52 |
| CONN | 4,1 | 4,1 | 0,0 | 4,0 | 4,0 | 3,5 | 4,0 | 20/20 | 8 gestes · C5 · 0681ed52 |
| RECR | 4,2 | 4,2 | 0,0 | 3,9 | 4,1 | 3,9 | 4,1 | 37/37 | A26, 95 · C7 · 65b49920 |
| MEMO | 4,5 | 4,5 | 0,0 | 4,0 | 4,5 | 4,5 | 4,5 | 23/23 | 5 gestes · C5 · 0681ed52 |
| LOGI | 4,4 | 4,4 | 0,0 | 3,9 | 4,5 | 4,3 | 4,5 | 20/20 | A8–30 · C6 · aef7f570 |
| SEQN | 4,6 | 4,6 | 0,0 | 4,0 | 4,5 | 5,0 | 4,5 | 23/23 | 6 gestes · C5 · 0681ed52 |
| R11L | 4,5 | 4,5 | 0,0 | 3,5 | 4,5 | 5,0 | 4,5 | 56/56 | 7 gestes · C5 · 0681ed52 |

## Quatre changements de lecture

1. [RE86](highlight.md). A1 montre le point blanc et 52 pixels bleus compatibles avec une même translation. Quatre autres points bleus restent fixes. La pièce active reste une hypothèse. Le lien avec la première mesure réutilisée à A6 devient lisible. La note arrondie reste à 4,7. L'explication de la sélection des essais reste dense.
2. [CGWL](cgwl.md). A93 retrouve l'entrée du niveau à la 22ᵉ image. La paire vert et gris clair reste une hypothèse de risque. Le choix Up à A94 permet de relire la précaution introduite dans la nouvelle route.
3. [SS07, BP35 et SK48](motion.md). À SK48 A52, le bleu arrive au bon endroit mais l'orange occupe la case d'appui indispensable. Cette rupture précise justifie l'abandon. Le Why hérité reste plus informatif. Les autres lecteurs séparent ouverture et maintien d'un accès, déplacement final et animation transitoire.
4. [Simplification](short.md). Le Check de SK48 A286 passe de 141 à 76 mots et sépare les quatre positions à vérifier de l'ordre de trois pièces. Les deux Why de CWSE et les 26 observations de COLM ont été contrôlés sur leurs propres actions.

## Migration

- Why, 3 373 blancs et 515 orange, quatre reformulations. Check, 3 719 blancs et 169 orange, deux reformulations.
- Observed, 2 929 blancs et 959 orange en C7, 3 006 et 882 en C8. Les 77 admissions se répartissent entre RE86 (37), COLM (26), BP35 (9), SS07 (2), CGWL (2) et SK48 (1).
- Sur 11 664 champs, 10 021 blancs et 1 643 orange deviennent 10 098 blancs et 1 566 orange. La migration passe de 85,91 % à 86,57 %. Les triplets blancs passent de 2 523 à 2 598. Les 1 120 moments décisifs conservent trois candidats.
- [83 décisions signées](verdicts.json). 10 015 anciens blancs identiques, six nouvelles formulations relues et aucun renouvellement à texte identique. Aucun retrait parmi les 10 021 admissions antérieures. Les 127 avis C6, les 101 avis C7, les douze Why SPOR et les 11 336 signatures des autres lots sont conservés. Les [contrôles d'intégration](INTEGRATION.md) précisent le cas des 219 Check SS07.

## Contrôles

[Qualification et empreintes](checks/qualification.json) · [Comparaison du rendu C7 et C8](checks/dom.json) · [Vérification interlots](checks/overlap.json) · [Synchronisation](checks/post-main.json).

Les deux contrôles historiques intermédiaires ont détecté une régénération de l'index des sources à la construction. Le commit adb559af a actualisé ses empreintes. Le registre de textes et de gardes du navigateur est identique. Les contrôles ci-dessous portent sur le code corrigé.

- [Campagne et Playground](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705774523). 547 tests réussis, sans échec ni omission. Continuité vérifiée sur 27 jeux, 175 niveaux et 8 551 commandes. Les contrôles locaux concordent avec les résultats GitHub. TypeScript et construction réussis.
- [Conservation historique](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705774536). 14 tests réussis et construction ordinaire du Playground. [Reçu 16483842744](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705774536/artifacts/16483842744). Les quatre catalogues retrouvent leur empreinte initiale après inversion.
- [Chromium, artefact 16485065492](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705774523/artifacts/16485065492). Les 11 664 champs ont été comparés au rendu C7, avec 11 656 images, 544 liens, 726 sauts et 62 captures. La partie de contrôle R11L depuis le niveau 1 se termine en 97 gestes sur six niveaux. Les [témoins interlots 16482903335](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705774523/artifacts/16482903335) couvrent 33 champs, 33 images et 73 liens. Aucune régression détectée dans ce périmètre.
- Aucun changement du choix natif ou de la simulation. Les dix archives sont réutilisées, sans nouvelle campagne de résolution des 22 jeux. L'essai R11L est distinct des projections.
- Main `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`. Avant et après synchronisation `adb559af3c176092e2fef0861d8f1d1a743052b0`. La comparaison distante confirme zéro commit de retard. La clôture suivante est documentaire. Aucun envoi vers main et aucune publication du site.

## Suite

Sur la capture Chromium SS07 A367, le texte signale l’ouverture en ligne 16, colonne 13. Le zoom de comparaison montre les pièces et la commande au sol mais laisse le passage concerné hors cadre. La mesure est traçable dans le reçu. Le prochain contrôle visuel devrait aussi rapprocher les deux états du passage. Cette limite illustre pourquoi la conformité des images ne garantit pas leur utilité pour le lecteur.

Les 882 Observed représentent encore 56,3 % des champs orange. RE86 à lui seul en compte 257. Reprendre L1 A8, avec A5 comme témoin et A20 comme comparaison. La [mesure préparatoire](checks/selector.json) localise le troisième pixel de A8 en (60, 64), couleur 15 puis 1. Son rôle reste ouvert. Ne pas généraliser un masque de dernière ligne. Le [script](checks/selector.py) lit le reçu natif et ne signe rien.

Autres priorités, CWSE L5 A113–114 pour les pertes et gains simultanés, BP35 L1 A5–6 pour l'ouverture et l'animation, SK48 L4 A93–94 pour le rapport entre la marque et les régions modifiées. Préserver les refus quand une preuve publique est insuffisante.
