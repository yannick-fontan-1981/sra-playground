# U942b · Le bénéfice immédiat et la connaissance manquée

[Gel](U942-protocole.md) · [46 parcours, 8 416 commandes](evidence/U942b-history.json.gz) · [Examinateur](../../scripts/unified/readiness/continuation-results.mjs) · [Effet A+B de référence](U938-resultats.md) · [Étape suivante](U944-protocole.md)

## SS08, les deux reprises comptent

La première reprise autorisée après le geste 59 du niveau 4 évite un arrêt. Limiter ce droit à une seule fois dans le même contexte laisse le modèle aller jusqu'au geste 62, puis il s'arrête malgré une projection valide. Après la seconde surprise, les deux conditions partent de 110 961 transitions et zéro recherche de trajet et paient les mêmes six transitions de nouvelle projection. La seconde autorisation rend possible le geste 4 au choix 63 et les cinq commandes suivantes.

| Usage permis | Gestes de la partie | Gestes au quatrième niveau | Crédits |
|---|---:|---:|---:|
| Aucun, calcul conservé | 173 | 59 | 3/8 |
| Un seul | 176 | 62 | 3/8 |
| Répété si justifié | 182 | 68 | 4/8 |

Dans cette trajectoire, l'accès au premier geste de reprise est nécessaire pour atteindre l'occasion suivante. L'effet du second droit est localisé par comparaison à préfixe identique. Le gain reste présent même sans héritage des mouvements, matériaux et priorités de décomposition. La réussite est locale au calcul révisé pendant le niveau. Le cinquième reste ouvert.

## SS18, perdre l'occasion d'apprendre

Le retrait payé de la continuation conditionnelle et la continuation autorisée réussissent tous deux le premier niveau, en 57 et 59 gestes. Le premier parcours réduit au geste 46 deux lois à une grâce au retour de la commande 1. Il enregistre une permutation pour le participant d'indice local 2. La seconde trajectoire laisse cette mesure de côté. Les deux autres découvertes observées sont des translations.

Les trajectoires commencent le deuxième niveau avec la même image, la même échéance et le même budget. Leur huitième geste diffère après sept images et commandes identiques. Sans reprise conditionnelle, la commande 5 survient au terme d’un calcul d’activation portant sur deux plaques. La variante permissive émet la commande 3. Retirer l'usage des lois de mouvement dans la trajectoire précédemment victorieuse donne les douze mêmes commandes au niveau 2 que la trajectoire permissive, puis un arrêt.

| Héritage dans K | Sans autorité de reprise conditionnelle | Avec autorité | Effet de la reprise |
|---|---:|---:|---:|
| Tous | 8/8 | 1/8 | −7 |
| Sans matériau, sans priorité de décomposition ou sans les deux | 8/8 dans chacun | 1/8 dans chacun | −7 |
| Sans lois de mouvement, à chacune des quatre autres combinaisons | 1/8 | 1/8 | 0 |
| Lois consultées, application retirée | 1/8 | 1/8 | 0 |

La consultation payée n'assure donc pas la réutilisation effective. À matériau et ordre fixés, la présence du droit d'appliquer les lois de mouvement et celle de la reprise conditionnelle ont une interaction de **−7 niveaux**. Inverser la variable en retrait de mémoire donne +7 dans le champ technique `interaction`. Ce terme positif exprime l'effacement d'un contraste par une autre perte. Les huit niveaux ne sont jamais restaurés dans la trajectoire permissive.

**Portée.** L'emploi des lois de mouvement est causal dans le contexte qui les a acquises. La troisième loi est une piste précise pour ce qui a été perdu. L'isoler parmi les autres demande le [retrait fonctionnel suivant](U944-protocole.md). L'aptitude à rechercher activement une telle mesure avant de choisir un trajet reste à établir. Le premier parcours est celui du témoin conditionnel privé d'autorité, identique en gestes à la politique prudente. Les mécanismes de conservation sont enseignés, les affectations de mouvements sont apprises en ligne. Pas de transfert durable.

Le [vérificateur](../../scripts/unified/readiness/history-accounts.mjs) reconstitue l'ordre, contrôle les dix références de U938b, les préfixes et les paiements jusqu'à la première autorisation. La révision [0620f4b32](https://github.com/yannick-fontan-1981/sra-playground/commit/0620f4b32309f10815442ca4bc34a1dbab9dc3fe) est dédiée au développement. Les pertes ne doivent pas être ajoutées ou soustraites de nouveau au tableau des 40 jeux.

~~~sh
node scripts/unified/readiness/continuation-results.mjs
~~~
