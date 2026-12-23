# AN613–624 · Vérification causale avant la première victoire

**GSA gagne 10 premiers niveaux sur 137 au départ à froid.** Le témoin local en gagne 9 dans la série initiale et 10 dans la seconde. Le gain initial sur COMB vient de la correction d’une répétition après défaite. Aucune victoire supplémentaire n'est attribuable à une analogie inter-jeux vérifiée.

[Protocole](AN613-PLAN.md) · [Mesures par politique](AN624.json) · [Rejeux](AN624-replay.json) · [Interventions sur la correction](AN624-repair.json)

## Conditions de mesure

Le banc historique AN505 contenait déjà une réussite de calibration et 106 secondes origines sur 137 identiques à la première image. Les 12 niveaux atteints sous AN612 restent une référence avec calibration. Les nouvelles parties commencent à l’écran initial. Pas de trajectoire antérieure du destinataire, de solution du même jeu, de lecture de ses règles ni d’appel au joueur SIC pour agir. Le code sert au chargement du jeu et des semences. La famille sert à exclure les sources. Le joueur dispose du menu borné de commandes publiques AN469. Les commandes de pointage n’épuisent pas toutes les cases cliquables.

Chaque politique dispose de trois essais de huit gestes maximum sur le premier niveau, réinitialisation entre essais, arrêt au premier passage natif. Toute vérification effectuée en ligne est décomptée. Les préfixes strictement communs sont mutualisés et comptés dans chaque branche. Les 35 jeux hors développement ont déjà été examinés lors des lots précédents. « À froid » décrit les informations dont dispose l’agent, et ne signifie pas que les jeux sont inconnus des concepteurs.

## AN613–616 · Construire un test d’analogie

Le [banc source](an614.mjs) reprend les préparations d’AN608 dans huit jeux de développement. À préfixe et suffixe identiques, changer un seul geste doit produire une différence visible avant la fin et faire échouer la suite gagnante. Les deux suites doivent être exécutables en entier. Les 4 580 gestes de préparation hors cible donnent 371 contrastes. Des contrastes peuvent partager une trajectoire. Ils établissent une dépendance sur ces parcours particuliers.

Le [capteur](../../../../../src/gsa/causal-sensor.mjs) décrit le mouvement, le changement de palette et les relations entre objets suivis avec Logos et MotionTree. Le vecteur de contraste soustrait les observations binaires et ajoute le signe d’une variation d’amplitude normalisée supérieure ou égale à 20 %. La similarité est deux fois le produit scalaire divisé par la somme des normes 1, avec dénominateur minimal 1. Un signe opposé constitue un veto. Le seuil de soutien de 0,5 est une convention expérimentale.

## AN617–621 · Un effet conservé ne garantit pas la même fin

