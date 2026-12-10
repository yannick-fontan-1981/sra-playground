# RE86 — revue native complète, source d693

**561 actions / 1 683 champs relus dans l'ordre, 8 niveaux ; note dynamique : 3,2/5.** Cette note porte sur `d693e56307b373918d39644c2491a4cbe6c23afd`. Les corrections ultérieures ont leur propre SHA et ne sont pas créditées ici.

Rejeu : run **48482544000**, job **148933437044**, artefact **16371366380**, empreinte SHA256 `5f83de94492e63ba850b1bfab3ba5eb5ac9c24657862e070b8108e1681b9a9b0`. Les huit niveaux et les 561 commandes sont identiques à F ; préfixes `[26,47,61,52,76,46,98,155]`. Le job a échoué après les reçus complets, pendant l'export HTML volumineux. Cela n'annule pas le parcours acquis.

La [revue action par action](re86-actions-d693e563.json) conserve faits, références, empreintes, positions dans les journaux, hérités, candidats, verdicts séparés et motifs. Les 561 empreintes de faits ont été recalculées et les références rapprochées des événements natifs. Aucun défaut de choix invalide, preuve future/étrangère/introuvable ou raison dynamique absente.

## Méthode et résultat

Les triplets ont été suivis de A1 à A561. À chaque nouvelle formulation, l'anglais exact a été relu ; les répétitions strictes ont été vérifiées avec les valeurs modifiées et le retour physique de chaque action. Une sortie tronquée A156–186 a été relue : aucun contenu non vu n'est compté.

| Champ | Proposition blanche sur l'action relue | Conserver l'orange |
| --- | ---: | ---: |
| Why | 88 | 473 |
| Check | 507 | 54 |
| Observed | 0 | 561 |

Ce sont des propositions de revue, sans modification du registre commun. Les textes Observed sont des **alternatives exclusives** : Playground en choisit une ou garde l'hérité. Aucun doublon de rendu n'est imputé au produit.

## Premiers liens à deviner

**A5 : pourquoi Space maintenant ?** L'hérité explique que les quatre directions sont mesurées et que Space reste à essayer. Le candidat affirme que le trajet choisi demande une autre pièce, alors qu'il n'existe pas encore de placement sélectionné. Les faits `complete=false`, quatre `acquiredControls` et `unmeasured=[ACTION5]` donnent le véritable motif. À A8, la mesure des pièces reste incomplète ; à A20, la pièce courante couvre ses quatre repères. Le même motif générique ne peut expliquer ces deux décisions.

**A6/A7/A140 : pourquoi ce test ?** La projection de déplacement est précise, mais la mesure précédente qui la justifie et le départage sont perdus. Le rang réel vaut `4*risk + 2*!independent + !backgroundMatching`. A6 a quatre rangs égaux et retient le premier contrôle mesuré. A7 préfère un déplacement horizontal après une mesure verticale ; Left et Right restent à égalité. A140 écarte Up, plus exposé au contact, avant de départager Down/Left/Right dans l'ordre acquis. « score of contact and overlap » ne raconte pas ces choix.

**A9–134 : pourquoi ce pas sert-il le placement ?** L'hérité dit qu'il réduit la distance. Les coordonnées nouvelles sont exactes, mais « prepares the assigned placement » laisse cette relation au calcul du lecteur. Lorsque deux commandes réduisent la distance, le candidat ne les nomme pas.

**A25/A26 : quelle partie est vérifiable ?** Le contour projeté sort du plateau visible. Check conserve pose et invariance, mais perd la restriction héritée. Le compte `unobserved_support_pixels` existe dans le producteur, avant le geste ; il doit alimenter la phrase.

**A143 puis A263 : modèle, contact et destination.** L'hérité précise le plus court trajet trouvé par le modèle. Le candidat conserve sa longueur, mais pas clairement son critère. Dans le producteur de formes, `display.nextContactPiece` donne la pièce après contact. Son centre ne constitue pas le lieu du contact. Pourtant Why dit « contact at pixel… ». Cette confusion touche les approches et les contacts successifs.

**A266/A288 : quel changement de forme ?** A266 projette un cadre19×19 vers16×22, avant le cadre final10×28. A288 décale la ligne verticale de la croix bleue, sans modifier le centre de son enveloppe. Why répète couleur et centre à l'identique ; Check contient pourtant les extrémités nécessaires. Le fait utile est disponible et doit être remonté dans la raison.

**A387–402 : coordonnée de modèle ou lieu à regarder ?** A387 demande de vérifier une ligne à partir de « pixel(-2,37) ». La projection négative est fidèle au modèle, mais aucun pixel du plateau ne porte cette adresse. La phrase doit annoncer la portion hors champ et guider le regard sur le segment visible, sans remplacer les faits par une pose fictive.

**A419→420 : une réfutation sans explication physique.** A419 prévoit cyan et reçoit vert, alors que le contour correspond. La réconciliation de la source est réellement utilisée pour repartir de vert à A420. Les candidats Observed gardent seulement un compteur ou « contradicted » ; le Why suivant ne nomme pas la correction. Le retour négatif reste compté parmi les moments décisifs.

