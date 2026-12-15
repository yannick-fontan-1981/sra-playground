# RS-11F · Reconnaître une prise et choisir quand l’éprouver

Le 15 décembre 2026, le [moteur figé](https://github.com/yannick-fontan-1981/sra-playground/commit/2637e71bb3906362927d62fb2a8ec7b486dd465f) obtient le premier crédit de HDL3 en 29 commandes depuis le départ. La [partie native](HDL3.json) comporte 14 plans. Les 6 séries de plusieurs commandes ont des longueurs de 5, 2, 5, 4, 2 et 3. [Observations](HDL3.observations.gz) · [Contrôle des 29 tickets](verify.mjs) · [Résultat](verify.json).

La [partie précédente](before.json) avait épuisé le budget de 80 commandes du banc. Sur les [80 images vérifiées](before.observations.gz), 51 commandes laissaient le plateau inchangé, dont 33 clics et six essais d’Espace à vide. Aucun emboîtement. Le lecteur trouvait deux corps pour trois cibles et aucune prise. Après quatre commandes, une translation supplémentaire suffisait pour obtenir un contact. La solution manuelle en 29 commandes sert de comparaison. Elle ne fournit ni trajet ni information au moteur.

## Des relations visibles à la décision

Le [lecteur de contours](../../../../src/sic/contour-geometry.ts) compare les extensions et les creux sur des faces opposées. Une empreinte peut laisser du jeu. Le calcul des collisions examine les translations intermédiaires. Le [planificateur](../../../../src/sic/contour-motion.ts) cherche un placement atteignable en conservant les acquis. Il garde les expériences de contact et d’activation quand il manque une suite. Aucun accès au code du jeu, au niveau, au nom des profils ou à leur couleur absolue.

| Geste | Question | Retour qui autorise la suite |
| --- | --- | --- |
| 1 et 2 | Les deux contours peuvent-ils s’emboîter ? | Une marque commune apparaît à la jonction. La simple proximité ne suffit pas. |
| 3 et 4 | La contrainte entraîne-t-elle aussi la charge ? | Les deux objets se déplacent ensemble. Une première cible est occupée. |
| 10 et 23 | Que produit l’action disponible sur une nouvelle surface quand il manque un profil compatible ? | La forme du porteur change. L’empreinte du décor est retirée avant de relire le contour. |
| 13 et 26 | Un profil différent peut-il jouer le même rôle ? | La nouvelle jonction est visible avant chaque déplacement de charge. |
| 14 à 18 et 27 à 29 | Peut-on réutiliser le déplacement appris ? | La même contrainte autorise deux séries contrôlées. Le dernier retour est le crédit officiel. |

[Inner Voice](../../../../src/sic/inner-voice-fit.ts) oppose un effet à l’indépendance des éléments. La preuve généralisée utilise l’alignement, la jonction observée et la contrainte dans la direction envisagée. Elle est apprise après le premier transport. Chaque geste d’une série exige une jonction encore visible et le déplacement prévu. La dernière commande se clôt sur le signal officiel. La mémoire des activations infructueuses est limitée au motif de surface dans cet épisode.

## Attribution

Le [retrait expérimental](impact.mjs) masque une opération pendant une décision, puis pendant tout le préfixe. Les [mesures](impact.json) comparent la proposition de ce lecteur à l’enregistrement. Un arrêt du lecteur laisse ouverte la possibilité qu’une autre stratégie produise une action. Le test ne donne pas le score d’une campagne sans cette opération.

| Retrait durable | Première différence |
| --- | --- |
| C01 | Le premier déplacement part vers le bas au lieu de la droite. |
| C13, C24 ou P24 | L’essai de jonction au geste 2 ne passe plus la comparaison des hypothèses. |
| C11 ou P26 | Le retour du geste 2 n’est plus validé. La poussée du geste 3 disparaît. |
| C22 | La transmission du geste 3 n’est plus proposée. |
| C27 | Le plan après le premier placement disparaît au geste 5. |
| C09 | L’essai d’Espace disparaît au geste 10. |
| Transfert EBG | Les gestes 14 et 27 commencent des séries plus courtes. Les mêmes 29 commandes restent proposées en 18 plans au lieu de 14. |

Sept des 28 cohérences et deux des cinq principes instrumentés sur les 32 ont un effet local. Ces nombres s’appliquent à cette trace. Le test de transfert EBG distingue la continuité et le choix de la commande. Le résultat à gestes égaux est satisfaisant. La lecture des contours, la recherche spatiale et le choix d’une station restent spécialisés. Aucun nouveau texte dynamique du Resolution Summary n’est revendiqué.

## Transfert et limites

Deux [variantes du même jeu](transfer.mjs) modifient la prise initiale, les positions, une cible, la palette et l’orientation des commandes. Les [deux parties](transfers.json) commencent par bas et gauche. Elles atteignent le crédit en 29 et 30 gestes. Chaque transport cite la preuve du niveau précédent dès la première occasion. Le test pilote le lecteur directement avec les images du jeu. Ces variantes ne démontrent pas un transfert à une autre famille.

Les [contre-épreuves](negative.mjs) portent sur l’absence de creux, l’état inchangé d’un atelier, un mouvement infirmé, une observation manquante et deux rôles concurrents. [Résultats](negative.json). Sans effet du premier atelier, le lecteur en cherche un autre. Après le dernier essai sans effet, il n’a plus de proposition. Un transport contredit rouvre la règle sans effacer la transformation. Une image illisible suspend la décision.

Le [contrôle des retours](return.mjs) repart des occasions manquées 71 et 75 de la trace antérieure. Dans les deux cas, le mouvement inverse puis Espace et Undo puis Espace aboutissent à la même image pour deux commandes. Le [calcul P27](return.json) conclut à égalité. Ces essais sont des comparaisons hors ligne. Le nouveau parcours n’emploie ni Undo ni Reset. Aucune capacité nouvelle d’annulation automatique n’est démontrée.

## HDL2 et suites

Le [lecteur du passage](../../../../src/sic/handle-passages.ts) distingue l’état visible de la porte et la cause du changement. Au geste 33 du L6, les trois associations indiquent maintenant la fermeture. Le retrait de deux pixels appartenant à une poignée laisse sept pixels pour identifier l’appui libéré. La [vérification de la série](../rs11e/verify.mjs) conserve les 247 gestes. Les fichiers de référence historiques de RS-11E décrivent l’état avant correction.

Au L7, le côté visible de la prise permet maintenant de choisir le propriétaire malgré le voisin. La [première poussée](neighbor.json) révèle une cible. La deuxième décision échoue. Une prise opposée est visible près de la charge voisine. L’[essai séparé](neighbor.mjs) d’Espace modifie la case latérale, sans crédit supplémentaire.

Sur [HDL3 L2](next.json), le [lecteur isolé](next.mjs) avec la mémoire de L1 alterne deux contacts, aux gestes 2, 11, 20, puis tous les neuf gestes, sans déplacer de charge en 80 commandes. RS-11G doit distinguer une expérience nouvelle d’une répétition et réexaminer les interfaces voisines après une modification. Comparer la poursuite, une autre surface, le mouvement inverse, Undo et Reset à observations et budgets égaux. Mesurer la première décision modifiée, les connaissances conservées et le crédit en continu depuis L1.

## Livraison

La [campagne de développement](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49623407680) a pris 13 min 37 s jusqu’au dernier contrôle, dont 10 min 41 s pour la fenêtre des 20 lots, avec un pic de 20 lots et 86 min 9 s cumulées, préparation comprise. Les [35 empreintes](compare.json) restent identiques à celles de la version précédente, soit 244 crédits en 11 162 commandes. SS10 et SS11 conservent huit niveaux en 562 et 325 gestes, PRSM six niveaux en 26 gestes. Le contrôle de continuité réutilise 31 parties et n’en démarre aucune. Le périmètre est celui de la livraison, sans nouvelle campagne sur tout le catalogue. Les essais HDL3 et HDL2 sont séparés.
