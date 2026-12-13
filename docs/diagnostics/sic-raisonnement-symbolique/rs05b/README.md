# RS-05B · Réutiliser un effet visible pour départager des clics

13 décembre 2026 · [Campagne GitHub validée](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49115530081) · [708 niveaux](niveaux.csv) · [Empreintes des 26 lots](campagne.json)

**708 crédits sur 708. 19 768 → 19 765 gestes. Deux niveaux hors Sinking Star gagnent des gestes. Aucun niveau n'en perd en efficacité.** Les deux jeux ont été examinés pendant la conception. Aucun gain spontané sur les 107 autres jeux.

| Périmètre | Avant | Après | Gain |
|---|---:|---:|---:|
| CATR L1 | 32 | 30 | 2 |
| CATR L1 à L6 en continu | 121 | 119 | 2 |
| UPST L1 | 19 | 18 | 1 |
| UPST L1 à L6 en continu | 72 | 71 | 1 |
| 100 jeux hors Sinking Star, 636 niveaux | 15 295 | 15 292 | 3 |
| SS01 à SS09, 72 niveaux | 4 473 | 4 473 | 0 |

Campagne stricte sur le SHA `5833963f6dc3c4fb7fe0dc15bc217fad7efd0cfd`, un worker par partie depuis L1, plafonds d'origine et 26 lots historiques. Du déclenchement au dernier contrôle, **13 min 23 s**, pic de 20 lots, 1 h 58 min 01 s de rejeux cumulés. Les 28 tâches GitHub ont réussi. Les cinq reprises concernent les mêmes jeux Sinking Star qu'avant. Aucun retour en arrière.

Référence historique de la [campagne 49044831295](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49044831295), source `0264e74f7deef5c17f04d5ec8226c73e55968bf2`. Seul le candidat a été rejoué sur les 109 jeux pour cette mesure. Les témoins natifs de CATR et UPST ont été réexécutés localement depuis le L1 et leurs douze empreintes concordent avec la référence. Les bras du L1 ont aussi été comparés sur le même moteur par neutralisation de la nouvelle voie.

Les empreintes de la campagne cumulent les commandes et retours depuis le L1. Elles diffèrent donc sur douze préfixes, dont dix niveaux suivants avec les mêmes gestes et les mêmes effets enregistrés. La [comparaison par niveau](effets.json) isole les deux vrais changements. Les 107 autres jeux ont chacun la même empreinte de trajectoire complète.

## Quelle décision change ?

Un clic libre vient de modifier sa cible. Inner Voice vérifie la preuve de ce changement dans le graphe des commandes. Deux modèles restent possibles. Le premier limite la réponse à ce site. Le second suppose qu'un autre rectangle plein, de même teinte et de dimensions inversées, pourrait avoir la même fonction (C20). La BCA cherche un clic pour lequel les deux modèles prédisent des retours différents (C13).

La comparaison intervient uniquement entre des clics immédiats et inédits qui sont à égalité. Un plan engagé, une priorité plus forte, un retour contradictoire ou une preuve manquante empêchent la substitution. En cas de plusieurs homologues, le moteur conserve l'ordre existant entre eux et en essaie un seul. Il ne conserve aucune équivalence d'un niveau à l'autre. La prochaine décision doit reposer sur le dernier retour. Aucun identifiant de jeu, numéro de niveau, emplacement ou couleur fixe n'intervient.

C'est une implémentation native ciblée de deux conditions de la bibliothèque et de la fonction commune `review` d'Inner Voice. Le moteur ne charge pas les 28 règles du prototype à chaque geste. Le test de conformité relit les faits avec le catalogue. Une réaction visible ne prouve ni l'identité des fonctions ni un progrès vers le but. Le score est mesuré séparément.

### Tickets appliqués sur les interfaces d'origine

| Jeu | Geste d'acquisition | Geste modifié | Choix initial | Clic exécuté | Pixels modifiés |
|---|---:|---:|---|---|---:|
| CATR L1 | 22 | 23 | (22,17) | (27,51) | 77 |
| UPST L1 | 15 | 16 | (21,10) | (8,31) | 18 |
| UPST L1 | 16 | 17 | (7,31) | (42,11) | 30 |

Les coordonnées sont celles des tickets, à partir de zéro. Le [contrôle des preuves](preuves.mjs) relie chaque geste au reçu précédent et au retour réel. Il vérifie aussi que le préfixe du témoin est identique jusqu'à la première divergence. [Tickets et observations](tickets.json).

