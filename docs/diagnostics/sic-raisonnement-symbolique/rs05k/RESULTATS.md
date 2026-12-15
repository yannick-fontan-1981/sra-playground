# RS-05K — Comparer le moteur de relations visibles à SIC

[Utilisation et architecture](README.md) · [Protocole préalable](PROTOCOLE.md) · [Matrice](matrix.csv) · [Données](report.json)

**Le mode actif conserve les 720 crédits et les 19 632 gestes de la référence composite. Aucune empreinte différente sur 111 jeux.** Le nouveau moteur change les choix dans des scènes synthétiques. Le gain sur un jeu réel reste à démontrer.

## Protocole de mesure

La [campagne active](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49187398309) porte sur `b673164f04cf9b71059637d1e814cd76da9338c3`. Les 27 lots conservent le catalogue, les plafonds et les références antérieures. Chaque jeu commence au niveau 1 avec un seul worker. La campagne a réussi ses 29 tâches en 15 min 01 s, avec 19 lots simultanés au maximum. Les lots représentent 2 h 30 min 45 s cumulées, dont 1 h 58 min 08 s pour les étapes de rejeu. Les empreintes SHA-256 du rapport et de la matrice reconstruits localement sont identiques à celles de l’artefact GitHub relations111.

Les trois parcours de [RS‑05J](../rs05j/report.json) sont utilisés pour COMB, TEQU et RSWP. Les 108 autres références proviennent de [RS‑05I](../rs05i/audit.json). Dans la campagne I, seuls COMB et TEQU avaient exécuté des commandes des deux familles modifiées par J. Les 111 comparaisons portent donc sur des références historiques explicites. Une seconde exécution intégrale de SIC sur ce commit n’a pas été effectuée. Les 18 gestes gagnés entre I et J sur COMB et TEQU sont déjà inclus dans le total de référence. SS10, SS11 et PRSM sont hors catalogue.

## Jusqu’où parvient chaque hypothèse

Sur 12 112 examens avant sélection de stratégie, 868 présentent une correspondance et une lacune potentielle. Un examen peut donner lieu à plusieurs gestes justifiés en série. Les 19 632 gestes ne sont donc pas autant d’examens.

| Règles de K | Jeux avec détection | Examens positifs par règle | Propositions appliquées par règle | Retours confirmés par expérience | Crédits terminaux |
| --- | ---: | ---: | ---: | ---: | ---: |
| C01, C02 | 54 | 868 | 84 | 78 | 6 |
| C08, C11, C13, C24, C25 | 2 | 84 | 84 | 78 | 6 |

Les 84 applications sont communes aux sept colonnes. Les 78 confirmations concernent la prédiction locale de l’expérience. Elles ne valident pas indépendamment chaque règle, ni une causalité universelle. La matrice contient 28 colonnes, dont 21 vides pour les règles non mesurées. Pour les sept règles suivies, les cinq nombres désignent les activations, propositions, applications, confirmations et contradictions. Le mode actif de K ne remplace pas la bibliothèque historique entière. Par exemple, les décisions de la stratégie historique d’ONDE ne sont pas réattribuées à K.

| Jeu | Gestes de référence et de K | Propositions appliquées | Prédictions confirmées | Crédits au moment du test |
| --- | ---: | ---: | ---: | ---: |
| COMB | 85 | 79 | 73 | 6 |
| TEQU | 93 | 5 | 5 | 0 |
| RSWP | 110 | 0 | 0 | 0 |

Le lecteur géométrique relève 778 lacunes possibles sur 53 jeux. Le nombre inclut des observations répétées. Aucun de ces signaux ne suffit à lui seul pour conclure qu’il faut combler l’emplacement. Le lecteur de pairs n’a modifié aucun geste dans la campagne.

## Où les décisions changent vraiment

Les [16 parcours synthétiques](fixtures.json) utilisent les tickets natifs. Les couleurs, les dimensions, les positions et l’orientation varient. Les essais ont été conçus pour isoler la nouvelle capacité et ne constituent pas des témoins de transfert spontanés.

| Cas | SIC | Observation | Actif |
| --- | --- | --- | --- |
| Quatre éléments horizontaux | Crédit en 4 | Crédit en 4 | Crédit en 2 |
| Quatre éléments verticaux | Crédit en 4 | Crédit en 4 | Crédit en 2 |
| Contradiction dans chacune des deux scènes de J | Répétition au geste 3 | Même répétition | Autre essai au geste 3, reprise possible au geste 4 |
| Deux modifications simultanées | — | — | Aucune proposition de K dans les deux variantes |
| Deux catalogues simples | — | — | Crédit en 3 dans les deux variantes |

La contradiction est transmise pour le choix immédiatement suivant. Les deux scènes contradictoires restent sans crédit à quatre gestes. Pour COMB L1, le mode observation reproduit l’empreinte du L1 de J. Le navigateur a également affiché un crédit en trois gestes pour chacun des trois modes sur la version locale. Les 65 tests ciblés sont verts.

Le [contrôle de continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49187397706) lancé en parallèle sur le même SHA a réussi ses 32 tâches, réconciliation finale comprise. Il protège le chemin SIC par défaut. Le banc des 111 et les témoins ci-dessous vérifient le mode actif. Le temps mural entre le lancement du premier contrôle et le dernier verdict s’élève à 21 min 49 s.

## Témoins complémentaires en mode actif

Les [mesures locales](controls.json) reprennent les préfixes déjà crédités du [banc H](../rs05h/controls.json), un worker, depuis L1. Les comptes correspondent à ceux du banc H. La somme de SS10 comprend une reprise au L4, soit 409 commandes de jeu et une réinitialisation. Le moteur de K ne propose aucune expérience sur ces trois parcours. Il détecte une lacune potentielle sur SS11. Ces mesures ne portent pas sur les niveaux ultérieurs.

| Jeu | Crédits | Compteurs successifs |
| --- | ---: | --- |
| PRSM | 6 | 4, 4, 4, 4, 7, 5 |
| SS10 | 7 | 73, 61, 62, 41, 18, 73, 82 |
| SS11 | 5 | 63, 29, 17, 31, 40 |

## Étape suivante recommandée

Distinguer une vraie lacune fonctionnelle d’un espacement graphique. Dans K, C01 et C02 s’activent toujours ensemble. Il faut d’abord représenter une correspondance même si rien ne manque, puis relier une absence à un effet possible et à un geste vérifiable. CWSE fournit 72 détections sur 194 examens. CGWL et ESCT en fournissent chacun 57. Étudier CWSE, puis figer le mécanisme avant de regarder l’effet des nouvelles décisions sur les deux autres jeux. Leurs nombres de détections sont déjà connus. Inclure des cas où combler le vide serait une erreur, des retraits indépendants et une règle directe à connaissances égales.
