# RS-05C · Une même fonction dans des dispositions différentes

13 décembre 2026 · [Protocole fixé avant code](PROTOCOLE.md) · [Résultats contrôlés](resultats.json) · [Tickets des essais](tickets.json)

**CONN L1 passe de 29 à 8 gestes. Les six niveaux en continu depuis L1 passent de 66 à 45 gestes, sans réinitialisation ni annulation.** Le gain de 21 gestes est entièrement acquis au premier niveau. Le jeu a été choisi après inspection de son parcours de référence. Il est distinct de CATR, UPST et Sinking Star.

| Parcours strict CONN | L1 | L2 | L3 | L4 | L5 | L6 | Total |
|---|---:|---:|---:|---:|---:|---:|---:|
| RS-05B | 29 | 5 | 10 | 4 | 9 | 9 | 66 |
| RS-05C | 8 | 5 | 10 | 4 | 9 | 9 | 45 |

Rejeux natifs locaux, un worker, mêmes budgets d'origine. Le [vérificateur](preuves.mjs) contrôle les plafonds, les commandes, les retours officiels et l'identité des mesures d'effet des niveaux 2 à 6. Version témoin `202035edbfc11ee707c90b2d6b17695657b24f97`. Version moteur RS-05C `3dc84b856c85821eed40bf5de74079cac46afbf0`. Branche expérimentale, aucune publication du site.

## Le raisonnement observé

Sur ce plateau, des barres de même apparence ont des fonctions différentes selon la place disponible à côté d'elles. Le geste 5 ajoute un élément au bout d'une série verticale sans effacer les trois précédents. Le moteur relève le pas de répétition, la surface ajoutée, sa relation de contact avec le contrôle, le côté libre et le côté déjà occupé. Il cherche ensuite des espaces où cette même opération pourrait produire un effet. Les candidats n'ont pas à reprendre les dimensions ou la couleur de la commande initiale.

La voie native [series-effect.ts](../../../../src/sic/series-effect.ts) associe le changement observé au clic, suppose une complétion (C02), et demande à Inner Voice de vérifier les conditions de chaque hypothèse. Elle départage une réponse limitée au site appris et une extension transférable (C13). Les règles sont spécialisées pour cette relation et utilisent le comparateur C13 et la fonction commune `review`. Le test de conformité relit aussi les faits avec la bibliothèque RS-04. L'équivalence fonctionnelle désigne ici l'opération de complétion. La totalité du catalogue C20 n'est pas exécutée en ligne.

| Geste | Clic appliqué, coordonnées à partir de zéro | Retour observé |
|---|---|---|
| 5 | (17,15) | Acquisition sur une série verticale |
| 6 | (49,15) | La zone prédite se remplit sur une série horizontale |
| 7 | (20,43) | La zone prédite se remplit sur une diagonale |
| 8 | (52,43) | Crédit officiel L1, passage au plateau suivant |

Les deux zones intermédiaires passent intégralement de la teinte vide à la teinte attendue. Au geste terminal, le plateau change de niveau. Seul le crédit est compté à ce geste, sans prétendre relire la dernière case sur le plateau suivant. Les commandes inédites immédiates de même priorité restent seules en concurrence. Un silence retire la commande essayée du choix sur cette observation, sans invalider l'effet initial. Un changement incompatible interrompt le transfert. Il n'y a pas de mémorisation inter-niveaux dans cette voie.

## L'expérience qui départage les méthodes

| L1, environnement d'origine | Gestes |
|---|---:|
| RS-05B, nouvelle voie désactivée | 29 |
| Première commande de même aspect | 29 |
| Première prolongation géométrique avec mémoire | 10 |
| Déduction C13 neutralisée dans la nouvelle voie | 29 |
| Sans arbitrage Inner Voice de la nouvelle voie | 10 |
| BCA et Inner Voice | **8** |
| Sélection directe avec le même calcul d'appui | **8** |

