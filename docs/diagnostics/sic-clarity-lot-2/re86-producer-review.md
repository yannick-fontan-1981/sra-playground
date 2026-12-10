# RE86 — producteurs propres, avant rejeu

## Source et périmètre

Base de code : `966661d1a2537918c5bb9be20f980efafdabd2ef`, signatures revérifiées sur `98fad8daecf669d72878416491c0d373c90f23a1`. Les deux fichiers modifiés ont les mêmes blobs aux deux SHA : `marker-coverage.ts` `29fc11aeacbf3b370f37a4e6c6daf01398f2cbea`, `marker-stop-planning.ts` `bd4ebfa2e45a3aec180a7cedaba3275cb0b0599b`.

Reçus et notes F relus avant préparation : source `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, 8 niveaux, 561 actions, préfixes `[26,47,61,52,76,46,98,155]`. Les cinq contre-exemples conservés sont A1, A4, A407, A489 et A561. La présente note prépare une correction ; elle ne constitue pas la revue chronologique des 561 actions du prochain rejeu. La note historique 1,8/5 n'est pas actualisée.

Le nouveau composeur est raccordé uniquement au producteur `sic_verify_marker_placement`. `projectMarkerStep`, utilisé par les projections de secours, garde son composeur partagé. Aucun tri de commandes, choix de cible, apprentissage, garde de parcours, rendu, grammaire ou registre d'admission n'est modifié.

## Lacunes et correction

Le novice devait retrouver seul la pièce dont parlait le texte, puis distinguer trois horizons : le retour de la commande présente, le prochain contact et la couleur ou forme de la pose finale. Les nouvelles phrases utilisent exclusivement les scènes et les projections déjà consommées par le producteur.

| Action F | Avant composé | Candidat et preuve utilisée |
| --- | --- | --- |
| A1, niveau 1 | « The highlighted pixel may mark the controlled piece… » ; `Check` absent. | Le pixel est nommé et situé : `cursor=[36,45]` devient `pixel (37,46)`. `highlightInk` provient de `model.focus_color`, sans couleur codée en dur. `Check` demande de comparer le repère et les pièces adjacentes, sans annoncer un déplacement encore inconnu. |
| A4, niveau 1 | « The selected piece requires measurement… » ; `Check` absent. | La pièce est repérée à `pixel (34,46)`. Right reste un essai parmi les deux commandes non mesurées ; la phrase ne lui attribue pas encore le déplacement découvert après cette action. |
| A407, niveau 8 | Contact dans 4 mouvements ; classement par longueur parmi 4 « routes ». | Le premier déplacement Left est situé de `(52,49)` à `(49,49)` en coordonnées affichées. Le contact de forme dans 4 mouvements et la couleur magenta dans 24 restent futurs. Le coût joint de l'affectation est 154 mouvements, le meilleur concurrent conservé 157. `routeStarts` contient quatre commandes initiales admissibles, pas quatre coûts de routes terminées ; le candidat décrit ce fait. |
| A489, niveau 8 | Vert→cyan et besoin final jaune, sans `Check` composé. | Vert→cyan maintenant ; contact de forme dans 6 mouvements ; jaune dans 20 ; 73 mouvements dans la route restante qui commence avec Up. `Check` vise le centre `(55,25)`, la couleur cyan, les dimensions projetées et les autres pièces immobiles. |
| A561, niveau 8 | Un mouvement pour couvrir quatre marques ; `Check` absent. | Left commence l'unique mouvement restant. `Check` vérifie l'outline jaune, largeur 7 et hauteur 19 pixels, les quatre marques affichées `(10,40)`, `(16,40)`, `(10,58)`, `(16,58)` et l'autre pièce conservée. |

Les changements de sélection nomment aussi le destinataire exact ; un destinataire déjà ajusté reste une étape du cycle et n'est pas présenté comme une pose inachevée. Une forme faite de deux lignes conserve leurs projections distinctes : un déplacement horizontal n'impose pas une translation fictive de la ligne verticale.

Les phrases d'approche qui nomment un contact futur utilisent son `expected.pieces[active]`, pas une région de couleur devinée. Le composeur ne prétend donc pas identifier une source de couleur lorsqu'une superposition pourrait rendre cette source ambiguë.

## Validation séparée et intégration commune

`Why` : les cinq cas F sont comparés au texte composé et au texte hérité de la même action dans `re86-producer-examples.json`. Ils montrent la provenance des nombres, des identités, de l'ordre d'exploration et des coordonnées. Ce sont des candidats de producteur, pas des certificats de nouvelle exécution.

`Check` : les branches acquisition, calibration, sélection, déplacement, couleur, forme et pose finale ont un résultat indépendant. Les tests refusent la couleur finale dans le contrôle du retour intermédiaire et vérifient les lignes séparées d'une croix.

`Observed` : inchangé. Les alternatives génériques perdent encore le changement physique de couleur, la conservation des autres pièces ou le dernier alignement visible dans l'animation. Il faut conserver l'hérité orange lorsque ces détails ne sont pas représentés. Proposition commune : sur A489, composer le retour vert→cyan à `(54,24)` source et la conservation de l'autre outline ; sur A561, utiliser la preuve d'animation de couverture colorée acquise, sans déduire cette couverture du seul passage de niveau. `resultClauses` fournit des alternatives : aucun grief de duplication du rendu n'est formulé.

Aucune admission blanche nouvelle n'est enregistrée. La lecture native ordonnée et les preuves décisives du futur SHA détermineront les verdicts séparés.

## Tests et reprise

Commande ciblée : `node --test tests/sic-marker-placement-clarity.test.ts tests/sic-marker-layers.test.ts` : **15/15**, dont neuf nouveaux contre-exemples et six tests existants. Le test de producteur appelle le chemin natif sur la même scène de contact à un mouvement, conserve `ACTION4`, capture le `Check`, puis vérifie la sérialisation de l'état. Le typecheck ciblé strict des trois sources passe avec Node/TypeScript installés. Un premier second lancement de typecheck a été tué par le système (137) ; le lancement final séquentiel avec plafond mémoire 768 Mo réussit. Journaux de travail : `/tmp/sic-re86-review/tests.log`, `/tmp/sic-re86-review/typecheck-final.log`.

Prochaine action exacte : figer les blobs avec le SHA de série, rejouer RE86 depuis le niveau 1, comparer les huit préfixes et la trace F ; lire ensuite chronologiquement les 561 triplets natifs avec une revue des preuves des actions A1, A4, A407, A489 et A561, et des nouveaux changements de critère. Ouvrir ces actions dans Playground sur ce SHA ; ne pas utiliser la présente projection de tests comme un reçu de parcours.
