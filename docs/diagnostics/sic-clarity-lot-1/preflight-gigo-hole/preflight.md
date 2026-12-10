# Préparation GIGO / HOLE — producteurs propres au lot 1

Source de départ : `42e7cd34789dd5807f255b8952930dd635c1bd3d`. Les six fichiers sont préparés ensemble ; leur SHA-256 exact figure dans `preflight.json`. Le SHA du prochain gel et le nouveau reçu natif restent à fournir. Cette note n’adopte aucune phrase et ne modifie aucune note sur 5.

## Reçus relus avant toute relance

F est la source `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run 48395000648. GIGO a terminé 6/6 niveaux en 70 actions, sans récupération ; HOLE 6/6 en 78 actions, sans récupération. Les notes F 2,1/5 de chaque jeu portent sur trois actions, et restent des notes échantillonnées.

Les comparaisons héritées et les faits F relus ici sont GIGO L1 A1, L4 A27, L6 A70 ; HOLE L1 A1, L5 A43, L6 A78. Les six anciennes paires et leurs offsets/hash natifs sont recopiés sans réinterprétation dans `preflight.json`.

## Liens perdus et correction préparée

### GIGO

A1 : l’hérité nomme la salle 22 × 13, sa descente, l’ouverture immédiate ligne 26/colonne 10, l’ouverture finale ligne 28/colonne 12 et les six commandes vers la sortie. Le composé F dit seulement que la distance passe de six à quatre pixels et que les autres déplacements sont exclus. Il perd à la fois la salle à regarder, le but source→sortie et le coût dès que `onlyShift` est vrai. Le Check composé est absent.

Le nouveau helper `nestedPassageRouteChoice` reçoit les dimensions et les boîtes réelles, le propriétaire de l’ouverture (salle sélectionnée ou salle portée), les positions courante/prédite/finale de l’ouverture, le déplacement du marqueur source et le coût de la route déjà choisie. Il conserve l’objectif terminal et le coût dans tous les cas non terminaux. Une sélection prépare un mouvement futur et ne prétend jamais déplacer les murs immédiatement. Une paroi libérée maintenant, un déplacement préparatoire de paroi et un chevauchement nécessaire à une salle ultérieure ont trois branches distinctes. Le Check porte sur le prochain retour, jamais sur l’ouverture finale encore éloignée.

La projection ne change pas la recherche, le classement, l’action, le budget ni le vérificateur des murs. Le test numérique synthétique distingue explicitement ouverture actuelle `(10,25)`, prochain retour `(10,26)` et future ouverture `(12,28)`, coordonnées pixel à base un ; ces coordonnées de test ne sont pas présentées comme un nouveau reçu GIGO.

### HOLE

A1 : le composé F dit que « the enclosed region ranks first among 3 unfilled regions ». La branche réelle choisit d’abord parmi les contours inachevés, puis réutilise une couleur active compatible ; elle ne démontre pas un premier rang parmi toutes les régions. La phrase ne permet pas d’identifier la région, l’exemple ou le sélecteur. À A78, elle perd aussi les cinq régions encore à colorier que conservait l’hérité.

Le nouveau helper `legendRecolorRegionChoice` conserve une cellule appartenant réellement à la région (pas un coin de boîte potentiellement vide), la boîte de l’exemple, celle du sélecteur, la couleur active et retenue, les comptes réellement utilisés et les preuves topologiques. Il nomme le choix d’exemple et la recoloration que prépare le clic sur le sélecteur. La priorité porte exactement sur `pending` contours, sans inventer un rang. Un contour tronqué garde le nombre d’espaces fermés visibles et signale que son contour complet reste non confirmé. Un espace intérieur hérite de cette limite sans prétendre toucher lui-même le bord du terrain.

Le Check sépare sélection/cadre/terrain inchangé et coloriage/région/autres cibles conservées. Il permet aux autres régions de même couleur cible de se colorier automatiquement ; il n’exige donc pas que toutes les autres régions soient inchangées.

## Appelants et périmètre

Les deux nouveaux helpers n’ont chacun qu’un appelant de production : `nested-passage.ts` et `legend-recolor.ts`. Les alias `sic_connect_openings_after_observed_motion` et `sic_match_visible_example` restent génériques et utilisent ces mêmes propriétaires. Dans les 109 reçus F, seule GIGO emploie `sic_nested_passage` (68 effets) et seule HOLE emploie `sic_legend_recolor` (77 effets) ; les alias n’y apparaissent pas. Aucun filtre par identifiant de jeu n’est ajouté.

Les fichiers communs `choice-spatial-rationales.ts`, `choice-visual-rationales.ts`, la grammaire, le rendu et la projection Observed ne sont pas modifiés par cette préparation.

## Validation de préparation

73 tests ciblés passent, dont 18 nouveaux et 55 existants. `npm run typecheck` et le contrôle d’espaces du diff passent. Les journaux complets sont dans `unit-tests.log` et `typecheck.log`. Les tests adverses couvrent notamment sélection sans déplacement, ouverture future non exigée maintenant, salle portée distincte, dégagement immédiat/préparatoire, route retenue sans garantie de plus court chemin, contour tronqué, priorité réelle, recoloriage automatique de même cible, désaccord entre sélection retenue et visible, et exclusion de faits d’une observation future.

## Intégration commune encore nécessaire

Observed GIGO perd l’alignement physique des murs, le site de l’ouverture, le marqueur source et la ligne continue de l’animation gagnante. Observed HOLE perd le cadre du sélecteur, la stabilité du terrain, la limite aux autres régions de même cible et la conservation de la légende en animation gagnante. Garder ces candidats orange tant qu’une projection commune ne préserve pas ces preuves. Tests communs proposés : GIGO A1/A27/A70 et HOLE A1/A43/A78, en comparant chaque résultat à son propre `reviewEvidence` et au retour exact/à la frame gagnante. Contrôler aussi les dénominations de palette déjà identifiées sur KLOT avant d’adopter les mentions de couleur HOLE.

## Prochaine action exacte

Geler ensemble les six fichiers listés dans `preflight.json`. Rejouer GIGO puis HOLE depuis le niveau 1, budgets F, comparer chaque préfixe de niveau et la trace complète, reconstruire indépendamment les certificats avec les nouveaux exports, puis lire les 70/78 actions réelles dans l’ordre. Aucun résultat préparatoire ni test synthétique ne vaut approbation éditoriale. Pour la revue Playground, commencer par GIGO L1 A1–6, L4 A27, L6 A70 et HOLE L1 A1–5, L5 A43, L6 A78 ; les ouvertures définitives seront données après le reçu du SHA gelé.
