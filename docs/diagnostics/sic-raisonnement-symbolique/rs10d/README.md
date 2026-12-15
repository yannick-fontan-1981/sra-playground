# RS-10D · Quand l’annulation mérite son coût

[Protocole](PROTOCOLE.md) · [Désaccord initial](avant.json) · [Comparaisons](comparaison.json) · [Parcours habituels](parcours.json) · [Observations](observations.json.gz) · [Vérificateur](verify.mjs)

[Le calcul P27](../../../../src/sic/inner-voice-recovery-value.ts) est commun aux [compteurs](../../../../src/sic/inner-voice-undo.ts) et au [circuit](../../../../src/sic/pressure-return.ts). Il faut comparer ce qu’il reste à faire depuis la même décision. Une annulation coûte un geste, auquel s’ajoute la suite après retour. À égalité, poursuivre. **C17** ouvre l’hypothèse de revenir sur une transition constatée, si le contrôle opposé est disponible. **C24** vérifie l’origine des prémisses de la relation à conserver. Le contrôle effectif de [P07](../rs10c/README.md) après annulation reste nécessaire.

Le calcul chiffre aussi les conséquences d’un contrôle sans effet ou d’un souvenir inutilisable lorsque ces issues sont possibles. Il exige que le pire coût admis reste meilleur et couvert par le budget. Aucune fréquence d’échec du transport n’est estimée. Les [12 348 comparaisons de coûts et d’issues](../../../../tests/sic-inner-voice-recovery-value.test.ts) sont symboliques. Dans les parcours natifs, le service offre une annulation contrôlée ou la refuse. Une source manquante interdit de compter sur sa récupération.

## Équivalence avec une règle directe informée

Moteur `f837f237890d20aae061d31bc52a94dc373c44c2`. L’[expérience](trajets.mjs) présente les mêmes commandes et effets publics aux deux calculs. Après identification d’un câblage, une règle directe énumère indépendamment les sous-ensembles de commandes encore disponibles. Les additions modulaires commutent dans cette tâche. La règle calcule la plus courte suite de chaque côté du retour. Les premiers choix sont communs.

| Série réservée | Images de départ | Simulations réussies sur 320 | Décisions comparables | Annulations | Désaccords |
| --- | ---: | ---: | ---: | ---: | ---: |
| RLAI | 160 | 320 | 320 | 13 | 0 |
| RSRV | 160 | 320 | 302 | 7 | 0 |

Les 622 décisions retrouvent **les deux coûts et le même choix**. Les 18 autres essais ne présentent aucune décision comparable avant leur terme. Chaque retour retenu sauve ici une suite impossible. L’intérêt d’une annulation simplement plus courte est vérifié sur le circuit. Les résultats établissent une équivalence pour ce jugement, sur ces distributions. Ils ne mesurent ni une meilleure ouverture ni une supériorité générale.

## Retraits séparés sur les tickets exécutés

Le [service natif](natifs.mjs) reprend les 20 configurations avec retour et leurs câblages opposés. Le [retrait](intervention.mjs) intervient uniquement pendant P27, après le même premier clic. Il laisse l’expérience d’origine et la mémoire ultérieure disponibles.

| Condition | Salles réussies | Gestes, échecs inclus |
| --- | ---: | ---: |
| Deux questions présentes | 20 sur 20 | 82 |
| Retrait C17 | 0 sur 20 | 42 |
| Retrait C24 | 0 sur 20 | 42 |
| Câblages opposés | 20 sur 20 | 42 |

La première commande après la réponse change sur 20 essais pour chaque retrait. Les retraits partagent les mêmes salles. Quand C17 manque, la provenance reste connue. Quand C24 manque, le retour est envisageable et l’emploi du savoir reste incertain. Cette sélection de cas démontre la dépendance au calcul. Aucun crédit de plus n’est attribué au catalogue.

**SS10**, depuis L1. Le départ commun demande 73 gestes. Le L2 ordinaire en prend 61. Dans le laboratoire, le geste 61 du L2 libère une plaque. La comparaison des deux omissions est alors établie. Revenir coûte un geste, réparer en coûte 23, repartir de l’entrée et rouvrir en coûte 47. La décision active coûte 85 gestes jusqu’au crédit du L2. Chacun des deux retraits préfère le trajet et retrouve la porte ouverte au geste 84 puis le crédit en 114 gestes. Cette lecture préalable évite l’annulation suivie d’un oubli qui avait épuisé le budget [en 10C](../rs10c/README.md). Dans le parcours ordinaire la sortie directe reste préférable.

## Une décision en cours de série

RLAI et RSRV conservent six niveaux en 16 et 18 gestes. Sur une commande de RSRV L5, le calcul ne pouvait pas encore comparer les deux suites. Une prédiction du geste suivant avait été établie dans la scène projetée. Le [raccordement](../../../../src/sic/conditional-choice.ts) contrôle la scène réelle, les ressources, la commande, les hypothèses et leurs conséquences sur la nouvelle observation avant de rattacher cette prédiction à son geste. Le [test en cours de série](serie.mjs) refuse les cinq reprises altérées sur la même observation.

Une seconde exécution de RSRV depuis L1 sur `e2841b4a6dc00db711835faea1e9c657585527c3` [confirme](reprise.json) les mêmes 18 commandes et les mêmes observations de départ. Le deuxième geste du L5 produit maintenant une comparaison vérifiable. Poursuivre coûte deux gestes et revenir puis repartir en coûterait quatre. L’annulation sur ce cas est simulée pour vérifier la mémoire. Seule la poursuite est jouée. Les 640 essais précédents restent rattachés à leur moteur initial.

Depuis ce répertoire, `node verify.mjs` vérifie les commandes, coûts, retraits, reprises et le [cas de contradiction](avant.mjs). Typage, 973 tests ciblés et continuité des 202 niveaux protégés conformes. Aucun texte généré n’est revendiqué.
