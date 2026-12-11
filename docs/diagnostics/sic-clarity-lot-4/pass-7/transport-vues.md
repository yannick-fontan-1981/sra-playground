# Ce que deux images permettent de distinguer

Lecture chronologique des comparaisons de [GRIL](../pass-6/examples/GRIL.md), [SERI](../pass-6/examples/SERI.md) et [PORT](../pass-6/examples/PORT.md) de aa6ff4d0. Les décisions après rejeu priment sur les attentes ci-dessous.

## GRIL

A37 conserve les deux cartes violettes, leurs rangs et leurs points. A47, après le décalage de deux pixels, examiner par couleur les ensembles réellement retenus. Garder les trois rouges, cinq bleues et une cyan qui correspondent à la nouvelle vue. Si un seul indice survit pour une couleur et que sa position le distingue, le nommer pour faciliter le clic suivant. L'unicité porte sur cette couleur. La scène entière peut encore permettre plusieurs arrangements. A74 conserve les fragments cyan visibles en (27, 18) et (37, 33).

## SERI

A21–24, conserver les correspondances uniques ou les remplacements de couleur. A25, lors d'un essai sans direction, séparer la région connexe principale des autres changements de la vue stabilisée. Une correspondance entre deux motifs ailleurs sur le plateau ne permet pas d'assigner le contrôle à Space. Vérifier la région de 52 pixels et les 46 autres régions. A29, préserver le remplissage de l'espace vide et les autres cartes intactes. La comparaison des clics non essayés est inchangée.

## PORT

A7 s'arrête à un passage à vérifier. A36 est issu de la recherche qui couvre les visites restantes et la sortie. Le qualificatif « shortest complete » porte sur ce plan entier dans les conditions du modèle, sans qualifier de minimal son premier segment de neuf mouvements. Conserver le coût de 25 mouvements, les quatre visites et les indices visuels de l'association.

A61–62, A80. Le reçu public [isole la première image qui diffère](../../../../src/sic/directional-return.ts) entre deux plateaux identiques. La lecture conserve ce numéro compté à partir de un, la région connexe et les autres régions changées. Cette image ne localise pas le trajet de la pièce. Le constat de position et la réfutation de l'arrivée reposent sur les deux plateaux au repos. Les changements de niveau et les reçus étrangers restent exclus.

## Vérifications locales

Trente-trois tests sur les suites de passages et vues. [Trois contre-épreuves](../../../../tests/sic-lot4-sight-pass7.test.ts) font varier la date du changement d'animation, l'appartenance du reçu, les zones affectées et la distinction spatiale entre cartes.
