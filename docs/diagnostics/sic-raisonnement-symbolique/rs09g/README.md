# RS-09G · Sept parcours avec le même moteur

[Point scientifique](POINT-SCIENTIFIQUE.md) · [Protocole](PROTOCOLE.md) · [Reçus par niveau](sessions.json) · [Comparaisons détaillées](comparaison.json) · [Vérificateur](panel.mjs) · [Contrôle HANO](HANO.md)

**29 des 31 crédits historiques retrouvés, soit 93,5 %.** Le moteur actif obtient 34 crédits, dont 5 au-delà du pilote. Le [premier contrôle commun](../rs08d/README.md) avait retrouvé 19 des 31 crédits. Le décompte est plafonné par jeu à la [référence historique](../rs05y/niveaux.csv). Les progrès de SS15 ne compensent donc pas les différences sur SS10 et SS13. Les sept parcours sont connus et six appartiennent à la même famille.

Mesure depuis L1 à la révision `a00b6012a65a50f8f9dd916472b967b740b56862`, avec la mémoire continue de SIC, un travailleur par partie, sans pilote. SS11 reprend intégralement [le reçu de F](../rs09f/linked.json). Une seule nouvelle session de chacun des six autres jeux. Les plafonds historiques sont conservés. SS10 dispose de 160 actions par niveau, PRSM de 150 et les autres jeux de 240. Le pilote de référence regroupe plusieurs versions de recherche. Ce tableau ne mesure pas l’effet d’un déploiement sur le site.

Les six nouvelles parties ont pris 22 min 55 s au total en série sur cette machine, de 23 h 15 min 35 s à 23 h 38 min 30 s le 14 décembre à São Paulo. La durée cumulée enregistrée dans les sept parties, y compris le reçu réutilisé, est de 24 min 33 s. Aucun nouveau rejeu de continuité. Ces temps incluent l’observation détaillée locale et ne permettent pas d’estimer la durée d’une campagne parallèle sur les 111 jeux.

## Les niveaux et leur coût

| Jeu | Pilote | Commun 08D | Retrouvés | Niveaux au-delà | Pilote sur niveaux communs | Actif sur niveaux communs | Gestes supplémentaires sur nouveaux niveaux | Première limite, gestes compris |
| --- | ---: | ---: | ---: | --- | ---: | ---: | ---: | --- |
| SS10 | 8 | 7 | 7 | — | 410 | 410 | — | L8 en 160 |
| SS11 | 8 | 5 | 8 | — | 327 | 325 | — | — |
| SS12 | 0 | 0 | 0 | — | — | — | — | L1 en 241 |
| SS13 | 5 | 0 | 4 | — | 275 | 280 | — | L5 en 241 |
| SS14 | 1 | 1 | 1 | — | 188 | 188 | — | L2 en 240 |
| SS15 | 3 | 0 | 3 | 4, 5, 6, 7, 8 | 130 | 144 | 517 | — |
| PRSM | 6 | 6 | 6 | — | 28 | 28 | — | — |

Sur les 29 mêmes crédits, 1375 gestes contre 1358, soit 17 gestes de plus (+1,3 %). Les crédits supplémentaires coûtent 517 gestes. Les tentatives sans crédit coûtent 882 gestes. Au total 2771 commandes et 3 contrôles. Les 1271 commandes dont l’indice de ticket est non nul indiquent une exécution en série. Le contrat de continuité existant est vérifié séparément.

- **SS10** conserve son premier parcours en 410 gestes avec une remise à zéro au L4. Les huit niveaux gardent les mêmes commandes et retours qu’en 08D. Le pilote trouvait l’ordre de cinq dépôts sur le dernier niveau en 153 gestes.
- **SS11** retrouve les trois crédits qui manquaient au moteur commun de 08D. Les deux gestes d’exploration de F se comparent au témoin direct de F. Le pilote historique essayait d’autres modèles et coûtait deux gestes de plus que le moteur actif sur l’ensemble du parcours.
- **SS12** garde 240 commandes et une annulation sans crédit. **SS13** retrouve les quatre premiers niveaux en 280 gestes. Au L5, 78 des 240 commandes servent à rétablir une référence expérimentale, avec une remise à zéro en plus. Il reste à vérifier ce que les essais suivants permettent d’apprendre.
- **SS14** conserve les 188 commandes du L1. Le premier choix du L2 change par rapport à [08E](../rs08e/README.md). La limite de 240 commandes reste atteinte. **PRSM** conserve ses 28 commandes. Ce jeu emploie encore le lecteur de mesure et de correspondance.
- **SS15** est comparé aux huit crédits obtenus en [09E](../rs09e/README.md). Les huit empreintes de fin de niveau et les 661 tickets correspondent au témoin. Sur SS13, les gestes et les retours des quatre niveaux crédités correspondent à [08K](../rs08k/README.md), avec des empreintes de tickets différentes.

## Quelle part des 28 cohérences est effectivement mobilisée ?

