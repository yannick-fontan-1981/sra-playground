# RS-10O · Quel objet permet encore d’agir ?

**KEYD, moteur SIC actif depuis L1** · Les trois vues du [dernier moteur](parcours.json) atteignent chacune **6 crédits, 153 gestes et 76 décisions**. La référence [10G](avant.json) comptait déjà six crédits en 153 gestes, avec 91 décisions. L’empreinte ordinaire est conservée. La progression sur la vue à axes échangés est de **2 à 6 crédits**. Aucun nouveau crédit sur le parcours ordinaire.

## La question qui change la conduite

La [première anomalie](PROTOCOLE.md) apparaît après le franchissement du geste 8. Le moteur possède la preuve qu’il a pris un objet au geste 5. Il continue d’exiger que cet objet soit dans la réserve, bien que l’apparence du compartiment soit revenue au motif vide. Sur le trajet 10G, onze séries commencent aux gestes 9 à 14, 17, 18, 20 à 22 puis s’arrêtent après une seule commande. Chacune s’arrête sans contradiction de mouvement.

Le [lecteur d’inventaire](../../../../src/sic/inventory-access.ts) sépare maintenant preuve historique et possession. Il contrôle l’acteur, la destination, la réserve et le contenu actuel à chaque étape. Le L1 passe de 24 à 13 décisions. Le L2 conserve les commandes apprises après reconnaissance de l’interface. Ses six décisions deviennent deux séries de quatre et deux gestes. Les autres niveaux gardent leurs décisions. Aucun plafond ni seuil antérieur n’a été assoupli.

[**P17**](../../../../src/sic/inner-voice-use-chain.ts) suit une possibilité par consommateur. Une relation visible entre ce qu’une opération fournit et ce qu’une autre exige suffit à envisager C21. Une absence mesurée est nécessaire à C28. Au L1, lors de la première prise, il manque encore le témoin d’une place vide. Seule C21 participe à la préparation. À partir du L3, la position et le contenu visible peuvent établir cette absence. C26 et P15 évaluent l’entrée, à condition que le membre correspondant soit présent et que l’entrée soit encore fermée.

Le retour après chaque geste prolonge ou clôt la possibilité. C24 permet de citer l’acquisition avec sa preuve. Le [raccordement](../../../../src/sic/inventory-preparation.ts) tient compte de la place réellement occupée. P06 et C09 relient au geste 24 la place libérée au geste 8. Avec la preuve d’usage ou de libération, le [compositeur](../../../../src/sic/choice-inventory-access-rationale.ts) peut décrire au passé le transfert ou la libération avec la position mesurée du compartiment. Le certificat, les faits et la phrase produite sont contrôlés. Le rendu du site ne fait pas partie de cette mesure.

| Niveau | Observation du parcours ordinaire | Limite de ce que sait Inner Voice |
| --- | --- | --- |
| L1 | Prise 5, entrée 8, place libre réutilisée au 24 | L’entrée est confirmée. L’objet n’est plus tenu. |
| L2 | Un objet est déjà présent, puis une entrée est franchie au 38 | Le moteur ne s’attribue aucune nouvelle prise. |
| L3 | Prise 43, dépôt 54, reprise 62 puis entrée 66 | La preuve de 43 expire au dépôt. Seule 62 justifie l’usage de 66. |
| L4 | Prises 73 et 88, usages 79 et 95 | Les deux chaînes sont indépendantes. |
| L5 | La prise 99 sert aux gestes 105 et 118. Le geste 117 dépend de la prise 114. | L’usage de 105 ne suffit pas à prouver le second. La présence est vérifiée pendant l’intervalle. |
| L6 | La prise 129 peut servir à deux entrées. L’objet disparaît lors de l’entrée 132. | La première entrée a réussi. Le garde de conservation est contredit, l’autre accès expire et la suite est recalculée. |

Au total par vue, onze usages locaux sont attestés, dont trois avec conservation de l’objet et huit avec disparition. Deux attentes expirent. Les deux franchissements depuis une possession héritée restent distincts des onze chaînes locales. Le geste 132 est une contradiction physique conservée dans le bilan même si son préfixe unitaire est exécuté en entier.

## Changement de géométrie

Le [premier moteur](CADRE.md) `4dfbb410e` réussit les parcours ordinaire et miroir. Avec les axes échangés il s’arrête au plafond mural du L3 de 23 secondes. [Le relevé partiel](axes-avant.json) contient 67 actions, les deux premiers crédits et les dernières commandes, sans la série complète des tickets. L’entrée du L3 a été reconstruite sur les images transformées de référence. La comparaison confirme le refus du cadre par le critère de largeur.

