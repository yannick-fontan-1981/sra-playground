# Candidate F — point de reprise des 109 notes

La source évaluée reste `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`. Les nouveaux textes produits après cette source ne changent pas rétroactivement ses notes. Aucun registre d'admission n'est modifié par ce paquet.

## Périmètre réellement relu

| Origine | Jeux | Opérations relues | Portée |
| --- | ---: | ---: | --- |
| Rejeux locaux F : FT09, SPOR, ESCT | 3 | 314 | Trois lectures intégrales, conservées exactement |
| Revues F récupérées et vérifiées | 9 | 43 | Échantillons déjà acquis, mêmes auteurs et empreintes |
| Premier lot supplémentaire | 20 | 49 | Échantillons explicitement nommés |
| Lot 1 | 26 | 79 | Première, dernière, raison la plus longue et récupérations |
| Lot 2 | 26 | 76 | Première, dernière, raison la plus longue, récupérations et GRIL L6 A40 |
| Lot 3 | 25 | 73 | Première, dernière, raison la plus longue et récupération SS08 |
| **Total** | **109** | **634** | **3 revues intégrales et 106 revues par échantillons** |

Les 106 revues par échantillons sont liées aux reçus GitHub Actions du run `48395000648`. Les trois revues intégrales restent liées à leurs reçus locaux propres. Le compilateur vérifie les octets de chaque reçu, son SHA, le nombre d'opérations et l'empreinte exacte des phrases relues. Les données C et E sont conservées intégralement. Le corpus réuni conserve des champs composés supplémentaires comme contexte ; seuls les 634 identifiants déclarés comptent dans le périmètre de lecture.

Ces 634 opérations comprennent **629 actions et les cinq récupérations** : SS01 L6 reset 279, SS04 L4 reset 130, SS08 L7 reset 379, SS09 L6 reset 398 et SS09 L8 reset 648. La sélection des bornes et de la phrase la plus longue sert à découvrir les défauts ; elle n'est pas un échantillonnage statistique aléatoire. Une note échantillonnée ne qualifie donc pas toute la narration de ses niveaux.

## Qualité, couverture et couleurs

Les [109 notes et leurs cinq sous-notes](candidate-f-explainability.md) utilisent toujours la moyenne à poids égaux du barème. **FT09 4,4/5, SPOR 3,8/5 et ESCT 3,3/5 sont inchangés.** La moyenne provisoire des 109 notes est **2,0/5**. Le cinquième axe décrit la présence de trois textes candidats et de preuves aux moments repérés dans tout le rejeu ; il n'étend pas le périmètre éditorial réellement relu.

Parmi les 634 opérations effectivement lues, les textes candidats comprennent **615 Why, 341 Check et 634 Observed** : il manque donc 19 Why et 293 Check composés dans cet échantillon. Ces absences ne sont pas des absences de texte affiché lorsque l'ancien texte orange est disponible. Les 634 Observed présents peuvent être insuffisants : plusieurs donnent seulement un nombre de pixels ou la progression officielle.

La couverture native globale reste celle de la campagne F : **109 jeux, 708 niveaux, 19 768 actions et cinq récupérations**. Les comptes de champs blancs, orange ou absents appartiennent à la projection séparée du registre sur les traces. Ce paquet de notes ne les recalcule pas et n'accorde aucune admission.

## Familles de défauts à corriger

1. **Attente immédiate manquante.** Une raison peut expliquer le plan tout en laissant Check absent. Cela touche notamment KA59, GIGO, HANO, ISOS, LKEY, MEMO, SNAR et WA30 dans les échantillons. La prochaine correction doit exprimer le changement que cette commande teste, avec les invariants utiles, à partir des faits capturés avant l'action.
2. **Retour physique remplacé par un nombre.** Les motifs, couleurs, positions, sélections ou jauges présents dans l'ancien résultat disparaissent au profit de pixels changés ou de la complétion officielle. SU15 A122, LKEY A119 et WA30 A613 perdent aussi une incertitude utile sur ce que le dernier retour prouve réellement.
3. **Plan complet répété à une étape préparatoire.** SS08 A335 doit expliquer d'abord une simple sélection de pièce ; TN36 A65, le réglage précis à activer. Les dépendances éloignées doivent arriver au moment où elles permettent de comprendre le geste suivant.
4. **Repère et population de comparaison perdus.** Les bandes VC33, le curseur/règle TR87, les supports HANO et le profil LKEY deviennent des régions ou pièces abstraites. Les coûts décimaux de COLM/FITE/SU15 et les totaux de route de SS05/WA30 nécessitent une traduction causale, avec séparation entre total initial et reste actuel.
5. **Producteur causal absent.** KLOT, VALV, MOTO et R11L ont deux bornes relues sans Why composé. Ces lacunes demandent de conserver les faits qui ont effectivement choisi l'action avant de pouvoir écrire une nouvelle phrase blanche.
6. **Récupération et nouveau départ.** Les cinq récupérations sont lues indépendamment. Les raisons qui donnent la limite de recherche, les lois gardées et la restauration sont utiles. Il reste à vérifier le lien exact entre le retour invalidant, la recherche bornée et le plan réellement repris, notamment SS09 L8.

Les [320 comparaisons avant/après](candidate-f-sampled-quality-review.md) publient les anciennes et nouvelles phrases anglaises de chaque champ sur les mêmes opérations. Les questions ouvertes sont conservées par jeu dans le rapport principal et les données. Les corrections ESCT postérieures à F ont leur [comparaison séparée](esct-post-f-editorial-corrections.md), qui reste une recomposition tant qu'un reçu natif de la nouvelle source ne l'a pas établie.

## Reproduction et vérifications

`scripts/compile-sic-f-sampled-reviews.mjs` assemble uniquement les identifiants et jugements écrits dans les notes des quatre lots et les neuf revues récupérées. `scripts/compile-sic-f-quality-union.mjs` réunit ensuite ces 106 revues et les trois revues intégrales à partir des entrées commitées. Il refuse une empreinte changée, une incohérence de reçu et toute modification des cinq sous-notes, limites, champs et ancrages des trois revues acquises.

Les 19 tests ciblés des notes, de la progression, des origines natives et de la sélection d'affichage ont réussi. Ils vérifient notamment la conservation de C/E, le refus des faux SHA et des réceptions modifiées, le maintien des limites de revue partielle et l'absence de confusion entre run distant et reçu local. Un test supplémentaire garantit que le dénominateur affiché pour un champ relu partiellement est bien celui des opérations lues, pas celui de tout le jeu.

Ce contrôle documentaire ne remplace pas la vérification visuelle ni la continuité de la nouvelle source. Aucun moteur ni producteur de phrases n'est modifié dans ce paquet.
