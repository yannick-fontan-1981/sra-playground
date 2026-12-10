# Lot 4 — cas à intégrer avec les autres lots

Les preuves de chaque jeu sont rattachées à sa [revue individuelle](review-index.json). Les paragraphes de la [remise précédente](common-integration-d34b1d49.md) décrivent le premier périmètre étudié. Les résultats ci-dessous le remplacent pour les actions relues. Une décision concerne un champ et une action à la fois. Un repli orange peut lui-même contenir une imprécision.

## Premier contrôle commun

1. Ouvrir [GRIL L5 A29, A32, A35 et L6 A40–43](gril/selector-40-43.md). Relier les témoins par l’identité du retour et les rôles visibles. Comparer le clic ancien en (27, 5) et le nouveau en (22, 5). Une trame sans changement du catalogue doit faire échouer la proposition Observed. Retirer le témoin doit supprimer la référence à A29. Aucun pair suivi ne peut être ajouté depuis une liste vide.
2. Ouvrir GARE L5 A39–41. Demander « train », « rail » ou « transfer arm » seulement quand le rôle est établi. Contrôler les deux projections à partir de la même origine A39. Vérifier sur [les réceptions](gare/first-reception-verification.json) que la prédiction à deux gestes et la fin prévue à quatre gestes restent distinctes. Reprendre à part les Why encore absents de A1–16.
3. Ouvrir PIPE L3 A13 puis L5 A42 et A49–51. Le test du sens doit pointer sur la rotation observée, pas sur le dernier geste. Inverser le sens du témoin et supprimer sa référence doivent invalider une admission antérieure. Comparer le couple A61→84, en conservant séparément la preuve visuelle finale.

## Contrôles complémentaires

| Jeu et gestes | Dépendance commune et test à ajouter |
|---|---|
| AS66 A91, A95, A110, A126–127 | Rapprocher la position de départ de la dernière image. À A127 le centre brut (40, 16) contient déjà l’encre 9. Même un contrôle positif ne prouve pas un nouveau déplacement. |
| CN04 A93, A153→168–170 | Préserver la case exclusive en colonne 17 et le coin en colonne 15. Remplacer le témoin ancien de rotation par un retour immédiat doit invalider Why. Vérifier séparément les 18 Check manquants. |
| CRAF A91, A94, A99 | Faire varier le stock disponible pour le prochain consommateur, puis contrôler la quantité restante et le résultat de la recette. Une synthèse en pixels seuls ne prouve aucune consommation. |
| FOGW A1–3, A92–93, A135–138 | Suivre les coins et les deux demandes séparément. La septième image de A137 annule une modification visible depuis A135. Retirer cette image et tout retour équivalent doit empêcher de décrire cette réouverture comme mesurée. |
| GABA A356–358 | Restituer combien de tuiles ont changé de couleur, puis le blocage qui force le détour. Contre-exemple avec une prise complète à la place de 1/4. |
| HANO A13–16 et A37–42 | Identifier les deux supports centraux par leur position, puis vérifier que le dépôt temporaire et le dépôt définitif ne sont pas confondus dans le retour. |
| GRIL A56–58 et HPDL A45 | Présenter ensemble les indices 9 et 10 qui deviennent tous deux « cyan ». Vérifier aussi le vert d’indice 14. Tester l’identification sans le seul nom de couleur. |
| LS19 A174–175, A204 | Conserver les deux candidats immobiles au retour de A174 et le déplacement du troisième motif. Opposer 17 commandes et une réserve de 22 avant d’affirmer qu’une recharge est indispensable. |
| MIND A9–13, A32–37 | Garder distincts le nombre de règles compatibles et le nombre de réponses distinctes. Retirer une règle qui ne produit que des doublons ne doit pas réduire ce second nombre. |
| PORT A26–27, A101–104 | Inverser une liaison observée doit produire une hypothèse jusqu’au retour qui la confirme. Les entrées sans paire ne constituent pas une preuve d’inaccessibilité. |
| S5I5 A17, A173→194–196, A214 et A218–219 | Isoler le pixel (63, 64) des barres immobiles. Conserver la source réelle du sens de rotation si elle sort de la fenêtre des neuf dernières références. Comparer angle théorique et déplacement visible du bras. |
| SC25 A71–77, A96 et A152–153 | Conserver les deux encoches et les deux coûts. Tester le changement de taille puis la réception au lieu de déduire le transfert de la fin de niveau. |
| SERI A18, A29, A54 | Comparer la phase de chaque couche, surtout la grise. Inverser deux phases doit invalider une observation trop générale. |
| SKBN A24–28 et A43–46 | Contrôler à part le personnage, la caisse et la cible. Les frontières A22, A32, A51, A69 et A90 ne montrent pas le dépôt final. Comparer avec les quatre cibles visibles à A109. Vérifier également SK48. |
| SS02 A227, A242–243, A252 | Distinguer le préfixe de 16 gestes et la poussée au 25e. Vérifier les 13 marques déjà couvertes et les 6 ouvertes, puis le premier changement effectif. |
| TICT A34, A40, A48–49, A58 | Tester le dernier critère de départage. A49 ouvre une nouvelle grille après A48. Vérifier le niveau officiel séparément et localiser les trois cellules de la diagonale à A58. |
| WA30 A81, A210–296, A379–381, A451–452, A612–613 | Faire échouer toute attribution de prise certaine à une pièce distante ou une ancienne observation. Ne pas déduire la position du porteur receveur d’une simple entrée de passage. Un tour d’attente valide n’atteste pas l’arrivée de l’autre porteur. Distinguer le témoin A610 de la validation du dernier pas. |
| ZIPP A1, A69, A83, A101 | Comparer l’arête imposée, la continuation retenue et l’état visible du lien après le geste. L’existence d’un premier chemin complet ne démontre pas l’unicité. |

Les matrices, tests détaillés par cas et rangs locaux sont accessibles depuis [les actions Playground](playground-actions.md). Les producteurs communs, le rendu, les admissions et la vérification du viewer restent à rapprocher. Les jeux concernés par une correction commune devront partir du niveau 1, avec contrôle de trace, effets, préfixes, budgets et chronologie des preuves.
