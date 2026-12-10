# MOTO — reçu vérifié et revue du SHA b458cf9

Branche : `codex/sic-clarity-lot-5`. Source native : `b458cf9af5346b6952867536f338bfaabe653128`. Run : [48468839997](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48468839997). Cette revue précède la microcorrection qui remplace « Move it » par le nom de la pièce sélectionnée.

## Résultat vérifié

Le rejeu commence au niveau 1 et termine **6 niveaux en 57 actions**, réparties **6, 7, 9, 11, 11, 13**, avec le même parcours et les mêmes effets publics que F. Le rapport `priority.jsonl.comparison.json` confirme le SHA propre, les budgets, les préfixes de niveau et l’audit complet. Il ne reste aucune raison absente, aucun choix invalide et aucune preuve future, étrangère ou introuvable dans le reçu MOTO. Le coordinateur a vérifié les 27 tests prioritaires et TypeScript sur ce SHA.

Les **57 actions et leurs 171 champs** ont été relus chronologiquement. Les textes hérités sont identiques au reçu aaba4cd8 ; les nouveaux textes sont comparés sur les mêmes gestes. Les 57 lignes JSONL sont intègres : offset, taille et SHA-256 vérifiés. Le JSON de revue conserve aussi les faits, les empreintes de texte, les candidats alternatifs de résultat et le verdict indépendant de chaque champ.

## Note limitée au composé réellement courant

**3,7/5, provisoire**, sur les 57 actions et 171 champs de ce SHA. La note suit le barème existant à cinq axes :

| Axe | Note /5 | Justification |
| --- | ---: | --- |
| Clarté | 3 | Objets, couleurs, coordonnées et ordre du trajet sont explicites ; 25 « Move it » et 16 listes longues restent à améliorer. |
| Fidélité | 3,5 | Hypothèse géométrique et conditions de réutilisation sont fidèles aux faits préalables ; le résultat courant omet encore la réponse physique précise. |
| Enchaînement | 3 | Préparer avant de lancer, suivre le virage précédent et réutiliser le lancement sont intelligibles ; Observed courant ne ferme pas encore le test. |
| Preuves | 4 | Marques et positions du poteau sont désormais cadrées ; l’entrée conserve son image. Douze preuves ont été vues directement, les propriétés des 57 ont été vérifiées. |
| Couverture décisive | 5 | `selectDecisiveMoments` repère 45 moments, 45 ont triplet composé, faits source et preuve préalable ; 43 variantes observées sur 57 actions. |

Calcul : `(3 + 3,5 + 3 + 4 + 5) / 5 = 3,7`.

Le résultat **proposé** par `composeTurnPostReturn` est relu séparément et ne rapporte aucun point à cette note : il attend le branchement commun. L’héritage n’est pas noté. La note F **0,4/5**, portant seulement sur A1/A57, et la revue intermédiaire aaba4cd8 restent historiques. La couverture mécanique 45/45 n’est pas une admission en blanc.

## Verdicts par champ

| Champ | Texte candidat satisfaisant | Orange à conserver |
| --- | ---: | ---: |
| Why composé | 32 | 25 |
| Check composé | 41 | 16 |
| Observed composé courant | 0 | 57 |
| Observed local proposé, non intégré | 41 | 16 |

À chacun des 25 placements, la fin « Move it » suit plusieurs sujets possibles : poteau sélectionné, pièce blanche et virages. Le premier sujet reste récupérable, mais le novice doit résoudre le pronom. La correction suivante nomme directement la pièce sélectionnée avec sa couleur ; elle doit être jugée sur le prochain SHA. Les 16 listes longues de pièces immobiles (niveaux 4–6) restent fidèles mais moins lisibles que la formule héritée ; une forme de groupe est à prévoir dans la grammaire commune.

## Avant / après avec preuve

**L2 action globale 7, geste local 1.** Avant, le texte décrivait seulement un quart de tour vers le haut et demandait de sélectionner l’orange. Il fallait deviner pourquoi un départ vers la gauche conduisait à ce virage, et pourquoi le lancement n’était pas testé à nouveau.

Le Why vérifié commence par : “The successful launch at level 1 tested the same shape and the same spacing of the grid. SIC can prepare the planned turns without a new test of the launch.” Il précise ensuite : “SIC prepares all 3 placements before the launch.” et “This turn follows the turn at pixel (51, 43) along the planned route.”

Faits : `reusedLaunch.completed=1`, `pitch=4`, silhouette compatible ; `proof.route` contient le rouge en premier puis l’orange. La référence de réutilisation est le retour acquis de la victoire précédente, qui contient le nouveau compteur et le plateau du niveau 2. Le placement préparé maintenant n’est donc pas présenté comme le premier virage rencontré.

**L1 actions globales 2–3, gestes locaux 2–3.** Le crop précédent représentait la pièce blanche immobile. Les nouvelles preuves montrent maintenant les quatre marques autour du poteau orange, puis sa position source et sa destination. Le Check de A3 porte bien sur l’orange à pixel (23,43), avec le rouge préservé. Le résultat local proposé dit qu’un placement reste à effectuer ; Observed courant dit toujours “26 pixels changed.” et reste orange.

**L6 action globale 57, geste local 13.** Observed courant : “SIC completed level 6.” Le résultat local proposé conserve l’effet physique : “The white moving piece entered the opening at pixel (3, 23) with the leftward heading at frame 48. SIC completed level 6.” La preuve d’animation montre l’entrée à gauche ; le compteur officiel est distinct. Ce résultat n’est pas encore branché dans le composeur commun.

Les coordonnées affichées sont en base 1 ; les commandes et faits natifs restent en base 0.

## Preuves visuellement relues

- A1 : crop 9×5 contenant le départ et la même silhouette à l’image 2.
- A2, A7, A14, A23, A34, A45, A55 : crop 7×7 sur les marques du poteau sélectionné.
- A9 : trois marques visibles avec une occlusion ; le texte respecte cette mesure.
- A3 et A56 : source et destination du poteau, sans utiliser le véhicule immobile comme preuve du placement.
- A57 : entrée dans l’ouverture, image 48, crop 53×22 conservé.

## Prochaine action exacte

Rejouer les trois priorités sur le prochain SHA contenant les microcorrections coordonnées. Pour MOTO, comparer à nouveau les 57 actions depuis L1 et relire les **25 Why de placement** modifiés. Ouvrir en premier **L1 A3**, **L2 A7/A9**, **L3 A14**, **L6 A45/A56/A57** (numéros globaux). En numéros locaux : L1 geste 3 ; L2 gestes 1/3 ; L3 geste 1 ; L6 gestes 1/12/13.

Pour l’intégration commune : brancher le retour typé après vérification des mêmes références avant/après ; garder Observed hérité tant que cette qualification manque ; proposer une forme concise pour les autres poteaux immobiles. Aucune modification de main, de site ou du renderer commun n’est incluse ici.

Fichiers associés : `moto-b458cf9-field-review.json` (171 verdicts et ancres) et `moto-b458cf9-quality-rating.json` (note, portée, raisons et empreinte de la couverture).
