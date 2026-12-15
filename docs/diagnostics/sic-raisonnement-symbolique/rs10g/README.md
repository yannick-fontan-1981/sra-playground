# RS-10G · Où interviennent les 28 cohérences et les 32 principes ?

[Tableau des 60 lignes](BILAN.md) · [111 jeux](jeux.csv) · [720 niveaux](niveaux.csv) · [Protocole préalable](PROTOCOLE.md) · [GitHub Actions](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49504245457)

**Les 720 crédits sont conservés.** L’écart de dix gestes vient de deux progrès connus. La principale limite scientifique est la distance entre les questions que le moteur sait poser et les interventions dont on peut mesurer l’effet sur une commande.

| Ce que mesure la trace | Résultat |
|---|---|
| Situations formelles reconnaissables | 28 sur 28. Chacun des 75 retraits d’une condition ferme la question sur le témoin minimal. |
| Questions ouvertes avant la décision à la source observée | 25 sur 28. Au moins une ouverture dans 3 111 des 11 910 décisions, sur 75 jeux. |
| Commandes liées par le registre | 10 cohérences sur 28, 295 gestes distincts sur 17 jeux. Pour 8 cohérences, une ouverture est aussi visible à la source du plan. |
| Choix comparés dans le registre | 5 cohérences, 43 décisions sur 6 jeux. Les 54 retraits unitaires changent 53 alternatives, réparties sur 42 décisions. |
| Calculs communs rencontrés | 30 principes sur 32. 25 interviennent en préparation et 22 au traitement d’un retour. La présence d’un calcul ne prouve ni l’utilité de son résultat ni son transfert. |

Les [comparaisons locales](comparaisons.json) portent sur C02, C11, C13, C20 et C24. Une même alternative peut dépendre de plusieurs prémisses. C13 est sensible sur 42 choix, dont certains dépendent aussi des quatre autres. DICO garde le même premier geste. Seule la commande sélectionnée est exécutée. Un retrait local n’établit pas la perte du niveau. Une commande figurant dans le [registre compact](interventions.json.gz) peut faire partie d’une suite déjà justifiée, sans nouvelle décision.

## Ce que le passage sur les 111 apporte

Un seul passage depuis L1 en mémoire continue au SHA `c921bd5569a656f7bb50f49e50c317a602824f98`. Même catalogue et mêmes plafonds que [06M](../rs06m/README.md) au SHA `06eee9b9aede30df9666006a39d6e04581a64dba`, dont les traces sont réutilisées. Chaque jeu respecte ses plafonds. Les [27 lots](lots.csv) avec un seul travailleur par jeu ont culminé à 20 simultanés. Les étapes de rejeu cumulent 1 h 57 min 16 s. Du lancement à la fin du contrôle GitHub, **13 min 28 s**. Les traitements locaux des archives sont séparés.

Les 19 558 gestes succèdent aux 19 568 de référence. Cinq réinitialisations et aucune annulation. Les commandes et effets des 107 autres jeux coïncident. Sur 718 niveaux le coût reste identique. Aucun niveau n’est plus coûteux. Le [premier écart de chaque jeu](ecarts.json) est repéré depuis L1, avec les gestes voisins et les questions disponibles lors de la préparation.

| Jeu | Niveau | Ancien → courant | Origine et portée de la comparaison |
|---|---|---|---|
| FUIT | L1 | 48 → 40 | Au troisième geste de la série préparée au geste 10, la direction choisie distingue les modèles de réaction. Le [retrait de la préférence C13 de P23](../rs09o/README.md) ramenait le coût à 48. Le présent registre omet cette dépendance du geste 12. |
| SPOR | L1 | 14 → 12 | Geste 11, une combinaison remplace un clic sans effet. [07H](../rs07h/README.md) avait isolé une décision collective, [07I](../rs07i/README.md) le réexamen après contradiction. La voie directe informée fait aussi bien. L’ouverture n’est pas visible ici au départ du geste. |
| SS09 | L1 | 133 → 133 | Le geste 20 remplace un clic par un déplacement. Aucune différence de coût sur les huit niveaux. |
| VOIS | L6 | 71 → 71 | Au geste 26 du niveau, le choix de site varie. Les calculs de correction et d’état intermédiaire sont appelés, sans essai local de retrait sur cette commande. |

