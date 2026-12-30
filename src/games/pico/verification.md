# Vérification du port TypeScript

La comparaison technique prend pour référence [soksolv, révision 8664be2](https://github.com/healeycodes/soksolv/tree/8664be2fd3c16f2334b25fd86a42aaf3fe57b850). Les contrôles ci-dessous exécutent uniquement le TypeScript. Ils établissent le résultat dans PicoKosmos. La comparaison détaillée des arbres de recherche Go et TypeScript reste à faire.

## Niveau 17

Sous Node 24, exécuter `node scripts/check-pico-policies.mjs 17`. Chaque essai commence sur une nouvelle partie isolée du niveau 17. Il reconstruit le problème depuis l’image publique, calcule un plan sans solution fournie, puis rejoue les commandes dans le moteur du jeu. Le plafond de 600 comprend les marches. Un essai n’est validé que si le moteur accorde le crédit et renvoie WIN.

Les nombres suivants décrivent la campagne de référence. Chaque recherche a reçu 96 Mio de réservation estimée. Les développements incluent le raffinement du trajet et ne correspondent pas au nombre d’actions jouées.

| Priorité demandée | Développements | Actions | Résultat |
| --- | ---: | ---: | --- |
| macro | 48 000 | 494 | WIN |
| novelty | 48 000 | 494 | WIN |
| fa2 | 38 393 | 494 | WIN |
| full | 44 009 | 494 | WIN |
| pull | 41 204 | 494 | WIN |
| reverse | 48 000 | 494 | WIN |
| toward | 39 845 | 494 | WIN |
| hf | 38 894 | 494 | WIN |
| hub-gen | 40 231 | 494 | WIN |
| hub-pull | 40 335 | 494 | WIN |
| dive | 37 195 | 494 | WIN |

Une priorité peut exiger un mécanisme complémentaire. Les variantes de hub emploient une approche directe, et les variantes de rapprochement ont besoin d’un périmètre inverse. Toutes ont accès au même optimiseur local. Les valeurs identiques ne prouvent pas que les trajectoires sont identiques ni optimales.

| Configuration composée | Développements | Actions | Résultat |
| --- | ---: | ---: | --- |
| relay | 53 273 | 494 | WIN |
| hub-race | 56 525 | 494 | WIN |
| plan-stream | 53 322 | 494 | WIN |
| factor-relay | 50 156 | 494 | WIN |

Ces quatre configurations sont appelées directement. Une branche du portefeuille peut gagner avant que les autres ne produisent un plan. Pour contrôler un mécanisme précis, utiliser les tests unitaires, en particulier `tests/pico-components.mjs`, `tests/pico-race.mjs` et `tests/pico-relay.mjs`.

## Parcours dans SRA Agent

Charger [la première grille en mode expérimental](/?game=PICO&level=1&transport=experimental), ouvrir **SRA Agent** puis choisir **Solve All**. La session native commence au niveau 1. À l’entrée du niveau 17, le compteur indiquait 3 841 actions. Au crédit suivant, il indiquait 4 335. Les deux recherches expérimentales peuvent échanger des chemins pendant ce parcours. Le test `tests/pico-parallel.mjs` les lance aussi séparément, chacune dans un seul worker.

Le parcours lancé depuis le niveau 1 le 29 décembre 2026 a abouti à **WIN, 20 niveaux résolus, 5 071 actions et 326 plans**. Le navigateur a démarré deux workers de transport par grille et aucun appel au service de transport Go n’a été enregistré. La sélection du plan dépend de l’ordre d’arrivée des workers. Les coûts ci-dessous sont ceux de cette exécution.

| Niveaux | Actions par grille |
| --- | --- |
| 1 à 5 | 231, 138, 223, 257, 168 |
| 6 à 10 | 229, 233, 202, 381, 300 |
| 11 à 15 | 228, 308, 217, 281, 236 |
| 16 à 20 | 209, 494, 195, 304, 237 |

Le premier essai avait atteint la limite de temps au niveau 17 après 544 actions. Le raffinement itératif a raccourci le trajet avant exécution, sans changer le plafond d’actions ni le temps de jeu.

## Portée des vérifications

| Famille amont | Ce qui est testé | Écart à vérifier |
| --- | --- | --- |
| FESS, HF, FA2 et plongée inverse | Crédits de jeu, classement, nouveauté et reprise de recherche | Ordre exact des ex æquo, poids et fenêtres sur le corpus amont |
| Plan4 et plans concurrents | Évacuation, groupes éligibles, tractions multiples, dépendances temporaires et déduplication | Reproduction des voies de repli et des traces de planification externes |
| Zones et impasses | Exploration exhaustive de petites grilles, cycles, placements figés, certificats inter-workers et refus des sorties oubliées | Équivalence des tables spécialisées et du choix des sondes sur le corpus amont |
| Cibles intermédiaires et relais | Validité des raccords, priorité des nouvelles cibles, reprise plafonnée | Ordonnancement complet des échanges entre processus et injection à chaud |
| Mémoire | Réservations par worker, redistribution et temporisation des échecs rapides | Les mesures de mémoire système et le contrôle du ramasse-miettes Go ne sont pas disponibles dans un navigateur ordinaire |

Les options d’analyse de traces Go et les commandes de profilage ne sont pas des preuves de résolution. Les tests TypeScript ne constituent pas une certification de parité intégrale.