**A489 : garder les trois horizons distincts.** Le contact actuel change vert en cyan ; le prochain contact de forme arrive après six mouvements de la route ; jaune est prévu plus tard, après vingt. Check demande bien cyan maintenant. Les 22 images montrent progressivement cyan sur le cadre, puis sa pose stabilisée. Observed doit conserver ce retour physique.

## Parcours ordonné

| Niveau | Actions | Transitions relues |
| --- | --- | --- |
| 1 | 1–26 | Mesure des directions, premier Space, acquisition d'une autre pièce, fits bleu/jaune, fin avec contour coupé. |
| 2 | 27–73 | Trois pièces, test indépendant A33, placements orange/brun/bleu et couvertures intermédiaires. |
| 3 | 74–134 | Trois pièces rouges ; deux Space successifs A84/A85 avant mesure complète ; placements et fin. |
| 4 | 135–186 | Risque d'Up A140 ; magenta→orange A154, cyan→vert A179 ; trajet vers les repères après couleur. |
| 5 | 187–262 | Acquisition, sources bleue/rouge, contacts A200/A234/A257, changement de pièce après fit. |
| 6 | 263–308 | Cadre à redimensionner, sélection de la croix, déplacement d'une ligne à centre égal, fit final. |
| 7 | 309–406 | Affectation96 mouvements ; couleurs intermédiaires ; cadre puis croix partiellement hors plateau. |
| 8 | 407–561 | Affectation154 contre157 ; réfutation A419 ; reprises de couleur et forme ; deuxième cadre et fin. |

## Preuves effectivement examinées

Exports : run **48486786372** / job **148947548786**, puis **48487825949** / **148951049220**, toujours depuis d693. **19 comparaisons** : A1,4,5,6,8,26,47,61,143,154,263,266,282,407,408,489,490,560,561. **Deux animations** : A489/22 images, A561/1 image.

Les colonnes B/R sont les plateaux publics complets. P/Q sont les crops natifs réellement attachés à la preuve. Les secondes ne contiennent pas toujours le contexte des premières.

![Premiers gestes](re86-d693-A1-47.png)

A1 est limité à1×1. A26 conserve le bon niveau dans sa preuve de fin malgré le plateau stabilisé du niveau suivant.

![Sélection et acquisition](re86-d693-A5-143.png)

A5/A8 ne montrent pas le destinataire du surlignage. A143 est cadrée sur le X cyan alors que la croix magenta est déplacée.

![Contacts et formes](re86-d693-A154-282.png)

A266 montre une transformation réelle ; A282 inclut les deux pièces de la sélection.

![Trajets et couleur](re86-d693-A61-489.png)

A61 est cadrée sur une pièce bleue fixe, A407/A408 coupent les formes et leurs objectifs distants. À A489, l'animation complète est nécessaire.

![Fin du parcours](re86-d693-A490-561.png)

A560 est entièrement noire dans les deux crops. A561 retrouve les deux contours et les repères du bon niveau.

Les trois planches d'animation A489, [images0–7](re86-d693-A489-animation-0.png), [8–15](re86-d693-A489-animation-8.png), [16–21](re86-d693-A489-animation-16.png), et la [fin A561](re86-d693-A561-animation-0.png) sont conservées avec les empreintes dans le JSON.

## Note sur5 et limites

| Axe | Note | Motif |
| --- | ---: | --- |
| Clarté | 3,0 | Poses, pièces et horizons nommés ; motifs d'acquisition, détails de forme et lexique de la croix encore insuffisants. |
| Fidélité | 3,0 | Faits exacts et prudence conservée ; centre après contact mal nommé, critère de risque incomplet. |
| Enchaînement | 2,5 | Retour générique, raison du Space et révision A419→420 laissent des liens ouverts. |
| Preuves | 2,5 | Tous les liens contrôlés ; crops trop étroits, parfois mauvais acteur ou noirs, malgré des fins utiles. |
| Couverture décisive | 5,0 | 64/64 moments canoniques ont triplets candidats, faits et preuve préalable liée. |

Calcul : `(3+3+2.5+2.5+5)/5=3.2`. Les52 variantes, entrées/fins et la réfutation A419 donnent64 moments canoniques. Les ancres éditoriales supplémentaires A7/A20/A25/A140/A164/A387/A560 sont également relues et pénalisent les axes concernés. La présence mécanique ne vaut pas admission. La note historique F **1,8** reste inchangée.

## Prochaine action exacte

Le [correctif propre](re86-corrections-d693.md) traite les motifs, détails de forme, contrôle hors champ, révision et cadrage. Valider23 tests de clarté+6 de couches, typage, puis **RE86 depuis L1**, huit niveaux/561 commandes et préfixes F. Relire le delta sur son nouveau SHA ; ne pas réétiqueter ces preuves d693.

Dans Playground, ouvrir : **A5→A6→A7→A8**, **A20**, **A25→A26**, **A140**, **A143**, **A164**, **A263→A266**, **A288**, **A387**, **A407**, **A419→A420**, **A489→A490**, **A560→A561**. Pour l'intégration commune, le résultat doit nommer mouvement, couleur/forme, sélection, invariances et couverture ; le vocabulaire « cross » doit rester compatible avec deux lignes indépendamment projetées.
