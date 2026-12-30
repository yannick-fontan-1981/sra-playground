# Vérification du port TypeScript

La comparaison technique prend pour référence [soksolv, révision 8664be2](https://github.com/healeycodes/soksolv/tree/8664be2fd3c16f2334b25fd86a42aaf3fe57b850). Les contrôles ci-dessous exécutent uniquement le TypeScript. Ils établissent le résultat dans PicoKosmos. La comparaison détaillée des arbres de recherche Go et TypeScript reste à faire.

## Niveau 17

Sous Node 24, exécuter `node scripts/check-pico-policies.mjs 17`. Chaque essai commence sur une nouvelle partie isolée du niveau 17. Il reconstruit le problème depuis l’image publique, calcule un plan sans solution fournie, puis rejoue les commandes dans le moteur du jeu. Le plafond de 600 comprend les marches. Un essai n’est validé que si le moteur accorde le crédit et renvoie WIN.

Les nombres suivants décrivent la campagne de référence. Chaque recherche a reçu 96 Mio de réservation estimée. Les développements incluent le raffinement du trajet et ne correspondent pas au nombre d’actions jouées.

| Priorité demandée | Développements | Actions | Résultat |
| --- | ---: | ---: | --- |
| macro | 48 000 | 494 | WIN |
| novelty | 46 909 | 494 | WIN |
| fa2 | 37 836 | 494 | WIN |
| full | 42 838 | 494 | WIN |
| pull | 41 204 | 494 | WIN |
| reverse | 48 000 | 494 | WIN |
| toward | 39 355 | 494 | WIN |
| hf | 38 664 | 494 | WIN |
| hub-gen | 40 261 | 494 | WIN |
| hub-pull | 40 335 | 494 | WIN |
| dive | 36 731 | 494 | WIN |

Une priorité peut exiger un mécanisme complémentaire. Les variantes de hub emploient une approche directe, et les variantes de rapprochement ont besoin d’un périmètre inverse. Toutes ont accès au même optimiseur local. Les valeurs identiques ne prouvent pas que les trajectoires sont identiques ni optimales.

| Configuration composée | Développements | Actions | Résultat |
| --- | ---: | ---: | --- |
| relay | 53 273 | 494 | WIN |
| hub-race | 56 525 | 494 | WIN |
| plan-stream | 53 385 | 494 | WIN |
| factor-relay | 50 156 | 494 | WIN |
| supply | 53 966 | 494 | WIN |
| supply-ring | 51 798 | 494 | WIN |
| hub-beam | 52 170 | 494 | WIN |
| anytime | 53 330 | 494 | WIN |
| retarget | 51 786 | 494 | WIN |
| fest-B | 52 170 | 494 | WIN |
| fest-D | 52 170 | 494 | WIN |
| fest-E | 52 170 | 494 | WIN |
| fest-F | 52 170 | 494 | WIN |

Ces treize configurations sont appelées directement. Une branche du portefeuille peut gagner avant que les autres ne produisent un plan. La recherche sélective de cibles seule n’a pas résolu la grille 17 dans le budget de 60 000 développements. Les configurations hub-beam, retarget et fest-B/D/E/F maintiennent en parallèle une recherche directe avec quatre cinquièmes du budget. Les quatre valeurs identiques pour fest-B/D/E/F ne démontrent donc pas une victoire de chaque générateur seul. Les tests pico-hubs, pico-retarget, pico-anytime et pico-ring isolent les mécanismes concernés.

## Relay TS

Un second contrôle direct dans Chrome a rejoué les propositions de `relayTeam` depuis les observations publiques, sans solution préalable et sans moteur compact. Le moteur a crédité les 20 grilles en 5 967 actions, avec 578 envois de preuves, 217 validations et 21 670 consultations positives. Le niveau 10 a nécessité la libération du graphe des cibles intermédiaires pour que la recherche directe dispose de toute la réservation. Il a été crédité en 332 actions, le 17 en 494. Ce contrôle ne mesure pas le temps d’affichage des plans dans le lecteur.

## Partage des preuves

Un contrôle séparé dans Chrome a lancé deux workers expérimentaux pour chaque grille, depuis les observations du moteur. Les 20 grilles ont été créditées. Les compteurs cumulés donnent 1 687 envois, 106 validations, 15 090 consultations positives et aucun rejet. Une preuve peut être consultée plusieurs fois. Un envoi dont la racine n’est jamais visitée ne nécessite aucune validation. Ces nombres varient selon l’ordre d’exécution. Les tests pico-proofs et pico-revive contrôlent aussi le rejet des preuves incorrectes, le cloisonnement entre recherches et la conservation des validations lors d’une reprise.

## Parcours dans SRA Agent

Charger la première grille en [Experimental TS](/?game=PICO&level=1&transport=experimental) ou [Relay TS](/?game=PICO&level=1&transport=relay), ouvrir **SRA Agent** puis cliquer une seule fois sur **Solve All**. Le lecteur doit avancer sans intervention et annoncer WIN avec 20 crédits.

Deux parcours locaux ont abouti à WIN. Le navigateur a démarré 40 workers de transport par campagne et aucune requête vers le service Go n’a été enregistrée. Les coûts dépendent de l’ordre d’arrivée des workers. Chaque ligne indique les actions du parcours observé, marches comprises.

| Niveaux | Experimental TS | Relay TS |
| --- | --- | --- |
| 1 à 5 | 231, 142, 201, 205, 154 | 213, 114, 209, 372, 154 |
| 6 à 10 | 229, 239, 202, 389, 332 | 221, 335, 180, 567, 332 |
| 11 à 15 | 264, 308, 213, 373, 242 | 264, 487, 505, 267, 212 |
| 16 à 20 | 223, 494, 195, 304, 235 | 203, 494, 195, 408, 235 |
| Total | 5 175 actions, 332 plans | 5 967 actions, 383 plans |

La campagne Experimental TS accompagnait le développement des options supplémentaires. Le parcours Relay TS a été relancé intégralement après les derniers changements de code (2b8f921288, intégré dans 89cd9c22a1). Les 20 décomptes de cette dernière exécution correspondent au contrôle direct. Le compteur est passé de 4 635 à 5 129 au niveau 17. Le test **Run to next level** du build de production Relay TS a fait avancer la sélection au niveau 2 en 213 actions.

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
