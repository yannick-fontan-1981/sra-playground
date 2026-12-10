# SIC clarity — lot 1 — point de reprise

## Dernier résultat sauvegardé

**Série 02 vérifiée : `0ebd49b4aefc387a5780fe588c8c496f89b006fc`, [run 48468687513](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48468687513).** KLOT 6/6 et 100 actions ; GORI 6/6 et 46 actions. Les 12 préfixes et les deux traces complètes sont identiques à F, sans changement de plafonds. TypeScript et 68 tests réussis. Preuves dans `native-0ebd49b4/` ; archive vérifiée par SHA-256. REGN conserve son reçu natif inchangé sur `475de557`, sans rejeu inutile.

Les revues historiques sont sauvegardées séparément : KLOT 300 champs relus, 113 admissibles (24 Why, 89 Check), note 3,1/5 ; GORI 138 champs, 54 admissibles (28 Why, 24 Check, 2 Observed), note 3,0/5 ; REGN 396 champs, 21 admissibles (1 Why, 18 Check, 2 Observed), note 2,0/5. Ces nombres concernent uniquement le texte exact de `475de557`. Les deux catalogues actualisés sur `0ebd49b4` sont en cours ; aucune propagation automatique des admissions ou des notes. Les notes F restent intactes.

**Prochaine action immédiate :** terminer les catalogues KLOT/GORI de `0ebd49b4`, contrôler les actions dans le viewer et sauvegarder leurs verdicts exacts. La série CD82/DC22/ETAG est préparée à partir des reçus F existants ; ses changements n'ont pas encore de reçu natif.

## Première série vérifiée et source

Branche `codex/sic-clarity-lot-1`, issue de `main` `966661d1a2537918c5bb9be20f980efafdabd2ef` (PR #318). Aucun rapprochement sur main ni publication.

Première source native vérifiée : **`475de557a0086129a9bf0c3bd9283dd24c66c830`**, [run 48466663429](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48466663429). TypeScript et 66 tests réussis. Un seul worker, trois parcours consécutifs depuis L1, budgets F inchangés.

| Jeu | Niveaux | Actions | Préfixes publics identiques à F | Why composés absents |
| --- | ---: | ---: | --- | ---: |
| KLOT | 6/6 | 100 | oui, chaque niveau et parcours entier | 0 |
| GORI | 6/6 | 46 | oui, chaque niveau et parcours entier | 0 |
| REGN | 6/6 | 132 | oui, chaque niveau et parcours entier | 2 |

Les 132 anciens Why absents de KLOT/GORI disposent maintenant d'un candidat ; cela ne constitue pas une admission. Les 134 absences initiales appartiennent à F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`. Aucun nouveau score global n'est attribué.

Les reçus, faits avant commande, retours, comparaisons exactes et contrôles sont conservés sous `native-475de557/`. Les journaux complets sont dans l'artefact lié depuis `artifact-index.json`, dont le SHA-256 a été vérifié. La revue des 834 champs des trois parcours reste indépendante de la réussite des parcours.

## Série 02 : défauts trouvés dans la lecture et corrections propres

- KLOT : le candidat A1 L1 nomme l'espace libéré et la pièce qui l'utilisera, mais perd le but final de l'hérité. Le producteur rattache désormais chaque suite préparée à l'insertion du contour complet de la pièce cible dans l'ouverture, avec le nombre de mouvements restants. Faits : cible, masque, ouverture, route et positions retenus avant la commande. Exemple natif avant correction : `native-475de557/KLOT-source-proof.json.gz`, A1 ; la nouvelle phrase attend son propre rejeu.
- GORI : A5 attendait abusivement une hausse de 25 à 28 pixels ; le retour réel est 27. Le garde natif n'utilise que le signe positif. Check vérifie désormais une hausse depuis la valeur courante, tandis que Why conserve la hausse antérieure réellement mesurée. A6/A12 expliquent les deux réglages requis par la projection ; A23 conserve l'essai animé antérieur ; A1 commence par chercher la présence d'un mouvement ; A13 garde l'ambiguïté entre pièces candidates.
- REGN : les producteurs concernés sont communs ; aucune modification propre à ce jeu. A83/A84 restent sans Why candidat. Son reçu 475 est réutilisé.

Les deux producteurs et leurs tests sont sauvegardés avec la demande `priority-series-02-goal-and-gauge-check`. Le SHA à évaluer est celui du commit contenant cette demande. Ne pas lui attribuer les preuves natives de 475.

## Défauts communs à rapprocher

`common-integration-gori-regn.md` et les catalogues de revue détaillent les faits et tests proposés. La lecture a également trouvé des noms de couleurs ambigus dans KLOT (palette 6 mauve appelée gray, palette 9 bleue appelée cyan alors que la vraie cyan 10 coexiste), la perte d'une insertion partielle dans Observed, des coordonnées REGN de transfert mal converties, et l'assimilation GORI d'une absence de confirmation à une contradiction. Les champs concernés restent orange ; aucun producteur commun n'est modifié dans le lot.

## Périmètre restant et prochaine action exacte

1. Le run `48468687513` a été lu et vérifié ; ne pas relancer les mêmes sources. Conserver les preuves sous leur propre SHA.
2. Achever les catalogues exacts Why/Check/Observed pour KLOT, GORI, REGN, avec preuves avant/après et verdicts séparés ; reporter seulement le périmètre effectivement relu dans les notes.
3. Installer les preuves et catalogues dans le viewer du lot, ouvrir les actions décisives et vérifier leurs images, liens et la continuité de lecture par niveau.
4. Passer à CD82, DC22, ETAG à partir de l'inventaire et des reçus déjà relus, puis EVAS, FITE, FUIT, G50T, GIGO, HOLE, ISOS, KEYD, SB26, SP80, SS03, SS04, SWCH, THER, TU93 par petites séries. Les 54 actions historiques de l'inventaire sont des échantillons, pas une revue intégrale des 18 jeux.

## Règle d'admission

Chaque canal est comparé à l'hérité sur la même action. Il faut un texte exact plus clair, fidèle et traçable pour l'admettre. Une réussite du jeu, une forme AST similaire ou l'approbation d'un autre canal ne suffit pas. Les textes en attente ou moins précis restent orange. Les notes F restent liées à F jusqu'à une nouvelle revue explicitement bornée.
