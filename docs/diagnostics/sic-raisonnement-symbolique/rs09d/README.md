# RS-09D · SS11, deux crédits retrouvés par le moteur actif

[Protocole](PROTOCOLE.md) · [Départ L6](DIAGNOSTIC.md) · [Départ L7](DIAGNOSTIC-RELEVE.md) · [Trajets témoins](avant.json) · [78 tickets et retours](passages.json) · [Affectations](joint.json) · [Variations](contrastes.json)

**Sept crédits en 258 gestes depuis L1**, sans reprise ni annulation jusqu’au L8, avec le moteur SIC actif `9da582183`. Le témoin de départ s’arrêtait au L6. Les cinq premiers niveaux, 63, 29, 17, 31 et 40 commandes, ont conservé leurs 180 tickets. Les deux crédits suivants existaient déjà dans le [pilote historique](../rs05y/niveaux.csv). Leurs empreintes de commandes et de retours sont identiques à ce pilote. Les tickets diffèrent. Le nouveau moteur retrouve le même trajet sans charger ces stratégies expérimentales.

| Session active | L6 | L7 | L8 |
| --- | --- | --- | --- |
| `3134e5b30` · départ | 240 commandes, 2 remises à zéro | non atteint | non atteint |
| `44da85a48` · accès conjoint | crédit en 34 | 240 commandes, 1 remise à zéro | non atteint |
| `64898127b` · relève et contrôle des pertes | 34 | 240 commandes, 3 annulations | non atteint |
| `9da582183` · prise en compte de la conversion | 34 | crédit en 44 | 240 commandes, 1 remise à zéro, sans crédit |
| `6de507126` · retrait de la contrainte sur les affectations | crédit en 43 | arrêt prévu | non atteint |

Une version intermédiaire `8ced85cdd` s’est interrompue après le L6. Une capacité absente n’avait pas de représentation JSON explicite. [Le contrôle de conservation](contrastes.mjs) vérifie aussi l’état préparé avant et après la reprise. Le parcours complet de la version corrigée dure 262,4 secondes sur cette machine, dont 88,8 jusqu'au septième crédit. Un travailleur par session et un plafond de 240 commandes par niveau. Les durées ne constituent pas un comparatif de vitesse.

## L6 · Ce que change l’affectation conjointe

Les [conditions d’accès](../../../../src/sic/inner-voice-access-conditions.ts) vérifient l’effet du retrait de chaque transformation sur les destinations encore accessibles. Le [lecteur](../../../../src/sic/relay-requirements.ts) retient une combinaison minimale après 914 ensembles. Il faut à la fois maintenir une ouverture et créer un appui. C08 et C26 suggèrent un contrôle, C04 suit les charges converties, C28 propose les conditions préalables, C07 et C06 interrogent la complémentarité et l’exclusivité. Deux ressources autorisent deux affectations injectives. L’ordre des gestes reste à trouver.

**P18 fait gagner neuf commandes dans le jeu.** L’[intervention](INTERVENTION.md) modifie une seule contrainte à coût, perception et règles de mouvement égaux. Au geste 181 sur l’image `e28dd7d860494a1a`, les deux versions reçoivent les mêmes six questions. En admettant les deux affectations supplémentaires qui comptent une ressource deux fois, la projection privilégie ACTION4 et le crédit coûte 43 gestes. En tenant compte de l’exclusion, ACTION5 transfère la charge sur la marque visible et le crédit coûte 34 gestes. La recherche développe respectivement 7 584 et 5 856 états. Le classement et les coupes peuvent expliquer une partie de l’écart. Aucune optimalité prouvée. La même différence apparaît en simulation sur les deux transformations. Le retrait a été décidé après la découverte de la différence.

## L7 · Quand la charge peut quitter son poste

Les deux portes portent le même indice. Un autre contact n’a aucune sortie visible. La [préparation](../../../../src/sic/relay-maintenance.ts) relie les deux zones par échange. Elle envisage au contact un résultat inerte ou la transformation d’une charge en appui. La nature de la case découverte doit être observée avant d’entrer dans le modèle.

