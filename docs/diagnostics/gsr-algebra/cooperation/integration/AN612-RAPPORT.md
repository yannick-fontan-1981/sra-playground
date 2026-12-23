# AN601–612 · Construire des plans à partir des conditions de victoire

**Après une victoire locale, les conditions apprises permettent de réussir 32 des 34 départs testés.** La régression sur les transitions déjà observées en réussit 30. Les gains sont COMB et SP80. Avant toute victoire locale, les plans transférés restent moins fiables que la poursuite d’un déplacement visible.

[Protocole](AN601-PLAN.md) · [Résultats détaillés](AN612.json) · [Rejeux natifs](AN612-replay.json) · [Contrôleur autonome](../../../../../src/gsa/goal-controller.mjs)

## AN601–606 · D’une prédiction à un plan

À partir des deux premiers essais AN576 et des réponses de calibration au premier geste, le [constructeur de programmes](../../../../../src/gsa/finish-programs.mjs) réutilise les prédicats d’ordre d’AN600. Il ajoute les occurrences, la durée depuis la dernière action, les répétitions consécutives et les événements intercalés. Refaire une action redémarre son intervalle. Un contre-exemple à la commande finale contraint la règle suivante.

Le [planificateur local](../../../../../src/gsa/local-planner.mjs) cherche quelle préparation ajoutée à l’historique actuel satisferait les conditions d’une commande gagnante. Il teste les sous-séquences des préparations positives, les gestes seuls et les paires réordonnées, dans la limite des gestes restants. Une nouvelle route exclut les séquences complètes connues. Les essais infructueux et les actions illégales au pas courant sont filtrés. Chaque nouvelle observation permet de recalculer le plan. Cette recherche est bornée et peut manquer une préparation.

### Test après apprentissage local

Neuf jeux ayant réussi en un ou deux essais, jusqu’à quatre ouvertures par jeu, huit gestes par départ. Les branches utilisent exactement les mêmes ouvertures. Ces 34 départs concernent les mêmes neuf premiers niveaux.

| Stratégie | Passages sur 34 | Séquences gagnantes différentes des exemples | Fins inédites |
|---|---:|---:|---:|
| Rappel avec reprise du suffixe | 25 | 17 | 8 |
| Régression sur le graphe observé | 30 | 23 | 1 |
| Programme révisé cherchant une route nouvelle | 30 | 29 | 5 |
| Graphe prioritaire puis programme révisé | 32 | 25 | 3 |

Le rappel peut aussi atteindre une fin différente après un changement de préfixe. La nouveauté stricte d’une fin exige que la paire état observable et commande n’apparaisse dans aucun des deux premiers essais. Une simple variation de préfixe peut suffire à changer une séquence. La recherche de nouveauté perd ELAS sur l’ouverture 0 et SP80 sur l’ouverture 0. La dernière stratégie a été définie après analyse de ces résultats puis exécutée sur les 34 départs. Elle conserve les 30 passages du graphe. Sept départs font intervenir un programme, cinq réussissent et deux sont des gains nets.

- **COMB, ouverture 1.** Le modèle propose 0 puis 1 pour préparer une alternance. Le passage arrive dès 1, 0, 1, avant la fin prévue. Les trois suppressions et toutes les substitutions isolées échouent. Le plan a été utile, sa prédiction de l’instant du passage était fausse.
- **SP80, ouverture 3.** Après 3, 3, la commande 4 échoue. GSA révise la condition de répétition en condition de durée et prépare 3, 4. La suite gagnante 3, 3, 4, 3, 4 peut être raccourcie en retirant le premier 4. La croyance sur la durée reste à éprouver.

[AN606](an606.mjs) a testé les cinq fins inédites de la variante visant la nouveauté, soit 105 substitutions et des suppressions, pour 448 gestes supplémentaires. Aucune substitution du dernier geste ne gagne et aucune suppression du dernier geste ne suffit. Il s’agit d’effets sur des parcours précis, sans preuve de nécessité universelle.

## AN607–611 · Transfert avant une première victoire

Le [module de transfert](../../../../../src/gsa/program-transfer.mjs) aligne les commandes par type et par effets observés avec le module de différences d’intervention. Il conserve l’identité des actions répétées et impose des rôles distincts. Huit jeux de développement apportent des observations historiques. Toute la famille du destinataire est exclue. Le banc instancie 8 324 candidats sur 106 jeux, avec abstention possible. Ce compteur mesure la disponibilité des programmes.

