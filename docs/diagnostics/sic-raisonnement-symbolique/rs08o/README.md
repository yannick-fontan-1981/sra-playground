# RS-08O · Quels appuis sont indispensables ?

[Protocole](PROTOCOLE.md) · [Résultats natifs](resultat.json) · [Retraits sur une même observation](contrastes.json) · [Limite observée](frontiere.json)

## Ce que le moteur partage

Une ouverture avec tous les appuis occupés montre une configuration qui fonctionne. Si la porte se ferme lorsqu’un seul appui manque, le rôle de cet appui est nécessaire dans les modèles positifs monotones considérés. Il reste à répéter le raisonnement pour chacun des autres rôles. Un contre-exemple suspend la conjonction. Une observation absente ne fournit aucune preuve.

Le [calcul commun](../../../../src/sic/inner-voice-joint-condition.ts) emploie la généralisation par explication de [Inner Voice](../../../../src/sic/inner-voice-proof-transfer.ts). Il abstrait les noms du résultat et du rôle, puis réunit les deux observations locales qui justifient chaque conclusion. Le [lecteur de circuits](../../../../src/sic/pressure-group-transfer.ts) a perdu son graphe privé de décision et son deuxième test des omissions. Il s’appuie sur le calcul commun pour choisir les essais encore utiles. Dans le [lecteur de mouvement](../../../../src/sic/pressure-hypotheses.ts), une conjonction complète justifiée peut orienter la préparation du franchissement. Les autres explications restent en concurrence. Le moteur conserve ses lecteurs spécifiques et la recherche ordinaire de trajet.

SS10 L2 fournit un premier contraste. Une seule omission a été observée, puis le moteur poursuit la sortie. SS15 L4 commence avec une ouverture complète. Les retours 1 et 6 fournissent les deux omissions. Le geste 4 a déjà rétabli la configuration complète. Avant le geste 7, retirer l’un des deux échecs suffit à faire taire le lecteur pour cette proposition. Retirer la première ouverture laisse la seconde et conserve le choix. Les modèles survivants sont maintenus constants dans ce contrôle pour isoler la contribution de la preuve.

**Portée du transfert.** Les deux lecteurs utilisent le calcul en partie. Le passage du schéma précis de SS10 à SS15 est testé hors ligne sur vingt états de proposition avec les seules observations locales déjà reçues. Il restitue les mêmes rôles que la dérivation locale. Aucun souvenir de SS10 n’a été injecté dans la session SS15. Rien ne démontre encore que le transfert entre jeux procure un avantage en partie. Un déplacement collectif de poignées ne satisfait pas les prémisses de cette preuve.

## Choix du lecteur de mouvement sur SS15 L4

| Question retirée | Propositions examinées | Commande différente | Proposition disparue |
| --- | ---: | --- | --- |
| C07 · Combiner les contributions présentes | 5 | 18, 19, 29 | 11, 12 |
| C28 · Préparer un appui requis | 6 | 20, 28 | 7, 8, 9, 10 |
| C13 · Départager les prédictions | 3 | Aucune | 1, 6, 43 |

Le [contrôle](contrast.mjs) relance seulement la proposition sur le même état public et au même budget. Il observe cinq changements de commande et neuf silences. Les autres lecteurs peuvent encore prendre la main après un silence. Ces retraits ne mesurent ni le score sans chaque cohérence ni le gain propre de la généralisation face à un calcul direct de valeur égale. P05 progresse sur les prémisses utiles et P08 sur la réaffectation des rôles. Le décompte des principes partagés reste à six.

## Comparaison depuis L1

SIC actif, moteur `1364b0457`, un travailleur par jeu. Témoins déjà disponibles de [08D](../rs08d/README.md) pour SS10 et [08K](../rs08k/README.md) pour SS13 et SS15. Comparaison historique avec contrôle des traces, commandes et tickets. Les témoins précèdent plusieurs changements du moteur.

| Jeu | L1 | L2 | L3 | L4 | Crédits | Gestes en continuation |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| SS10 | 73 | 61 | hors mesure | hors mesure | 2 | 79 |
| SS13 | 49 | 115 | 84 | 32 | 4 | 167 |
| SS15 | 45 | 31 | 68 | plafond à 240 | 3 | 145 |

Neuf crédits inchangés. Les 798 gestes, dont 391 en continuation, gardent les mêmes empreintes et positions dans les séries. Aucun reset ni undo. Aucun nouveau niveau. Les 65 792 tables de retours sur deux et trois sites conservent le verdict du critère antérieur. Les tests de transfert vérifient les changements de taille, de couleurs, de position, de direction et de commande. Typage, 121 tests ciblés et continuité sur les archives de 182 niveaux de 28 jeux. Aucune nouvelle campagne de 111 jeux.

## Limite à traiter

Après le geste 43 de SS15 L4, les quatre modèles restants exigent un site qui manque encore. Aucun voisin orthogonal ne figure dans le sol ou l’eau connus du lecteur. Trois voisins montrent le fond uniforme. Le quatrième porte un motif distinct que le modèle actuel ne sait pas exploiter. Cette observation ne permet de conclure ni à un obstacle permanent ni à une fonction particulière du motif. La priorité est de comprendre comment réviser le modèle d’accès à partir des observations.

## Reproduction

[observe.mjs](observe.mjs) recueille les états juste avant une proposition et les essais du circuit. À partir de la racine, donner à `RS_PROGRESS` la valeur `.sic-iv08/08O/start/<jeu>.actions` dans un dossier neuf et précharger ce module par `node --import` avant `rs05k3/levels.mjs .sic-iv08/08O/start active <jeu>`. [verify.mjs](verify.mjs) et [contrast.mjs](contrast.mjs) prennent `.sic-iv08` en argument. Le premier requiert aussi les reçus antérieurs 08D et 08K. Les états détaillés restent locaux. Les reçus condensés sont versionnés.