## Ce que démontre la comparaison locale

| Interface et traitement du L1 | CATR | UPST |
|---|---:|---:|
| Témoin sans le nouvel arbitrage | 32 | 19 |
| Déduction C13 neutralisée | 32 | 19 |
| Prémisse de confirmation masquée à Inner Voice | 32 | 19 |
| RS-05B complet | **30** | **18** |
| Sélection géométrique directe après un effet | 30 | 18 |
| Même rapprochement sans exiger d'effet | 30 | 18 |
| Autre palette, témoin → complet | 32 → 30 | 19 → 18 |
| Miroir horizontal, témoin → complet | 32 → 30 | 31 → 28 |

Les deux retraits interrompent une seule chaîne de décision. Les deux témoins simplifiés produisent les mêmes commandes et les mêmes retours que la chaîne complète sur les interfaces d'origine. On a donc isolé le bénéfice de déplacer ces clics dans le parcours. Ces résultats n'établissent pas la supériorité du raisonnement symbolique sur la géométrie seule. Les variantes changent les teintes et les commandes adressées. La modalité reste le clic. Les 13 interventions sur ces six parcours ont toutes produit un changement visible, relu après coup. Il n'y a pas eu de réfutation réelle dans ces cas. Les tests natifs couvrent aussi l'ambiguïté, la contradiction, la preuve absente, la conservation des priorités et le changement de dimensions.

## Pourquoi si peu de jeux ?

Sur les [parcours de référence](portee.json), 78 jeux ont au moins un clic. La stratégie de comparaison libre de clics apparaît 393 fois dans 16 jeux. Dans 11 jeux, on observe 56 paires consécutives où le premier clic modifie le plateau au même niveau. Le premier objet est un rectangle plein non carré dans 24 paires réparties sur 6 jeux. Une cible de même teinte aux dimensions inversées est visible dans 3 de ces paires, sur CATR et UPST. Ce comptage descriptif ne vérifie ni l'éligibilité finale ni la priorité des candidats. Après la première divergence, le nouveau parcours peut ouvrir d'autres occasions.

UPST, CATR et CONN ont été inspectés pendant la mise au point. Les résultats sur les autres jeux sont comptés à part. L'[hypothèse initiale](PROTOCOLE.md) de déprioriser les formes sans réaction dégradait deux jeux et a été écartée avant le [gel du mécanisme positif](REVISION.md).

## Reproduction

Depuis la racine du dépôt avec Node 24 et les jeux préparés, préfixer les noms de scripts par `docs/diagnostics/sic-raisonnement-symbolique/rs05b/`.

- `node --test role.test.mjs` exécute cinq tests du mécanisme natif.
- `node mesurer.mjs <répertoire-neuf>` lance les témoins et variations du L1 puis produit les tickets. Le banc local a une limite de 100 commandes. La validation des crédits aux plafonds d'origine relève de la campagne stricte.
- `node portee.mjs <lots-historiques> <observations.jsonl>` relit les lots de la campagne 49044831295 et les observations publiques de 48395000648 extraites avec [extraire.py](../mesure-rs05/extraire.py). Les empreintes historiques et les différences de pixels des paires sont contrôlées.
- `python bilan.py <répertoire-des-lots>` récupère les archives du run figé via GitHub CLI, vérifie les empreintes et reconstruit les tableaux. Les contrôles sont ceux de [campagne.mjs](campagne.mjs).
- `python effets.py <lots-historiques> <répertoire-des-lots>` compare les commandes et les mesures d’effet de chaque niveau indépendamment du préfixe.
- TypeScript et les cinq tests natifs passent. Le contrôle `npm run test:sic-continuity` a validé 182 niveaux sur 27 fichiers de tickets archivés. Ces traces ne constituent pas un nouveau rejeu de continuité du candidat. La qualification des 109 jeux mesure séparément les actions et les crédits du candidat.

## Expérience suivante

Figer deux concurrents pour les prochains essais. Le premier choisit directement l'homologue géométrique. Le second exige une preuve de fonction et apprend des contre-exemples. Les départager sur des cas où une forme semblable reste inerte ou provoque un effet opposé. Mesurer les gestes évités, les mauvaises substitutions et les crédits sur des jeux tenus à l'écart de la mise au point.
