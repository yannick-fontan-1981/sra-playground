# Lot 06 · Compiler le choix des cibles avant le calcul de route

**Le programme reconstruit les cinq ensembles du spécialiste dans chacun des deux modes. Sa priorité évite quatre recherches de trajet, sans économiser de geste sur G50T.** Le lot est clos le 11 décembre 2026.

## 1. L'écart GABA a une autre explication que la contribution d'un trajet enregistré

Les [deux reçus du groupe 3](GABA.md) suffisent pour isoler le geste en trop. Après la première tentative A346 au L6, une autre lecture du même sujet et de la même commande a déjà enregistré une réfutation. La référence la teste à nouveau à A347. Le candidat commence le transport. Les 100 gestes restants, leurs images et les contrôles des tickets concordent après suppression du deuxième essai. Le score passe de 447 à 446, dont 102 à 101 au L6.

Le mécanisme commun est le report d'une revalidation précoce. La seconde lecture était déjà contredite. Le transport n'utilise pas l'arrivée annoncée. Les archives de continuité ne contiennent pas toute l'animation ni le motif de refus du candidat. On explique la priorité par le code et les reçus. On ne conclut pas à un transfert de contribution. C'est la seule paire examinée.

## 2. Une substitution délimitée

Le lot 05 avait compilé une condition d'admission à l'enregistrement. La nouvelle unité intervient plus tôt. Quand un trajet doit être construit et qu'aucune contribution n'a encore été enregistrée, elle choisit vers quels objets lancer les recherches. Elle s'applique aux préparations reconnues, avant un contact à maintenir, sous les restrictions du [protocole gelé](PROTOCOLE.md).

Le [compilateur](MECANISME.md) apprend la priorité « mesurer les déplacements encore inconnus avant de viser un contact à maintenir ». Il commet une erreur avant de voir l'ensemble d'A60. Une des trois relations proposées subsiste. Il retrouve ensuite A68 puis les trois ensembles de L5 sans ajustement. Le corpus réduit sans retours futurs redonne le même programme et le même journal. Le L5 était déjà connu lors du cadrage.

Sur les parcours du candidat, le code spécialisé de constitution de cet ensemble n'est pas appelé aux cinq points contrôlés. Les reçus donnent l'origine compilée, les entrées et les sites avant dispatch. Ils correspondent à la proposition autorisée, au choix brut, aux faits du Summary et aux décisions natives. Dans la référence, l'origine est spécialisée aux cinq points. Les cas inconnus retournent au spécialiste et ne valent pas substitution. Aucun de ces cinq points ne dépend de ce repli.

Le programme applique une relation à un nombre variable de préparations. Le spécialiste reconnaît encore les objets et l'état des préparations. L'analyste a fourni le vocabulaire, la portée du choix et l'exclusion d'une préparation déjà mesurée. Le planificateur, la reconnaissance de l'obligation, les autres restrictions, la détection de la persistance et le contrôle des effets restent spécialisés. La compilation est partielle et hors ligne.

## 3. Ce que tranche la privation

Coûts en commandes des routes examinées avant arbitrage. Un tiret indique que le planificateur borné n'a retourné aucune route pour cette cible. L'ordre des coûts suit le classement des routes trouvées.

| Geste | État avant la commande | Référence et candidat | Privé | Première commande |
| --- | --- | --- | --- | --- |
| L3 A60 | Une préparation à essayer | 8 | 8, —, — | ACTION1 |
| L3 A68 | Déplacement A67 mesuré, persistance à vérifier | 3, — | 3, — | ACTION2 |
| L5 A155 | Deux préparations à essayer | 1, 5 | 1, 5, 7 | ACTION1 |
| L5 A156 | Une encore à essayer | 6 | 6, 8 | ACTION2 |
| L5 A162 | Deux mesurées, dernière persistance à vérifier | 2 | 2 | ACTION2 |

À A60, les deux contacts ajoutés par la privation n'ont pas de trajet trouvé. À A155 et A156, le contact supplémentaire est atteignable mais plus coûteux. La recherche conserve le même premier choix. Les deux autres ensembles restent identiques. Sur ces cinq décisions on passe de 11 appels de recherche par cible à 7, hors évaluation des autres premiers gestes et hors propositions non exécutées. Le total de quatre appels évités porte uniquement sur les décisions retenues. Il ne mesure pas le coût CPU ni le nombre total d'appels du moteur.

La distinction est vérifiable. Dans un cas synthétique où le contact à maintenir est le plus proche, le privé choisit ce contact et le candidat la préparation. Une garde interdit toujours l'enregistrement prématuré du privé. Ce cas teste le mécanisme, sans attester qu'une telle divergence se produit dans le jeu. Le parcours natif établit l'effet de la règle sur les cibles considérées. Il ne démontre ni sa nécessité pour les commandes émises ni un gain de temps.

## 4. Résultats natifs depuis L1

[Run 48787233717](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48787233717) réussi. [Six artefacts et journaux horodatés](run.json), [comparaison complète](validation.json). Les archives téléchargées correspondent aux six empreintes GitHub. Le manifeste des 1 907 fichiers mesurés donne `550fce4f3afaef6caf1a56c3bedffbdd2f5cca263ac21b65a526e3ff42004939` dans les six sessions et dans le checkout local. Aucun écart de source.