Les sept premiers gestes et retours sont identiques pour le témoin géométrique et RS-05C. Au huitième geste, deux prolongements sont visibles. Le premier, desservi par (40,43), laisse la case attendue sans appui. La commande est essayée par le témoin et ne modifie aucun pixel. Après un autre essai infructueux, il obtient le crédit au geste 10. Le système complet rejette cette première proposition, retient (52,43) et obtient immédiatement le crédit. La comparaison de ces deux branches est vérifiée dans les tickets.

Le témoin par forme privilégie la même enveloppe, la même aire et la même teinte. Le témoin par ligne dispose de la même détection des séries et conserve les acquis après un échec. Une première version qui perdait sa mémoire coûtait 27 gestes. Elle a été écartée au profit de ce concurrent plus fort à 10 gestes. Les retraits concernent exclusivement la nouvelle voie. La neutralisation C13 en coupe la sélection. L'absence d'arbitrage conserve les possibilités de complétion sans contrôle d'appui.

**Limite causale.** Le bénéfice mesuré vient de la relation entre ligne, emplacement et appui. Le témoin supplémentaire qui utilise le même calcul d'appui et choisit directement la première option compatible reproduit exactement les huit gestes. Il conserve l'extraction initiale du rôle. Ces données ne montrent aucune supériorité de l'architecture symbolique sur un programme qui encode déjà cette relation.

## Transfert et limites

| Interface de CONN L1 | Témoin | RS-05C | Substitutions |
|---|---:|---:|---:|
| Palette permutée | 29 | 8 | 3 |
| Miroir horizontal | 26 | 12 | 2 |
| Commandes de longueurs différentes | 29 | 8 | 3 |
| Longueurs différentes, plateau transposé | 27 | 11 | 3 |
| Taille et teinte variant par commande | 42 | 42 | 0 |
| Autre répartition de tailles et teintes, transposition | 25 | 25 | 0 |

Les variantes modifient les observations publiques et, en cas de transposition, remappent les clics. Le jeu source assure toutes les transitions et le crédit. Dans les deux tests de longueur, les tickets montrent le passage de commandes de 17 à 15 pixels. Avec les tailles et teintes modifiées simultanément, une autre famille, `sic_learn_visible_group_effects`, intervient sur les premiers effets utiles et la nouvelle voie ne s'active pas. Les deux distributions de tailles diffèrent aussi entre ces expériences. On ne peut donc attribuer ce blocage à la couleur seule. Ces variantes restent des tests sur le même jeu.

La [sonde historique](sonde.json) examine 19 768 gestes archivés sur les 109 jeux, dont 552 clics de la famille d'exploration et 186 suivis d'un changement au même niveau. Le geste 5 de CONN L1 est le seul apprentissage possible détecté par ce filtre. La sonde porte sur la référence historique antérieure aux gains RS-05B. **Aucune campagne stricte des 109 jeux n'a été relancée pour RS-05C.** La portée doit encore être étendue à d'autres familles et à d'autres jeux.

## Contrôles

- TypeScript validé, dix tests natifs RS-05B et RS-05C réussis, dont les cas ambigus, contradictoires, sans preuve et avec modification d'une autre zone.
- `npm run test:sic-continuity` réussi sur 182 niveaux de 27 fichiers archivés. Ces archives ne certifient pas un nouveau parcours de continuité de l'ensemble du candidat.
- Avec Node 24, depuis la racine, préfixer les chemins par `docs/diagnostics/sic-raisonnement-symbolique/rs05c/`. `node mesurer.mjs <sortie-neuve> <checkout-RS-05B-préparé>` rejoue les deux parcours stricts puis les 19 essais ciblés. Les essais ciblés ont une limite de 100 gestes. `node preuves.mjs <sortie>/final` vérifie les tickets et écrit les bilans. `node --test role.test.mjs` vérifie le rôle en isolation.
- `node sonde.mjs <lots-mécaniques-49044831295> <observations-48395000648.jsonl>` reproduit la sonde avec les observations extraites par [extraire.py](../mesure-rs05/extraire.py).

## Prochaine expérience

Partager la preuve d'une action et de son effet entre les familles d'exploration et d'apprentissage par groupes. Geler les critères avant l'essai sur un autre jeu. Conserver le témoin direct avec appui et rechercher des situations où des observations ultérieures rendent sa première prédiction fausse.