Le pilote expérimental de 06M n’est plus injecté. Les deux états ne diffèrent donc pas par un seul facteur. Le registre passe de 137 gestes liés à 295. Les dix cohérences liées comprennent désormais C04, C12, C15, C16 et C18. C01, C08 et C25 sortent de cette liste. C11 et C24 remplacent C08 et C25 parmi les cinq qui changent une alternative locale. Le total reste de 42 choix modifiés sur 43. Une hausse des annotations ne mesure pas une hausse de capacité. Les précédents résultats ciblés restent attachés à leur version.

## Où intervenir ensuite

- **C08 et C25**. Sur SS05, 11 retours ouvrent une question de dépendance sans ouverture à la source avant commande. Aucun des 111 jeux ne montre C25. Sur SS10, les deux sont déjà disponibles avant décision. Tester ce qui autorise le maintien d’un effet, sa perte et sa reprise. Exiger la décision qui les distingue et la condition qui pourrait l’invalider.
- **C12**. Sur SIGN et SMLP, les huit ouvertures de retour et les huit commandes liées témoignent d’une réutilisation temporelle possible. Pour vérifier la transmission, identifier les deux occurrences antérieures qui autorisent le prochain choix. Le [retrait de phase](../rs10e/README.md) en offre un contrôle antérieur.
- **P07 et P14**. L’absence d’annulation empêche de conclure sur P07 dans ces parties. Les [essais de récupération](../rs10c/README.md) restent distincts. P14, absent dans les 111, apparaît sur SS11. Une relève doit conserver le signal pendant le remplacement pour être qualifiée de continue.
- **PRSM**. L’ancienne comparaison de mesures tient le parcours des deux premiers niveaux. Tester la migration sur des hypothèses concurrentes avec les mêmes faits et un témoin de retrait. Conserver l’équivalence avec la règle informée comme critère suffisant à connaissances égales.

## Témoins locaux hors des 111

Les [trois compléments](complements.json) retrouvent les mêmes 467 commandes, empreintes d’images de départ, positions dans les séries et lecteurs que les préfixes de [09G](../rs09g/README.md). Ces contrôles ont leurs propres plafonds. SS10 et PRSM utilisent le moteur de 10F avec l’observateur préparatoire qui déduplique une ouverture entre phases. SS11 utilise le SHA de la campagne et distingue les phases. Conserver les ouvertures observées de SS10 et PRSM comme minimum.

| Parcours SIC depuis L1 | Gestes par niveau | Lecture |
|---|---|---|
| SS10 L1–L2 | 73, 61 | C08 dans 21 décisions sur 55 et C25 dans 3. Aucun geste attribué par le registre. |
| SS11 L1–L8 | 63, 29, 17, 31, 40, 34, 44, 67 | 325 gestes. C19, C04, C13 ou C20 accompagnent 12 gestes aux deux derniers niveaux. Aucune comparaison locale dans le registre. |
| PRSM L1–L2 | 4, 4 | Comparateur historique, aucune ouverture du catalogue commun enregistrée. P28 est le seul calcul suivi appelé. |

## Contrôle sans rejouer les jeux

Depuis la racine du dépôt, avec Node 24, `node docs/diagnostics/sic-raisonnement-symbolique/rs10g/verify.mjs` contrôle les tableaux, les 501 témoins, les retraits et la correspondance des comparaisons avec les commandes. `tableau.mjs` vérifie le bilan. Les [3 108 lignes de questions](questions.csv), les [3 552 lignes de principes](appels.csv) et les [présences simultanées](ensemble.csv) utilisent des unités différentes. `before` exige la source exacte de la décision. `onReturn` exige la nouvelle observation du retour. `elsewhere` conserve les reprises d’autres observations, y compris des lectures rétrospectives. `targeted` et `enumerated` peuvent concerner la même ouverture. `joint` ne prouve aucun lien causal. Pour P28, la présence d’une raison de clôture n’identifie pas à elle seule une interruption imputable à ce principe.

Le [contrôle des traces brutes](controle.mjs) rapproche chaque commande et retour du ticket et de l’image. Pour reproduire l’agrégation à partir des archives, sous la racine locale des mesures, garder `06M/catalogue/rs05b-*/strict.jsonl` avec sa révision et les artefacts correspondants dans `10G/catalogue` avec les réponses GitHub `run.json` et `jobs.json`. Lancer `analyse.mjs <racine> --save` puis `tableau.mjs --save`. Le [contrôle des compléments](complements.mjs) attend aussi les archives locales de 09F et 09G et les fichiers de 10G indiqués par le script. Les résultats compacts n’autorisent pas à rejouer l’intégralité du moteur. Aucune mesure de phrases composées n’est déduite des identifiants.