[Politique figée avant les parties](https://github.com/yannick-fontan-1981/sra-playground/commit/b09043aedfb5246e1680689a3f59cbf6bb0d872b). Le [sélecteur](../../../../../src/gsa/cold-analogy.mjs) associe les commandes par type et rôle en excluant la famille entière. Il choisit une expérience à partir de la scène de départ et du menu. Une empreinte fixe le programme avant observation. Les deux premières tentatives reprennent le même préfixe puis divergent sur la commande prévue. Une fois le test exécuté, le joueur poursuit l’exploration locale. À la troisième tentative, le transfert vérifié s’abstient sans soutien et peut interrompre une suite contredite par l’observation.

| Observation sur les 137 jeux | Nombre |
|---|---:|
| Contraste soutenu | 33 |
| Au moins un signe opposé | 23 |
| Contraste insuffisant | 47 |
| Réponse absente ou terminale | 3 |
| Aucune correspondance disponible | 31 |

| Politique AN620 | Passages | Réserve sur 35 |
|---|---:|---:|
| Exploration locale sans sondage imposé | 9 | 4 |
| Sondages puis choix local | 8 | 4 |
| Sondages puis programme direct | 7 | 3 |
| Préparation seule si soutenue | 8 | 4 |
| Transfert vérifié | 8 | 4 |
| Transfert sur contraste opposé, témoin | 8 | 4 |

La vérification préserve COMB face au transfert direct. Le choix local après les mêmes sondages le conserve aussi. La politique vérifiée modifie 32 parcours face à ce choix local, sans gain net. Elle perd FITE et TRIA et gagne COMB face à l’exploration locale sans sondage imposé.

[Contre-épreuve AN621](an621.mjs), 821 gestes hors budget, isolés du joueur. Sur les 106 jeux appariés, **aucune des 106 séquences proposées ne gagne telle quelle**. Deux variantes où un geste a été remplacé gagnent, sur ONDE et REGN. Sur les 33 contrastes soutenus, seules sept observations ultérieures non terminales sont disponibles par branche. Cinq sont compatibles avec la prédiction dans chacune des deux branches. Ce résultat ne montre aucune supériorité de la préparation proposée.

## AN622–624 · Utiliser l’exploration locale comme contrôle

[Seconde politique figée](https://github.com/yannick-fontan-1981/sra-playground/commit/e40717f74774cc071235085b8031d6b86c503569) après analyse d’AN620. Pour chaque paire d’ouvertures couverte, une prédiction est enregistrée avant les parties. Le joueur réutilise ses deux premières ouvertures spontanées, sans imposer de gestes. Trente jeux offrent une comparaison, dont six soutiens, neuf oppositions et quinze cas incertains. Les 107 autres ne fournissent pas de paire liée et évaluable. Les réponses à ces gestes ne servent pas à choisir rétroactivement une autre prédiction.

La [correction locale](../../../../../src/gsa/contrast-repair.mjs) intervient si une défaite réelle clôt une répétition. Elle intercale une autre commande déjà observée comme active, puis reprend un geste de la séquence. Cette variante a été conçue après examen des échecs initiaux. Sur ce panel, elle se déclenche uniquement sur COMB.

| Politique | AN622, série initiale | AN623, autre semence |
|---|---:|---:|
| Locale | 9 | 10 |
| Transfert direct après exploration | 9 | 10 |
| Transfert vérifié après exploration | 9 | 10 |
| Correction locale seule | 10 | 10 |
| Correction prioritaire et transfert contrôlé | 10 | 10 |

**COMB.** Deux défaites se terminent par une répétition du geste local 0. La troisième tentative 0, 1, 0 franchit le niveau. Les trois suppressions et les 21 substitutions légales isolées échouent lors de 69 gestes de contrôle indépendants. Sur la seconde semence, le témoin gagne également, en huit gestes au troisième essai contre trois pour la correction. Le mécanisme a une seule illustration sur ce panel.

Les dix jeux réussis sont AS66, COMB, FITE, GRAV, LS19, ONDE, POLA, REGN, SPOR et TRIA. Trois passent au premier essai, quatre au deuxième et trois au troisième. Cinq se trouvent dans la réserve. Le joueur final exécute 3 170 gestes par série. Aucune victoire nouvelle à l’échelle de l’historique du projet. Sur les 137 jeux, changer de semence modifie six états initiaux et 108 menus de commandes. Les deux séries ne constituent donc pas 274 univers indépendants.

## Reproduction

Node 24 depuis ce dossier. Sans `--write`, comparer les résultats avec les reçus. [AN624](an624.mjs) isole chaque série dans un processus car certains modules initialisent leur semence au chargement. Les 34 parcours gagnants dédupliqués à l’intérieur de chaque série ont été rejoués depuis le départ avec contrôle des états et du compteur. Les 450 tests d’intégration passent, sans omission.

```powershell
foreach ($i in 0..2) { node an614.mjs --part=$i }
foreach ($i in 0..2) {
  node an620.mjs --part=$i
  node an621.mjs --part=$i
  node an620.mjs --part=$i --natural
  node an620.mjs --part=$i --replicate
}
node an624-repair.mjs
node an624.mjs
node --test --test-concurrency=2 "*.test.mjs"
```

## Reprise

AN625–636 proposés. Tester la capacité d’un geste à rendre possible une action ultérieure, avec et sans préparation. Prédire quel objet répondra, où et pendant combien de gestes. Réserver une observation indépendante à la confirmation avant d’autoriser le transfert. Comparer aux mêmes sondages sans transfert et au joueur local avec correction. Priorité à une première victoire supplémentaire reproductible sur un jeu sans solution connue du joueur.
