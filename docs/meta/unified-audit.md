# M90 à M101 — réviser une méthode d'enquête dans GSA unifié

## M90 — audit avant expérience

La base est U253e, le témoin opérationnel [U252b](../unified/evidence/U252b-verdict.json). Le contrôle U233f reste la référence de résolution. L'expérience U252 a préparé 206 enquêtes sur les accès futurs. Seules 61 ont abouti à une mesure. Dans 145 cas le geste prévu n'a pas été exécuté. Le compteur ne précise pas si le geste manquait, avait été essayé, coûtait trop cher ou avait perdu la priorité. Aucun parcours d'échec individuel n'a été consulté.

U249 et U252 comparent déjà des prévisions. Ajouter directement le localisateur de M89 imposerait au contrôleur une géométrie et un budget spécifiques. Nous transférons la méthode consistant à identifier une limite de l'instrument, construire des expériences concurrentes avant d'observer, puis vérifier quel essai a réellement eu lieu. Les comparaisons utilisent les identités d'opérations, les prédictions et le budget du moteur commun. Aucune donnée SS, démonstration de la cible ou lecture du diagnostic U253 n'est importée.

## M91 et M92 — hypothèse et décision

Une fois la préparation choisie par U252, GSA retient par opération candidate la question qui distingue le mieux les hypothèses. L'ensemble est fixé avant la première action. Le moteur conserve le premier choix réalisable tant qu'il n'a pas constaté de perte de mesure dans ce contexte. Si la sonde manque, il cherche une autre expérience admissible. Après une perte il réestime aussi la disponibilité des instruments par famille de préparation et propriété, avec lissage de Laplace. L'estimation porte sur les commandes observées sous la politique en cours et peut donc être influencée par ses propres choix.

Un seul résultat peut renseigner une enquête. Si la commande effectivement jouée ne correspond à aucune prévision, ou si la réponse est inconnue, GSA s'abstient. Une autre question ne valide jamais la prévision initiale. Seule la fiabilité de la question réellement mesurée est mise à jour. L'identité d'un geste pointé comprend son opérande visible. Les révisions sont locales à un épisode.

## M93 — protocole figé avant la campagne

Exécuter la politique expérimentale `counted-factoredselfaudit` avec l'examinateur masqué sur les 138 jeux, avec rejeu indépendant et vérification des apports d'entraînement. Critères principaux de décision pour le pilote commun, jeux terminés et niveaux gagnés, avec contrôle séparé des pertes. Critères explicatifs, nombre de mesures, questions récupérées à l'identique ou modifiées, changements de décision et coût. Un supplément de mesures ne suffit pas à promouvoir la politique. La comparaison aux 61 mesures de U252b est agrégée, sans appariement des situations si les chemins divergent. Le retrait `withoutselfaudit` rétablit la configuration U252. Aucun changement du pilote par défaut.

~~~sh
node --test tests/unified/self-audit.test.mjs tests/unified/access-changes.test.mjs tests/unified/aggregate-only.test.mjs
node scripts/unified/graduate-test.mjs . counted-factoredselfaudit M93 10
~~~

Utiliser une copie propre du commit expérimental sous Node 24. Le verdict ne doit pas préexister.

## M93 — premier verdict natif

La [campagne M93](../unified/evidence/M93-verdict.json) est partie de `65a7627dba6cb95bfa807c72793b2d6ad2495e97`. Les 138 jeux et les 15 908 gestes ont été rejoués. Le moteur atteint 443 niveaux sur 931 et 60 jeux complets. La [référence U233f](../unified/evidence/U233f-verdict.json) atteignait 442 niveaux avec 15 852 gestes. Par rapport à U252b, l'écart est de 58 gestes. Aucune perte de niveau ou de jeu n'est signalée par l'examinateur. Le niveau supplémentaire n'ouvre aucun dossier examinable puisque le nombre de jeux terminés reste inchangé.

Le moteur a préparé 210 enquêtes, dont une suivie d'un crédit immédiat. Pour les 209 restantes il a calculé 196 branches supplémentaires. La commande prévue a bien été exécutée 56 fois. Sur les 153 écarts, GSA a distingué les motifs suivants.

