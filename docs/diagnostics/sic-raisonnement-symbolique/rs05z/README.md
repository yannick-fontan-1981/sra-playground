# RS-05Z · Une hypothèse trop rigide provoque huit occasions manquées

[Protocole gelé](PROTOCOLE.md) en `3b7642f0e` après le contrôle de format sur DC22. [Commandes](inputs.json) · [Résultats](results.json) · [Contrôle](audit.mjs)

Sur 16 jeux, 107 couples de commandes ont été examinés. 41 ne laissent pas deux effets propres comparables et trois atteignent une fin de scène au deuxième geste. Les actions unitaires sont celles du début des deux interventions. La comparaison vérifie les vues de départ puis masque les résultats combinés au jugement. La présence des commandes dans une trajectoire connue crée un biais de sélection.

| Groupe | Cas admis | Un seul ordre réussit | Choix | Succès | Abstentions |
|---|---:|---:|---:|---:|---:|
| Douze jeux réservés à ce protocole | 45 | 7 | 17 | 4 | 28 |
| Quatre témoins connus | 18 | 0 | 9 | 4 | 9 |
| Total | 63 | 7 | 26 | 8 | 37 |

Sur les 26 décisions émises, les deux témoins directs font le même choix. Sur les 37 abstentions, les deux témoins réussissent huit fois. Ces huit cas se trouvent sur HPDL L2 à L6 et SMLP L4 à L6. Le premier couple de la classe échoue dans les deux ordres. Le moteur tient cette impossibilité locale pour durable, puis refuse toute décision après contradiction. Les trois conflits de classe concernent HPDL, S5I5 et SMLP. Tous les cas asymétriques de ce lot favorisent le petit effet en premier. Il est donc impossible de faire mieux que ce témoin sur le critère retenu dans ce lot.

Le calcul commun de départage et de révision a été transféré. Son usage avec cette portée se révèle défavorable. Il ne faut pas supprimer le témoin direct sur cette preuve. La prochaine mesure doit circonscrire les réfutations locales, distinguer préférence et impossibilité, et tester l’intérêt du signal partiel sur les autres jeux. La réussite mesurée ici est la conservation des deux effets visuels. Elle ne vaut aucun crédit de niveau.

```powershell
node docs/diagnostics/sic-raisonnement-symbolique/rs05z/audit.mjs
```

Ce contrôle utilise les résultats sauvegardés. Pour reproduire les interventions, passer un dossier de sortie à `collect.mjs`, puis le même dossier à `audit.mjs`. Le collecteur réutilise les reçus déjà présents.