La [politique initiale](https://github.com/yannick-fontan-1981/sra-playground/commit/f29f3d9aae3306aa3fc5103d77be61bf19cf95bb) a été figée avant AN610 et AN611. Les deux premiers essais sont les reçus AN576. Après deux échecs, le troisième est joué dans le moteur natif. Après une victoire antérieure, cette première comparaison conserve le troisième essai du témoin. AN611 change l’ouverture sur les 128 jeux encore ouverts. Le budget reste de 3 × 8 gestes par premier niveau, en plus de la calibration commune AN505.

| Politique | AN610 sur 137 | AN611 sur 137 |
|---|---:|---:|
| Amplitude maximale | 11 | 11 |
| Poursuite du déplacement puis amplitude | 12 | 11 |
| Programme sans révision | 10 | 10 |
| Programme sans bonus de désaccord | 11 | 10 |
| Dernière commande seule | 10 | 10 |
| Transfert libre | 10 | 10 |
| Transfert adaptatif | 11 | 10 |

Sur AN610, le transfert adaptatif intervient sur 93 jeux et modifie 257 décisions immédiates par rapport à l’amplitude. Il conserve POLA et SPOR. Sur AN611 il perd POLA. Ni le désaccord ni le transfert n’apportent de niveau supplémentaire face au meilleur témoin. La répétition d’une translation observée ajoute LS19 sur l’ouverture fixe.

## AN612 · Arbitrage dans un joueur unique

La première intégration interrompt parfois une préparation utile et perd POLA. La variante finale, exploratoire, privilégie le mouvement observé puis l’amplitude avant la première victoire. Ensuite elle cherche d’abord une route vérifiée avec la régression existante, puis active les programmes locaux si nécessaire. Le transfert inter-jeux demeure accessible dans les variantes expérimentales. Le nouveau contrôleur est utilisé par le banc GSA sans appel au joueur SIC.

Deux séries appariées ont réexécuté le troisième essai sur les 137 jeux, y compris les neuf déjà gagnés. Sur la seconde série l’ouverture diffère des deux campagnes précédentes pour les 137 jeux. Les deux premiers essais sont partagés dans toutes les branches. La comparaison assure que le témoin mécanique et la variante finale agissent à l’identique avant une victoire locale.

| Variante | Ouverture fixe, niveaux / essais | Autre ouverture, niveaux / essais |
|---|---:|---:|
| Mouvement et graphe | 12 / 22 | 11 / 22 |
| Intégration avec transfert actif | 11 / 21 | 10 / 21 |
| Mouvement, graphe puis programme local | **12 / 23** | **11 / 22** |

Le gain attribuable au programme local sur l’ouverture fixe est le troisième essai de COMB, déjà réussi précédemment. Les trois jeux ajoutés aux neuf d’AN576 sont LS19, POLA et SPOR. Ils étaient déjà présents dans l’union de variantes antérieures. Aucun jeu inédit dans l’historique n’est revendiqué. Sur les 35 jeux hors développement, cinq premiers niveaux sont réussis. Ces jeux ont déjà servi à des évaluations. Aucune régression d’essai de la variante finale face à AN576. Seuls les premiers niveaux sont testés.

Les 685 passages comptabilisés dans toutes les variantes partagent des préfixes et des essais. Les 74 séquences gagnantes distinctes ont été rejouées depuis le départ avec vérification des états et du compteur natif.

## Reproduction

442 tests d’intégration réussis, aucun ignoré. Node 24 depuis ce dossier. Les scripts sans `--write` confrontent leurs résultats aux reçus. Le banc local enrichi des sondages AN592 et AN599 est comptabilisé séparément dans le JSON et ne participe pas à la politique finale.

```powershell
node an608.mjs
foreach ($i in 0..2) {
  node an605.mjs --part=$i
  node an605.mjs --part=$i --guard
  foreach ($mode in '--plans','--joint-plans','--guard-plans') {
    node an597.mjs --part=$i $mode
    node an597.mjs --part=$i $mode --fresh
  }
}
node an606.mjs
node an540-replay.mjs --plans
node an612.mjs
node --test --test-concurrency=2 "*.test.mjs"
```

## Reprise

AN613–624 proposés. Apprendre des conditions d’arrêt et d’annulation avec des expériences qui comparent une préparation complète, écourtée ou interrompue. Séparer le signal de progression du simple changement visible. Avant de confier une décision au transfert, tester la conservation de l’effet prédit sur la commande locale. Comparer au contrôleur prudent sur de nouveaux départs et déclarer les résultats par niveau et par essai.