| Geste | Observation ou décision |
| --- | --- |
| 1 | Les rôles antérieurs sont repris avec les références 2, 3, 4, 13, 14, 37, 121, 149 et 214. C08, C26, C04, C19 et C13 participent à la préparation. |
| 17 | Les deux portes sont visibles ouvertes sous l’occupant initial. |
| 30 | Une charge remplace l’acteur. Les deux portes sont visibles ouvertes après l’échange. |
| 33 | Un nouvel appui apparaît et la case libérée porte une barrière de même marque que le second contact. Le modèle inerte est écarté. |
| 34 | C25, C27 et C28 conduisent à réexaminer la nécessité du maintien. Les tickets citent l’ouverture, la relève et le résultat du contact. |
| 37 | La charge crée un autre appui. Les deux portes initiales se ferment. Le premier acteur reste à destination. |
| 44 | Le crédit est reçu. L’image suivante est `7b746ffc6129d61b`. |

Jusqu’à l’essai du geste 33, les 247 premiers tickets sont identiques à la [version qui annulait le contact](perte.json). Le [contre-exemple](perte.mjs) reconstruit les deux observations physiques du contact. La seule lecture du trajet inerte interprétait la conversion comme une perte. Le contrôle commun reconnaît désormais aussi la seconde prévision avec sa charge, son appui et le signe découvert. Le retrait de la prévision ou un signe différent rétablissent l’objection.

La recherche libre informée retrouve les mêmes onze gestes après l’essai, avec ou sans jugement de libération. La recherche qui maintient la charge ne fournit aucune suite dans son modèle. Le retrait de l’ouverture, de la relève, de l’observation du contact ou du jugement suspend l’avis. L’équivalence avec la règle informée suffit pour garder le mécanisme commun. Aucune économie propre à cet avis n’est démontrée.

## Portée des preuves

- Les [retraits](contrastes.mjs) isolent la disparition de la proposition de préparation, sans en déduire une perte de crédit. Six retraits de règles au L6, cinq au L7 et 17 retraits ou altérations de prémisses. Les positions, couleurs et commandes sont transformées par réflexion puis rotation. Les projections gardent les coûts de 34 et 44. Il s’agit de simulations sur des observations connues.
- Le moteur partage [la lecture du remplacement](../../../../src/sic/inner-voice-passage.ts) avec SS15 L4. Les [deux échanges](substitution.json) confirment les positions initiales et finales et l’ouverture aux deux extrémités. Les phases intermédiaires ne sont pas qualifiées ici. Le décompte reste à neuf calculs partagés sur 32.
- Deux tests privés d’appui obligatoire ont été remplacés par le raisonnement sur les affectations encore compatibles. Les [116 configurations](../../../../tests/sic-pressure-requirements.test.ts) et les [quatre décisions conservées de SS15](pression.json) contrôlent notamment l’inversion et les preuves absentes. Les 12 commandes de ces quatre décisions gardent leurs empreintes. Aucun moteur de famille supprimé.
- La lecture visuelle de ces terrains reste liée aux rôles d’échange et de déplacement. Les hypothèses de poussée et de propagation sont contrôlées à l’exécution. Le L8 demande une autre préparation. Aucun gain annoncé sur les autres jeux, aucune nouvelle couverture de phrases du Resolution Summary.

## Vérification

Les scripts tournent depuis ce dossier avec Node 24. `node collect.mjs` contrôle les 78 commandes, 29 fenêtres et 38 références conservées. `node perte.mjs`, `node contrastes.mjs`, `node joint.mjs` et `node pression.mjs` rejouent les décisions et les contradictions hors ligne. La collecte optionnelle de journaux bruts demande les dossiers locaux. Les [observations de départ](entrees.json) permettent de refaire les projections sans rejouer une partie.

Le typage et 335 tests ciblés passent. Le contrôle de continuité a relu 27 dossiers existants, 182 niveaux sur 28 jeux. Ce contrôle ne remplace pas une campagne sur les 111 jeux. Une comparaison ciblée des terrains voisins est encore prévue après les prochaines modifications du lecteur.

**Priorité · RS-09E** · Qualifier la relève pendant la transition et lors du premier usage. Comparer les observations de SS11 L7 et SS15 L4, une interruption au milieu, une image masquée et une commande sans effet. Distinguer une continuité prouvée d’une prise de relais constatée aux deux extrémités. Partager ce calcul avant de recompter P14. Préparer ensuite le L8 de SS11 et le contrôle des autres terrains.
