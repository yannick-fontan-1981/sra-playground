# RS-09T · Un accord peut dépendre d’une seule lecture

[Protocole préalable](PROTOCOLE.md) · [Inventaire des 28 cohérences et 32 principes](../rs09j/INVENTAIRE.md) · [Parcours observés](parcours.json) · [Mesures et retraits](mesures.json)

**P05 devient le vingtième calcul partagé.** Sur les cinq parcours depuis L1, 30 niveaux en 240 gestes. Les commandes et leurs effets publics correspondent aux références du catalogue. Aucun changement de score attribué à P05.

## Accord sur un geste

Le [calcul commun](../../../../src/sic/inner-voice-lineage.ts) ouvre C24 lorsqu’on relie un fait à sa source puis à son utilisation. Il construit le graphe dans le contexte de la décision. Plusieurs conclusions peuvent dépendre de la même lecture. Retirer celle-ci coupe les branches correspondantes. Une autre justification peut encore soutenir une conclusion.

Le [comparateur de suites](../../../../src/sic/inner-voice-continuations.ts) distingue les dérivations des deux modèles, les lectures utilisées et la possibilité d’une suite. C15 pose une question si deux modèles donnent des recommandations distinctement justifiées pour le même geste. P02 vérifie les veto. La filiation précise combien de lectures alimentent cet accord. L’indépendance statistique reste inconnue.

| Jeu | Crédits | Gestes | Décisions émises avec deux recommandations | Avec C15 | Avec une lecture partagée |
| --- | ---: | ---: | ---: | ---: | ---: |
| RSRV | 6 | 18 | 6 | 5 | 6 |
| RLAI | 6 | 16 | 6 | 5 | 6 |
| GMAP | 6 | 69 | 1 | 0 | 1 |

Les treize retraits de l’écran de départ privent les deux recommandations de leur origine. Sur le geste 5 de RSRV, les deux modèles recommandent le même bouton et prévoient deux valeurs différentes. Le [retour du clic](../rs09k/README.md) peut les départager. La première grille des deux jeux présente deux lois fonctionnellement équivalentes. Sur GMAP les deux chemins reposent sur une liaison commune. Ces trois cas n’ouvrent pas C15.

## Réutiliser un effet de correction

Le [compteur des prédictions](../../../../src/sic/independent-prediction.ts) ne comptait que les adresses et les références. Une mesure copiée sous une autre adresse et une autre référence pouvait franchir à tort le seuil de deux. La source est désormais conservée dès le retour. Le choix exige deux sites, deux lectures compatibles et au moins un effet de la valeur visée. Le lecteur de grilles et le lecteur de correspondances utilisent ce compteur. La justification de l’étape le vérifie aussi. Une copie dont l’origine est inconnue ne peut appuyer le choix.

| Jeu | Niveaux et gestes | Décisions de test | Réemplois | Retraits locaux | Réemplois perdant leur justification par retrait | Copies qui auraient suffi à tort avec l’ancien seuil |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| DNOI | 6 en 59 | 31 | 18 | 85 | 15 | 9 |
| SYME | 6 en 78 | 40 | 16 | 107 | 12 | 5 |

Les 27 retraits déterminants comptent des couples décision–source. Plusieurs retraits peuvent toucher la même décision. Sur DNOI L2 au geste 9, cinq retours sont utilisables. Retirer celui du geste 8 laisse quatre retours, mais la valeur requise perd son seul précédent. Sur SYME le premier cas se présente au geste 19 du L2 en retirant le retour du geste 10.

Aucune duplication naturelle dans les 105 décisions de correction. Les copies sont injectées dans les données d’entrée du calcul. Pour chacun des 192 usages, elles sont essayées avant puis après les autres mesures. Aucun appui supplémentaire. Retirer la source enlève l’original et sa copie et conserve chaque autre mesure.

## Ce que l’expérience établit

Les [contrôles du lecteur natif](transferts.mjs) repartent des deux images publiques initiales et introduisent des mémoires construites. Trois présentations par grille font varier les dimensions des cellules, la palette et les coordonnées du clic. Dans les six présentations, deux retours distincts permettent le réemploi. La copie, l’inversion de son ordre, l’origine inconnue ou le retrait d’une preuve laissent le test ouvert. Deux versions incompatibles d’une même mesure entraînent une seule commande. Le premier clic reste identique dans les sept conditions. Ces interventions contrôlent la stratégie proposée et sa justification. Elles n’établissent aucun gain de niveau ou de geste.

Les origines sont celles que transmettent les lecteurs. Une filiation absente ne peut pas être reconstruite à partir d’une ressemblance visuelle. Pour les anciens retours natifs utilisant une référence d’observation directe, cette référence sert encore d’origine. La provenance du choix C15 porte sur l’écran courant. Elle ne décrit pas encore toute l’histoire d’apprentissage des modèles.

## Vérification sans nouvelle partie

Le moteur testé est `be6c4b95947af28c45da65e326009f5ed581357b`. Le [collecteur passif](observer.mjs) conserve les mesures avant la commande de grille. L’[archivage](archive.mjs) contrôle chaque séquence, le crédit, les plafonds, les empreintes, les effets et la concordance des preuves avec les décisions. Le contrôle de continuité réutilise les tickets disponibles sur 31 jeux et 202 niveaux protégés. Typage et 769 tests ciblés réussis.

```powershell
node docs/diagnostics/sic-raisonnement-symbolique/rs09t/verifier.mjs
node --test tests/sic-inner-voice-lineage.test.ts
```
