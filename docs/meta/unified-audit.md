# M90 à M93 — réviser une méthode d'enquête dans GSA unifié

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
