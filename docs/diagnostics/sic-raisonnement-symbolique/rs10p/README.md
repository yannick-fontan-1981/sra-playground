# RS-10P · Une sélection pour plusieurs usages

**HOLE depuis L1, moteur SIC actif** · Les six crédits et les 78 clics du [parcours 10G](avant.json) sont conservés. Chaque clic a la même position et la même empreinte d’image avant exécution. Les décisions passent de **78 à 34**. Le geste 31 reste à la stratégie de test d’effets. Les 77 autres clics relèvent de la légende.

Le premier essai de [transfert](PROTOCOLE.md) n’a fourni aucune série. Tous les sélecteurs avaient la même forme. En liant C20 aux **régions bénéficiaires**, le moteur peut examiner l’équivalence d’usage de formes différentes. Il faut encore un sélecteur compatible et une relation à l’exemple. Le retour du clic reste inconnu à ce stade.

| Vue réelle depuis L1 | Clics par niveau | Crédits | Clics | Décisions totales | Transferts | Usages confirmés | Régions satisfaites simultanément |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Ordinaire | 5, 6, 10, 9, 21, 27 | 6 | 78 | 34 | 28 | 46 | 5 |
| Reflet gauche-droite et palette décalée | 5, 6, 10, 9, 19, 27 | 6 | 76 | 33 | 26 | 45 | 5 |
| Reflet haut-bas et autre palette | 5, 6, 11, 9, 19, 26 | 6 | 76 | 37 | 24 | 42 | 4 |

Les [budgets](parcours.json) sont ceux de la référence. Les deux reflets changent l’ordre des régions. Les deux clics de différence ne sont pas imputés au transfert. Aucune nouvelle victoire de niveau n’est revendiquée. Les trois vues appartiennent à une même famille.

## Comment Inner Voice décide

1. **C21, C28 et P17** · Le [lecteur commun des prérequis](../../../../src/sic/preparation-order.ts) cherche une opération dont la sortie correspond exactement à une condition requise. Pour regrouper des bénéficiaires de même priorité, il faut avoir établi son absence, retrouver le même producteur, une seule condition par usage et des destinataires distincts. La bordure doit désigner une sélection unique. Une marque illisible laisse au plus une sonde.
2. **P08, C20 et C24** · Au L1, le geste 1 sélectionne et le geste 2 applique. Son retour montre à la fois la région coloriée et la bordure conservée. La [preuve généralisée](../../../../src/sic/inner-voice-reusable-use.ts) retient les trois relations de fourniture, de nécessité et de cible. Ce fait s’applique au premier changement de région admissible aux gestes 4, 3 et 4 selon les vues. Les trois observations d’origine restent citées après un changement de niveau. Le nom du jeu, le niveau, les couleurs et les positions acquises ne servent pas de clés de décision.
3. **C09 et P09** · Après sélection, le changement de bordure doit réellement donner accès à la première application. À chaque retour, le [lecteur](../../../../src/sic/legend-recolor.ts) contrôle la légende, le champ, la marque et l’effet de l’intervention. Les tickets et les reçus identifient la commande effectivement exécutée. Le lecteur SRC conserve son choix déclaratif unitaire.
4. **P17 hors inventaire** · Le suivi employé sur [KEYD](../rs10o/README.md) distingue l’usage et le maintien de la condition. Ici 133 usages ont un effet et une marque persistante. Aucune expiration observée en jeu. Au L5 ordinaire, la sélection 44 dessert sept applications jusqu’au 51. Au L6, les gestes 67 et 78 dispensent respectivement d’une et de quatre commandes prévues. Les pixels de la dernière animation attestent ces quatre régions. Une réussite officielle sans ces pixels ne prouve pas l’effet physique.

## Retraits à état constant

| Ce que l’on enlève | Ordinaire | Reflet gauche-droite | Reflet haut-bas | Effet mesuré |
| --- | ---: | ---: | ---: | --- |
| C21 puis C28 séparément | 29 | 28 | 26 | La proposition de sélection du lecteur est suspendue dans chacun des deux essais. |
| C20, C24 ou la leçon séparément | 28 | 26 | 24 | La même sélection est proposée seule. |
| Une des trois références de l’apprentissage, tour à tour | 28 | 26 | 24 | La série n’est plus justifiée. |
| C09 après sélection | 28 | 26 | 24 | La série est close avant l’application. |
| C24 sur une application déjà prête | 2 | 2 | 3 | L’origine de la préparation cesse d’être citée. |

Les [comparaisons](ablation.json) portent sur les images de décision réelles, sans changer les autres prémisses. Elles ne prédisent pas ce que choisirait une autre stratégie après un refus. Les lecteurs sont aussi éprouvés avec une bordure ambiguë, un mauvais pigment, une légende modifiée et des budgets de un ou deux clics.

## Verbalisation et portée

Les 227 clics du lecteur sur les trois vues possèdent une proposition et une attente composées à partir des faits de l’étape. Le [compositeur](../../../../src/sic/choice-legend-recolor-rationale.ts) reçoit la région réelle, les exemples, le maintien observé et le nombre d’usages engagés. Les 204 clics des séries transférées citent l’observation d’apprentissage. Les textes de secours ne sont pas décomptés. Les trois autres actions ne font pas partie de cette mesure. Les contrôles concernent les clauses et leur rendu en mémoire. Le site n’a pas été publié ou vérifié pour cette expérience.

**Deux limites guident la suite** · Sur les six images initiales après permutation des axes, le lecteur ne reconnaît aucune légende. Sur les deux reflets, une paire de régions par vue possède le même triplet largeur, hauteur, surface. C20 ne suffit alors pas à proposer le transfert. Cette égalité seule ne prouve pas l’identité des formes.

## Vérification sans relancer le jeu

- `node docs/diagnostics/sic-raisonnement-symbolique/rs10p/verify.mjs` contrôle les [retours publics](temoins.json.gz), les 78 séries transférées, les ablations, les coupures et six altérations de preuves. Moteur figé en `c891f923672169667de5d1700e7adb5d2acb84cf`.
- `npm run test:sic-continuity` avec les 30 fichiers de référence vérifie aussi les six niveaux ordinaires de HOLE. Le [contrat](../../../../scripts/sic-palette-continuity.mjs) compare chaque clic, clôture, reçu et effet. Les suffixes non exécutés requièrent une preuve spécifique. Les contrôles historiques continuent à exiger la série entière.
- Typage et 1 275 tests sur 223 fichiers réussis. Pour reproduire la capture, régénérer les points de mesure de 10G pour ce SHA, les passer dans `RS_POINTS` et importer [observer.mjs](observer.mjs) avec `RS_VIEW` parmi `native`, `mirror`, `vertical`. [archive.mjs](archive.mjs) lit la racine des résultats suivie des trois vues dans cet ordre.