| Diagnostic local | Nombre |
| --- | ---: |
| Opération absente des offres utilisables | 26 |
| Opération déjà essayée, sans priorité initiale | 27 |
| Coût du changement de priorité supérieur ou égal au gain attendu | 57 |
| Instrument remplacé par révision de son classement | 4 |
| Autre priorité, ou arbitrage sans passage par cette comparaison | 39 |

Le dernier groupe reste indéterminé. Ces diagnostics décrivent le désaccord observable entre le plan et l'action. Ils ne désignent pas nécessairement une cause ultime.

Sur les 153 écarts, GSA a mesuré la réponse d'une autre opération sur la même propriété dans 25 cas, et sur une autre propriété dans quatre cas. Il s'est abstenu 124 fois. Le bilan de 85 mesures comprend donc 56 commandes conformes et 29 substituts. L'écart de 24 mesures par rapport à U252b diffère du nombre de substituts car les décisions et les occasions changent. L'historique a servi lors de 81 comparaisons et modifié sept gestes. Le compteur de crédits sur la deuxième action vaut zéro. Le résultat agrégé ne permet pas d'identifier le geste qui aurait produit un niveau supplémentaire.

## M94 à M98 — isoler les insuffisances de la méthode

Le [banc contrôlé](../../scripts/meta/instrument-trials.mjs) impose une préparation, deux gestes potentiellement informatifs et une troisième commande sans pouvoir de discrimination. La disponibilité et la lisibilité sont manipulées séparément. La propriété peut être vraie ou fausse, et le coût de changement vaut 0 ou 0,02. Chaque cellule réunit quatre séries de douze essais. Un renommage des commandes doit donner les mêmes résultats. Ces essais utilisent les classes du moteur avec des offres et des prévisions synthétiques. Les mesures comptent les réponses booléennes à des questions réellement posées.

- [M94](M94.json) sépare la lecture opportuniste de la révision de l'action. Quand la meilleure sonde manque et que l'arbitrage ordinaire choisit une commande sans information, conserver les prédictions sans agir obtient 0 sur 48. Rechercher une sonde de remplacement obtient 48 sur 48, même sans mémoire. Quand l'action de remplacement aurait eu lieu de toute façon, la simple lecture opportuniste suffit.
- Si la sonde principale reste offerte avec une réponse illisible, M93 échoue 48 fois. Son dénominateur commun pénalise jusqu'aux instruments non essayés. [M95](M95.json) apprend séparément la lisibilité de chaque couple opération et propriété. Le moteur compare la fréquence, une moyenne à poids décroissants, la persistance et l'alternance. Chaque prévision est notée par erreur quadratique avant l'ajout de la nouvelle lecture. La méthode récupère 44 mesures mais en perd 24 sur le cas d'alternance stricte, où elle tombe à zéro.
- [M96](M96.json) distingue le nombre d'utilisations d'une sonde du nombre d'enquêtes comparables. La seconde horloge avance même quand un autre geste est exécuté. Les prédicteurs de même erreur sont départagés en essayant la prévision la plus optimiste. Le cas d'alternance passe à 40 sur 48. Les séquences par blocs de deux tombent à 12 contre 24 avec M93.
- [M97](M97.json) ajoute des hypothèses de durée et de décalage. Les blocs de deux remontent à 32, mais un changement durable de sonde lisible à mi-parcours tombe à 12 contre 24 avec M93. La version étendue reste limitée au banc.
- [M98](M98.json) parcourt exhaustivement les 256 suites binaires de longueur huit, puis répète leurs quatre premières positions. Une seule des deux sondes est lisible à chaque essai. Le coût et la polarité ne changent pas les totaux ci-dessous. Les suites sont construites et corrélées. La répétition favorise les modèles périodiques.

| Méthode | Mesures sur 3 072 | Suites améliorées | À égalité | Dégradées |
| --- | ---: | ---: | ---: | ---: |
| M93 | 1 536 | 0 | 256 | 0 |
| Horloge simple | 1 615 | 108 | 56 | 92 |
| Horloges composées | 1 689 | 133 | 47 | 76 |

Le [module de lisibilité](../../src/gsa/factors/readability.mjs) est disponible sous `counted-factoredreadability` dans sa variante à horloge simple. Ces résultats restent séparés du gain natif M93. Aucun essai natif des horloges n'est revendiqué.

