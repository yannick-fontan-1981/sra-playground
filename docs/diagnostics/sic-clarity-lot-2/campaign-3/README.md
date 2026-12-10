# Troisième campagne du lot 2

La comparaison part de [b185feea](https://github.com/yannick-fontan-1981/sra-playground/commit/b185feeaf07d492c7539d72925ad7ee4cadd7402). Les 22 jeux, 143 niveaux et 3 888 actions comptaient 6 059 champs blancs. Les 385 avis signés de la deuxième campagne concordent tous avec le registre, dont les deux remplacements de texte blanc. Le [point de départ](baseline.json) fige les notes et les compteurs par jeu.

## Comment lire les preuves

1. [Inspection](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48630823520) des actions chronologiques de la campagne précédente. Les archives et leurs SHA-256 sont ceux de [validated.json](../campaign-2/validated.json). Les commandes, observations et variantes complètes sont conservées dans les artefacts.
2. [Premier essai de la nouvelle grammaire](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48630514247) et [essai des centres](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48631461716). La [comparaison](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48632720121) retrouve les 16 décomptes exacts de CATL et les sept champs manquants de R11L. Les nouvelles formulations de R11L ont ensuite été raccourcies.
3. Les [rejeux ciblés](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982) et les [compléments](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48635823014) vérifient séparément les tests unitaires et les exécutions natives. Les seuls candidats admissibles sont ceux qui ont ensuite été relus et rattachés au registre. Un échec d'une étape reste attaché au run.
4. Le [comparateur](compare.mjs) vérifie le nombre de niveaux, le préfixe après chaque niveau, les limites natives, les commandes, les images avant et après, toutes les trames publiques et les états officiels. Il recalcule les empreintes des couples d’images. Le compteur de la campagne 2 nommé `commandsAndPublicBoards` utilisait `publicPair` sans l’initialiser. Les empreintes individuelles des images étaient contrôlées séparément. La nouvelle empreinte de ce compteur inclut bien les retours.
5. Chaque avis porte sur un jeu, une action, un champ et une empreinte exacte. Le comparateur exige l'identité du certificat et de la phrase, de l’hérité et, pour Observed, du retour. Il refuse toute perte et toute substitution. Les textes identiques dont seul le certificat a changé sont consignés séparément.

## Limites des expériences

L’essai SS07 [016f438e](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48631581774) a révélé des propriétés facultatives incompatibles avec le registre natif après sept actions. La normalisation JSON avant capture et les contre-épreuves structurelles répondent à cet échec. Les tentatives [f1557870](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48632182270), [ec2828e9](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48632720006) et [027c7138](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633773918) ont révélé des erreurs TypeScript ou des attentes historiques à revoir. Elles ne servent pas à signer les phrases.

Les numéros d’action, codes de jeux et listes d’avis ne sont utilisés qu'en diagnostic ou à l’admission exacte. La décision reste fondée sur la situation. Le travail de la branche ne publie aucune version du site.

## Où trouver les conclusions

* Les [22 lectures avec exemples](lecture.md) comparent les trois formulations sur la même action. Les [avis individuels](reviews/README.md) relient le texte retenu à la décision, à ses faits et à sa preuve. Les [sources natives](sources.json) distinguent chaque archive et son SHA-256.
* Le [registre de décisions](admissions.json) énumère 2 381 avis, dont 19 améliorations de phrases déjà blanches. Le [registre actif](../../../../src/sic/exact-field-reviews.json) est signé au commit [8e8e62bf](https://github.com/yannick-fontan-1981/sra-playground/commit/8e8e62bfe27d3a11ce58c4e096d0c4fb77dd167c). Les [contre-épreuves](common-integration/README.md) accompagnent les changements de producteurs.
* Les [essais de la source 01422dd5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982) ont produit des reçus valides malgré l’échec indépendant d’une assertion sur un article anglais. La série des positions demandait en plus la création du répertoire de comparaison des archives. Les [contrôles relancés](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637482168) corrigent ce test et les deux types manquants dans 4a5c8a13. Les reçus antérieurs sont réutilisés lorsque le producteur et le texte restent applicables. Les seules sources retenues par jeu figurent dans le manifeste.
* Le [premier contrôle du registre](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48641037127) a vérifié la continuité et 357 tests. Il a interrompu la comparaison à R11L en comptant 16 renouvellements contre 11 attendus. Les cinq autres correspondent aux Why reformulés. La correction [57b7b375](https://github.com/yannick-fontan-1981/sra-playground/commit/57b7b37592af1420e410124c5635846d64b84d81) vérifie séparément les deux compteurs sans toucher au registre.

## Vérification du registre et des parcours

Le [contrôle sur 57b7b375](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48641716430) a retrouvé les 2 381 avis et les 168 renouvellements sans changement de texte. Après les 22 comparaisons, une assertion comparait les emplacements libres d'un tableau JavaScript à des valeurs JSON `null`. Le [contrôle sur 7576efdb](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48642399265) compare les deux fichiers sérialisés octet par octet. L’étape de vérification du registre est verte. La correction concerne uniquement l’outil de vérification.

Les [temps et reçus](native-timing.json) distinguent les 22 parties retenues du temps total des douze groupes qui les ont produites. Les comparaisons retrouvent les 143 préfixes et leurs plafonds. Les traces incluent 264 séries de plusieurs gestes, totalisant 1 737 commandes, et aucune récupération. Les comparaisons portent également sur les images publiques de départ et d’arrivée, les trames, les palettes et les animations.

Le [reliquat par critère](remaining.json) couvre 3 243 champs et permet une lecture suivie par action lors de la campagne suivante. Par exemple, dans SS07, le critère `actors.follow_required_route` concentre 337 Why à reprendre. Le nombre d’emplacements donne un ordre de grandeur du travail. La priorité de lecture dépend aussi de la difficulté du moment.

## Résultats vérifiés

Le [contrôle complet du lot](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48642399265) a réussi. Consulter le [bilan](../BILAN.md), le [rendu](../PLAYGROUND.md), les [notes et compteurs](review-index.json), les [empreintes et délais](account.json), le [rapport du navigateur](browser.json) et les [preuves du contrôle](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48642399265/artifacts/16453634552).
