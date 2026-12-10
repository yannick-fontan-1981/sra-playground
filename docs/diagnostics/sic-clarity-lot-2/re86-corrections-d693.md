# RE86 — correctifs après revue d693

Base relue : `d693e56307b373918d39644c2491a4cbe6c23afd`, 561 actions, 8 niveaux, run 48482544000. La note de cette source et les verdicts de sa revue restent inchangés.

## Corrections propres

- A5 : quatre commandes de mouvement déjà mesurées expliquent le premier essai Space. Aucun parcours choisi n'est inventé pendant l'acquisition.
- A6/A7/A140 : déplacement antérieur, égalité des scores, ordre de mesure, axe indépendant et risque de contact réellement comparé remplacent le score opaque « contact and overlap ». Les offsets exposés viennent des mêmes échantillons qui calculent `independent`.
- A8/A20/A164 : distinguer acquisition encore incomplète et pièce arrivée sur ses repères. Le producteur matériel expose le placement actuel seulement dans sa branche qui a effectivement vérifié la couleur et la pose finales.
- A9–134 : dire que le déplacement réduit la distance au placement ; nommer les autres commandes qui la réduisent et leur ordre acquis.
- A25/A26 : conserver la limite du contour projeté hors plateau. Le vrai producteur expose son compte `unobserved_support_pixels` sans le modifier.
- A143/A263/A407 : expliciter que le trajet est le plus court dans le modèle exploré en largeur. Ce fait ne compare pas quatre trajets complets et ne garantit pas un optimum dans le jeu réel.
- A263 et suivants : le centre de la pièce après contact n'est plus présenté comme le point de contact. La prochaine couleur projetée est nommée séparément de la couleur finale.
- A266/A288 : largeur/hauteur intermédiaires ou extrémités de la ligne déplacée, puis géométrie finale. A288 ne se réduit plus à la même couleur et au même centre.
- A387–402 : les coordonnées négatives restent intactes dans les faits du modèle. Check annonce le dépassement puis donne les extrémités du segment visible.
- A419→420 : la réconciliation réellement consommée retient cyan prévu, vert retourné et sa référence. La décision suivante explique la révision une seule fois ; l'état stocké utilise des valeurs JSON explicites.
- Cadrage : la décision inclut pièces, autres pièces et repères sur le plateau public. Le retour préserve les témoins spécifiques de sélection, contact et fin ; sinon il utilise les images acquises ou la comparaison stabilisée. Bornes calculées à partir des rangées, y compris les largeurs différentes. Aucun rendu commun modifié.

## Validation à effectuer sur le SHA publié

Le runtime local est hors ligne. Les **23 tests** de `tests/sic-marker-placement-clarity.test.ts`, les **6 tests existants** de couches marqueurs et le typage complet doivent passer en CI. Le fichier `tests/fixtures/sic-marker-clarity-d693.json` contient 21 actions natives avec faits, textes et preuves non modifiés. Les tests distinguent les faits natifs des entrées de bord construites (compte positif de clipping, rangées synthétiques), sans leur attribuer le statut de nouvelle preuve native.

Un aperçu isolé du composeur a évalué 561 cas : il sert uniquement à relire l'anglais et à repérer `undefined`, jamais à valider TypeScript, le producteur, son état ou le parcours. Les [exemples avant/après](re86-corrections-d693-examples.json) donnent cette limite et le SHA des faits.

Rejouer **RE86 depuis le niveau 1**, comparer les 561 commandes et les huit préfixes F `[26,47,61,52,76,46,98,155]`, puis relire le delta de textes/faits/preuves. Ouvrir dans Playground : **A5 → A6 → A7 → A8**, **A20**, **A25 → A26**, **A140**, **A143**, **A164**, **A263 → A266**, **A288**, **A387**, **A407**, **A419 → A420**, **A489 → A490**, **A560 → A561**.

## Intégration commune

Observed conserve l'orange : les alternatives génériques perdent mouvement, identité et sélection, transformation, invariances et couverture des repères. Leur rendu est exclusif, sans doublon dans Playground. Le nom concis « cross » manque au vocabulaire commun ; un test de grammaire doit accepter ce nom sans remplacer les extrémités indépendantes de ses deux lignes. Aucun registre d'admission ni producteur partagé n'est modifié.