## M99 à M101 — attribution du gain

Le [retrait M99](../unified/evidence/M99-verdict.json) et la [répétition M100](../unified/evidence/M100-verdict.json) partagent le commit `8fe2c259ef7c34541bd0ee8c6ba30df9a0e14f97`. Les deux versions composent des questions de remplacement, les évaluent et apprennent la fiabilité de leurs prédictions. M99 empêche uniquement la consultation de l'historique de disponibilité pour choisir la prochaine sonde. Il peut encore remplacer un geste qui manque dans les offres courantes. Le [contrôle M101](../../scripts/meta/audit-comparison.mjs) vérifie la référence, les configurations, les empreintes des modules et la cohérence des compteurs sur les verdicts agrégés.

| Campagne | Jeux terminés | Niveaux | Gestes | Mesures | Substituts mesurés |
| --- | ---: | ---: | ---: | ---: | ---: |
| U233f | 60 | 442 | 15 852 | — | — |
| U252b | 60 | 442 | 15 850 | 61 | — |
| M93 | 60 | 443 | 15 908 | 85 | 29 |
| M99, retrait | 60 | 443 | 15 901 | 97 | 33 |
| M100, reproduction | 60 | 443 | 15 908 | 85 | 29 |

**Décision.** Proposer M99 au chantier unifié comme candidat à évaluer. Il consomme 49 gestes supplémentaires face à U233f pour un niveau de plus. La version M100 reproduit les compteurs et l'empreinte du rejeu de M93. L'historique modifie sept décisions dans M100, coûte sept gestes au total et aboutit à douze mesures de moins que M99. Les deux comptes de sept n'impliquent pas que chaque décision coûte un geste. Aucune des deux politiques ne perd de niveau face au registre commun. La [comparaison M101](M101.json) n'établit aucun gain de résolution attribuable à la consultation de l'historique.

La comparaison ne localise pas le geste responsable du gain, ni même si les deux versions ont gagné le même niveau. Il faudrait retirer séparément la lecture de substitution et la réorientation immédiate pour attribuer leur effet propre. Le panel est historique. Un transfert sur des univers entièrement nouveaux reste à établir.

**Part d'autonomie.** Le [moteur](../../src/gsa/factors/self-audit.mjs) choisit les questions et leurs opérations à partir de ses prévisions. Il identifie la perte d'une occasion, recherche une autre mesure et peut modifier son choix à partir de l'expérience. Le concepteur a identifié le problème général dans le bilan U252, fourni les règles d'admissibilité, la famille de modèles de lisibilité et le protocole de retrait. Le choix de recommander M99 vient de la comparaison externe. GSA ne décide pas lui-même de changer de version en production.

Les temps muraux des trois campagnes locales GSA, rejeu compris, sont de 9 min 08 s pour M93, 14 min 32 s pour M99 et 14 min 46 s pour M100. Les deux dernières ont fonctionné en parallèle dans des copies distinctes. Leurs coûts CPU ne constituent pas une comparaison de vitesse à charge identique.

### Reproduction et transmission

Dans deux copies propres de `8fe2c25` sous Node 24, lancer respectivement les commandes suivantes. Les verdicts sont écrits sous `docs/unified/evidence`. La version de départ ne doit pas déjà contenir le verdict recherché.

~~~sh
node scripts/unified/graduate-test.mjs . counted-factoredselfauditwithoutreadhistory M99 10
node scripts/unified/graduate-test.mjs . counted-factoredselfaudit M100 8
~~~

Sur la version contenant les deux verdicts, utiliser les commandes suivantes.

~~~sh
node scripts/meta/instrument-trials.mjs
node scripts/meta/audit-comparison.mjs
node --test tests/meta/*.test.mjs tests/unified/self-audit.test.mjs tests/unified/readability.test.mjs
~~~

Pour les bancs antérieurs, exécuter `instrument-trials.mjs` sur `dfc7ab9` pour M94, `78860ae` pour M95, `4b8df55` pour M96 et `4f50308` pour M97. L'intégration comprend les travaux U255 sur la conception d'expériences. Les campagnes M99 et M100 étaient figées avant cette dernière intégration.