| Mode | Sélection | Niveaux | Gestes | Temps mural du parcours, s |
| --- | --- | --- | --- | --- |
| SIC | Référence | 7/7 | 296 | 157,025 |
| SIC | Programme | 7/7 | 296 | 153,855 |
| SIC | Privé | 7/7 | 296 | 205,390 |
| Fallback | Référence | 7/7 | 296 | 205,759 |
| Fallback | Programme | 7/7 | 296 | 198,567 |
| Fallback | Privé | 7/7 | 296 | 170,572 |

Les sept préfixes, les commandes et l'empreinte finale `35f93a47c6617fbce1e71be9c873ad54d54613496f2bc5fb6dbace1400a339b9` sont identiques au candidat 05. Chaque parcours coûte 27, 32, 64, 31, 50, 49 et 43 gestes. Un seul worker par session, tous les budgets d'origine respectés, trois séries de deux gestes, aucune annulation ni réinitialisation. Pic de six jobs simultanés, environ 238,94 secondes entre la première et la dernière ligne des journaux Actions, 1 091,168 secondes de parcours cumulées. Une mesure par cellule sur des runners différents ne permet pas de conclure sur la vitesse.

Les six sessions gardent le candidat 05 constant. L'essai A28 est préservé, le premier besoin apparaît à A29, A60 est la première commande différente de l'ancienne référence de 301 gestes. Le privé 05 retrouvait exactement 301. Le privé 06 retrouve exactement 296. Il prive du seul ordre entre cibles, en conservant le contraste appris au lot 05. Aucune économie supplémentaire de geste.

SIC mobilise `sic_verify_remote_replay` pour 295 gestes. Le retrait couplé Fallback est observé à A1 dans les trois cellules concernées. `sic_learn_remote_replay` prend 293 gestes, dont les cinq choix étudiés. Deux explorations publiques et un test d'effet complètent ce parcours. Le module spécialisé reste partagé.

## 5. La contribution a été contrôlée sur les images

Les contrôles ci-dessous passent séparément pour les six archives. Le suivi lie les références d'observations antérieures aux mesures. Il vérifie les images successives, la silhouette de 24 pixels, les 45 pixels de chaque déplacement, les 23 du contact et les 17 pixels modifiés des indicateurs d'enregistrement. Il distingue l'effet ouvert avant l'entrée et la zone ensuite masquée par le sujet.

| Contrôle | L3 | L5 |
| --- | --- | --- |
| Déplacement observé | A67 | A155 et A161 |
| Persistance après départ | A68 | A156 et A162 |
| Contact à maintenir | A70 | A163 |
| Enregistrement et restauration | A71 | A164 puis A180 |
| Déplacements reproduits | A79 | A165 et A171, puis A181 et A187 |
| Entrée sur les sols libérés | A82 | A170 et A176, puis A186 et A192 |
| Effet du contact reproduit | A82 | A173 puis A189 |
| Première traversée du passage pendant le maintien | A89 | A200 |

Les vérifications portent sur les images stabilisées. Les contrôles natifs d'impulsion encore indécis à A179 et A195 ne sont pas comptés comme confirmés. L'usage du passage est observable sur ce trajet. Aucune nécessité du contact pour produire physiquement l'enregistrement n'en découle. Les variations sans contact du lot 05 restent valides. La contribution des déplacements et du maintien sur cette route ne prouve pas que l'ordre de priorité a rendu cette contribution possible.

## 6. Contrôles et périmètre

49 tests ciblés réussis localement, dont six nouveaux sur les rôles et leur usage, plus le typage strict ciblé de `src/logos-engine/v6-native-runtime.ts`. Un premier lancement incomplet manquait le JSON de composition de V6 dans le checkout partiel. Après récupération du répertoire épinglé, le seul fichier de tests bloqué et le typage ont réussi. Les tests incluent la contradiction, l'ambiguïté, le manque d'observation, la variation des positions et de l'ordre, le cas multi-préparation, l'absence de route, l'essai ordinaire et l'impulsion prioritaire.

Les 26 témoins et leurs 170 niveaux par variante restent des preuves du lot 05. Aucun rejeu de continuité ni qualification générale sur 06. Les contrastes G50T–AS66, 04 et 04b restent inchangés. Aucun SS10–SS25, aucune campagne de 109 jeux. Aucune intégration à main, aucune publication ou comparaison avec un site livré.

Pour reproduire la consolidation, nommer les archives d'après les jobs de [run.json](run.json) en remplaçant l'espace par un tiret, avec le suffixe `.zip`. Exécuter `python validation.py DOSSIER` dans ce dossier avec Python 3.10 ou ultérieur, assertions actives. Le script lit les reçus sans lancer de jeu. Il exige la trajectoire alignée avant d'appliquer les contrôles d'image. [GABA](GABA.md) et [l'induction](MECANISME.md) ont leurs propres lecteurs.

## 7. Références et suite

- Documentation `docs/sic-generalisation-composition-20261209`, départ 994c7e14, [protocole antérieur au moteur](https://github.com/yannick-fontan-1981/sra-playground/commit/7dac5bd2a66410a2502da0ee7a27030ef533bc12), contrôles 99ba96ab.
- Expérience `experiment/sic-ebg-production-20261211`, départ 86df9c15, induction 5f628325, substitution d65c25f1, [source testée et poussée](https://github.com/yannick-fontan-1981/sra-playground/commit/2ad16568d5badde9c89e3abbaf67960b74b8856e). Main 1e48ce6c.
- La suite la plus discriminante serait de chercher sur G50T un état public atteignable où le maintien serait strictement moins coûteux que la mesure. Il faudrait alors vérifier, par privation du même ordre et à préfixe identique, si le choix se sépare et si une obligation réelle se perd ou se récupère. À défaut, conserver l'indétermination comportementale.
