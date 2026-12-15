# RS-08Y · Un appui peut fermer une porte et transmettre un déplacement

[Protocole](PROTOCOLE.md) · [Résultats par niveau](resultat.json) · [Tickets et retours](passage.json) · [Retraits locaux](contrastes.json) · [Frontière L7](frontiere.json)

## SS15 depuis L1

Le banc SIC actif, avec un travailleur et un plafond de 240 actions par niveau, enregistre **le sixième crédit en 58 gestes**. Les cinq premiers niveaux conservent exactement les commandes, les tickets et les empreintes physiques de [08X](../rs08x/README.md). En cumul, 45 + 31 + 68 + 155 + 53 + 58 = 410 gestes. Aucun retour arrière, aucune défaite, aucune répétition du même couple image et commande. L6 demandait auparavant 240 actions dont 192 répétitions et restait sans crédit. Les 58 gestes comprennent huit sélections, 25 décisions et 33 continuations. Le geste 48 est reproposé après un refus de garde. La vérification du dessin du miroir utilise les positions des acteurs au départ de la série. L’image du 47 montre leur position actualisée. Substituer ces positions suffit à lever le refus. Les huit commandes suivantes sont reprises à l’identique, sans geste perdu. Le contrôle de cette marque est à corriger puis à vérifier dans le prochain parcours.

## De la marque à l’intervention

| Geste L6 | Décision et retour vérifiés |
| --- | --- |
| 1 | C08 rapproche les marques de la commande et de l’ouverture. L’état ouvert sur appui libre suggère une dépendance inverse. La sélection d’un autre acteur remplace le déplacement initial. |
| 2 et 3 | L’appui ferme la porte, le relâchement la rouvre. La même intervention révèle aussi une autre porte et déplace un miroir. Le contour apparaît sur l’eau après le relâchement. |
| 4 | Une charge est projetée sur ce contour. Le moteur observe le nouveau support. |
| 19 | Un acteur se trouve dans la porte qui se ferme. C22 propose qu’il transmette l’impulsion au miroir. Les positions des deux acteurs, du miroir et du support sont contrôlées après le geste. |
| 27 et 42 | Deux projections exploitent la nouvelle position du miroir. Le contrôle vérifie le contour avant chaque commande et la position de l’acteur à l’arrivée. |
| 58 | L’observation officielle porte le compteur à six. |

La relation inverse avec la première sortie testée est confirmée par deux changements opposés. L’autre porte visible dès le début garde un statut provisoire. Une couleur commune n’établit pas la causalité à elle seule. Le contrôle sur le miroir tolère une marque de portée de l’acteur uniquement à la distance attendue sur le fond du dessin.

## Mutualisation et parité

Le calcul [closesOnPress](../../../../src/sic/remote-phase-barrier.ts) est partagé par la reconnaissance en mouvement, trois usages du lecteur de relais et la confirmation par rétablissement. Il remplace les trois comparaisons locales équivalentes. Les quatre couples occupation et ouverture ont été vérifiés, dans les deux sens. Sur 163 lectures de porte non masquée, le calcul retrouve la relation directe. Cette parité concerne le sens de la dépendance. Les règles qui déterminent ce qui occupe une case restent distinctes.

La planification réutilise [les transitions de relais](../../../../src/sic/observed-relay-plan.ts). La propagation d’une fermeture à travers un acteur peut désormais déplacer le miroir adjacent. Les tests sans axe observé, sans transmission ou sans entraînement de l’acteur suppriment cette transition. Aucun moteur de famille entier n’a été supprimé.

## Attribution et transfert

Le retrait de C08 empêche la reconstruction initiale. Sans C13, les propositions des gestes 2, 3, 4, 27 et 42 disparaissent. Au 19, retirer C22 ou C24 empêche la proposition. Masquer le contour empêche la projection. Effacer le miroir attendu invalide le retour. L’absence de changement suspend l’essai en préservant les directions et les preuves des rôles. Ces comparaisons sont locales. Elles n’attribuent pas le crédit à une seule cohérence.

[Deux dispositions de test](../../../../tests/sic-motion-phase.test.ts) changent orientation, taille, couleurs, position et commandes. Elles éprouvent le choix de l’intervention, la confirmation après relâchement, la prédiction de projection, le refus de deux miroirs possibles et le blocage physique d’une chaîne. Le transfert à une autre famille reste à mesurer. Le nombre de calculs partagés sur les 32 principes reste à huit.

## Vérification

Partie autonome sur b0e2d612cc6e5750ea7c626bb94a62db4826c33f. Après découverte d’une collision entre commande de déplacement et projection dans une variante, la correction 7015f1621a953e197ac57acdc7bd218cbddbe425 distingue les commandes permutées. La correction a reproduit les 25 décisions du L6, y compris la reprise au 48,, en repartant de la frontière du L5 et en réconciliant les 58 gestes sur les images enregistrées. Aucune étude intermédiaire enregistrée n’est réinjectée dans cette reconstruction. Il n’y a pas eu de deuxième campagne autonome. 229 tests ciblés, typage TypeScript et continuité des 182 niveaux archivés de 28 jeux validés.

Depuis la racine sous Node 24, `node docs/diagnostics/sic-raisonnement-symbolique/rs08y/receipt.mjs` reproduit les empreintes physiques cumulées des [commandes enregistrées](actions.json) sans réinterroger le solveur. Avec les journaux locaux instrumentés par [observe.mjs](observe.mjs), lancer [contrast.mjs](contrast.mjs), [boundary.mjs](boundary.mjs) et [verify.mjs](verify.mjs) avec .sic-iv08 en argument. Le dernier appelle [passage.mjs](passage.mjs).

## RS-08Z · Réutiliser la surface créée par une projection

L7 atteint son plafond de 240 actions. 225 couples image et commande se répètent. La case 645 porte le même dessin, palette comprise, que le support créé au geste 4 du L6 en 390. Le lecteur retrouve les acteurs et la charge, mais laisse ce dessin en dehors du terrain et de l’eau. Il ne propose aucun trajet à partir de la scène initiale.

Un essai contrôlé réintroduit uniquement cette interprétation sur la première image. Les quatre premières commandes restent identiques. Au 5, la commande 4 remplace la commande 2. L’acteur se déplace de 707 à 708 et la surface de 645 à 646. Après 38 gestes contrôlés par le lecteur, les deux acteurs sont en 133 et 335, les supports en 134 et 646. Le lecteur ne propose plus de suite. Ces 38 gestes sont une reconstitution locale sans crédit.

Le prochain essai doit conserver l’effet qui a créé cette surface, vérifier sa mobilité au premier déplacement utile et expliquer l’arrêt suivant. Distinguer l’hypothèse de support de celle d’un objet indépendant ou d’un décor. Retirer la preuve antérieure, proposer des positions concurrentes et prévoir un cas où le déplacement est démenti. Viser le crédit de SS15 L7 en continu et comparer au coût des 410 gestes acquis.
