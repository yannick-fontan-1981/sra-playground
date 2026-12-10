# CONN — revue chronologique c410d7e4

Source native : `c410d7e48445083be6e8b3c3903ab8e19637667c`, run `48476486819`, artefact `16368138820`. Six niveaux, 66 actions, parcours et préfixes identiques à F ; aucune récupération. Les 198 champs ont été relus dans l'ordre. Dix paires d'images ont été inspectées : A1, A13, A29, A34, A35, A42, A44, A48, A57 et A66. Ce contrôle porte sur les tableaux de preuve du reçu, sans session de navigateur Playground.

## Note et propositions

**3,2/5** : clarté 2,5 ; fidélité 3,5 ; continuité 2,0 ; preuves 3,0 ; couverture 5,0. Les 20 moments mécaniques sont complétés par dix changements de continuation de recherche : 30/30 possèdent un triplet candidat et des faits/preuves préalables liés. La présence du triplet ne vaut pas admission.

Propositions : Why 6/66 favorables, Check 66/66 favorables, Observed 12/66 favorables. Les autres champs gardent leur texte hérité orange. Le registre commun d'admission n'est pas modifié. [La revue champ par champ](conn-field-review-c410d7e4.json) conserve chaque texte, les empreintes et les ancrages du reçu.

## Exemple à ouvrir

**L6, action locale 9, action globale 66.** Why hérité : “The drop in column 6 fills the remaining cell in a line of 4 pieces of the same color.”

Why composé : “The line of 4 pieces needs 1 piece at row 3, column 6. The yellow pieces occupy row 4, column 6, row 5, column 6, and row 6, column 6. The drop at row 3, column 6 can complete the line of 4 yellow pieces.”

Le Check situe la case d'arrivée, les quatre pièces de la ligne et le compteur officiel. La preuve de victoire conserve les quatre pièces dans l'animation. Observed reste orange : “SIC completed level 6.” perd le fait visible de l'alignement présent dans l'héritage.

## Corrections propres préparées après cette revue

- **L3, locale 10, globale 44** : « central order » ne disait pas pourquoi cette case était préférée à deux autres coups gagnants. Le composeur propre énumère les deux autres arrivées, explique la comparaison depuis le centre vers les bords et situe le coup retenu avant ces alternatives dans cet ordre. Les faits du choix restent inchangés.
- **L3, locale 8, globale 42** : la preuve de retour ne montrait que les deux nouvelles pièces. Le producteur inclut désormais les trois pièces rouges de la menace diagonale avec les deux arrivées. Un contre-exemple vérifie le cadre complet, pas seulement la présence d'une image.
- Neuf tests de famille et de contre-exemple passent ; typage ciblé des deux sources sans erreur. Ces corrections ne sont pas créditées à la note de c410 avant leur rejeu depuis L1.

## Intégration commune demandée

Les préparations A35–41, A43, A45–47, A49–56 et A58–65 citent une recherche et un score brut sans dérouler la continuation réellement comparée. Capturer le témoin de recherche achevé, son statut de borne et l'alternative ; ne pas reconstruire après coup une ligne plausible. Tester un changement de meilleure continuation et une branche coupée dont le score n'est qu'une borne.

Le producteur Observed commun doit conserver les deux arrivées (pièce jaune et réponse rouge), puis la configuration gagnante dans le même retour. Tester A35, A42, A44 et A66, ainsi qu'une animation temporaire A13. Les candidats Observed sont des alternatives exclusives ; ils ne sont jamais additionnés dans cette revue.
