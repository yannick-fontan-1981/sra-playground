# AC9b · Ce que la modélisation décide elle-même

**Le modèle peut former un but, chercher ce qui le rend inaccessible, choisir un geste, prévoir son effet et se corriger.** Il le fait depuis l’ouverture native, en partant de l’image, des commandes disponibles et du budget. Sur les dix jeux de développement autorisés, il termine 26 niveaux sur 80, contre 29 pour le témoin habituel et 16 pour le témoin privé de mémoire entre niveaux. Les deux jeux terminés sont les deux diagnostics de mise au point.

**Décision de recherche.** Conserver le modèle comme instrument expérimental. Le calcul direct doté des mêmes hypothèses et des mêmes déclencheurs retrouve tous ses choix à moindre coût sur les deux diagnostics. Il n’y a aucune raison de remplacer le proposant habituel, aucun gain indépendant établi et aucune activation dans le pilote partagé.

[Code gelé](https://github.com/yannick-fontan-1981/sra-playground/tree/0bae4aff5f7e994196d7d0580fa10d8b78f8dc7a) · [Protocole avant transfert](AC9b-protocole.md) · [Deux diagnostics](AC9b-diagnostics.json.gz) · [Huit autres ouvertures](AC9b-transfer.json.gz) · [Mesure alternée des temps](AC9b-temps.json).

## Un exemple où la question naît du modèle

Sur SS05, au geste 280, le modèle distingue deux candidats au rôle de mobile. Les fragments d’un contour, pris indépendamment du centre, présentent une symétrie de demi-tour autour d’un seul. Un site est présumé être la destination du mobile. Dans la carte provisoire, ouvrir les passages ne suffit pas. Compléter seulement le support ne suffit pas non plus. En combinant les deux, la connexion devient possible.

Le modèle connaît deux conditions activables, mais il ne sait rattacher qu’une seule d’entre elles à des effets. En rapprochant ces deux observations, il trouve une lacune précise. **Que change la condition encore sans destinataire ?** Après une première recherche complète infructueuse, il construit un trajet de trois gestes pour la tester. Le retour révèle un lien. Le modèle poursuit une préparation de 33 gestes, apprend en chemin quelle loi de mouvement subsiste, puis trouve une solution complète de 27 gestes.

La comparaison est instructive. En retirant le calcul des conditions sans conséquence connue, le premier geste et la mesure sont identiques. Au geste 280, le modèle complet garde six recherches de trajet disponibles et le modèle amputé une seule. **Le premier écart de décision survient au geste 316**, quand il faut reprendre après une nouvelle découverte. Le modèle complet finit le niveau. L’autre a épuisé ses huit recherches. Cet essai isole l’effet de l’ordre des investigations. Il ne montre pas une information inaccessible par une autre méthode.

Au geste 343, sur une nouvelle scène, même l’ouverture et le soutien de tous les passages hypothétiques laisseraient la destination hors de portée. Dans un monde supposé soluble par déplacement axial du seul participant, cette contradiction met en cause la matière attribuée aux murs. Le modèle essaie une autre attribution. Il choisit alors la direction 1. Retirer la déduction par contraposition donne la direction 4 et le niveau reste inachevé. L’hypothèse d’un but accessible est révisable. Une téléportation ou un autre destinataire invaliderait cette justification.

## Trois formes de connaissances, quatre aspects et un usage effectif

| Famille | Modèle d’épisode | Principe utilisé | Expérience qui sépare | Métacognition |
|---|---|---|---|---|
| Monde | Lieux, surfaces, contours, participants et sites possibles | Connexion axiale et géométrie du contour | Comparer la scène aux cartes avec et sans accès et appui | Réexaminer le matériau ou le rôle lorsque la lecture rend le but impossible |
| Raisonnement | Conditions et effets connus, lois concurrentes, retour partiellement jugeable | Chercher les effets manquants et réfuter une loi au premier désaccord mesurable | Retirer l’attribution ou masquer le champ jusque-là discriminant | Suspendre si le repère est douteux et rouvrir des lois sur un retour complet incompatible |
| Mobilisation | Projet complet, étape préparatoire, mesure disponible, coût restant | Conserver une réserve et rechercher la mesure qui couvre le manque | Retirer le choix de la condition à éprouver au geste 280 | Distinguer une impasse de recherche, une incertitude d’observation et une impossibilité physique |

Les [parents de l’atlas](hierarchie.md) transmettent des contrats. La [lecture d’une scène](../../../src/gsa/knowledge/atlas/surfaces.mjs) et la [construction du projet](../../../src/gsa/knowledge/atlas/projects.mjs) leur donnent une réalisation locale. Des connaissances techniques restent dans les capteurs, le simulateur et le chercheur de trajectoires de GSA. Le modèle s’appuie sur ces méthodes préexistantes. Les questions qu’il sait faire surgir sont encore délimitées par ses procédures d’interprétation.

### Du catalogue au geste

Les 900 formes disposent d’exécutions de contrôle. Sur les **1 237 gestes choisis en autonomie**, on observe les réponses de **12 formes distinctes** dans les preuves des propositions ou des révisions associées. Ce comptage exclut les requêtes infructueuses et les occasions sans geste exécuté. Une réponse calculée ne prouve pas encore une décision changée.

| Famille | Formes effectivement calculées et nombres de réponses |
|---|---|
| Monde · 4 | Occupation 2 644, connexion 2 470, cavité 3, centre de symétrie 1 |
| Raisonnement · 5 | Réfutation 394, couverture des conditions 19, masque 1, rôles compatibles 1, contraposition 1 |
| Mobilisation · 3 | Financement 1 237, mesure prioritaire 9, pire groupe restant 7 |

Au cours des 1 211 gestes sans crédit, la lecture complète de la position est possible dans 1 210 cas. Une prévision unique se confirme 1 157 fois et échoue 7 fois. Des prévisions multiples peuvent aussi contenir l’issue observée. Les 26 crédits sont anticipés dans la trajectoire jouée. Une fin créditée ne fournit pas une nouvelle image à comparer.

- La révision réduit **43 fois** un ensemble de lois, pour 121 hypothèses écartées localement. Le décodage des retours révèle **10 liens** supplémentaires entre conditions et effets. Ces liaisons ne sont pas inscrites dans le patrimoine durable.
- Sur les **1 352 gestes du tiers** en observation, aucun geste n’est sélectionné par le modèle autonome et aucun changement du témoin n’est observé. Les retours permettent 46 réductions de l’ensemble des lois, dont 5 sur une commande différente de la proposition du modèle ou sur une abstention.
- Les preuves avant le geste et les révisions après retour restent identiques en réinstanciant le lecteur à chaque crédit. Aucune mémoire entre niveaux n’est nécessaire à ces résultats.

## Résultats depuis chaque ouverture

Chaque paire indique les niveaux crédités puis les gestes dépensés. Les lois figées conservent le suivi des positions mais interrompent l’apprentissage des changements de dynamique. Le premier écart se compte à partir de 1, sur le préfixe commun avec le témoin habituel.

| Jeu | Modèle | Témoin habituel | Témoin sans héritage | Niveaux avec lois figées | Premier écart |
|---|---:|---:|---:|---:|---:|
| SS04 | 8 / 401 | 8 / 397 | 5 / 221 | 2 | 35 |
| SS05 | 8 / 379 | 8 / 379 | 1 / 29 | 6 | identique |
| DIM6 | 0 / 0 | 0 / 0 | 0 / 0 | 0 | identique |
| SS03 | 7 / 350 | 7 / 346 | 7 / 351 | 6 | 332 |
| SS06 | 1 / 33 | 1 / 33 | 1 / 36 | 0 | identique |
| SS07 | 0 / 3 | 0 / 0 | 0 / 0 | 0 | 1 |
| SS08 | 1 / 27 | 4 / 155 | 1 / 25 | 1 | 26 |
| SS09 | 0 / 1 | 0 / 1 | 0 / 1 | 1 | identique |
| SS10 | 0 / 2 | 0 / 0 | 0 / 0 | 0 | 1 |
| SS18 | 1 / 41 | 1 / 41 | 1 / 41 | 0 | identique |

Sur les deux diagnostics, le modèle retrouve 16 niveaux en 780 gestes, avec quatre gestes supplémentaires par rapport au témoin habituel. Les dix niveaux d’avance sur le témoin sans mémoire sont tous sur ces deux jeux de mise au point. Sur les huit autres départs, le résultat est de **10 niveaux en 457 gestes**, contre 10 en 454 sans héritage et 13 en 576 avec héritage. Les trois niveaux manquants se concentrent sur SS08. Le geste 26 est une mesure par déplacement pour le modèle, un changement de participant pour le témoin usuel.

### Ce que les retraits établissent

Ces effets se recouvrent. Un échec peut fermer l’accès aux niveaux suivants. Le nombre de niveaux perdus inclut ces conséquences en cascade.

| Intervention isolée | Deux diagnostics sur 16 | Huit autres sur 64 | Lecture de l’écart |
|---|---:|---:|---|
| Modèle complet | 16 | 10 | Point de comparaison |
| Figer les lois physiques | 8 | 8 | Perte sur SS03, SS06, SS18 et gain sur SS09 dans le second groupe |
| Retirer la réfutation des couplages | 10 | 9 | Premier changement sur SS04 au geste 97 |
| Retirer la connexion spatiale | 13 | 10 | Décision modifiée dans les deux diagnostics et une autre trajectoire sans changement de score |
| Retirer le calcul de couverture ou la priorité de mesure, séparément | 14 | 10 | SS05 garde le même préfixe jusqu’au geste 315 |
| Retirer le parent conditionnel | 13 | 8 | L’enquête perd sa condition d’activation |
| Retirer la composition grille et condition | 14 | 9 | L’étape préparatoire disparaît notamment sur SS05 |
| Retirer les réinterprétations perceptives | 8 | 10 | L’amélioration perceptive de ces deux diagnostics reste locale |
| Retirer les expériences dédiées de mouvement | 16 | 10 | Sept gestes de moins sur les huit autres, sans perte de niveau |
| Remplacer les consultations par les mêmes calculs locaux | 16 | 10 | Mêmes hypothèses, prévisions, révisions et décisions |

Les retraits individuels du masque, de la cavité, de la superposition, du centre et de la contraposition provoquent un premier écart aux gestes 222 de SS04 puis 135, 223, 280 et 343 de SS05. Aucun de ces cinq retraits ne modifie une des huit autres trajectoires. Le retrait de la grille bloque toute la politique spatiale. Il s’agit d’une dépendance structurelle.

**Contre-exemple prioritaire.** Sur SS09, le modèle anticipe un trajet complet. Une observation lui révèle un lien au premier geste. Il interrompt le projet et ne parvient pas à en construire un autre dans son budget. Figer la dynamique permet de terminer un niveau. La prochaine expérience doit déterminer si une révision ciblée peut conserver les parties du trajet encore valides, sans ignorer le nouvel indice.

## Coût, reproductibilité et limites

Les 23 bras représentent 14 010 gestes sur les deux diagnostics et 9 965 sur les huit autres. Chacun des **23 975 gestes** a été vérifié par rejeu. Le relevé de temps alterné est séparé. Le maximum observé en autonomie est de 13 branches de consultation sur 32. Les plafonds de cheminement sont contrôlés occasion par occasion. Les transitions de la recherche de trajet sont débitées par une borne supérieure.

| 95ᵉ percentile interne en ms | Consultation | Hors capteurs et recherche | Hors capteurs, recherche comprise | Total |
|---|---:|---:|---:|---:|
| Modèle, deux diagnostics | 0,52 | 1,55 | 1,81 | 6,42 |
| Modèle, huit autres | 0,37 | 1,52 | 2,20 | 10,38 |
| Modèle, ordre alterné sur les deux diagnostics | 0,46 | 1,21 | 1,47 | 6,09 |
| Calcul direct, même ordre alterné | 0,13 | 0,87 | 0,99 | 5,83 |

L’ordre alterné représente 1 560 occasions par méthode. Hors capteurs et recherche séparée, 23 occasions dépassent 2 ms pour le modèle, contre 9 pour le direct. La première occasion du modèle y prend 8,47 ms hors ces deux postes. **La cible n’est pas une borne par décision.** Sur le transfert, le temps de recherche atteint à lui seul 545 ms sur une occasion. Les traces de contrôle sont incluses dans les mesures de mémoire. Après collecte du ramasse-miettes, le tas du processus avec trace varie d’environ 23 à 28 Mo. Les variations d’une session à l’autre interdisent d’en attribuer précisément la différence à l’atlas.

La [procédure de reproduction](AC9b-protocole.md) rappelle les hypothèses, le périmètre et les commandes. Le module ne lit aucun nom de jeu ni numéro de niveau. L’examinateur conserve ces identités et les résultats complets. L’hôte indépendant garde l’autorité d’envoi. Les exclusions et le banc masqué restent sous la responsabilité de HID.
