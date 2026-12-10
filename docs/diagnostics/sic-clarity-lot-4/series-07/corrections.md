# Série 07 — correction des producteurs privés

Base avant correction : `61c664cc1248b981755469f9c9808ab1b8383882`. Exécution demandée par `request.json` au SHA de ce commit.

## Périmètre

- TICT : `contrastControlsChoice` (3 décisions F) et `linePlacementRationale` (51). Nouveaux modules privés ; les anciens helpers et leurs éventuels clients sont inchangés. Grille localisée par son origine réellement mesurée, case et pixel du clic, couleurs de rôles issues du modèle, deux marques de la ligne issues de `lineThrough`.
- WA30 : `deliveryChoiceRationale`, 597 décisions F. Coût initial moins indice courant, phases approche/attachement/transport/détachement, relais localisé, position et orientation prédites, mouvement de la pièce réservée et contrôle des récepteurs. Les comparaisons de coût du plan sont annoncées au premier geste du lot uniquement.
- ZIPP : `traceCoverageChoice`, 100 décisions F. Les contraintes restent conditionnelles au graphe observé. La visite unique et l’extrémité en dernier sont le test demandé, pas une loi acquise du jeu. Chaque alternative et chaque témoin de degré sont localisés. Les voisins encore possibles restent possibles.

## Vérification déjà faite

14 tests causaux réussis ; 34 cas réels Why/Check grammaticalement valides, plus les cas synthétiques de variation de position/couleur/témoin. TypeScript ciblé réussi avec la configuration du dépôt. Les quatre appelants ne changent que leurs imports narratifs et les faits de décision transmis. Les tests et fixtures ont été ajoutés au dépôt.

## Points communs laissés ouverts

- TICT A23–26 : le geste préparé suit un contour de grille, pas une pièce ; produire/rendre le bon sujet relève du producteur commun.
- TICT : référence publique de l’action ancienne de restauration et vocabulaire d’orientation diagonale restent communs ; la ligne est décrite par ses cellules sans enrichir la grammaire.
- WA30 : le retour composé perd encore les positions/contours des pièces qui invalident le plan (A557–558/A569), et la victoire ne prouve pas à elle seule la disposition de tous les récepteurs. Le nouveau Check annonce ce qui est contrôlé ; aucune observation future n’est injectée dans Why.
- ZIPP A24 : préparation commune ; `peers=[]` ne permet pas d’inventer une invariance d’autres éléments. Le retour composé générique doit conserver le préfixe et la dernière liaison réellement observés.

## À ouvrir après rejeu

TICT L1 A1–8 ; L6 A45–58, particulièrement A48→49 et A58. WA30 L9 A548–613, particulièrement A553→558, A575→577, A586, A595→596 et A609→613. ZIPP L5 A69 et L6 A78→83→101. Les compteurs A sont globaux dans le reçu ; les niveaux doivent être démarrés en session depuis L1.

Prochaine étape : relever le SHA source et son reçu natif, comparer commandes/retours/niveaux à F puis approuver chaque champ indépendamment sur le périmètre effectivement relu.
