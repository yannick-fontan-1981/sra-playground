# U848a — Réutiliser une intervention qui change plusieurs éléments distants

[Programme G](U834-generation.md) · [M](U836-affinites.md) · [R](U838-coherences.md) · [Base U846](U846-resultats.md)

## Périmètre

G3, vingt silences historiques, en vérifiant les 40 départs de développement de A et B. Les traces de développement ont déjà servi. LOGI a motivé la question après deux interventions. Un essai de mise au point a déjà atteint son premier crédit en quatre gestes. Le gel précède la comparaison systématique, il ne transforme pas cette observation en découverte indépendante. Aucun privilège, mémoire C, indice de jeu ou décision tierce. H, U447z, les 900 formes, les confirmations et le jury restent intacts.

## Ce qui est donné et ce qui est à trouver

Le modèle reçoit par code l’idée de familles visuelles stables, un alphabet binaire par famille, une hypothèse révocable de transport d’une différence, deux hypothèses concurrentes d’uniformité des effets et les relations logiques permettant de justifier une intervention. Les tailles, positions, couleurs, correspondances, dépendances, signes attendus, chemin et opérations nécessaires ne sont pas fournis. Deux clics observés et trois images ordinaires sont le point de départ. Les commandes sont celles du moteur K déjà en place.

1. Repérer des lieux dont les états se modifient séparément aux contacts et un autre ensemble dont les changements sont visibles ailleurs. Les deux effectifs peuvent différer. Une bordure et son intérieur ne comptent qu’une fois si centres et changements historiques coïncident. Une lecture ultérieure divergente suspend la relation.
2. M recherche un raccordement entre distinction des lieux, répétition des réponses, disjonction et influence. L’auteur des implications est humain. Le moteur retrouve leur composition et instancie les rôles. Un passage unique, la fermeture directe, l’ordre inversé et la mise à plat sont mesurés séparément.
3. Éprouver dans une recherche bornée les combinaisons d’effets déjà observés qui peuvent rendre les indications concordantes. Si rien n’est accessible, proposer une intervention sur un membre encore non mesuré, avec prévision locale et abstention sur l’effet distant. Chaque projection soumise à l’arbitrage est recalculée depuis les observations. L’essai d’une commande nouvelle consomme une enquête et une sonde.
4. Un démenti invalide le transport hors contexte. Une concordance effectivement observée sans crédit retire ce but supposé pour l’épisode. Un crédit sans image ne confirme aucune prévision de couleur. Les états, projections et lettres locales sont réinitialisés au crédit. Aucun transfert persistant revendiqué.

## Contrôles gelés

| Bras | Intervention |
|---|---|
| prior, model | U846 puis ajout de la relation |
| legacy, alone | même contraste sans le précédent arbitrage des rôles R |
| short, direct, flat, permuted | un passage, fermeture directe, appariement à plat ou ordre inversé |
| passive, last | retrait du droit d’agir au premier usage ou seulement à l’application, après prévision |
| known, sample | interdire l’enquête sur un membre absent ou garder les essais sans la recherche d’accord |
| greedy | une seule opération simulée à la fois |

Les deux bras sans R retirent le réglage de rôles antérieur. L’idée d’accord des effets reste donnée dans la nouvelle compétence. Le croisement ne mesure donc pas la nécessité de toute attente de cohérence. Vérifier les pertes au niveau de chaque ouverture et le premier geste divergent, y compris en cas de même score. Mesurer les gestes, expansions, arêtes, enquêtes, branches, coût des rattachements avant simulation, relectures et temps. La réutilisation immédiate d’une différence déjà observée, son intérêt causal, la persistance après redémarrage et le transfert indépendant ont chacun leur propre verdict.

```powershell
node --test tests/unified/response-operations.test.mjs
node scripts/unified/influence-study.mjs ../u-lab/U848-matrix model,prior,short,direct,flat,permuted,passive,last,known,sample,greedy,alone,legacy 4
```

Exécuter sur le commit de cette fiche dans une copie propre et un répertoire de sortie neuf. L’examinateur rejoue les commandes depuis la première image. Les noms de population et le verdict n’entrent pas dans le raisonnement. Aucune promotion.