Le moteur `6fe8ffa9c4ef88fb2a3de69ac83f4724d38db8da` reconnaît le compartiment par son [contour](../../../../src/sic/recognized-enclosure.ts). C01 établit la correspondance avec la fenêtre vide apprise. C03 et P03 confrontent les marques hors axe à leurs symétriques. Le contour doit être entier et unique. La zone associée à l’objet occupe 4 × 5 pixels sur les axes échangés. Le cadre occupe 5 × 5. Sur les trois vues, les L3, L4 et L5 retrouvent ce rôle à la première décision. Le L6 présente un marquage opaque et utilise une autre mesure.

Les trois vues atteignent les mêmes niveaux, en 34, 6, 30, 26, 26 puis 31 gestes. [Les transformations](vues.mjs) modifient l’aire de jeu et les compartiments, les commandes de déplacement et la palette. La jauge horizontale garde son sens de lecture. Après inversion du changement de repère, la vue miroir conserve toutes les commandes. L’échange des axes change les commandes 25, 26, 33 et 34. Les observations coïncident de nouveau dès le L2. Le L3 de cette vue passe en 10,307 secondes. Le contrôle de l’ancienne condition, celui du cadre actuel et le résultat natif convergent. La comparaison ne permet pas d’attribuer séparément les quatre crédits supplémentaires à chacune des deux règles.

## Retraits à état identique

[1 596 évaluations locales](retraits.json) retirent une cohérence à la fois avant chacune des 76 décisions de chaque vue finale. Les résultats sont identiques sur les trois vues. Les lignes se recouvrent. Une suspension indique que ce lecteur cesse de proposer l’intervention. Elle ne dit pas quelle autre stratégie prendrait le relais.

| Cohérence retirée | Effet sur 76 décisions par vue |
| --- | --- |
| C01 | Trois suspensions à la première lecture du cadre |
| C03 | Trois suspensions aux mêmes endroits |
| C21 | Onze suspensions de prise préparatoire |
| C28 | Dix suspensions lorsque la condition manquante est observée |
| C26 | Treize suspensions d’entrée, dont deux avec objet déjà disponible |
| C09 | Dix changements des questions suivies et une perte de la justification du réemploi, à commandes identiques |
| C24 | Onze citations de prise et une citation de libération disparaissent, à commandes identiques |

La [règle directe à information égale](parite.mjs) vérifie explicitement les quatre côtés. Elle aboutit au même verdict sur 8 820 épreuves, soit 1 764 cas positifs et quatre témoins négatifs par cas. Certaines fenêtres échantillonnées coïncident sur les bords. Il s’agit d’une énumération de paramètres, sans prétention à l’indépendance statistique. Le bénéfice du calcul commun est sa réutilisation avec les preuves du moteur. L’ancienne identification de la taille du cadre et de l’objet disposait d’un critère plus restrictif.

## Reproduction et limites

Le [contrôle](verify.mjs) relit les 459 tickets des trois trajectoires finales et les 306 tickets des deux premiers parcours complets. Il compare le lecteur actuel sur les 459 gestes finaux et vérifie le passage d’une observation à la suivante. Les quatre corruptions de la trace et les perturbations de l’acteur, de la réserve, de la possession et de la frontière sont refusées. Les [tests de P17](../../../../tests/sic-inner-voice-use-chain.test.ts) couvrent l’inversion de l’ordre, le double usage, une lecture absente, une expiration et une autre acquisition. Les [tests du cadre](../../../../tests/sic-recognized-enclosure.test.ts) varient les côtés, la position, le pigment et les hypothèses concurrentes.

Depuis la racine, utiliser `node docs/diagnostics/sic-raisonnement-symbolique/rs10o/verify.mjs` et le script voisin `parite.mjs`. Le [contrat de continuité](../../../../scripts/sic-inventory-continuity.mjs) relit les mêmes preuves sans relancer le jeu. Il s’ajoute aux 202 niveaux historiques et aux contrôles de SMLP et HANO. TypeScript et 1 253 tests de 220 fichiers sont passés. Ces résultats concernent le moteur natif et des variantes du même jeu. Il reste à confronter P17 à d’autres familles.

Pour une nouvelle capture, produire les points via `rs10g/points.mjs`, indiquer ce fichier à `RS_POINTS` et charger `observer.mjs` avec `RS_VIEW` égal à `native`, `mirror` ou `axes`. [La consolidation](archive.mjs) conserve la distinction entre les deux révisions étudiées.