La première colonne numérique compte les observations distinctes où le générateur formule une hypothèse, la deuxième les commandes sur la même observation. Les trois suivantes viennent du registre de relations. **23 cohérences** sont ouvertes au moins une fois, **22** coïncident avec au moins une commande, **13** sont déclarées lues et **11** sont associées à au moins une proposition. Les lecteurs ne couvrent pas les mêmes chemins. Les nombres se chevauchent et ne doivent pas être additionnés.

| BCA | Ouvertures | Même observation qu’une commande | Lectures déclarées | Propositions | Exécutions attribuées par le registre | Jeux avec ouverture |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| C01 | 563 | 563 | 269 | 0 | 0 | SS10, SS11, SS12, SS13, SS14, SS15 |
| C02 | 562 | 562 | 269 | 0 | 0 | SS10, SS11, SS12, SS13, SS14, SS15 |
| C03 | 1 | 1 | 0 | 0 | 0 | SS15 |
| C04 | 4 | 4 | 2 | 2 | 0 | SS11, SS15 |
| C05 | 2 | 0 | 0 | 0 | 0 | SS11, SS15 |
| C06 | 1 | 1 | 1 | 1 | 0 | SS11 |
| C07 | 7 | 7 | 1 | 1 | 0 | SS11, SS15 |
| C08 | 290 | 237 | 2 | 2 | 0 | SS10, SS11, SS13, SS14, SS15 |
| C09 | 1 | 1 | 0 | 0 | 0 | SS10 |
| C10 | 2 | 2 | 0 | 0 | 0 | SS15 |
| C11 | 6 | 6 | 0 | 0 | 0 | SS13, SS15 |
| C12 | 0 | 0 | 0 | 0 | 0 | — |
| C13 | 45 | 43 | 2 | 2 | 0 | SS10, SS11, SS13, SS15 |
| C14 | 270 | 270 | 0 | 0 | 0 | SS10, SS13, SS14, SS15 |
| C15 | 0 | 0 | 0 | 0 | 0 | — |
| C16 | 0 | 0 | 0 | 0 | 0 | — |
| C17 | 0 | 0 | 0 | 0 | 0 | — |
| C18 | 0 | 0 | 0 | 0 | 0 | — |
| C19 | 4 | 3 | 1 | 1 | 0 | SS11, SS15 |
| C20 | 5 | 5 | 1 | 1 | 0 | SS11, SS13, SS15 |
| C21 | 2 | 2 | 0 | 0 | 0 | SS15 |
| C22 | 2 | 2 | 0 | 0 | 0 | SS15 |
| C23 | 1 | 1 | 0 | 0 | 0 | SS15 |
| C24 | 22 | 22 | 0 | 0 | 0 | SS10, SS13, SS15 |
| C25 | 19 | 19 | 1 | 1 | 0 | SS10, SS11, SS13, SS15 |
| C26 | 2 | 2 | 2 | 2 | 0 | SS11 |
| C27 | 3 | 3 | 1 | 1 | 0 | SS11, SS15 |
| C28 | 11 | 11 | 3 | 3 | 0 | SS11, SS15 |

Le registre d’[impact](../../../../src/sic/relation-impact.ts) a besoin d’un reçu appliqué ou d’une épreuve rattachée à la commande. Une lecture positive et le nom d’une commande proposée ne suffisent pas. Les plans multi-gestes de composition ne fournissent pas encore tous ces liens. Le témoin et les retraits de [09F](../rs09f/README.md) établissent pourtant une différence de choix au quatrième geste du L8 de SS11. Les cinq questions absentes du générateur sur ce panel sont C12, C15, C16, C17 et C18. Cette absence ne porte pas sur les autres familles. Le zéro du registre ne prouve donc pas une absence d’influence. Il faut également éviter d’attribuer à la BCA la totalité des crédits de ces lecteurs.

## Transfert rétrospectif hors de la série

[Les 30 transferts de HANO](transferts.json) reproduisent les six remplacements connus. Le calcul commun P14 sépare le maintien de l’occupation, la substitution et l’usage effectif. Les deux extrémités sont occupées dans les six cas. L’intervalle comporte toujours une place vide. Masquer cette vue laisse six résultats indéterminés. Trois nouveaux supports reçoivent une pièce que le précédent n’aurait pu recevoir selon le critère de largeur. Les trois autres sont libérés avant une première pose. [Vérification](supports.mjs) et [résultats](releves.json). Aucun gain en partie n’est attribué à cette lecture.

## Reproduire les contrôles

Lancer `node panel.mjs` et `node supports.mjs` depuis ce dossier. L’argument facultatif donnant le chemin de `.sic-iv08` réextrait les données depuis les reçus locaux complets. Pour un nouveau comparatif, réutiliser les résultats si le modèle, les entrées, la politique et les plafonds sont inchangés.

**Priorité · RS-09H** · Retrouver SS10 L8 depuis L1 par la construction de ressources intermédiaires. Expliquer pourquoi un appui qui ne rapproche pas immédiatement des objectifs permet d’en créer un autre. Contrôler le maintien des 410 gestes jusqu’au L7, la référence de 153 au L8, la possibilité de tenir en 150 et le rôle des preuves dans la commande retenue. Examiner ensuite SS13 L5 et les essais répétés sans nouvelle connaissance.
