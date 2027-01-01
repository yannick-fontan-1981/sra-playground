# U836b · Carte des 900 formes

[Résultats et limites](U836-carte.md) · [Contrats, conditions de retrait et comptages](evidence/U836b-affinities.json.gz)

Les colonnes de producteurs sont alignées sur les entrées dans leur ordre de déclaration. Le premier nombre donne les autres formes de type compatible, le second les autres formes de sortie du même terme. Un nom commun peut déjà fournir le lien. La compatibilité seule ne prouve aucun service rendu. Le suffixe &#42; désigne une condition de validité. Les essais unitaires indiquent les réponses positives et les inapplicabilités vérifiées. Les appels comptent les occurrences dans une requête réussie du modèle de développement, sans attribution de la victoire. Le tiret indique une mobilisation inconnue sur ces parcours.

## world / chance

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `world.chance.union` Quelle chance y a-t-il de voir au moins un succès indépendant parmi des tentatives de probabilités distinctes ? | line | 54/0 | r | 3 / 0 | – / – |
| `world.chance.poisson` Quelle distribution du nombre de réussites découle d'essais indépendants de probabilités inégales ? | line | 53/0 | line | 2 / 0 | – / – |
| `world.chance.hypergeometric` Quelle probabilité a-t-on de tirer exactement le nombre recherché d'objets favorables dans un tirage uniforme sans remise ? | n, n, n, n | 97/0, 97/0, 97/0, 97/0 | r | 3 / 0 | – / – |
| `world.chance.dependence` Quelles bornes de probabilité pour une réalisation conjointe découlent des seules probabilités marginales sans indépendance ? | r, r | 71/0, 71/0 | line | 2 / 0 | – / – |
| `world.chance.joint` Quelle distribution conditionnelle de colonne correspond à chaque ligne de poids conjoints dont la masse est non nulle ? | matrix | 6/0 | matrix | 2 / 1 | – / – |
| `world.chance.geometric` Avec une proportion empirique de succès donnée par les nombres de réussites et d'échecs, combien de répétitions indépendantes faut-il prévoir pour atteindre le seuil d'au moins une réussite ? | p, r | 18/0, 71/0 | n | 3 / 1 | – / – |
| `world.chance.coupling` Quelle probabilité maximale d'accord est compatible avec deux histogrammes de poids de masses éventuellement différentes quand on choisit leur couplage ? | line, line | 54/0, 54/0 | r | 6 / 0 | – / – |
| `world.chance.expected` Quelle moyenne et quelle variance de population une variable discrète pondérée possède-t-elle ? | line, line | 53/0, 53/0 | line | 2 / 0 | – / – |
| `world.chance.recovery` Quelle probabilité d'être en panne à l'horizon donné a un système initialement actif qui peut tomber en panne ou rester en panne selon son état ? | r, r, n | 70/0, 70/0, 97/0 | r | 3 / 0 | – / – |
| `world.chance.draw` Quelles catégories sont tirées par ces rangs entiers successifs de base zéro lorsque chaque objet est immédiatement retiré de sa catégorie, le tirage cessant à épuisement ? | seq, seq | 138/0, 138/0 | seq | 6 / 0 | – / – |
| `world.chance.urn` Quels poids laisse une suite de tirages où chaque résultat retourne dans l'urne avec des copies supplémentaires du même type ? | seq, seq, n | 138/0, 138/0, 97/0 | seq | 2 / 0 | – / – |
| `world.chance.extreme` Quelle loi du maximum sur des tirages indépendants obtient-on dans l'ordre des valeurs distinctes croissantes ? | seq, seq, n | 139/0, 139/0, 97/0 | line | 3 / 0 | – / – |
| `world.chance.randomWalk` Quelle chance a une marche unitaire d'atteindre la borne haute avant zéro si les poids entiers de montée et de descente sont connus ? | n, n, p | 97/0, 97/0, 18/0 | r | 3 / 0 | – / – |
| `world.chance.guess` Quelle fréquence de signal positif attend-on quand seuls la prévalence du phénomène et les taux de vrais et faux positifs sont connus ? | r, r, r | 70/0, 70/0, 70/0 | r | 2 / 0 | – / – |
| `world.chance.wait` Combien de tirages uniformes avec remise faut-il encore en moyenne pour compléter la collection ? | n, n | 97/0, 97/0 | r | 3 / 0 | – / – |
| `world.chance.avoid` Quelle chance reste-t-il de ne tirer aucune unité de catégories interdites lors de prélèvements successifs sans remise ? | seq, set, n | 139/0, 183/0, 97/0 | r | 3 / 0 | – / – |
| `world.chance.mixture` Si chaque catégorie se manifeste avec une probabilité propre, quelle distribution des catégories reste-t-il parmi les manifestations, en tenant compte des effectifs exposés ? | line, seq | 53/0, 139/0 | line | 2 / 0 | – / – |
| `world.chance.parity` Quelle probabilité d'activation subsiste après des bascules aléatoires asymétriques selon l'état courant, avec départ éteint ? | line, line | 54/0, 54/0 | r | 3 / 0 | – / – |
| `world.chance.bound` Quels indices délimitent le premier plateau contigu où la probabilité de réussite est maximale ? | line | 54/0 | p | 2 / 0 | – / – |
| `world.chance.covariance` Comment deux grandeurs varient-elles conjointement sur une même distribution de scénarios pondérés ? | line, line, line | 54/0, 54/0, 54/0 | r | 2 / 0 | – / – |

## world / concurrency

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `world.concurrency.handshake` Quelles requêtes trouvent un accord explicite de leur destinataire dans un ensemble de réceptions indépendant ? | edges, edges | 62/0, 62/0 | edges | 2 / 0 | – / – |
| `world.concurrency.barrier` Pour les participants requis, quand chaque rendez-vous a-t-il reçu toutes les arrivées de même rang jusqu'à la première attente non résolue ? | rows, set | 33/0, 183/0 | seq | 2 / 0 | – / – |
| `world.concurrency.locks` Qui attend la libération d'une ressource par un autre acteur, une même dépendance pouvant concerner plusieurs ressources ? | edges, edges | 62/0, 62/0 | edges | 2 / 0 | – / – |
| `world.concurrency.deadlock` Quels acteurs appartiennent eux-mêmes à un circuit d'attente bloquant, sans y ajouter les victimes extérieures ? | edges, b&#42; | 63/1, 21/0 | set | 2 / 0 | – / – |
| `world.concurrency.serial` Quelles paires d'opérations initialement ordonnées doivent conserver leur ordre en présence d'un conflit de lecture ou d'écriture ? | sets, sets | 57/0, 57/0 | edges | 2 / 0 | – / – |
| `world.concurrency.majority` Quel choix atteint une majorité stricte parmi les suffrages exprimés à chaque tour avec quorum, les valeurs négatives étant des abstentions ? | rows, n | 33/0, 97/0 | seq | 2 / 0 | – / – |
| `world.concurrency.atomic` Quelles transactions obtiennent toutes leurs ressources exclusives dans l'ordre d'arrivée, une transaction refusée ne consommant rien ? | sets, set | 57/0, 182/0 | set | 2 / 0 | – / – |
| `world.concurrency.race` Quels processus disponibles terminent ensemble au tout premier instant où l'un peut l'emporter ? | seq, bits | 139/0, 16/0 | set | 3 / 0 | – / – |
| `world.concurrency.swapCycle` Quels cycles exclusifs d'au moins trois acteurs se déplacent par rotation sans qu'aucun site du cycle soit visé de l'extérieur ? | seq, seq | 139/0, 139/0 | sets | 2 / 0 | – / – |
| `world.concurrency.broadcast` À quels tours chaque groupe reçoit-il pour la première fois un message retransmis de proche en proche, les relais coupés étant exclus ? | set, edges, set | 183/0, 63/0, 183/0 | sets | 2 / 0 | – / – |
| `world.concurrency.simultaneous` Quelles valeurs obtient-on si toutes les affectations lisent le même état initial, chaque destination étant écrite une seule fois ? | seq, edges | 138/0, 63/0 | seq | 2 / 0 | – / – |
| `world.concurrency.parallelSum` Quels soldes résultent du règlement simultané des émetteurs solvables sans réutiliser les entrées de ce tour ? | seq, arcs | 138/0, 1/0 | seq | 2 / 0 | – / – |
| `world.concurrency.alternation` À quels tours un acteur agit-il hors rang si seule une prise régulière avance le tour dans la liste cyclique ? | seq, seq | 139/0, 139/0 | set | 2 / 0 | – / – |
| `world.concurrency.stable` Quel appariement stable résulte de propositions successives et de remplacements par des candidats préférés quand un partenaire non classé est inacceptable ? | rows, rows | 33/0, 33/0 | seq | 3 / 0 | – / – |
| `world.concurrency.vectorTime` Quels événements sont incomparables dans l'ordre composante par composante des horloges vectorielles ? | rows | 33/0 | edges | 2 / 0 | – / – |
| `world.concurrency.merge` Quelles composantes ont reçu au moins deux modifications incompatibles relativement à une version commune ? | rows, seq | 33/0, 139/0 | set | 2 / 0 | – / – |
| `world.concurrency.reserve` Quelles cases indexées peuvent être réservées quand la libération d'un occupant précède strictement la demande et qu'une valeur négative signale une case vide ? | seq, seq, seq | 139/0, 139/0, 139/0 | set | 2 / 0 | – / – |
| `world.concurrency.quorum` Quand chaque cercle de participants distincts a-t-il émis au moins une fois tous ses votes obligatoires ? | sets, seq | 57/0, 138/0 | seq | 2 / 0 | – / – |
| `world.concurrency.epoch` Quels messages arrivent avec un numéro de version qui ne dépasse pas la version déjà reçue de leur propre émetteur ? | seq, seq | 139/0, 139/0 | set | 2 / 0 | – / – |
| `world.concurrency.snapshots` À quels instants les lectures asynchrones auraient-elles pu être obtenues simultanément, chaque colonne désignant sa date de lecture ? | rows, seq | 33/0, 139/0 | set | 2 / 0 | – / – |

## world / contact

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `world.contact.push` Quelles caisses contiguës avancent si la poussée se propage vers les indices croissants ? | set, set, z | 182/0, 182/0, 59/0 | set | 2 / 0 | – / – |
| `world.contact.mass` Combien de charges successives une force cumulativement dépensée peut-elle mobiliser avant épuisement ? | seq, n | 139/0, 96/0 | n | 2 / 0 | – / – |
| `world.contact.shared` Quels corps distincts visent le même site libre au même instant ? | path, path | 22/0, 22/0 | set | 2 / 0 | – / – |
| `world.contact.vacancy` Quels déplacements s'autorisent en cascade à partir de vraies vacances avec des destinations distinctes ? | seq, seq | 139/0, 139/0 | set | 2 / 0 | – / – |
| `world.contact.exchange` Quelles paires de mobiles échangent exactement leurs places ? | seq, seq | 139/0, 139/0 | edges | 2 / 0 | – / – |
| `world.contact.kinetic` Quelle vitesse commune résulte d'un choc avec capture sans perte de quantité de mouvement ? | n, n, r, r | 97/0, 97/0, 70/0, 70/0 | r | 2 / 0 | – / – |
| `world.contact.elastic` Quelles vitesses ressortent du choc de deux masses égales avec restitution partielle ? | r, r, r | 71/0, 71/0, 71/0 | line | 2 / 0 | – / – |
| `world.contact.impact` Quand une empreinte translatée touche-t-elle un intervalle immobile pour la première fois ? | i, z, i | 9/0, 59/0, 9/0 | r | 3 / 0 | – / – |
| `world.contact.glance` Quelles composantes d'un ordre persistent devant des blocages axiaux indépendants ? | p, p | 17/0, 17/0 | p | 2 / 0 | – / – |
| `world.contact.adhesion` Quelle longueur de bord deux empreintes disjointes partagent-elles sur le quadrillage ? | cells, cells | 20/0, 20/0 | n | 2 / 0 | – / – |
| `world.contact.grip` Quels objets une pince refermée des deux côtés retient-elle dans sa cavité, bords exclus ? | i, set | 9/0, 182/0 | set | 2 / 0 | – / – |
| `world.contact.tipping` De quel côté une charge répartie bascule-t-elle au-delà de son appui ? | i, seq, seq | 9/0, 139/0, 139/0 | z | 2 / 0 | – / – |
| `world.contact.spring` Quelle force de rappel signée exerce un ressort linéaire comprimé ou étiré ? | n, n, r | 97/0, 97/0, 70/0 | r | 2 / 0 | – / – |
| `world.contact.traction` Quelle part signée de l'effort demandé est transmise avant patinage ? | n, r, r | 97/0, 70/0, 70/0 | r | 2 / 0 | – / – |
| `world.contact.clutch` Quels angles successifs atteint un axe entraîné avec du jeu de chaque côté lorsque l'arbre moteur progresse par rotations signées cumulatives ? | seq, n | 138/0, 97/0 | seq | 3 / 0 | – / – |
| `world.contact.ratchet` Combien de dents franchit un cliquet qui perd la course incomplète entre deux poussées ? | seq, n | 139/0, 96/0 | n | 2 / 0 | – / – |
| `world.contact.jam` Quels sites occupés sont coincés entre deux obstacles sans sortie latérale ? | set, set, set | 182/0, 182/0, 182/0 | set | 2 / 0 | – / – |
| `world.contact.carry` Quelles positions résultent du transport des seuls passagers déjà sur un support mobile ? | cells, path, p | 20/0, 21/0, 18/0 | path | 1 / 0 | – / – |
| `world.contact.stagger` Quels demandeurs admissibles accèdent au passage selon un ordre de priorité strict et une capacité finie ? | bits, seq, n | 16/0, 139/0, 97/0 | set | 2 / 0 | – / – |
| `world.contact.shear` À quel pas le glissement relatif cumulé rompt-il une liaison fragile ? | seq, seq, n | 139/0, 139/0, 97/0 | z | 2 / 0 | – / – |

## world / containers

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `world.containers.nest` Pour chaque intervalle, quel plus petit autre intervalle le contient strictement, moins un indiquant une racine et moins deux une égalité de taille ? | windows | 14/0 | seq | 2 / 0 | – / – |
| `world.containers.accessible` Par quelles chaînes d'accès de la racine jusqu'à l'objet peut-on toucher les objets visibles lorsque tous leurs ancêtres doivent être ouverts ? | seq, set | 139/0, 183/1 | rows | 4 / 0 | – / – |
| `world.containers.mass` Quel poids emporterait le retrait de chaque conteneur, contenu imbriqué et poids propre compris ? | seq, seq | 138/0, 138/0 | seq | 4 / 0 | – / – |
| `world.containers.lift` Quelles positions absolues résultent des coordonnées relatives à chaque parent dans une hiérarchie de repères en translation ? | seq, path | 139/0, 21/0 | path | 2 / 0 | – / – |
| `world.containers.ancestor` Quels conteneurs communs minimaux contiennent tous les objets demandés dans une hiérarchie orientée de l'objet vers ses parents, objets inclus ? | edges, set | 63/0, 182/0 | set | 3 / 0 | – / – |
| `world.containers.remove` Quel est le nouveau parent des éléments conservés lorsque les conteneurs retirés laissent leur contenu au premier ancêtre restant, moins deux signalant un retrait ? | seq, set | 138/0, 183/0 | seq | 3 / 0 | – / – |
| `world.containers.drawer` Quels couples de tiroirs sur des flancs opposés se heurteraient par chevauchement latéral et manque de place dans l'allée, le signe des profondeurs indiquant le flanc ? | windows, seq, n | 14/0, 139/0, 97/0 | edges | 3 / 0 | – / – |
| `world.containers.stack` Quel état laisse le déplacement successif du sommet d'une pile non vide vers une autre, en respectant l'ordre fourni ? | rows, path | 32/0, 22/0 | rows | 2 / 0 | – / – |
| `world.containers.pour` Quels volumes restent après des versements arrêtés à la première des deux limites, source vide ou destination pleine ? | seq, seq, path | 138/0, 138/0, 22/0 | seq | 2 / 0 | – / – |
| `world.containers.stackable` Combien de rectangles peut-on imbriquer au maximum si les deux dimensions doivent décroître strictement et si une rotation est permise ? | path | 22/0 | n | 2 / 0 | – / – |
| `world.containers.hatch` Quelle plus petite largeur horizontale libre dans les lignes de la coque doit-on franchir en soulevant le chargement verticalement sans translation latérale ? | cells, cells | 20/0, 20/0 | n | 3 / 0 | – / – |
| `world.containers.drain` Quelle hauteur de fluide chaque compartiment isolé conserve-t-il en se vidant jusqu'au seuil de sortie ou au fond ? | seq, seq, z | 138/0, 138/0, 59/0 | seq | 2 / 0 | – / – |
| `world.containers.bottles` Quels récipients d'une chaîne se remplissent successivement avant qu'un robinet fermé empêche toute propagation vers le suivant ? | n, seq, bits | 97/0, 138/0, 16/0 | seq | 2 / 0 | – / – |
| `world.containers.repack` Quels articles partagent un contenant sous rangement décroissant dans le premier contenant déjà ouvert qui dispose de place ? | seq, n | 139/0, 97/0 | sets | 2 / 0 | – / – |
| `world.containers.partitions` Quelles inclusions strictes entre contenus ne passent par aucun contenu intermédiaire déclaré ? | sets | 57/0 | edges | 2 / 0 | – / – |
| `world.containers.neck` Jusqu'à quelle profondeur une pièce de largeur fixe peut-elle s'enfoncer dans un conduit de sections successives sans passer un col plus étroit ? | seq, z | 139/0, 59/0 | n | 3 / 0 | – / – |
| `world.containers.cylinder` Quels symboles restent visibles en haut de colonnes remplies depuis le bas si les éléments au-delà de la hauteur maximale sont refusés ? | n, rows | 97/0, 33/0 | seq | 2 / 0 | – / – |
| `world.containers.replace` Quelles collections résultent du transfert des étiquettes demandées sans écraser un exemplaire déjà présent à destination ? | sets, n, n, set | 56/0, 97/0, 97/0, 183/0 | sets | 2 / 0 | – / – |
| `world.containers.surface` Quelles pièces successives découvre-t-on en retirant le sommet de chaque poche désignée et en ignorant les poches vides ? | rows, seq | 33/0, 138/0 | seq | 2 / 0 | – / – |
| `world.containers.lining` Combien de places libres sont inexploitables dans chaque rangée si les colis de largeur fixe doivent occuper des cases vides consécutives sans traverser une séparation ? | rows, n | 33/0, 97/0 | seq | 3 / 0 | – / – |

## world / control

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `world.control.followers` Où aboutiraient les participants recevant le même ordre si chacun avançait de son propre pas sans obstacle ? | path, seq, p, b&#42; | 21/0, 139/0, 18/0, 21/0 | path | 2 / 0 | – / – |
| `world.control.shield` Si les occupants restés en place bloquent seulement leurs propres cases, où finit chaque participant ? | path, path, cells, b&#42; | 21/0, 21/1, 20/0, 21/0 | path | 2 / 0 | – / – |
| `world.control.toggle` Quelle sélection produit un geste de peinture qui adopte le contraire du premier site puis l'impose à tous les sites parcourus ? | set, seq | 182/0, 139/0 | set | 3 / 0 | – / – |
| `world.control.radio` Quels éléments restent sélectionnés si la cible remplace toutes les sélections des groupes exclusifs auxquels elle appartient ? | sets, set, z | 57/0, 182/0, 59/0 | set | 2 / 0 | – / – |
| `world.control.priority` Quel destinataire intercepte le point si les couches sont parcourues dans l'ordre de priorité fourni ? | sets, n, seq | 57/0, 97/0, 139/0 | z | 2 / 0 | – / – |
| `world.control.capture` À qui sont attribués les événements tant que le bouton maintenu conserve la capture du destinataire initial, relâchement compris ? | bits, seq | 16/0, 138/0 | seq | 2 / 0 | – / – |
| `world.control.double` Quels appuis consécutifs au même endroit sont regroupés en doubles commandes non réutilisables ? | seq, path, n | 139/0, 22/0, 97/0 | edges | 2 / 0 | – / – |
| `world.control.chord` À quels instants une combinaison complète de touches devient-elle active, en excluant les touches inhibitrices ? | sets, set, set | 57/0, 182/0, 182/0 | set | 2 / 0 | – / – |
| `world.control.dial` Quels choix un sélecteur rotatif traverse-t-il en sautant les positions désactivées, même pour des tours négatifs ? | n, seq, bits | 97/0, 138/0, 16/0 | seq | 3 / 0 | – / – |
| `world.control.release` Pour chaque relâchement complet, quel indice signé encode un appui long positif ou court négatif, numéroté à partir de un ? | bits, n | 16/0, 97/0 | seq | 2 / 0 | – / – |
| `world.control.stack` Quel contrôle est actif après chaque prise temporaire et chaque restitution au sommet de la pile, codée par une valeur négative ? | seq, n | 138/0, 97/0 | seq | 2 / 0 | – / – |
| `world.control.retarget` Quel destinataire conserve le focus si sa distance de Manhattan au curseur dépasse celle du plus proche d'au plus la marge permise ? | path, p, n, n | 22/0, 18/0, 97/0, 97/0 | z | 3 / 0 | – / – |
| `world.control.steering` Quelles impulsions mondiales produit une commande en coordonnées avant et droite dans un repère axial orienté ? | p, path | 18/0, 21/0 | path | 2 / 0 | – / – |
| `world.control.deadzone` Quelles commandes franchissent une zone morte axiale, l'excursion au-delà du seuil étant seule amplifiée ? | path, n, n | 21/0, 97/0, 97/0 | path | 2 / 0 | – / – |
| `world.control.gates` Quels ordres d'une file bloquante sont consommés au cours de menus changeants, sans sauter la tête indisponible ? | seq, sets | 139/0, 57/0 | bits | 2 / 0 | – / – |
| `world.control.group` Quelles unités répondent tour à tour à un signal d'adresse partagé, une adresse négative désignant la diffusion générale ? | seq, sets | 139/0, 56/0 | sets | 2 / 0 | – / – |
| `world.control.rebound` Quel ordre demeure en attente d'une confirmation si les nouvelles demandes sont ignorées tant qu'un ordre précédent n'est pas acquitté ? | seq, bits | 138/0, 16/0 | seq | 2 / 0 | – / – |
| `world.control.autorepeat` À quels instants une touche envoie-t-elle son premier ordre puis les répétitions après un délai initial distinct de leur cadence ? | bits, n, n | 16/0, 97/0, 97/0 | set | 2 / 0 | – / – |
| `world.control.modifier` Comment une touche modificatrice consommée par le prochain ordre et annulée par une seconde pression transforme-t-elle la suite ? | seq, seq, z | 138/0, 138/0, 59/0 | seq | 2 / 0 | – / – |
| `world.control.inhibit` Quelles unités sélectionnées restent actives si toute paire simultanément incompatible coupe ses deux membres ? | set, edges | 182/1, 63/0 | set | 2 / 0 | – / – |

## world / coupling

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `world.coupling.gear` Dans un réseau d'engrenages externes connecté et cohérent, quelles vitesses relatives impose une roue motrice de vitesse unitaire ? | seq, edges, n | 139/0, 63/0, 97/0 | line | 4 / 1 | – / – |
| `world.coupling.rigid` Quelles barres rigides changeraient de longueur si les extrémités suivaient indépendamment leurs déplacements proposés ? | path, edges, path | 22/0, 62/0, 22/0 | edges | 2 / 0 | – / – |
| `world.coupling.tension` De quelle longueur chaque attache dépasse-t-elle sa course libre, une attache comprimée restant sans effort ? | path, path, seq | 22/0, 22/0, 139/0 | line | 2 / 0 | – / – |
| `world.coupling.train` Où se place chaque segment d'une chaîne si la tête avance et que chacun prend la place abandonnée par son prédécesseur au même tour ? | path, p | 21/0, 18/0 | path | 2 / 0 | – / – |
| `world.coupling.sync` Si un blocage immobilise tous les membres des groupes solidaires qui se recoupent, où se termine la translation partagée ? | path, p, cells, sets | 21/0, 18/0, 20/0, 57/0 | path | 2 / 0 | – / – |
| `world.coupling.pairForce` Quelles forces discrètes opposées se transmettent deux à deux entre charges distantes d'une seule case axiale ? | path, seq | 21/0, 139/0 | path | 2 / 0 | – / – |
| `world.coupling.feedback` Quelle commande intégrée produit à chaque tour une correction proportionnelle à l'erreur actuelle ajoutée à la commande précédente ? | line, r, r | 53/0, 71/0, 71/0 | line | 2 / 0 | – / – |
| `world.coupling.delay` Quelles commandes de la séquence s'appliquent ensemble à chaque tour si chaque commande conserve son propre retard même après une nouvelle commande ? | seq, seq | 139/0, 139/0 | rows | 2 / 0 | – / – |
| `world.coupling.opposition` Comment un même niveau de commande positive ou négative déplace-t-il les acteurs selon leur polarité sur un axe commun sans dépassement de l'origine fixe ? | path, p, seq | 21/0, 18/0, 139/0 | path | 3 / 0 | – / – |
| `world.coupling.fanIn` Quelles cibles indexées reçoivent assez d'activations de sources distinctes pour déclencher leur propre effet ? | sets, seq | 57/0, 139/0 | set | 2 / 0 | – / – |
| `world.coupling.cascade` À chaque étape, quels destinataires reçoivent un nombre impair de bascules lorsque plusieurs émetteurs agissent ensemble ? | sets, edges | 56/0, 63/0 | sets | 2 / 0 | – / – |
| `world.coupling.opener` Quelles portes ont au moins un circuit entièrement alimenté par les plaques occupées, plusieurs portes pouvant partager un circuit ? | sets, set, sets | 57/0, 182/0, 57/0 | set | 2 / 0 | – / – |
| `world.coupling.reservation` Quels accords bilatéraux restent valides si deux demandes ne peuvent partager ni un participant ni une ressource et sont examinées par priorité décroissante ? | seq, seq, seq | 139/0, 139/0, 139/0 | set | 2 / 0 | – / – |
| `world.coupling.counterweight` Quel moment net signé les charges exercent-elles autour d'un pivot déplaçable ? | seq, seq, z | 139/0, 139/0, 58/0 | z | 2 / 0 | – / – |
| `world.coupling.relay` Quels composants sont alimentés par au moins un pilote actif et par aucun inhibiteur actif au même instant ? | bits, edges, edges | 15/0, 63/0, 63/0 | bits | 2 / 0 | – / – |
| `world.coupling.reversePair` Quels couples d'axes ont simultanément une dent engagée à leur décalage courant, selon les positions de contact déclarées pour chacun ? | seq, seq, sets | 139/0, 139/0, 57/0 | edges | 3 / 0 | – / – |
| `world.coupling.delayLoop` Quels signaux réapparaissent quand la sortie de deux tours plus tôt revient dans l'entrée avec une amplification entière ? | seq, z, z | 138/0, 59/0, 59/0 | seq | 2 / 0 | – / – |
| `world.coupling.rotate` Où se retrouvent les centres reliés à des pivots après une succession ordonnée par indice de quarts de tour autour de chaque pivot déclaré ? | path, path, edges | 21/0, 21/0, 63/0 | path | 2 / 0 | – / – |
| `world.coupling.alignment` Quelle course entière commune aligne toutes les pièces selon leurs vecteurs d'entraînement propres, sous la forme d'une valeur unique ou d'un ensemble vide en cas de contradiction ? | path, path, path | 22/0, 22/0, 22/0 | seq | 2 / 1 | – / – |
| `world.coupling.counterOrders` Quelles unités ne peuvent pas tirer faute d'une priorité strictement supérieure à toutes leurs concurrentes locales, une égalité bloquant les deux ? | seq, edges | 139/0, 63/0 | set | 2 / 0 | – / – |

## world / flow

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `world.flow.capacity` Quel débit maximal traverse les canaux orientés à capacités entières, y compris avec réaffectation des flux précédents ? | arcs, n, n | 1/0, 97/0, 97/0 | r | 3 / 0 | – / – |
| `world.flow.width` Quel débit peut transiter sur une seule voie sans se répartir entre branches ? | arcs, n, n | 1/0, 97/0, 97/0 | r | 3 / 0 | – / – |
| `world.flow.balance` Quel bilan net reçoit chaque site numéroté jusqu'au plus grand indice cité ? | arcs | 1/0 | line | 2 / 0 | – / – |
| `world.flow.diffuse` Comment les écarts de niveau se répartissent-ils en un pas de diffusion symétrique simultanée ? | line, arcs | 53/0, 1/0 | line | 2 / 0 | – / – |
| `world.flow.spill` Combien d'unités quittent la dernière cuve après remplissage en cascade sans retour ? | seq, seq, n | 139/0, 139/0, 96/0 | n | 2 / 0 | – / – |
| `world.flow.equalize` À quelle altitude arrive une quantité donnée répartie entre les points les plus bas à surface unitaire ? | line, r | 54/0, 70/0 | r | 3 / 0 | – / – |
| `world.flow.fifo` De quelle livraison provient la dernière unité de chaque prélèvement servi dans l'ordre des arrivées, avec moins un pour une demande nulle ? | seq, seq | 138/0, 138/0 | seq | 3 / 1 | – / – |
| `world.flow.depletion` Quelle réserve périt à chaque tour après service de la demande en utilisant les lots de plus courte durée restante d'abord ? | seq, seq | 138/0, 138/0 | seq | 3 / 0 | – / – |
| `world.flow.valve` Comment un tour de clapets unidirectionnels en série redistribue-t-il les contenus en utilisant chaque équilibre partiel pour le clapet suivant ? | line, r | 53/0, 71/0 | line | 3 / 0 | – / – |
| `world.flow.pipeline` Quelles quantités sortent à chaque tour d'un pipeline vide dont chaque étage prend un tour et possède son propre débit ? | seq, seq | 138/0, 138/0 | seq | 2 / 0 | – / – |
| `world.flow.loss` Quelles quantités s'échappent à chaque tour si le siphon s'amorce au seuil après l'arrivée, puis continue de débiter sous le seuil jusqu'à épuisement ? | seq, n, n | 138/0, 97/0, 97/0 | seq | 3 / 0 | – / – |
| `world.flow.pump` Quel travail unitaire cumulé faut-il fournir pour remonter chaque prélèvement au plafond depuis un niveau borné par le plancher ? | line, r, r | 54/0, 70/0, 70/0 | r | 2 / 0 | – / – |
| `world.flow.backlog` Quel stock initial minimal garantit chaque sortie après réception et écrêtage au plafond, avec moins un si même une réserve pleine ne suffit pas ? | seq, seq, n | 139/0, 139/0, 97/0 | z | 3 / 0 | – / – |
| `world.flow.parallel` Quelle résistance effective présente un faisceau de canaux indépendants soumis au même écart de potentiel ? | line | 54/0 | r | 2 / 1 | – / – |
| `world.flow.trace` Quelle distribution obtient-on après répartition simultanée proportionnelle aux poids sortants, les impasses conservant leur contenu ? | arcs, line | 1/0, 53/0 | line | 2 / 0 | – / – |
| `world.flow.priority` Quelle part de la réserve chaque requête reçoit-elle en priorité séquentielle avec service partiel ? | seq, seq, n | 138/0, 138/0, 97/0 | seq | 2 / 0 | – / – |
| `world.flow.circular` À quelle étape peut-on démarrer une tournée sans réserve en revenant au départ sans aucun solde négatif ? | seq, seq | 139/0, 139/0 | z | 2 / 0 | – / – |
| `world.flow.fill` Quelle allocation entière proportionnelle conserve exactement la quantité à distribuer en donnant les restes aux fractions les plus grandes ? | seq, n | 138/0, 97/0 | seq | 2 / 0 | – / – |
| `world.flow.demand` Combien d'exemplaires de chaque recette pourrait-on produire si elle était seule à utiliser les ressources disponibles ? | seq, rows | 138/0, 33/0 | seq | 2 / 0 | – / – |
| `world.flow.porous` Après absorption fixe et fuite proportionnelle de fin de tour, quelle quantité reste-t-il après plusieurs tours ? | r, r, r, n | 70/0, 70/0, 70/0, 97/0 | r | 3 / 0 | – / – |

## world / geometry

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `world.geometry.turn` De quel côté la trajectoire tourne-t-elle ? | p, p, p | 18/0, 18/0, 18/0 | z | 2 / 0 | – / – |
| `world.geometry.between` Le site se trouve-t-il strictement entre les deux bornes sur le segment ? | p, p, p | 18/0, 18/0, 18/0 | b | 2 / 0 | – / – |
| `world.geometry.cross` Les deux segments se coupent-ils en traversant chacun l'intérieur de l'autre ? | p, p, p, p | 18/0, 18/0, 18/0, 18/0 | b | 2 / 0 | – / – |
| `world.geometry.distance` Quelle est la distance au point accessible le plus proche d'un segment fini ? | p, p, p | 18/0, 18/0, 18/0 | r | 2 / 0 | – / – |
| `world.geometry.wedge` Le point appartient-il au secteur positif engendré par deux rayons indépendants ? | p, p, p, p | 18/0, 18/0, 18/0, 18/0 | b | 2 / 0 | – / – |
| `world.geometry.inside` Le contour fermé entoure-t-il le point selon la parité des franchissements ? | path, p | 22/0, 18/0 | b | 1 / 1 | – / – |
| `world.geometry.area` Quelle surface algébrique délimite le parcours refermé ? | path | 22/0 | r | 2 / 0 | – / – |
| `world.geometry.lattice` Combien de points du réseau entier se trouvent entre les deux bornes ? | p, p | 18/0, 18/0 | n | 2 / 0 | – / – |
| `world.geometry.projection` Quelle fraction du vecteur de référence sépare la projection du point de l'origine ? | p, p, p | 18/0, 18/0, 18/0 | r | 1 / 1 | – / – |
| `world.geometry.components` Quelles coordonnées locales reproduisent le déplacement dans une base oblique ? | p, p, p | 18/0, 18/0, 18/0 | line | 1 / 1 | – / – |
| `world.geometry.span` Quelles valeurs extrêmes atteint la silhouette sur l'axe donné ? | cells, p | 20/0, 18/0 | i | 1 / 0 | – / – |
| `world.geometry.wrap` Où réapparaît un mobile sur une surface périodique ? | p, p, p | 17/0, 17/3, 17/0 | p | 1 / 0 | – / – |
| `world.geometry.mirrorFold` Où aboutit une course après un nombre quelconque de réflexions entre deux bords ? | z, n | 59/0, 96/0 | n | 2 / 0 | – / – |
| `world.geometry.ray` Quel pas entier irréductible conserve la direction du rayon ? | p, p | 17/0, 17/0 | p | 1 / 1 | 23 / 23 |
| `world.geometry.nearest` Quels ancrages restent à égalité pour le rattachement euclidien ? | p, path | 18/0, 22/0 | set | 1 / 0 | – / – |
| `world.geometry.clearance` Quelles translations horizontales font tenir toute l'empreinte dans l'ouverture ? | cells, i | 20/0, 8/0 | i | 1 / 1 | – / – |
| `world.geometry.overlap` Combien de sites entiers appartiennent simultanément aux deux intervalles fermés ? | i, i | 9/0, 9/0 | n | 2 / 0 | – / – |
| `world.geometry.holes` Quelles lacunes restent entre les intervalles occupés d'une ligne discrète ? | windows | 13/0 | windows | 2 / 0 | – / – |
| `world.geometry.alternation` Les deux sites appartiennent-ils à la même classe du damier ? | p, p | 18/0, 18/0 | b | 2 / 0 | – / – |
| `world.geometry.primitiveCell` Combien de classes du réseau entier sépare la maille engendrée par les deux vecteurs ? | p, p | 18/0, 18/0 | n | 1 / 1 | – / – |

## world / goal

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `world.goal.occupy` Quels sites cibles en ordre canonique sont atteints par au moins un participant, indépendamment des attributions individuelles ? | path, cells | 22/1, 20/0 | set | 2 / 0 | – / – |
| `world.goal.binding` Pour chaque participant, sa destination atteinte est-elle bien celle qui lui était nominativement attribuée ? | path, path | 22/1, 22/0 | bits | 2 / 0 | – / – |
| `world.goal.staged` Combien d'étapes successives sont déjà créditées si les visites hors ordre sont ignorées et une visite ne crédite qu'une étape ? | seq, seq | 139/0, 139/0 | n | 2 / 0 | – / – |
| `world.goal.maintain` Quand toutes les conditions de l'objectif ont-elles tenu ensemble pendant le nombre voulu de tours consécutifs ? | sets, set, n | 57/0, 183/0, 97/0 | z | 3 / 0 | – / – |
| `world.goal.exclude` À quels tours l'objectif entier est-il présent sans aucune des propriétés interdites ? | sets, set, set | 57/0, 182/0, 182/0 | set | 2 / 0 | – / – |
| `world.goal.balance` Combien d'unités faut-il déplacer au minimum entre emplacements si chaque transfert conserve la quantité totale et que chaque place a son quota exact ? | seq, seq | 139/0, 139/0 | n | 6 / 1 | – / – |
| `world.goal.reward` Quels montants sont gagnés à chaque date si chaque objectif ouvert crédite une seule fois son premier accomplissement ? | sets, set, seq | 57/0, 183/0, 138/0 | seq | 2 / 0 | – / – |
| `world.goal.danger` Quelle est la première issue terminale signée quand réussite et perte peuvent survenir le même tour et qu'une règle de priorité les départage ? | bits, bits, b | 16/0, 16/0, 21/0 | z | 3 / 0 | – / – |
| `world.goal.exclusive` Quelle unique option complète est satisfaite à chaque date, moins un indiquant aucune option et moins deux plusieurs options ? | sets, sets | 57/0, 57/0 | seq | 2 / 0 | – / – |
| `world.goal.links` Deux sites sont-ils reliés par un chemin axial entièrement soutenu par des matériaux conducteurs admis ? | grid, p, p, set | 16/0, 18/0, 18/0, 183/0 | b | 3 / 0 | – / – |
| `world.goal.perimeter` Toutes les cases intérieures proposées sont-elles séparées de l'extérieur par la bordure sans appartenir elles-mêmes à la bordure ? | cells, cells | 20/0, 20/0 | b | 2 / 0 | – / – |
| `world.goal.align` Quelles paires d'indices extrêmes délimitent exactement un alignement maximal de la longueur demandée parmi quatre directions ? | cells, n | 20/0, 97/0 | edges | 2 / 0 | – / – |
| `world.goal.progress` Quel palier irrévocable est acquis après chaque variation de score, même si le score redescend ensuite ? | seq, seq | 138/0, 138/0 | seq | 2 / 0 | – / – |
| `world.goal.checkpoint` Combien d'étapes restent acquises quand un échec ramène au dernier point sauvegardé avant le tour et annule le gain courant ? | bits, bits, bits | 16/0, 16/0, 16/0 | seq | 5 / 0 | – / – |
| `world.goal.combos` Quel total rapporte une suite si le multiplicateur croît à chaque réussite de même type jusqu'au bonus limite puis se réinitialise au premier changement ? | seq, seq, n | 139/0, 139/0, 97/0 | z | 3 / 0 | – / – |
| `world.goal.finish` À quelle première étape la collection se vide-t-elle après les suppressions et les réapparitions du même tour, zéro désignant un départ déjà vide ? | set, sets, sets | 183/0, 57/0, 57/0 | z | 3 / 0 | – / – |
| `world.goal.ordered` Quelles exigences de précédence stricte entre participants sont violées par leurs rangs actuels, égalité comprise ? | seq, edges | 139/0, 62/0 | edges | 2 / 0 | – / – |
| `world.goal.cost` Combien reste-t-il de budget au dernier accomplissement si chaque tour jusqu'à cette date consomme une unité plus les pénalités encourues à cette date ou avant ? | seq, seq, n | 139/0, 139/0, 97/0 | z | 2 / 0 | – / – |
| `world.goal.deliver` Quels chargements placés successivement au sommet d'une pile devront être temporairement déplacés pour livrer chaque destination dans l'ordre prescrit ? | seq, seq, seq | 139/0, 139/0, 139/0 | set | 7 / 0 | – / – |
| `world.goal.pass` Entre quelles dates la première traversée quitte-t-elle la zone de passage pour déboucher directement sur une sortie distincte ? | cells, path, cells | 20/0, 22/0, 20/0 | i | 3 / 0 | – / – |

## world / histories

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `world.histories.prefixes` Après deux événements différents donnant la même vue, quel premier écart observable apparaît sous une suite commune de commandes réelles, avant toute nouvelle bifurcation des commandes ? | seq, seq | 139/0, 139/0 | rows | 3 / 0 | – / – |
| `world.histories.equality` Quels couples d'essais de même avant et même geste imposent des observations différentes au retour ? | seq, seq, seq | 139/0, 139/0, 139/0 | edges | 2 / 0 | – / – |
| `world.histories.latent` Après chaque événement, une préparation antérieure reste-t-elle active jusqu'à un événement d'annulation prioritaire ? | seq, set, set | 139/0, 183/0, 183/0 | bits | 2 / 0 | – / – |
| `world.histories.undo` Quelle version affiche un historique avec édition positive, annulation moins un et rétablissement moins deux, toute édition invalidant le futur abandonné ? | seq, z | 138/0, 59/0 | seq | 2 / 0 | – / – |
| `world.histories.reset` Après chaque remise à zéro indépendante, quels faits du contexte courant persistent alors que les autres sont rétablis à leur valeur initiale ? | sets, set, set | 56/0, 183/0, 183/0 | sets | 2 / 0 | – / – |
| `world.histories.interval` Quelles paires de dates relient chaque observation à sa précédente occurrence strictement séparée par une autre image ? | seq | 139/0 | windows | 2 / 0 | – / – |
| `world.histories.revisit` Combien de sites distincts séparent deux visites du même site dans une mémoire à capacité bornée, moins un pour un site absent de la mémoire ? | seq, n | 138/0, 97/0 | seq | 2 / 0 | – / – |
| `world.histories.delay` Quelle version le capteur présente-t-il à chaque date si les mesures voyagent avec leurs propres délais et que les anciennes arrivées ne remplacent jamais une lecture plus récente ? | seq, seq | 138/0, 138/0 | seq | 2 / 0 | – / – |
| `world.histories.persistence` Quels objets encore présents survivent quand un contact prolonge leur existence et qu'un contact sans naissance ne crée rien ? | sets, sets, n | 56/0, 56/0, 97/0 | sets | 2 / 0 | – / – |
| `world.histories.overlap` Quelle plus longue fin de l'histoire passée coïncide avec le début de l'histoire reprise ? | seq, seq | 139/0, 139/0 | n | 3 / 0 | – / – |
| `world.histories.merge` Quelle profondeur de retour subsiste après chaque geste si les points de sauvegarde ferment l'historique et les gestes de même type consécutifs sont groupés ? | seq, bits, n | 138/0, 16/0, 97/0 | seq | 2 / 0 | – / – |
| `world.histories.alarm` Quels événements antérieurs restés en attente sont satisfaits par la première réponse correspondante, dans l'ordre d'émission et avec remise à zéro de toutes les attentes aux signaux d'annulation ? | seq, seq, set | 139/0, 139/0, 183/0 | edges | 4 / 0 | – / – |
| `world.histories.version` À quels instants la version annoncée d'un objet est-elle plus ancienne que celle reconstruite par ses mises à jour locales ? | seq, bits, seq | 139/0, 16/0, 139/0 | set | 2 / 0 | – / – |
| `world.histories.checkpoint` Quels états reconstruit une suite de différences symétriques si chaque date peut rappeler une image complète d'ancrage avant d'appliquer sa différence, moins un indiquant la continuité ? | sets, sets, seq | 56/0, 56/0, 139/0 | sets | 3 / 0 | – / – |
| `world.histories.tape` Quels emplacements de la bande portent à la fin une valeur différente de leur toute première inscription, chaque écriture précédant le mouvement ? | z, seq, seq | 59/0, 139/0, 139/0 | set | 2 / 0 | – / – |
| `world.histories.memory` Quelles valeurs dominent à fréquence égale dans la mémoire des dernières observations strictement antérieures à chaque date ? | seq, n | 139/0, 97/0 | sets | 2 / 0 | – / – |
| `world.histories.debounce` Quel signal stable reste admis si tout changement doit persister pendant plusieurs lectures consécutives après la toute première observation ? | seq, n | 138/0, 97/0 | seq | 2 / 0 | – / – |
| `world.histories.ages` Combien de visites du même type ont eu lieu dans la période en cours avant chaque passage, une frontière remettant les comptes à zéro ? | seq, bits | 138/0, 16/0 | seq | 2 / 0 | – / – |
| `world.histories.restore` À quels enregistrements passés le retour est-il compatible sur toutes les composantes certifiées, au moins une étant exigée ? | rows, seq, set | 33/0, 139/0, 182/0 | set | 2 / 0 | – / – |
| `world.histories.decay` Quelle trace pondérée du passé subsiste quand chaque frontière annule l'héritage avant d'ajouter la nouvelle observation ? | line, r, bits | 53/0, 71/0, 16/0 | line | 3 / 0 | – / – |

## world / light

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `world.light.cast` Quelles cases le rayon éclaire-t-il jusqu'au premier obstacle inclus ? | grid, p, p, z | 16/0, 18/0, 18/1, 59/0 | path | 2 / 0 | – / – |
| `world.light.periscope` Quel trajet suit un rayon axial entre miroirs diagonaux codés par les signes opposés avant sortie ou retour au même état orienté ? | grid, p, p | 16/0, 18/0, 18/1 | path | 2 / 0 | – / – |
| `world.light.pinhole` À quelle ordonnée chaque source se projette-t-elle sur un écran vertical après passage rectiligne par un même orifice ? | cells, p, z | 20/0, 18/0, 59/0 | line | 2 / 0 | – / – |
| `world.light.umbra` Quels sites d'un écran de largeur donnée sont masqués pour toutes les sources par un obstacle sur le plan médian ? | set, set, n | 182/0, 182/0, 97/0 | set | 2 / 0 | – / – |
| `world.light.occlusion` Quel symbole voit-on à chaque position en traversant les couches du premier plan vers le fond ? | rows, z | 33/0, 59/0 | seq | 2 / 0 | – / – |
| `world.light.radiance` Quelle intensité totale reçoit un point en sommant des sources identiques à noyau inverse quadratique adouci ? | cells, p, r | 20/0, 18/0, 70/0 | r | 2 / 0 | – / – |
| `world.light.phase` Quelle puissance reste-t-il après addition cohérente des composantes en phase et en quadrature ? | path | 22/0 | n | 2 / 0 | – / – |
| `world.light.lens` Comment une réponse impulsionnelle finie étale-t-elle un signal, y compris ses deux extrémités ? | line, line | 53/0, 53/0 | line | 2 / 0 | – / – |
| `world.light.alpha` Quelle luminosité subsiste si chaque couche recouvre partiellement le résultat des précédentes ? | line, line, r | 54/0, 54/0, 70/0 | r | 2 / 0 | – / – |
| `world.light.binary` Quelles positions restent allumées si la superposition de deux marques les éteint ? | sets | 57/0 | set | 2 / 0 | – / – |
| `world.light.spectrum` Quels couples de spectres physiquement distincts donnent exactement les mêmes réponses dans chacun des canaux disponibles ? | matrix, matrix | 7/0, 7/0 | edges | 3 / 0 | – / – |
| `world.light.afterimage` Quelle intensité maximale encore perceptible laisse une série d'éclats qui décroissent indépendamment ? | line, r | 53/0, 71/0 | line | 2 / 0 | – / – |
| `world.light.echo` Quelles distances distinctes sont identifiables par un retour qui ne coïncide avec aucun autre couple émission et réflecteur ? | seq, seq | 138/0, 138/0 | seq | 3 / 0 | – / – |
| `world.light.focus` Quels maxima intérieurs dépassent chacun des deux voisins de plus que la résolution minimale ? | line, r | 54/0, 71/0 | set | 2 / 0 | – / – |
| `world.light.strobe` Quelles positions successives révèle un échantillonnage périodique jusqu'au retour au même indice du parcours cyclique ? | seq, n, n | 138/0, 97/0, 97/0 | seq | 2 / 0 | – / – |
| `world.light.edge` Quelle variation locale absolue totale porte chaque case par rapport à ses voisins axiaux présents ? | grid | 15/0 | grid | 2 / 0 | – / – |
| `world.light.mask` Quelles valeurs de l'image sont lues dans l'ordre des lignes par les trous non nuls du masque translaté ? | grid, grid, p | 16/0, 16/0, 18/0 | seq | 2 / 0 | – / – |
| `world.light.exposure` À quels instants un capteur qui accumule jusqu'à saturation puis se vide au tour suivant cesse-t-il de distinguer les intensités ? | line, r | 54/0, 71/0 | bits | 2 / 0 | – / – |
| `world.light.range` Quelles profondeurs relatives impliquent les disparités positives entre points homologues des deux vues rectifiées ? | edges, n | 63/0, 97/0 | line | 2 / 0 | – / – |
| `world.light.mirage` Sur quels intervalles maximaux une couche opaque reste-t-elle au premier plan, même quand son symbole change ? | seq, set | 139/0, 183/0 | windows | 2 / 0 | – / – |

## world / motion

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `world.motion.drift` Où mène un déplacement uniforme pendant la durée disponible ? | p, p, n | 17/0, 17/1, 97/0 | p | 1 / 0 | 300 / 300 |
| `world.motion.acceleration` Quel déplacement cumulé produit une impulsion répétée avant chaque pas ? | p, p, n, b&#42; | 17/1, 17/0, 97/0, 21/0 | p | 1 / 0 | – / – |
| `world.motion.braking` Quelle distance entière reste à parcourir si le frein retire une vitesse fixe après chaque pas ? | n, n | 96/0, 96/0 | n | 2 / 1 | – / – |
| `world.motion.meeting` À quel premier instant entier les trajectoires uniformes coïncident-elles ? | p, p, p, p | 18/0, 18/1, 18/0, 18/0 | n | 2 / 1 | – / – |
| `world.motion.approach` Quand deux trajectoires sont-elles au plus proche dans une fenêtre continue ? | p, p, n | 18/0, 18/0, 97/0 | r | 2 / 0 | – / – |
| `world.motion.trace` Quelle translation nette subsiste après le parcours complet ? | path | 22/1 | p | 2 / 0 | – / – |
| `world.motion.distance` Combien de pas axiaux faut-il pour relier dans l'ordre toutes les positions ? | path | 22/0 | n | 2 / 0 | – / – |
| `world.motion.sweep` Quels centres échantillonne le déplacement rasterisé par l'axe dominant ? | p, p, b&#42; | 18/0, 18/3, 21/0 | path | 2 / 0 | – / – |
| `world.motion.slide` Où s'arrête une glissade au premier obstacle rencontré après le départ ? | path, cells | 22/0, 20/0 | p | 2 / 0 | – / – |
| `world.motion.deflection` Quelle vitesse donne une réflexion spéculaire sur une paroi immobile ? | p, p | 18/0, 18/0 | line | 2 / 0 | – / – |
| `world.motion.portal` Comment la position relative à l'entrée se transporte-t-elle au travers d'un portail orienté ? | p, p, p, z | 17/0, 17/0, 17/0, 59/0 | p | 1 / 0 | – / – |
| `world.motion.conveyor` Où dépose un convoyeur cyclique qui parcourt des sites non uniformément espacés ? | p, path, n | 17/0, 22/0, 97/0 | p | 1 / 0 | – / – |
| `world.motion.turns` Quel décalage résulte de rotations relatives suivies chacune d'une avance ? | p, seq, b&#42; | 17/0, 139/0, 21/0 | p | 2 / 0 | – / – |
| `world.motion.inertia` Quel ordre est ignoré si un mobile ne peut faire demi-tour instantanément ? | p, p, b&#42; | 17/0, 17/1, 21/0 | p | 2 / 0 | – / – |
| `world.motion.speedLimit` Comment un plafond de norme conserve-t-il la direction ? | p, n | 18/0, 97/0 | line | 2 / 0 | – / – |
| `world.motion.bounceTrace` Quelles positions produit une suite de pas refusés individuellement hors des bornes ? | seq, n | 138/0, 97/0 | seq | 1 / 0 | – / – |
| `world.motion.follow` Quelle trace suit un segment retardé si sa position initiale comble l'historique absent ? | path, n | 21/0, 97/0 | path | 1 / 0 | – / – |
| `world.motion.tether` Comment un maillon rattrape-t-il un voisin trop éloigné en un seul pas diagonal ou axial ? | p, p, n | 17/0, 17/0, 97/0 | p | 2 / 0 | – / – |
| `world.motion.overtake` À quels instants l'ordre des deux mobiles s'inverse-t-il après d'éventuelles égalités ? | seq, seq | 139/0, 139/0 | set | 2 / 0 | – / – |
| `world.motion.ballistic` Quand l'altitude discrète atteint-elle le sol pour la première fois après le départ sous accélération constante ? | z, z, n | 59/0, 59/0, 96/0 | n | 2 / 1 | – / – |

## world / network

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `world.network.mutual` Quelles paires distinctes autorisent un trajet direct dans les deux sens ? | edges | 62/0 | edges | 2 / 0 | – / – |
| `world.network.component` Quels sommets permettent un aller et un retour depuis l'origine, même par des chemins différents ? | edges, n | 63/0, 97/0 | set | 2 / 0 | – / – |
| `world.network.exits` Quelles impasses peut-on atteindre en tolérant les boucles sur place ? | edges, n | 63/0, 97/0 | set | 2 / 0 | – / – |
| `world.network.fork` Quels couples distincts sont réunis par deux étapes via au moins deux intermédiaires distincts des extrémités ? | edges | 62/0 | edges | 2 / 0 | – / – |
| `world.network.redundant` Quelles liaisons peuvent être supprimées isolément tout en conservant une liaison de leur source vers leur cible ? | edges | 62/0 | edges | 2 / 0 | – / – |
| `world.network.home` De quels sommets peut-on atteindre tous ceux du réseau orienté ? | edges | 63/0 | set | 3 / 0 | – / – |
| `world.network.cycleLength` Quelle est la longueur du plus court retour non vide à l'origine ? | edges, n | 63/0, 96/0 | n | 2 / 1 | – / – |
| `world.network.separation` Quels sommets sont à égalité de distance minimale d'au moins deux foyers distincts ? | edges, set | 63/0, 182/0 | set | 2 / 0 | – / – |
| `world.network.core` Quels sommets survivent au retrait itératif des sommets ayant trop peu de voisins distincts ? | edges, n | 63/0, 97/0 | set | 2 / 0 | – / – |
| `world.network.layers` Quelles étapes peuvent s'ouvrir simultanément après satisfaction de tous leurs prédécesseurs ? | edges | 63/0 | sets | 2 / 0 | – / – |
| `world.network.compass` Quels arcs descendent exactement d'un rang dans une carte de distances connue ? | edges, seq | 62/0, 139/0 | edges | 2 / 0 | – / – |
| `world.network.cut` Quels arcs quittent l'ensemble sans compter les entrées ? | edges, set | 62/0, 183/0 | edges | 2 / 0 | – / – |
| `world.network.euler` Quelle traversée utilise chaque arc exactement une fois en partant de la plus petite origine possible ? | edges | 63/0 | seq | 3 / 1 | – / – |
| `world.network.cycleRank` Combien de cycles indépendants possède le réseau après fusion des sens opposés et maintien des boucles propres ? | edges | 63/0 | n | 3 / 0 | – / – |
| `world.network.triads` Quels triplets distincts sont deux à deux voisins en ignorant la direction ? | edges | 63/0 | rows | 2 / 0 | – / – |
| `world.network.orbit` Combien de pas précèdent le cycle et combien de pas le composent lors du suivi d'un successeur déterministe ? | seq, n | 139/0, 97/0 | p | 2 / 1 | – / – |
| `world.network.radius` Dans un réseau connexe non orienté, quelle excentricité minimale un centre doit-il assumer ? | edges | 63/0 | n | 2 / 1 | – / – |
| `world.network.converge` Quels sommets restent possibles à partir de toutes les origines au prix de chemins de durées éventuellement différentes ? | edges, set | 63/0, 182/0 | set | 2 / 0 | – / – |
| `world.network.quotient` Quelles transitions subsistent après contraction des classes et retrait des passages internes ? | edges, seq | 62/0, 139/0 | edges | 2 / 0 | – / – |
| `world.network.paths` Combien de trajets distincts de longueur minimale joignent deux sites ? | edges, n, n | 63/0, 96/0, 96/0 | n | 3 / 0 | – / – |

## world / pattern

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `world.pattern.runLength` Quels symboles et durées décrivent les plages de répétition maximales de la suite ? | seq | 139/0 | rows | 2 / 0 | – / – |
| `world.pattern.brackets` Quels couples d'indices relient chaque ouverture à sa fermeture selon l'imbrication stricte ? | bits | 16/0 | edges | 2 / 1 | – / – |
| `world.pattern.delimiter` Comment un séparateur découpe-t-il le flux quand une marque d'échappement protège le symbole suivant ? | seq, z, z | 139/0, 59/0, 59/0 | rows | 2 / 1 | – / – |
| `world.pattern.infix` À quels indices commence une copie exacte du motif, y compris en cas de chevauchement ? | seq, seq | 139/0, 139/0 | set | 2 / 0 | – / – |
| `world.pattern.shuffle` La suite peut-elle être un entrelacement des deux autres conservant l'ordre interne de chacune ? | seq, seq, seq | 139/0, 139/0, 139/0 | b | 3 / 0 | – / – |
| `world.pattern.subsequence` Combien de manières de retrouver la suite ordonnée sans exiger la contiguïté existent-elles ? | seq, seq | 139/0, 139/0 | n | 3 / 0 | – / – |
| `world.pattern.prefixFree` Peut-on terminer chaque lecture dès qu'un mot est reconnu sans attendre un symbole de plus, pour un code sans mot vide ni doublon ? | rows | 33/0 | b | 3 / 0 | – / – |
| `world.pattern.digit` Quel rang occupe cette combinaison en numération positionnelle à bases mixtes données par le maximum inclus de chaque chiffre ? | seq, seq | 139/0, 139/0 | n | 4 / 0 | – / – |
| `world.pattern.gray` Quel rang binaire reflété décrit une configuration où deux rangs voisins changent un seul interrupteur ? | bits | 16/0 | n | 3 / 0 | – / – |
| `world.pattern.rankPattern` Quelle suite d'indices d'apparition décrit les répétitions indépendamment du nom des marques ? | seq | 138/0 | seq | 2 / 0 | – / – |
| `world.pattern.border` Quelles longueurs de préfixes propres non vides sont aussi des longueurs de suffixes égaux ? | seq | 139/0 | set | 3 / 0 | – / – |
| `world.pattern.cancel` Que reste-t-il si deux marques adjacentes identiques s'annulent en cascade ? | seq | 138/0 | seq | 2 / 0 | – / – |
| `world.pattern.leastRotation` Comment lire un anneau à partir de sa rotation lexicographiquement minimale sans renverser son orientation ? | seq | 138/0 | seq | 3 / 0 | – / – |
| `world.pattern.bigrams` Combien de symboles distincts restent dans chaque fenêtre glissante complète ? | seq, n | 138/0, 97/0 | seq | 2 / 0 | – / – |
| `world.pattern.weave` Comment s'ordonnent les marques par diagonale de somme constante en alternant le sens à chaque diagonale ? | rows | 33/0 | seq | 2 / 0 | – / – |
| `world.pattern.grammar` Comment se développe une suite de couples répétition et symbole quand les durées nulles autorisent une émission vide ? | seq | 138/0 | seq | 2 / 1 | – / – |
| `world.pattern.carry` Quelles retenues se transmettent de colonne en colonne dans une addition de plusieurs écritures commençant par les unités ? | rows, n | 33/0, 97/0 | seq | 2 / 0 | – / – |
| `world.pattern.transition` Combien de lectures faut-il retourner au minimum dans chaque préfixe pour imposer une majorité stricte contraire au premier bit ? | bits | 16/0 | seq | 2 / 0 | – / – |
| `world.pattern.compress` Quels nouveaux fragments construit une lecture qui ajoute à chaque étape le premier préfixe encore absent de son dictionnaire ? | seq | 139/0 | rows | 2 / 0 | – / – |
| `world.pattern.palBlocks` Quel est le nombre minimal de fragments contigus palindromiques nécessaires pour couvrir la suite sans chevauchement ? | seq | 139/0 | n | 3 / 0 | – / – |

## world / rewrite

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `world.rewrite.replace` Quelle suite résulte du remplacement de toutes les occurrences non chevauchantes de gauche à droite sans relire les symboles produits ? | seq, seq, seq | 138/0, 138/0, 138/0 | seq | 2 / 0 | – / – |
| `world.rewrite.cascade` Quelle suite irréductible donne la contraction du premier motif de longueur au moins deux en la valeur de tête de sa règle, en repartant du début ? | seq, rows | 138/0, 33/0 | seq | 3 / 0 | – / – |
| `world.rewrite.lsystem` Que produit une substitution parallèle où chaque symbole possédant une règle est développé une fois par génération ? | seq, rows, n | 138/0, 33/0, 97/0 | seq | 2 / 0 | – / – |
| `world.rewrite.automaton` Quels états se succèdent sous une suite de commandes, en arrêtant la trace juste avant la première transition indisponible ? | n, rows, seq | 97/0, 33/0, 138/0 | seq | 2 / 0 | – / – |
| `world.rewrite.life` Quels sites binaires sont actifs après une mise à jour simultanée par nombre de voisins sur les huit directions sans rebouclage ? | grid, set, set | 15/0, 183/0, 183/0 | grid | 2 / 0 | – / – |
| `world.rewrite.sand` Comment une vague simultanée distribue-t-elle une unité à chaque voisin axial depuis les sites ayant au moins quatre unités, avec perte aux bords ? | grid | 15/0 | grid | 2 / 0 | – / – |
| `world.rewrite.merge` Quelles valeurs subsistent après fusion des paires égales déjà voisines de gauche à droite sans réemploi, puis glissement au début et report des vides à la fin ? | seq | 138/0 | seq | 3 / 0 | – / – |
| `world.rewrite.capture` Quelles pièces adverses de même couleur contiguës sont encadrées sur une droite par une nouvelle pièce et une alliée ? | grid, p, z | 16/0, 18/0, 59/0 | cells | 3 / 0 | – / – |
| `world.rewrite.paint` Quel motif donne une suite de tampons en croix qui ne peignent que les cases encore vides ? | grid, path, seq | 15/0, 22/0, 139/0 | grid | 2 / 0 | – / – |
| `world.rewrite.simultaneous` Pour chaque symbole de départ, quelles lectures restent possibles après une unique réécriture concurrente sans choix de priorité ? | seq, edges | 139/0, 63/0 | sets | 2 / 0 | – / – |
| `world.rewrite.parity` Quelles cases changent de valeur si chaque pression inverse le bit de toute sa ligne et de toute sa colonne, intersection incluse une seule fois ? | grid, cells | 15/0, 20/0 | grid | 2 / 0 | – / – |
| `world.rewrite.compress` Que reste-t-il après contraction des suites de lignes identiques puis des suites de colonnes identiques contiguës ? | grid | 15/0 | grid | 2 / 0 | – / – |
| `world.rewrite.blocks` Quelle grille plus grossière résulte du vote majoritaire strict dans chaque bloc carré complet, si tous les votes sont concluants ? | grid, n | 15/0, 97/0 | grid | 1 / 1 | – / – |
| `world.rewrite.expand` Quelle mosaïque produit la répétition d'un pochoir multiplié par la valeur de chaque case de départ ? | grid, grid | 15/0, 15/0 | grid | 2 / 0 | – / – |
| `world.rewrite.permutation` Quelle grille donne la rotation individuelle de chaque ligne puis de chaque colonne avec retour périodique ? | grid, seq, seq | 15/0, 139/0, 139/0 | grid | 2 / 0 | – / – |
| `world.rewrite.erasure` Quelles valeurs subsistent après effacement simultané de toutes les lignes et colonnes entièrement occupées ? | grid, z | 15/0, 59/0 | grid | 2 / 0 | – / – |
| `world.rewrite.paintFill` Quelles cases deviennent de la couleur d'encre si l'écart entre voisins consécutifs du remplissage reste borné sur l'image d'origine ? | grid, p, z, n | 15/0, 18/0, 59/0, 97/0 | grid | 2 / 0 | – / – |
| `world.rewrite.propagate` Quelles cases vides adoptent une marque lorsqu'au moins un voisin axial la porte et qu'aucun autre voisin occupé ne la contredit ? | grid | 15/0 | grid | 2 / 0 | – / – |
| `world.rewrite.path` Quels symboles occupent les positions demandées d'un développement récursif acyclique dont les entiers négatifs désignent des terminaux ? | rows, n, seq | 33/0, 97/0, 138/0 | seq | 6 / 0 | – / – |
| `world.rewrite.complement` Quelles relations distinctes manquent pour rendre le sous-réseau orienté complet sans boucle ? | edges, set | 62/0, 183/0 | edges | 2 / 0 | – / – |

## world / shapes

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `world.shapes.runs` Quels tronçons horizontaux maximaux composent la figure, décrits par ligne et deux bornes incluses ? | cells | 20/0 | rows | 2 / 0 | – / – |
| `world.shapes.centroid` Où est le centre de masse de la figure à densité uniforme, même hors des cases présentes ? | cells | 20/0 | line | 2 / 1 | – / – |
| `world.shapes.hull` Quel polygone convexe orienté minimal enveloppe les centres des cases en omettant les points alignés entre deux sommets ? | cells | 20/0 | path | 2 / 0 | – / – |
| `world.shapes.span` Quelles sont les bornes gauche, haute, droite et basse du rectangle englobant axial ? | cells | 20/0 | seq | 1 / 1 | – / – |
| `world.shapes.hollow` Quels groupes de cases de fond sont entièrement enclavés dans la boîte élargie, numérotés en ordre de lecture dans cette boîte ? | cells | 20/0 | sets | 2 / 0 | 158 / 158 |
| `world.shapes.indent` Quels sommets de la grille bordent exactement trois cases pleines et forment une échancrure ? | cells | 19/0 | cells | 2 / 0 | – / – |
| `world.shapes.thickness` Combien de cases perd chaque pelage simultané de la frontière axiale jusqu'à disparition ? | cells | 20/0 | seq | 2 / 0 | – / – |
| `world.shapes.endpoints` Quelles extrémités du tracé ont exactement un voisin axial, hors points isolés ? | cells | 19/0 | cells | 2 / 0 | – / – |
| `world.shapes.joint` Quels points partagent une composante axiale en plusieurs morceaux lorsqu'on les retire un par un ? | cells | 19/0 | cells | 2 / 0 | – / – |
| `world.shapes.crossings` Où deux cases pleines se rencontrent-elles seulement par un sommet, sans aucune des deux cases intermédiaires ? | cells | 20/0 | path | 2 / 0 | – / – |
| `world.shapes.concavity` Combien de cases faudrait-il ajouter pour que chaque ligne soit d'un seul tenant ? | cells | 20/0 | n | 2 / 0 | – / – |
| `world.shapes.motif` Quels décalages maximisent le nombre de superpositions même quand le fragment est incomplet ? | cells, cells | 19/0, 19/0 | cells | 2 / 0 | – / – |
| `world.shapes.orthogonal` Combien de rectangles axiaux non plats ont leurs quatre sommets dans le nuage, quel que soit le remplissage ? | cells | 20/0 | n | 2 / 0 | – / – |
| `world.shapes.mass` Comment les composantes connexes monochromes hors fond se répartissent-elles par taille décroissante et par couleur ? | grid, z | 16/0, 59/0 | rows | 2 / 0 | – / – |
| `world.shapes.largest` Quelle longueur de côté atteint le plus grand carré uniforme d'un matériau donné ? | grid, z | 16/0, 59/0 | n | 2 / 0 | – / – |
| `world.shapes.trace` Quelle suite de virages locaux gauche, droite, droit ou demi-tour décrit un tracé axial unitaire orienté ? | path | 22/0 | seq | 2 / 0 | – / – |
| `world.shapes.crop` Quelle sous-image minimale conserve tous les pixels différents du fond sans déplacer leurs positions relatives ? | grid, z | 15/0, 59/0 | grid | 2 / 0 | – / – |
| `world.shapes.texture` À quelle fréquence chaque transition ordonnée de couleur se présente-t-elle sur des voisins horizontaux ? | grid | 16/0 | rows | 2 / 0 | – / – |
| `world.shapes.skeleton` Quels centres locaux de disques axiaux maximaux ne sont strictement dominés par aucun voisin dans la carte d'épaisseur ? | cells | 19/0 | cells | 2 / 0 | – / – |
| `world.shapes.boxcount` Combien de blocs de la grille de pas choisi contiennent au moins une case de la forme ? | cells, n | 20/0, 96/0 | n | 2 / 0 | – / – |

## world / stock

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `world.stock.consume` Quel inventaire subsiste après une transformation atomique dont toutes les entrées doivent être possédées avant la production ? | seq, seq, seq | 138/0, 138/0, 138/0 | seq | 2 / 1 | – / – |
| `world.stock.catalyst` Quelles ressources distinctes restent disponibles après retrait des consommables et restitution des catalyseurs, dont la présence est également exigée ? | set, set, set, set | 182/0, 182/0, 182/0, 182/0 | set | 2 / 1 | – / – |
| `world.stock.convert` Quel inventaire reste-t-il après application en ordre de chaque conversion au nombre maximal de lots complets, une recette indiquant source, quantité, destination et rendement ? | seq, rows | 138/0, 33/0 | seq | 8 / 0 | – / – |
| `world.stock.spend` Combien de sous-ensembles distincts de pièces physiques règlent exactement le prix sans rendu de monnaie ? | seq, n | 139/0, 96/0 | n | 3 / 0 | – / – |
| `world.stock.exchange` Quel avoir maximal par type pourrait donner une unique conversion intégrale de l'un des stocks initiaux, conservation comprise ? | arcs, line | 1/0, 53/0 | line | 2 / 0 | – / – |
| `world.stock.queue` Quelles unités restent si la capacité change avant les arrivées et que chaque éviction touche la plus petite valeur déjà présente, sans refus du nouvel arrivant ? | seq, seq, n | 138/0, 138/0, 97/0 | seq | 3 / 0 | – / – |
| `world.stock.mint` Comment évolue un compte où le crédit excédentaire est perdu et le débit au-delà du découvert est refusé en bloc ? | seq, n, n | 138/0, 97/0, 97/0 | seq | 2 / 0 | – / – |
| `world.stock.escrow` Quelles opérations passent dans l'ordre si les réservations sont intouchables mais les recettes disponibles immédiatement ? | seq, seq, arcs | 138/0, 138/0, 1/0 | seq | 2 / 0 | – / – |
| `world.stock.charge` À quels tours un coût entier ne peut-il être couvert par la charge présente, si la recharge plafonnée intervient seulement après la tentative ? | n, seq, seq | 97/0, 139/0, 139/0 | set | 2 / 0 | – / – |
| `world.stock.wear` À quel tour les outils réutilisés en rotation épuisent-ils leur résistance si les outils usés sont retirés dès le départ ou à l'épuisement et les autres se régénèrent partiellement au repos ? | seq, seq, n | 138/0, 138/0, 97/0 | seq | 4 / 0 | – / – |
| `world.stock.floor` Quels inventaires indépendants franchissent au moins une fois leur plancher autorisé depuis un solde nul ? | seq, rows | 139/0, 33/0 | set | 2 / 0 | – / – |
| `world.stock.ledger` Combien de propriétaires différents chaque objet a-t-il connus, sachant qu'une transaction exige le bon détenteur courant ? | seq, rows | 138/0, 33/0 | seq | 3 / 0 | – / – |
| `world.stock.split` Quel reste minimal subsiste après constitution de paquets indivisibles de tailles réutilisables autant que nécessaire ? | n, seq | 96/0, 139/0 | n | 3 / 0 | – / – |
| `world.stock.keys` Quelles serrures s'ouvrent dans l'ordre avec des clés consommées une seule fois, en choisissant la plus petite clé compatible disponible ? | set, sets, seq | 183/0, 57/0, 139/0 | bits | 2 / 0 | – / – |
| `world.stock.rent` À quelles échéances les unités numérotées prêtées dans l'ordre des demandes chronologiques seront-elles restituées, la première unité libre étant sélectionnée ? | n, windows | 97/0, 14/0 | rows | 2 / 0 | – / – |
| `world.stock.stack` Peut-on obtenir la commande voulue en empilant les pièces distinctes à mesure qu'elles arrivent et en retirant seulement au sommet ? | seq, seq | 139/0, 139/0 | b | 2 / 0 | – / – |
| `world.stock.loan` Quelle dette entière subsiste après intérêts arrondis à l'unité supérieure avant chaque versement sans crédit résiduel ? | n, seq, r | 96/0, 139/0, 71/0 | n | 3 / 0 | – / – |
| `world.stock.quota` Quelle quantité de poids autorisé reste inutilisée quand chaque marchandise a son propre plafond et que les excédents ne compensent aucun manque ? | seq, seq, seq | 139/0, 139/0, 139/0 | n | 2 / 0 | – / – |
| `world.stock.packet` Combien de commandes de paquets entiers faut-il lancer si tout reliquat se perd à la fin de chaque période de conservation commune ? | seq, n, n | 139/0, 96/0, 96/0 | n | 3 / 0 | – / – |
| `world.stock.inherit` Quels droits chaque descendant hérite-t-il après ajout des autorisations locales et retrait prioritaire des interdictions locales ? | seq, sets, sets | 139/0, 56/0, 56/0 | sets | 3 / 0 | – / – |

## world / symmetry

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `world.symmetry.stabilizer` Quelles isométries du carré préservent la forme à une translation près ? | cells | 20/0 | set | 2 / 0 | – / – |
| `world.symmetry.mirrormates` Quelles cases faut-il ajouter pour compléter une symétrie d'axe vertical au demi-pas près ? | cells, z | 19/0, 59/0 | cells | 2 / 0 | – / – |
| `world.symmetry.canonical` Quelle représentation commune minimale à l'ordre lexicographique numérique obtient-on en ignorant orientation, reflet et translation ? | cells | 19/0 | cells | 2 / 0 | – / – |
| `world.symmetry.compose` Quelle isométrie équivaut à appliquer d'abord une transformation puis l'autre dans le groupe du carré ? | n, n | 96/0, 96/0 | n | 3 / 0 | – / – |
| `world.symmetry.glide` Quelle trajectoire produit une réflexion glissée le long d'un axe horizontal ? | path, z, z | 21/0, 59/0, 59/0 | path | 2 / 0 | – / – |
| `world.symmetry.radial` Quels doubles centres maximisent le nombre de cases conservées par un demi-tour, même en présence d'une rupture de symétrie ? | cells | 19/0 | cells | 3 / 0 | 1 / 1 |
| `world.symmetry.symmetrize` Quelle grille respecte les rotations d'un quart de tour en choisissant la valeur majoritaire sur chaque orbite, puis la plus petite en cas d'égalité ? | grid | 15/0 | grid | 2 / 0 | – / – |
| `world.symmetry.fixed` Quels indices d'une transformation fonctionnelle restent inchangés individuellement ? | seq | 139/0 | set | 3 / 0 | – / – |
| `world.symmetry.power` Quelle permutation résulte d'une répétition arbitraire du même réarrangement ? | seq, n | 138/0, 97/0 | seq | 2 / 1 | – / – |
| `world.symmetry.order` Combien de répétitions positives permettent le premier retour simultané de toutes les positions ? | seq | 139/0 | n | 2 / 1 | – / – |
| `world.symmetry.inversions` Combien de paires dans l'ordre d'origine sont strictement inversées par les nouveaux rangs ? | seq | 139/0 | n | 3 / 0 | – / – |
| `world.symmetry.commute` Les deux substitutions peuvent-elles s'appliquer dans n'importe quel ordre sur tout le domaine fini ? | seq, seq | 139/0, 139/0 | b | 2 / 0 | – / – |
| `world.symmetry.equivariant` Quelles classes violent la possibilité d'une dynamique déterministe sur les seules classes, l'absence de transition valant moins un ? | seq, seq | 139/0, 139/0 | set | 3 / 0 | – / – |
| `world.symmetry.transposition` Combien d'échanges libres de deux places suffisent à passer d'un ordre d'objets distincts à un autre ? | seq, seq | 139/0, 139/0 | n | 2 / 1 | – / – |
| `world.symmetry.tile` Quelles cases numérotées en ordre canonique se confondent après réduction aux deux périodes du pavage ? | cells, p | 20/0, 18/0 | sets | 2 / 0 | – / – |
| `world.symmetry.orbitCount` Combien de colorations sur un alphabet donné restent inchangées par une permutation imposée ? | n, seq | 96/0, 139/0 | n | 3 / 0 | – / – |
| `world.symmetry.colorRenaming` Quelle substitution bijective des marques relie point par point les deux présentations ? | seq, seq | 139/0, 139/0 | rows | 1 / 1 | 44 / 44 |
| `world.symmetry.palindrome` Sur quels doubles indices un reflet conserve-t-il toutes les paires de marques superposées, au moins une paire distincte étant exigée ? | seq | 139/0 | set | 3 / 0 | – / – |
| `world.symmetry.scale` Quelle forme normalisée reste après suppression d'une translation et de tout agrandissement entier commun ? | cells | 19/0 | cells | 2 / 0 | – / – |
| `world.symmetry.fold` Quelles épaisseurs subsistent quand les points à droite du pli vertical se rabattent sur la gauche et les points du pli sont retirés ? | cells, z | 20/0, 59/0 | rows | 2 / 0 | – / – |

## world / terrain

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `world.terrain.flood` Où s'étend depuis le point de départ la nappe de même matériau ? | grid, p | 16/0, 18/0 | cells | 1 / 0 | – / – |
| `world.terrain.downhill` Quel trajet suit un ruissellement qui choisit la plus forte pente et s'arrête en cas d'ambiguïté ? | grid, p | 16/0, 18/0 | path | 2 / 0 | – / – |
| `world.terrain.pond` Combien d'eau des reliefs imperméables retiennent-ils après écoulement par les deux bords ? | seq | 139/0 | n | 2 / 0 | – / – |
| `world.terrain.erosion` Quelles parois perdent une unité au contact simultané d'au moins une case du milieu érosif ? | grid, z | 15/0, 59/0 | grid | 1 / 0 | – / – |
| `world.terrain.coast` Quelle portion du contour est joignable depuis l'extérieur en excluant les cavités ? | cells | 20/0 | n | 2 / 0 | – / – |
| `world.terrain.narrow` Quelles cases de passage n'autorisent que deux sorties axialement opposées ? | grid, z | 16/0, 59/0 | cells | 2 / 0 | – / – |
| `world.terrain.bridge` Quelles cases intermédiaires sont incontournables sur tous les trajets du même matériau ? | grid, p, p | 16/0, 18/0, 18/0 | cells | 2 / 0 | – / – |
| `world.terrain.landing` Quelles origines permettent de poser toute l'empreinte sur un sol libre ? | grid, cells, z | 16/0, 19/0, 59/0 | cells | 1 / 0 | – / – |
| `world.terrain.fringe` Quels sites nouveaux une dilatation d'un pas découvre-t-elle ? | cells | 19/0 | cells | 2 / 0 | – / – |
| `world.terrain.diagonal` Un pas diagonal libre à l'arrivée traverse-t-il une fente entre deux angles bloqués ? | cells, p, p | 20/0, 18/0, 18/0 | b | 2 / 0 | – / – |
| `world.terrain.sight` Quels sommets dépassent l'horizon angulaire accumulé depuis l'observateur ? | seq, z | 139/0, 59/0 | set | 2 / 0 | – / – |
| `world.terrain.steps` Quels sites sont accessibles quand seule la hauteur de montée par pas est limitée ? | grid, p, n | 16/0, 18/0, 97/0 | cells | 2 / 0 | – / – |
| `world.terrain.ceiling` Quelle est la longueur du plus long tronçon continu assez haut pour le gabarit ? | seq, seq, n | 139/0, 139/0, 96/0 | n | 2 / 0 | – / – |
| `world.terrain.drop` De combien de cases le corps rigide peut-il tomber verticalement avant son premier appui ? | cells, cells, z | 20/0, 20/0, 59/0 | n | 2 / 0 | – / – |
| `world.terrain.gravity` Comment les colonnes se compactent-elles vers le bas sans que les blocs se dépassent ? | grid, z | 15/0, 59/0 | grid | 1 / 0 | – / – |
| `world.terrain.platform` Quelles plages maximales restent praticables quand la dénivellation totale de chaque plage est bornée ? | seq, n | 139/0, 97/0 | windows | 2 / 0 | – / – |
| `world.terrain.freeze` Quelles cases fragiles ont été quittées au moins une fois au cours du trajet ? | path, cells | 22/0, 19/0 | cells | 1 / 0 | – / – |
| `world.terrain.watershed` Quelles surfaces de terre demeurent séparées au-dessus d'un niveau d'inondation ? | grid, z | 16/0, 59/0 | seq | 2 / 0 | – / – |
| `world.terrain.portal` Quelles sorties déclenche l'entrée sur le symbole courant en tenant compte des liens orientés ? | grid, p, edges | 16/0, 18/0, 63/0 | set | 2 / 0 | – / – |
| `world.terrain.costmap` Quelle est la pire exposition locale rencontrée le long d'un trajet valide ? | grid, path | 16/0, 22/0 | z | 1 / 1 | – / – |

## world / time

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `world.time.synchronize` À quelle première date non négative tous les cycles sont-ils sur leur phase cible, même quand les périodes ont des diviseurs communs ? | seq, seq | 139/0, 139/0 | n | 2 / 1 | – / – |
| `world.time.allen` Quelle relation d'ordre lie deux intervalles stricts, avec zéro pour égalité et des codes opposés pour les six relations inverses ? | i, i | 9/0, 9/0 | z | 3 / 0 | – / – |
| `world.time.window` Quel nombre maximal d'intervalles fermés couvrent simultanément un même instant ? | windows | 14/0 | n | 3 / 0 | – / – |
| `world.time.coalesce` Quelles plages maximales d'instants entiers ont exactement une seule condition temporelle active, avec extinction aux recouvrements et réunion des instants adjacents ? | windows | 13/0 | windows | 4 / 0 | – / – |
| `world.time.clock` Combien d'impulsions périodiques surviennent strictement après maintenant et au plus tard à la fin du délai si le premier signal est émis à la date fournie ? | n, n, n, n | 96/0, 96/0, 96/0, 96/0 | n | 5 / 0 | – / – |
| `world.time.pause` Combien de pas d'horloge active se sont écoulés après chaque tour où une action admissible a pu être comptée ? | bits, bits | 16/0, 16/0 | seq | 2 / 0 | – / – |
| `world.time.mature` Quelle première date un effet retardé atteint-il avant expiration exclusive de sa source, ou moins un si aucun effet ne mûrit ? | seq, seq, seq | 139/0, 139/0, 139/0 | z | 3 / 0 | – / – |
| `world.time.retrigger` Quelle durée reste active à chaque tour si un nouveau signal restaure la durée complète au lieu de l'additionner ? | bits, n | 16/0, 97/0 | seq | 2 / 0 | – / – |
| `world.time.transport` Dans quel ordre les événements sont-ils reçus selon leurs dates d'émission et des temps de trajet propres, les égalités restant stables ? | seq, seq | 138/0, 138/0 | seq | 2 / 0 | – / – |
| `world.time.serve` Quel temps d'inactivité précède chaque commande d'une file séquentielle à dates de disponibilité distinctes ? | seq, seq | 138/0, 138/0 | seq | 2 / 0 | – / – |
| `world.time.expiration` Quelles assertions datées existent déjà et n'ont pas atteint leur date de péremption exclusive ? | seq, seq, n | 139/0, 139/0, 97/0 | set | 2 / 0 | – / – |
| `world.time.sample` Quelle lecture donnerait une interpolation linéaire entre les deux dates encadrantes sans extrapolation ? | seq, line, r | 139/0, 54/0, 70/0 | r | 2 / 1 | – / – |
| `world.time.precedence` Quelles conséquences surviennent sans événement précurseur encore disponible à consommer ? | seq, z, z | 139/0, 59/0, 59/0 | set | 2 / 0 | – / – |
| `world.time.until` Depuis quels instants une condition reste-t-elle vraie jusqu'à une réalisation future ou immédiate, sans exigence le jour même de cette réalisation ? | bits, bits | 16/0, 16/0 | set | 2 / 0 | – / – |
| `world.time.staleness` Quel âge avait la dernière mise à jour lors de chaque lecture demandée, moins un indiquant l'absence d'historique ? | bits, bits | 16/0, 16/0 | seq | 2 / 0 | – / – |
| `world.time.jitter` Quels écarts signés à la cadence nominale s'accumulent depuis la toute première observation ? | seq, n | 138/0, 97/0 | seq | 2 / 0 | – / – |
| `world.time.branch` Quelle histoire courante reste-t-il quand chaque événement annule d'abord un nombre donné de prédécesseurs avant d'être ajouté ? | seq, seq | 138/0, 138/0 | seq | 2 / 1 | – / – |
| `world.time.schedule` Combien de dates de la fenêtre commençant à zéro sont couvertes par des activations périodiques de durée donnée, même en cas de chevauchement ? | n, n, n, n | 96/0, 96/0, 96/0, 96/0 | n | 3 / 0 | – / – |
| `world.time.countdown` À quelles étapes le compteur quitte-t-il une décroissance unitaire saturée à zéro sans qu'une remise à jour ait été déclarée ? | seq, bits | 139/0, 16/0 | set | 2 / 0 | – / – |
| `world.time.intersection` Dans quelles plages chaque fenêtre indépendante peut-elle contenir une tâche entière de durée positive à dates inclusives ? | windows, n | 13/0, 97/0 | windows | 2 / 0 | – / – |

## reasoning / abduction

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `reasoning.abduction.parsimonious` Quelles combinaisons minimales par inclusion expliquent toutes les manifestations sans produire d'effet exclu ? | sets, set, set | 56/0, 183/0, 183/0 | sets | 2 / 0 | – / – |
| `reasoning.abduction.missing` Quels effets prédits auraient dû être détectés et restent absents ? | set, set, set | 182/0, 182/0, 182/0 | set | 2 / 0 | – / – |
| `reasoning.abduction.joint` Quels modèles restent compatibles quand une valeur particulière signale une lecture indisponible de part et d'autre ? | rows, seq, z | 33/0, 139/0, 59/0 | set | 2 / 0 | 38 / 38 |
| `reasoning.abduction.difference` Quels effets apparaissent dans tous les essais traités et dans aucun témoin ? | sets, sets | 57/0, 57/0 | set | 2 / 0 | 197 / 197 |
| `reasoning.abduction.counterfactual` Comment classer chaque paire avec et sans le geste en gain, perte ou indifférence, en conservant le niveau de base ? | bits, bits | 16/0, 16/0 | seq | 2 / 0 | – / – |
| `reasoning.abduction.latent` Combien de modes latents au minimum un mécanisme déterministe doit-il distinguer pour une même condition observée ? | seq, seq | 139/0, 139/0 | n | 3 / 0 | – / – |
| `reasoning.abduction.precursor` Quels événements antérieurs distincts peuvent expliquer chaque rapport compte tenu d'un délai admissible ? | seq, i, seq | 139/0, 9/0, 139/0 | sets | 2 / 0 | – / – |
| `reasoning.abduction.weakest` De quelles conditions initiales suffisantes chaque intervention déterministe encore possible a-t-elle besoin pour atteindre la cible par ajout prioritaire sur le retrait ? | sets, sets, sets, set | 56/0, 56/0, 56/0, 183/0 | sets | 4 / 0 | – / – |
| `reasoning.abduction.contrast` Quelle plus courte conjonction de traits tous positifs suffit à écarter chaque exemple négatif ? | sets, sets | 57/0, 57/0 | set | 2 / 1 | – / – |
| `reasoning.abduction.mediate` L'antécédent varie-t-il dans chaque strate du médiateur et l'effet est-il déterminé par le médiateur seul ? | bits, bits, bits | 15/0, 15/0, 15/0 | bits | 2 / 0 | – / – |
| `reasoning.abduction.coverNoise` Quels diagnostics restent dans leur propre budget d'erreurs de lecture ? | rows, seq, seq | 33/0, 139/0, 139/0 | set | 2 / 0 | – / – |
| `reasoning.abduction.price` Quelle explication a le meilleur cumul de log-vraisemblances indépendantes après pénalité, avec abstention en cas d'égalité ? | line, matrix | 54/0, 7/0 | z | 2 / 0 | – / – |
| `reasoning.abduction.removeOne` Quels prérequis manquants suffiraient individuellement à expliquer l'échec de toutes les tentatives désignées ? | sets, set, set | 57/0, 182/0, 182/0 | set | 2 / 0 | – / – |
| `reasoning.abduction.localize` Quelle est la première transition exclue par le mécanisme candidat ? | seq, edges | 139/0, 63/0 | z | 2 / 0 | – / – |
| `reasoning.abduction.backchain` Quelles hypothèses terminales suffiraient en développant toutes les explications sans cercle jusqu'aux faits observés ou sans règle ? | rows, set, z | 33/0, 183/0, 59/0 | sets | 3 / 0 | – / – |
| `reasoning.abduction.intervene` Sur quelles composantes l'intervention s'écarte-t-elle du témoin et dans quel ensemble de lignes ? | rows, seq | 33/0, 139/0 | sets | 2 / 0 | – / – |
| `reasoning.abduction.confound` Quel écart moyen entre traitement et témoin subsiste après pondération de chaque strate par sa présence ? | seq, seq, line | 139/0, 139/0, 54/0 | r | 3 / 0 | – / – |
| `reasoning.abduction.direction` Dans quels sens de lecture chaque observation désigne-t-elle un partenaire unique sur les paires observées ? | edges | 63/0 | bits | 2 / 0 | – / – |
| `reasoning.abduction.occluded` Quelles cases contredisent encore la projection après exclusion des régions occultées, dans les deux sens ? | cells, cells, cells | 19/0, 19/0, 19/0 | cells | 2 / 0 | 1 / 1 |
| `reasoning.abduction.conjunction` Quel excès d'effet conjoint reste après retrait des deux effets isolés et restauration du niveau de base sur un plan binaire complet ? | bits, bits, seq | 16/0, 16/0, 139/0 | r | 3 / 0 | – / – |

## reasoning / analogy

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `reasoning.analogy.proportion` Quel quatrième terme conserve le rapport multiplicatif du premier couple, sous antécédents non nuls ? | r, r, r | 70/0, 70/0, 70/0 | r | 2 / 1 | – / – |
| `reasoning.analogy.vector` Quel déplacement relatif entre deux rôles résulte d'un réseau de correspondances vectorielles réversibles et cohérentes, donné dans l'ordre canonique des arêtes ? | edges, path, n, n | 63/0, 22/0, 97/0, 97/0 | p | 2 / 1 | – / – |
| `reasoning.analogy.frame` Quelles isométries du carré suivies d'une translation reproduisent toutes les correspondances indexées ? | path, path | 22/0, 22/0 | rows | 2 / 0 | – / – |
| `reasoning.analogy.similarity` Comment transporter un point par la similitude directe qui transforme un vecteur non nul en un autre, origine fixe ? | p, p, p | 18/0, 18/0, 18/0 | line | 2 / 0 | – / – |
| `reasoning.analogy.edits` Combien d'insertions, retraits ou remplacements unitaires séparent les deux suites ? | seq, seq | 139/0, 139/0 | n | 3 / 0 | – / – |
| `reasoning.analogy.warp` À quel coût absolu des répétitions locales monotones alignent-elles deux signaux de vitesses différentes ? | line, line | 54/0, 54/0 | r | 3 / 0 | – / – |
| `reasoning.analogy.subsequence` Quelle plus longue suite ordonnée commune survit aux omissions indépendantes des deux côtés, avec préférence à l'abandon du dernier terme de la première suite à égalité ? | seq, seq | 138/0, 138/0 | seq | 2 / 0 | – / – |
| `reasoning.analogy.jaccard` Quelle fraction des propriétés présentes dans au moins un cas est réellement commune aux deux ? | set, set | 183/0, 183/0 | r | 2 / 1 | – / – |
| `reasoning.analogy.closest` Quel rayon de Manhattan minimal couvre tous les points de la première forme par les centres de la seconde sans exiger de réciprocité ? | cells, cells | 20/0, 20/0 | n | 2 / 0 | – / – |
| `reasoning.analogy.cosine` Quelle similitude d'orientation conserve la comparaison des deux profils indépendamment de leur amplitude positive ? | line, line | 54/0, 54/0 | r | 2 / 1 | – / – |
| `reasoning.analogy.graph` Quels plongements injectifs préservent toutes les arêtes demandées du motif, les arêtes supplémentaires restant permises ? | edges, edges | 63/0, 63/0 | rows | 2 / 0 | – / – |
| `reasoning.analogy.transport` Quelles relations obtient-on en transportant les deux extrémités par un dictionnaire partiel multivoque ? | edges, edges | 62/0, 62/0 | edges | 2 / 0 | – / – |
| `reasoning.analogy.blend` Quelle combinaison convexe de deux exemples distincts reproduit exactement la requête, à la première paire non dégénérée convenable ? | matrix, line | 7/0, 53/0 | line | 2 / 0 | – / – |
| `reasoning.analogy.match` Quels fragments non vides attribuer aux variables répétées d'un motif pour reconstituer toute la suite, en essayant les fragments courts d'abord et en réservant les symboles négatifs aux littéraux codés par complément ? | seq, seq | 139/0, 139/0 | rows | 3 / 1 | – / – |
| `reasoning.analogy.rotated` À quels décalages cycliques les deux séquences coïncident-elles sans retournement ? | seq, seq | 139/0, 139/0 | set | 2 / 0 | – / – |
| `reasoning.analogy.ranks` Quelle part signée des comparaisons strictes est concordante entre deux classements, en excluant toutes les égalités ? | seq, seq | 139/0, 139/0 | r | 2 / 1 | – / – |
| `reasoning.analogy.agreement` Quelles paires de lignes induisent la même partition des positions même si les noms des classes ne se correspondent pas ? | rows | 33/0 | edges | 2 / 0 | 7 / 7 |
| `reasoning.analogy.unify` Quelles substitutions rendent identiques deux expressions plates où les entiers négatifs sont des variables et les autres des constantes rigides ? | seq, seq | 139/0, 139/0 | rows | 2 / 1 | – / – |
| `reasoning.analogy.barycenter` Quelle position transporte les coordonnées barycentriques d'un point entre deux triangles appariés ? | path, path, p | 22/0, 22/0, 18/0 | line | 2 / 0 | – / – |
| `reasoning.analogy.structure` Quels destinataires possibles partagent au moins le profil de multiplicité de chaque type de relation du rôle de départ ? | rows, rows | 33/0, 33/0 | sets | 2 / 0 | – / – |

## reasoning / constraints

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `reasoning.constraints.common` Pour chaque contrainte unaire, quelles valeurs nouvelles deviennent admissibles si l'on retire seulement cette contrainte, avec au moins deux contraintes initiales ? | sets | 56/0 | sets | 3 / 0 | – / – |
| `reasoning.constraints.inject` Peut-on assigner à chacun un rôle distinct avec réaffectation des choix précédents ? | sets | 57/0 | seq | 1 / 1 | 31 / 31 |
| `reasoning.constraints.hall` Combien de rôles resteront au moins non servis à cause de la plus forte pénurie locale ? | sets | 57/0 | n | 3 / 0 | – / – |
| `reasoning.constraints.prune` Quelles valeurs de départ ont une extension compatible dans le domaine voisin ? | set, set, edges | 182/0, 182/0, 63/0 | set | 1 / 0 | – / – |
| `reasoning.constraints.sum` Peut-on atteindre une somme en prenant exactement un élément de chaque domaine ? | sets, z | 57/0, 59/0 | b | 2 / 0 | – / – |
| `reasoning.constraints.balance` Quel déficit minimal reste-t-il en répartissant les parts indivisibles entre deux lots ? | seq | 139/0 | n | 2 / 0 | – / – |
| `reasoning.constraints.interval` Quelles bornes communes survivent à la propagation de toutes les limites inclusives ? | windows | 14/0 | i | 1 / 1 | – / – |
| `reasoning.constraints.tighten` Quelles bornes supérieures découlent des différences imposées entre variables ? | seq, arcs | 138/0, 1/0 | seq | 1 / 1 | – / – |
| `reasoning.constraints.bipartite` Deux catégories suffisent-elles pour séparer tous les couples incompatibles ? | edges | 63/0 | b | 2 / 0 | – / – |
| `reasoning.constraints.exactCover` Quels fragments disjoints couvrent exactement les obligations requises ? | sets, set | 57/0, 182/0 | set | 1 / 1 | – / – |
| `reasoning.constraints.hitting` Quel ensemble minimal rencontre au moins une valeur dans chaque famille ? | sets | 57/0 | set | 1 / 1 | 24 / 24 |
| `reasoning.constraints.consensus` Quelles composantes sont fixées dans toutes les solutions encore admises ? | rows | 33/0 | set | 2 / 0 | – / – |
| `reasoning.constraints.latin` Quelles valeurs ne sont encore utilisées ni dans la ligne ni dans la colonne de la case remplacée ? | set, grid, p | 182/0, 16/0, 18/0 | set | 2 / 0 | – / – |
| `reasoning.constraints.packing` Les charges indivisibles se logent-elles dans les volumes résiduels ? | seq, seq | 139/0, 139/0 | b | 2 / 0 | – / – |
| `reasoning.constraints.matchingCosts` Quel est le coût minimal d'une affectation complète à colonnes distinctes ? | matrix | 7/0 | r | 2 / 0 | – / – |
| `reasoning.constraints.saturation` Combien de présences sont déjà certaines et encore possibles sous un quota maximal ? | n, bits, n | 97/0, 16/0, 97/0 | i | 1 / 1 | – / – |
| `reasoning.constraints.residue` Toutes les positions appartiennent-elles à la même classe de congruence ? | seq, n | 139/0, 96/0 | n | 1 / 1 | – / – |
| `reasoning.constraints.parity` Quels interrupteurs binaires satisfont ensemble les parités demandées ? | sets, bits | 57/0, 16/0 | set | 1 / 1 | – / – |
| `reasoning.constraints.project` Quelles lignes distinctes restent après filtrage d'un attribut puis oubli de celui-ci ? | rows, n, set | 32/0, 97/0, 183/0 | rows | 2 / 0 | – / – |
| `reasoning.constraints.clique` Quel plus grand groupe de possibilités ne présente aucune incompatibilité interne ? | edges, set | 63/0, 182/0 | set | 2 / 0 | – / – |

## reasoning / deduction

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `reasoning.deduction.forward` Quelles conséquences nouvelles les règles positives autorisent-elles à déduire jusqu'au point fixe ? | set, rows | 182/0, 33/0 | set | 2 / 0 | – / – |
| `reasoning.deduction.proofDepth` Combien de strates de déduction sont nécessaires au minimum pour établir le but ? | set, rows, z | 183/0, 33/0, 59/0 | n | 2 / 1 | – / – |
| `reasoning.deduction.necessity` Quels faits de départ sont nécessaires à toute démonstration positive de la cible ? | set, rows, z | 182/0, 33/0, 59/0 | set | 2 / 1 | – / – |
| `reasoning.deduction.status` De quels appuis positifs et négatifs indépendants dispose une assertion ? | z, set, set | 59/0, 183/0, 183/0 | p | 2 / 0 | – / – |
| `reasoning.deduction.resolution` Quelles clauses garder après résolution exhaustive sur une variable puis élimination de celle-ci ? | sets, n | 56/0, 97/0 | sets | 3 / 0 | – / – |
| `reasoning.deduction.unit` Quels littéraux l'élimination des clauses unitaires impose-t-elle sans branchement ? | sets, set | 57/0, 182/0 | set | 2 / 1 | – / – |
| `reasoning.deduction.backbone` Quels littéraux sont vrais dans tous les modèles d'une conjonction de clauses satisfaisable ? | sets | 57/0 | set | 2 / 1 | – / – |
| `reasoning.deduction.disjunction` Combien d'interprétations distinctes des variables mentionnées satisfont toutes les clauses ? | sets | 57/0 | n | 3 / 0 | – / – |
| `reasoning.deduction.subsumption` Quels indices restent après suppression des clauses tautologiques, des doublons ultérieurs et des clauses contenant une clause plus forte ? | sets | 57/0 | set | 3 / 0 | – / – |
| `reasoning.deduction.countermodel` Une interprétation explicite peut-elle satisfaire les prémisses tout en rendant la conclusion fausse ? | sets, z | 57/0, 59/0 | set | 2 / 1 | – / – |
| `reasoning.deduction.defeasible` Quelles conclusions par défaut sont applicables en une étape en l'absence de leurs exceptions explicites ? | rows, set, sets | 33/0, 182/0, 57/0 | set | 3 / 0 | – / – |
| `reasoning.deduction.equality` Quelles distinctions revendiquées contredisent la fermeture transitive des égalités ? | edges, edges | 62/0, 62/0 | edges | 2 / 0 | – / – |
| `reasoning.deduction.intersection` Quelles propriétés supplémentaires sont communes à tous les exemples qui portent déjà la description demandée, à condition qu'il existe au moins un tel exemple ? | set, sets | 182/0, 57/0 | set | 3 / 1 | – / – |
| `reasoning.deduction.universal` Pour quels membres du domaine manque-t-il un témoin accepté de la relation demandée ? | set, edges, set | 182/0, 63/0, 182/0 | set | 2 / 0 | – / – |
| `reasoning.deduction.unique` La relation fournit-elle exactement une image par membre du domaine et aucune hors domaine ? | edges, set | 63/0, 183/0 | b | 3 / 0 | – / – |
| `reasoning.deduction.inductive` Le prédicat proposé contient-il la base et reste-t-il stable sous toute transition sortant de son extension ? | set, edges, set | 183/0, 63/0, 183/0 | b | 3 / 0 | – / – |
| `reasoning.deduction.cutRule` Après satisfaction partielle, quelles prémisses restent à établir pour chaque voie de preuve ? | set, rows | 183/0, 33/0 | sets | 2 / 0 | – / – |
| `reasoning.deduction.contrapose` Quel dernier antécédent est nécessairement faux quand une implication stricte a sa conséquence réfutée et tous les autres antécédents établis ? | rows, set, set | 33/0, 182/0, 182/0 | set | 3 / 0 | 1 / 1 |
| `reasoning.deduction.minimalConflict` Quel sous-ensemble de clauses contradictoires devient cohérent dès que l'on en retire une clause ? | sets | 57/0 | set | 3 / 0 | – / – |
| `reasoning.deduction.sequent` Quelles branches d'un raisonnement par cas sont encore compatibles avec les faits signés ? | set, sets | 183/0, 56/0 | sets | 2 / 0 | – / – |

## reasoning / evidence

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `reasoning.evidence.sources` Pour chaque groupe de rapports, quelles sources initiales distinctes les soutiennent en remontant les citations même partagées ? | sets, edges | 56/0, 63/0 | sets | 2 / 0 | – / – |
| `reasoning.evidence.unanimous` Quelles assertions disposent d'un poids de soutien couvrant la fraction exigée de l'ensemble des témoignages non négatifs ? | sets, line, r | 57/0, 54/0, 71/0 | set | 5 / 0 | – / – |
| `reasoning.evidence.odds` Quel rapport de chances résulte de deux poids initiaux et d'une suite de vraisemblances conditionnellement indépendantes sous chaque modèle ? | p, line, line | 18/0, 54/0, 54/0 | r | 4 / 0 | – / – |
| `reasoning.evidence.binary` Quelle probabilité moyenne de succès obtient-on avec une loi bêta initiale symétrique et des verdicts binaires jugés ? | n, n, r | 97/0, 97/0, 70/0 | r | 3 / 0 | – / – |
| `reasoning.evidence.effective` Combien de groupes de preuves distincts subsistent lorsque les rapports sont reliés par une même identité ou un même groupe d'origine, y compris par transitivité ? | seq, seq | 139/0, 139/0 | n | 3 / 0 | – / – |
| `reasoning.evidence.future` Combien de réponses correctes et combien de pronostics jugeables reste-t-il par méthode en écartant chaque prévision déposée après ou pendant la lecture ? | rows, seq, rows | 33/0, 139/0, 33/0 | path | 3 / 0 | – / – |
| `reasoning.evidence.ambiguity` Quelle part des masses de témoignages implique forcément la proposition et quelle part reste seulement compatible avec elle ? | sets, line, set | 57/0, 53/0, 183/0 | line | 2 / 0 | – / – |
| `reasoning.evidence.conflict` Si deux ensembles de témoignages équiprobables sont tirés indépendamment, quelle proportion de paires n'admet aucun état commun ? | sets, sets | 57/0, 57/0 | r | 2 / 0 | – / – |
| `reasoning.evidence.sensitivity` Comment varie la moyenne si l'on retire successivement chaque observation isolée ? | line | 53/0 | line | 2 / 0 | – / – |
| `reasoning.evidence.weight` Quelles hypothèses peuvent satisfaire une partie des observations positives et contredire une autre partie des négatives sans se laisser ranger d'un seul côté ? | sets, set, set | 57/0, 182/0, 182/0 | set | 2 / 0 | – / – |
| `reasoning.evidence.support` Quelle quantité d'appui signé reste-t-il en appliquant une décroissance de moitié à chaque demi-vie propre au problème ? | seq, line, r | 139/1, 54/0, 70/0 | r | 2 / 0 | – / – |
| `reasoning.evidence.certificate` Quels éléments exigés manquent à l'union des fragments retenus et quels éléments extérieurs ont été introduits ? | sets, set, set | 56/0, 183/0, 183/0 | sets | 2 / 0 | – / – |
| `reasoning.evidence.leak` Quels couples de débuts de séquences partagent une fenêtre ordonnée identique de longueur fixée entre construction et contrôle ? | seq, seq, n | 139/0, 139/0, 97/0 | edges | 2 / 0 | – / – |
| `reasoning.evidence.balance` Quelle fraction des confrontations entre un cas favorable et un défavorable place le favorable devant, d'après deux histogrammes ordonnés par score croissant, les égalités valant une moitié ? | seq, seq | 139/0, 139/0 | r | 4 / 0 | – / – |
| `reasoning.evidence.witness` Quelles paires d'hypothèses la lecture départage-t-elle par incompatibilité d'une seule avec les observations possibles restantes ? | sets, set, set | 57/0, 183/0, 183/0 | edges | 2 / 0 | – / – |
| `reasoning.evidence.split` Quels groupes de répliques d'une même observation conservent plusieurs réponses distinctes et doivent rester séparés ? | rows, seq | 33/0, 139/0 | sets | 2 / 0 | – / – |
| `reasoning.evidence.penalty` Quelle longueur en bits donne le coût empirique du codage des symboles augmenté d'une pénalité logarithmique par paramètre libre ? | seq, n | 139/0, 97/0 | r | 3 / 0 | – / – |
| `reasoning.evidence.reliable` Quels intervalles de confirmations observables atteignent la plus grande longueur, une absence de jugement interrompant la série ? | bits, bits | 16/0, 16/0 | windows | 2 / 0 | – / – |
| `reasoning.evidence.agreement` Pour quels couples d'objets tous les juges donnent-ils le même ordre strict, avec orientation de l'objet préféré vers le suivant ? | rows | 33/0 | edges | 2 / 0 | – / – |
| `reasoning.evidence.holdout` Quels groupes de tests entièrement jugés contiennent uniquement des succès, uniquement des échecs, les deux ou au moins un cas indéterminé ? | sets, bits, bits | 56/0, 16/0, 16/0 | sets | 2 / 0 | – / – |

## reasoning / experiment

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `reasoning.experiment.pair` Quelles observations traitées peuvent recevoir un témoin unique sans réutilisation avec exactement les mêmes attributs antérieurs ? | rows, bits | 33/0, 16/0 | edges | 2 / 0 | – / – |
| `reasoning.experiment.omit` Quelle différence de résultat attribuer aux paires où seule l'omission du geste varie, en conservant le signe et l'amplitude ? | seq, seq | 138/0, 138/0 | seq | 2 / 0 | – / – |
| `reasoning.experiment.substitution` Quels gestes initiaux distincts ont produit la même vue et toute la même suite mesurée, sur les seules continuations contrôlées ? | seq, rows, seq | 139/0, 33/0, 139/0 | edges | 2 / 0 | – / – |
| `reasoning.experiment.restore` Quels retours apparemment identiques conduisent ensuite à une suite observable différente sous les mêmes interventions ? | seq, seq, rows, rows | 139/0, 139/0, 33/0, 33/0 | set | 2 / 0 | – / – |
| `reasoning.experiment.delay` À quelle distance de l'intervention apparaît le premier écart pour chaque paire, moins un signifiant aucun écart observé sur le support commun ? | rows, rows | 33/0, 33/0 | seq | 2 / 0 | – / – |
| `reasoning.experiment.baseline` Quel changement reste propre au groupe traité après retrait de l'évolution commune observée chez les témoins appariés ? | line, line, line, line | 53/0, 53/0, 53/0, 53/0 | line | 3 / 0 | – / – |
| `reasoning.experiment.factor` Quels couples d'essais ne diffèrent que par un facteur et produisent des résultats différents, en indiquant le facteur responsable du contraste ? | seq, rows | 139/0, 32/0 | rows | 2 / 0 | – / – |
| `reasoning.experiment.bounds` Quelles bornes de fréquence restent compatibles avec tous les retours manquants éventuellement favorables ou défavorables ? | n, n, n | 97/0, 97/0, 97/0 | line | 2 / 1 | – / – |
| `reasoning.experiment.swap` Quelle proportion des réattributions équiprobables des signes des écarts appariés donne une somme au moins aussi extrême en valeur absolue ? | line | 54/0 | r | 3 / 0 | – / – |
| `reasoning.experiment.confusion` Parmi les prévisions jugées, combien sont de vrais positifs, faux positifs, faux négatifs et vrais négatifs, dans cet ordre ? | bits, bits, bits | 16/0, 16/0, 16/0 | seq | 2 / 0 | – / – |
| `reasoning.experiment.individual` Quels contrastes individuels distincts peut-on estimer pour chaque intervention face à l'ensemble de ses témoins admissibles ? | seq, edges | 139/0, 63/0 | rows | 2 / 0 | – / – |
| `reasoning.experiment.identification` Quels contextes numérotés en ordre croissant disposent des mêmes variantes d'intervention, regroupés par ensemble exact de variantes présentes ? | seq, seq | 139/0, 139/0 | sets | 2 / 0 | – / – |
| `reasoning.experiment.carryover` Quels essais suivent une période d'au moins la durée demandée sans intervention active, codée par une valeur positive ? | seq, n | 139/0, 97/0 | set | 2 / 0 | – / – |
| `reasoning.experiment.redirect` À quelles dates deux prévisions jugées s'opposent-elles et laquelle est confirmée, zéro désignant l'engagement principal ? | bits, bits, bits | 16/0, 16/0, 16/0 | edges | 2 / 0 | – / – |
| `reasoning.experiment.evidence` Comment actualiser les poids des hypothèses après plusieurs lectures conditionnellement indépendantes à partir des probabilités par couple hypothèse et résultat ? | arcs, line, seq | 1/0, 53/0, 139/0 | line | 5 / 0 | – / – |
| `reasoning.experiment.exchange` Combien de gestes identiques précèdent la première intervention propre à chaque variante du témoin ? | seq, rows | 138/0, 33/0 | seq | 2 / 0 | – / – |
| `reasoning.experiment.agreement` Quels essais disposent d'au moins une réplique exacte et d'aucune réplique discordante sur les variables contrôlées ? | rows, seq | 33/0, 139/0 | set | 2 / 0 | – / – |
| `reasoning.experiment.placebo` Pour les propriétés témoins supposées sans lien avec l'action, quel écart de fréquence de changement observe-t-on entre essais actifs et inactifs ? | set, sets, bits | 183/0, 57/0, 16/0 | line | 2 / 0 | – / – |
| `reasoning.experiment.support` Quelles hypothèses n'ont aucun effet compatible avec les lectures admises dans l'ensemble de résultats encore possibles ? | sets, sets, set | 57/0, 57/0, 182/0 | set | 2 / 0 | – / – |
| `reasoning.experiment.nested` De combien la moyenne par groupe indépendant diffère-t-elle de la moyenne naïve par observation sur les mêmes mesures ? | seq, seq | 139/0, 139/0 | r | 3 / 0 | – / – |

## reasoning / factor

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `reasoning.factor.components` Quelles tâches peuvent être séparées en composantes sans variable commune, en laissant chaque tâche vide indépendante ? | sets | 56/0 | sets | 2 / 0 | – / – |
| `reasoning.factor.width` Quelle taille maximale de voisinage une élimination dans l'ordre indiqué crée-t-elle après liaison de tous les voisins restants ? | edges, seq | 63/0, 139/0 | n | 2 / 0 | – / – |
| `reasoning.factor.join` Quelles combinaisons de lignes coïncident sur les deux attributs désignés, sans répéter la clé de droite ? | rows, rows, p | 32/0, 32/0, 18/0 | rows | 2 / 0 | 32 / 32 |
| `reasoning.factor.rectangular` Combien de combinaisons de projections des deux blocs de colonnes manquent-elles pour que la relation soit leur produit cartésien exact ? | rows, set | 33/0, 183/0 | n | 3 / 0 | – / – |
| `reasoning.factor.paths` Quelles feuilles sont réutilisées par plusieurs parents distincts et à quelle fréquence, sans recompter les occurrences d'un même parent ? | rows, set | 32/0, 183/0 | rows | 2 / 0 | – / – |
| `reasoning.factor.materialize` Combien de nœuds racine comprise suffit-il de matérialiser en partageant tous les préfixes exactement identiques ? | rows | 33/0 | n | 2 / 0 | – / – |
| `reasoning.factor.separator` Quelles variables sont utilisées à la fois par une tâche sélectionnée et par une tâche laissée dans le complément ? | sets, bits | 57/0, 16/0 | set | 3 / 0 | – / – |
| `reasoning.factor.abstract` Quels exemples deviennent indiscernables lorsqu'on conserve seulement les attributs spécifiés ? | rows, set | 33/0, 183/0 | sets | 2 / 0 | – / – |
| `reasoning.factor.bisim` Quelles classes d'états restent indiscernables après raffinement par les observations et les successeurs de chaque commande jusqu'à stabilité ? | seq, rows | 139/0, 33/0 | sets | 3 / 0 | – / – |
| `reasoning.factor.dependency` Quelle est la plus grande arité d'une contrainte qui reste à traiter conjointement après fixation de certaines variables ? | sets, set | 57/0, 183/0 | n | 2 / 0 | – / – |
| `reasoning.factor.rank` Quelles lignes augmentent le rang numérique au fur et à mesure de leur lecture, à tolérance absolue fixée ? | matrix | 7/0 | set | 2 / 0 | – / – |
| `reasoning.factor.additive` Les effets de deux paramètres suffisent-ils à expliquer toutes les cellules du tableau par addition sans interaction ? | matrix | 7/0 | b | 2 / 0 | – / – |
| `reasoning.factor.separable` Quelles deux composantes horizontale et verticale de mêmes tailles reproduisent un filtre carré comme produit extérieur ? | matrix | 6/0 | matrix | 2 / 1 | – / – |
| `reasoning.factor.splitter` Quels attributs isolés séparent exactement toutes les lignes à distinguer, en supposant que chaque paire doit être distinguée ? | rows, set | 33/0, 182/0 | set | 2 / 0 | – / – |
| `reasoning.factor.axis` Comment regrouper des déplacements par droite porteuse primitive sans égard au signe et en indiquant la multiplicité ? | path | 22/0 | rows | 2 / 0 | – / – |
| `reasoning.factor.blocks` Quelles dimensions du plus petit pavé rectangulaire répété sans reste reproduisent exactement toute la grille ? | grid | 16/0 | p | 2 / 0 | – / – |
| `reasoning.factor.basis` Quels fragments apportent au moins une propriété demandée qu'aucun autre ne fournit, même si la couverture globale est incomplète ? | sets, set | 57/0, 182/0 | set | 2 / 0 | – / – |
| `reasoning.factor.slice` Quelles opérations sont à la fois accessibles depuis une modification et capables d'influencer une sortie consultée ? | edges, set, set | 63/0, 182/0, 182/0 | set | 2 / 0 | – / – |
| `reasoning.factor.split` Quelle coupure admissible minimise le plus lourd des deux travaux contigus, en laissant au moins une opération de chaque côté ? | seq, set | 139/0, 183/0 | z | 3 / 0 | – / – |
| `reasoning.factor.compress` Quelles instructions faut-il conserver en remontant un calcul déterministe pour produire exactement les valeurs finales demandées ? | sets, sets, set | 57/0, 57/0, 182/0 | set | 2 / 0 | – / – |

## reasoning / induction

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `reasoning.induction.period` Quelle plus courte période concilie toutes les lectures même irrégulières sans attribuer deux valeurs à une même phase et avec au moins une phase répétée à des dates distinctes, zéro en l'absence de répétition compatible ? | seq, seq | 139/0, 139/0 | n | 4 / 0 | – / – |
| `reasoning.induction.affine` Quelle droite unique reproduit exactement tous les couples observés lorsque deux abscisses distinctes sont disponibles ? | seq, seq | 139/0, 139/0 | line | 2 / 1 | – / – |
| `reasoning.induction.differences` Quel terme suggère le premier ordre de différences finies constant établi sur au moins deux valeurs ? | seq | 139/0 | z | 2 / 1 | – / – |
| `reasoning.induction.threshold` Quel intervalle de seuils entiers explique exactement les deux classes si les positifs commencent au seuil inclus ? | seq, bits | 139/0, 16/0 | i | 2 / 1 | 23 / 23 |
| `reasoning.induction.context` Quelle longueur minimale de suffixe des histoires suffit à donner une prédiction déterministe sur les cas vus ? | rows, seq | 33/0, 139/0 | n | 2 / 1 | – / – |
| `reasoning.induction.lag` Quel retard positif ou nul maximise la proportion d'accords avec au moins la moitié de recouvrement, avec préférence au plus court ? | seq, seq | 139/0, 139/0 | n | 2 / 0 | – / – |
| `reasoning.induction.decision` Quel attribut catégoriel réduit le plus l'impureté de Gini d'un niveau de décision ? | rows, seq | 33/0, 139/0 | z | 2 / 0 | – / – |
| `reasoning.induction.mode` Quelle issue est la plus fréquente dans chaque classe avec quelle avance sur la suivante, en écartant les ex æquo ? | seq, seq | 139/0, 139/0 | rows | 2 / 0 | 126 / 126 |
| `reasoning.induction.invariant` Quelles paires de colonnes conservent leur somme dans chaque transition malgré une variation individuelle effective ? | rows, rows | 33/0, 33/0 | edges | 2 / 0 | – / – |
| `reasoning.induction.dependency` Quels sous-ensembles minimaux de colonnes autres que la cible déterminent sa valeur sur les exemples ? | rows, n | 33/0, 97/0 | sets | 3 / 0 | – / – |
| `reasoning.induction.change` Quelle coupure unique minimise les écarts quadratiques à deux moyennes par rapport à un régime constant ? | line | 54/0 | n | 3 / 0 | – / – |
| `reasoning.induction.rule` Quelle table locale binaire sur les trois voisines avec bords périodiques les observations permettent-elles de remplir sans contradiction ? | bits, bits | 16/0, 16/0 | seq | 2 / 1 | – / – |
| `reasoning.induction.mono` Quel ajustement non décroissant minimise les erreurs quadratiques en fusionnant les blocs contradictoires et les abscisses égales ? | line, line | 53/0, 53/0 | line | 2 / 0 | – / – |
| `reasoning.induction.recursive` Quels deux coefficients d'une récurrence homogène d'ordre deux sont identifiables à partir des deux premières équations et compatibles avec le reste ? | seq | 139/0 | line | 2 / 1 | – / – |
| `reasoning.induction.motif` Quels fragments de la longueur demandée ont au moins deux occurrences sans recouvrement ? | seq, n | 139/0, 97/0 | rows | 3 / 0 | – / – |
| `reasoning.induction.medianSlope` Quelle pente médiane relie les paires d'observations à abscisses distinctes ? | path | 22/0 | r | 2 / 0 | – / – |
| `reasoning.induction.exceptions` Quelles plages maximales d'erreurs partagent un même décalage additif non nul ? | seq, seq | 139/0, 139/0 | rows | 2 / 0 | – / – |
| `reasoning.induction.frequency` Quelle distribution lissée affecte une masse aux événements non encore observés dans un alphabet fermé ? | seq, r | 139/0, 71/0 | line | 2 / 0 | – / – |
| `reasoning.induction.prefix` Quel plus long préfixe exact est partagé par toutes les séquences observées ? | rows | 33/0 | seq | 2 / 0 | – / – |
| `reasoning.induction.chain` Quelles probabilités conditionnelles de succession ressortent des transitions adjacentes observées ? | seq | 139/0 | arcs | 2 / 0 | – / – |

## reasoning / learning

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `reasoning.learning.separator` Quels poids garde un séparateur linéaire après un passage où chaque erreur ou marge nulle provoque une mise à jour dans le sens signé de l'exemple ? | matrix, bits, line | 7/0, 16/0, 53/0 | line | 4 / 0 | – / – |
| `reasoning.learning.features` Quels poids conjoints non normalisés associer aux classes en tenant compte des attributs observés présents et absents avec lissage de Laplace et classes empiriques ? | sets, seq, set | 57/0, 139/0, 183/0 | matrix | 2 / 0 | – / – |
| `reasoning.learning.ensemble` Quel vote pondéré précède chaque révélation si les experts fautifs perdent une part de leur poids après leur erreur, avec priorité à la plus petite valeur à égalité ? | rows, seq, r | 33/0, 138/0, 71/0 | seq | 3 / 0 | – / – |
| `reasoning.learning.value` Comment évoluent les valeurs d'états après chaque transition avec récompense et amorçage par la valeur disponible du successeur ? | line, arcs, r, r | 53/0, 1/0, 71/0, 71/0 | line | 2 / 0 | – / – |
| `reasoning.learning.neighbors` Quelles classes sont majoritaires à égalité possible parmi les voisins les plus proches, en prenant tous les points à la distance du dernier admis ? | matrix, seq, line, n | 7/0, 139/0, 54/0, 97/0 | set | 4 / 0 | – / – |
| `reasoning.learning.unseen` Quelle masse réserver approximativement aux catégories encore inconnues d'après le poids des catégories vues exactement une fois ? | seq | 139/0 | r | 3 / 0 | – / – |
| `reasoning.learning.pool` Après chaque fusion de groupes disjoints, quels sont l'effectif, la moyenne et la somme des écarts quadratiques à la moyenne cumulés à partir de ces trois résumés ? | matrix | 6/0 | matrix | 5 / 0 | – / – |
| `reasoning.learning.latent` Quelle succession d'états cachés maximise le produit des poids initiaux, de transition et d'observation, en mémorisant les meilleurs prédécesseurs ? | matrix, matrix, line | 7/0, 7/0, 54/0 | seq | 4 / 1 | – / – |
| `reasoning.learning.posterior` Quelle répartition filtrée des états cachés donne chaque symbole en additionnant les contributions de tous les prédécesseurs, chaque ligne d'émission correspondant à un symbole ? | matrix, matrix, line, seq | 6/0, 6/0, 54/0, 139/0 | matrix | 6 / 0 | – / – |
| `reasoning.learning.line` Quel ensemble maximal en cardinalité de points se trouve exactement sur une droite, même verticale, en préférant la première paire canonique ? | cells | 19/0 | cells | 2 / 0 | – / – |
| `reasoning.learning.concept` Quelles conjonctions positives minimales de traits couvrent tous les exemples positifs et écartent tous les négatifs ? | sets, sets | 56/0, 56/0 | sets | 3 / 0 | – / – |
| `reasoning.learning.centers` Quel déplacement des prototypes résulte d'une étape d'affectation au plus proche puis de recentrage des groupes non vides ? | matrix, matrix | 6/0, 6/0 | matrix | 2 / 0 | – / – |
| `reasoning.learning.effects` Quels ajouts et retraits d'une action déterministe sont à la fois observés au moins une fois et compatibles avec chacune de ses sorties complètes ? | sets, sets | 56/0, 56/0 | sets | 2 / 0 | – / – |
| `reasoning.learning.association` Quelle fréquence conjointe, quelle fréquence conditionnelle et quel facteur d'association relient deux groupes de propriétés ? | sets, set, set | 57/0, 183/0, 183/0 | line | 3 / 1 | – / – |
| `reasoning.learning.shift` Quelle accumulation d'écarts positifs au-dessus du niveau de référence et de la marge tolérée reste après chaque mesure si les écarts inverses peuvent la résorber ? | line, r, r | 53/0, 71/0, 71/0 | line | 2 / 0 | – / – |
| `reasoning.learning.pairwise` Quel avantage net de préférence chaque candidat détient-il sur chacun des autres dans un panel de permutations complètes ? | rows | 32/0 | rows | 2 / 0 | – / – |
| `reasoning.learning.teaching` Quel plus petit jeu de questions désigne sans ambiguïté la méthode ciblée parmi toutes les réponses proposées ? | rows, n | 33/0, 97/0 | set | 2 / 1 | – / – |
| `reasoning.learning.suffix` Quels symboles ont déjà suivi le plus long suffixe identifiable de la demande dans la suite observée, avec quel effectif et à quelle profondeur ? | seq, seq | 139/0, 139/0 | rows | 3 / 0 | – / – |
| `reasoning.learning.margin` Quelles marges géométriques signées séparent chaque exemple classé du plan linéaire proposé passant par l'origine ? | matrix, bits, line | 7/0, 16/0, 53/0 | line | 3 / 0 | – / – |
| `reasoning.learning.kernel` Quelle sortie donne un développement sur exemples dont le noyau est le carré du produit scalaire augmenté de un ? | matrix, line, line | 7/0, 54/0, 54/0 | r | 2 / 0 | – / – |

## reasoning / navigation

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `reasoning.navigation.weighted` Quel est le coût minimal d'un trajet entre deux sites sur des liaisons à péages non négatifs ? | arcs, n, n | 1/0, 97/0, 97/0 | r | 2 / 1 | – / – |
| `reasoning.navigation.detour` Combien d'étapes supplémentaires une interdiction impose-t-elle quand le but était initialement accessible, moins un indiquant sa perte ? | edges, n, n, set | 63/0, 97/0, 97/0, 183/0 | z | 3 / 0 | – / – |
| `reasoning.navigation.mandated` Combien de déplacements au minimum faut-il pour visiter dans l'ordre tous les jalons, le passage anticipé ne validant aucun jalon futur ? | edges, n, seq | 63/0, 96/0, 139/0 | n | 3 / 0 | – / – |
| `reasoning.navigation.rendezvous` Où deux agents sans droit d'attente peuvent-ils se retrouver au même pas pour la première fois ? | edges, p | 63/0, 18/0 | set | 3 / 0 | – / – |
| `reasoning.navigation.zone` Quels sommets figurent sur au moins une route de longueur minimale entre les deux sites ? | edges, n, n | 63/0, 97/0, 97/0 | set | 2 / 0 | – / – |
| `reasoning.navigation.gate` Quel nombre minimal de sommets internes peut interdire tout passage, si les extrémités elles-mêmes restent protégées ? | edges, n, n | 63/0, 96/0, 96/0 | n | 4 / 0 | – / – |
| `reasoning.navigation.tour` Quel est le coût minimal d'une tournée revenant au point de départ après une unique visite de chaque autre site ? | matrix | 7/0 | r | 3 / 0 | – / – |
| `reasoning.navigation.walk` Quels sites sont accessibles après exactement le nombre prescrit de déplacements, retours compris ? | edges, set, n | 63/0, 182/0, 97/0 | set | 3 / 0 | – / – |
| `reasoning.navigation.turns` Combien de changements de direction au minimum demande un trajet axial sur la matière de départ, la direction initiale étant libre ? | grid, p, p | 16/0, 18/0, 18/0 | n | 4 / 0 | – / – |
| `reasoning.navigation.demolish` Combien de cases non nulles au minimum doit-on ouvrir pour relier les deux points, en comptant les extrémités si nécessaire ? | grid, p, p | 16/0, 18/0, 18/0 | n | 2 / 0 | – / – |
| `reasoning.navigation.escape` À quel premier tour peut-on rejoindre un bord libre avant l'arrivée du danger sur chaque case, moins un indiquant aucun trajet sûr ? | grid, p, grid | 16/0, 18/0, 16/0 | z | 3 / 0 | – / – |
| `reasoning.navigation.stride` Combien de positions libres peut-on atteindre avec le répertoire de sauts donné, sans exiger un passage libre entre les extrémités ? | grid, p, cells | 16/0, 18/0, 20/0 | n | 2 / 0 | – / – |
| `reasoning.navigation.safe` Depuis quels sommets toutes les trajectoires maximales sont-elles finies et évitent-elles les interdits ? | edges, set | 63/0, 182/0 | set | 2 / 0 | – / – |
| `reasoning.navigation.shelter` Quels sites rejoignent au moins un refuge avant que la menace la plus proche ne puisse atteindre leur position initiale ? | edges, set, set | 63/0, 182/0, 182/0 | set | 2 / 0 | – / – |
| `reasoning.navigation.resource` Quel complément à la réserve initiale garantit un trajet sans solde négatif en suivant les variations de ressources d'un graphe acyclique ? | arcs, n, n, n | 1/0, 96/0, 96/0, 96/0 | n | 3 / 0 | – / – |
| `reasoning.navigation.stamina` Quelle autonomie entière minimale permet le trajet avec recharge complète aux stations ? | edges, n, n, set | 63/0, 96/0, 96/0, 183/0 | n | 3 / 0 | – / – |
| `reasoning.navigation.alternating` Quelle distance minimale peut-on parcourir sans jamais reprendre deux liaisons successives de même catégorie ? | arcs, n, n | 1/0, 96/0, 96/0 | n | 3 / 1 | – / – |
| `reasoning.navigation.nearestCut` À quel premier pas une route prescrite devient-elle invalide par obstacle, sortie ou rupture de continuité axiale ? | grid, path | 16/0, 22/0 | z | 2 / 0 | – / – |
| `reasoning.navigation.loop` Quel trajet subsiste quand tout retour à un site annule la boucle parcourue depuis sa dernière visite encore présente ? | path | 21/0 | path | 2 / 0 | – / – |
| `reasoning.navigation.chain` Quel coût donne la plus courte forêt couvrante sur les liaisons disponibles pondérées par les distances euclidiennes ? | path, edges | 22/0, 63/0 | r | 2 / 0 | – / – |

## reasoning / optimize

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `reasoning.optimize.pareto` Quelles options ne sont dominées composante par composante par aucune autre, les égalités complètes conservant les deux options ? | matrix | 7/0 | set | 2 / 0 | – / – |
| `reasoning.optimize.lex` Quelles options restent à égalité après maximisation lexicographique des seuls critères demandés ? | seq, matrix | 139/0, 7/0 | set | 2 / 0 | 3882 / 3922 |
| `reasoning.optimize.maximin` Quel résultat peut-on garantir en choisissant une seule ligne avant que la colonne défavorable soit révélée ? | matrix | 7/0 | r | 2 / 0 | – / – |
| `reasoning.optimize.saddle` Quelles paires de choix sont simultanément minimales sur leur ligne et maximales dans leur colonne ? | matrix | 7/0 | cells | 2 / 0 | – / – |
| `reasoning.optimize.mixed` Avec deux décisions et deux réponses adverses, quelle probabilité du premier choix maximise le gain garanti et combien vaut-il ? | matrix | 7/0 | line | 2 / 0 | – / – |
| `reasoning.optimize.interval` Quelles tâches d'intervalles fermés non chevauchants maximisent le bénéfice cumulé, avec refus possible des gains négatifs ? | windows, seq | 14/0, 139/0 | set | 3 / 0 | – / – |
| `reasoning.optimize.facility` Quels centres ouvrir pour minimiser la somme des coûts fixes et des distances de chaque demande au centre retenu le plus proche ? | matrix, line | 7/0, 54/0 | set | 2 / 0 | – / – |
| `reasoning.optimize.segments` Quelle est l'erreur quadratique totale minimale si une série est découpée en un nombre imposé de plages constantes contiguës non vides ? | line, n | 54/0, 97/0 | r | 2 / 0 | – / – |
| `reasoning.optimize.cut` Quel est le coût minimal de fusion de tous les fragments deux par deux, chaque fusion libre coûtant leur longueur totale ? | seq | 139/0 | n | 3 / 0 | – / – |
| `reasoning.optimize.matrixOrder` Quel nombre minimal de multiplications scalaires demande une chaîne de matrices dont l'ordre des facteurs est imposé mais le parenthésage libre ? | seq | 139/0 | n | 4 / 0 | – / – |
| `reasoning.optimize.gap` Quel espacement minimal maximal peut-on garantir en ajoutant un nombre imposé de sites entre les deux bornes fixes déjà retenues ? | set, i, n | 183/0, 9/0, 96/0 | n | 3 / 0 | – / – |
| `reasoning.optimize.bridge` Quel ensemble de correspondances strictement croissantes maximise la somme des poids, donnés dans l'ordre canonique des paires ? | edges, seq | 62/0, 139/0 | edges | 2 / 0 | – / – |
| `reasoning.optimize.early` Quelles tâches non préemptibles en nombre maximal peut-on terminer avant leurs échéances individuelles avec un seul exécutant disponible dès zéro ? | seq, seq | 139/0, 139/0 | set | 2 / 0 | – / – |
| `reasoning.optimize.weightedTime` Quel ordre minimise la somme des dates d'achèvement pondérées de tâches toutes disponibles au départ, en repoussant les poids nuls à la fin ? | seq, seq | 138/0, 138/0 | seq | 4 / 0 | – / – |
| `reasoning.optimize.exactBudget` Comment répartir exactement un budget entier entre plusieurs moyens dont les gains à chaque niveau sont explicitement donnés, sans supposer de rendement décroissant ? | rows, n | 33/0, 97/0 | seq | 2 / 0 | – / – |
| `reasoning.optimize.medianDistance` Quelle position entière minimise la somme des distances absolues pondérées, en choisissant la plus petite en cas de plateau ? | seq, seq | 139/0, 139/0 | z | 2 / 0 | – / – |
| `reasoning.optimize.dominant` Pour chaque ligne, de combien une remise peut-elle compenser son plus grand surcoût face au meilleur concurrent de chaque colonne ? | matrix, line | 7/0, 53/0 | line | 2 / 0 | – / – |
| `reasoning.optimize.minimaxPath` Quelle plus faible valeur maximale rencontre-t-on sur un trajet du coin supérieur gauche au coin inférieur droit en avançant seulement à droite ou en bas ? | grid | 16/0 | z | 2 / 0 | – / – |
| `reasoning.optimize.cuts` Quelle longueur entière maximale commune permet de découper au moins le nombre demandé de pièces sans recoller les chutes ? | seq, n | 139/0, 96/0 | n | 3 / 0 | – / – |
| `reasoning.optimize.spacing` Quel nombre maximal de propriétés distinctes obtient-on en finançant une combinaison d'options dont les effets peuvent se recouvrir ? | sets, seq, n | 57/0, 139/0, 96/0 | n | 2 / 0 | – / – |

## reasoning / planning

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `reasoning.planning.strips` Quelle plus courte suite d'opérateurs à retraits et ajouts satisfait le but à partir des faits offerts ? | set, sets, sets, sets, set | 183/0, 57/0, 57/0, 57/0, 183/0 | seq | 3 / 0 | – / – |
| `reasoning.planning.regress` Quels faits positifs et négatifs initiaux imposer pour que la suite soit exécutable et que sa cible signée soit atteinte, en codant l'absence de x par moins x moins un ? | seq, sets, sets, sets, set | 139/0, 57/0, 57/0, 57/0, 182/0 | set | 4 / 1 | – / – |
| `reasoning.planning.trace` Où échoue la première étape dont les conditions ne sont plus satisfaites lors d'un rejeu déterministe ? | set, sets, sets, sets, seq | 183/0, 57/0, 57/0, 57/0, 139/0 | z | 3 / 0 | – / – |
| `reasoning.planning.threats` Quelles destructions intermédiaires menacent la dernière production antérieure d'un fait requis par une étape ? | sets, sets, sets | 57/0, 57/0, 57/0 | rows | 2 / 0 | – / – |
| `reasoning.planning.linearize` Combien d'ordres totaux respectent toutes les contraintes d'antériorité des tâches déclarées ? | edges, set | 63/0, 183/0 | n | 3 / 0 | – / – |
| `reasoning.planning.slack` De combien peut-on retarder chaque tâche par rapport à son début au plus tôt sans dépasser l'échéance commune ? | seq, edges, n | 138/0, 63/0, 97/0 | seq | 2 / 0 | – / – |
| `reasoning.planning.relax` À quelle couche optimiste une exécution parallèle ignorant tous les retraits couvre-t-elle les objectifs ? | set, sets, sets, set | 183/0, 57/0, 57/0, 183/0 | n | 3 / 0 | – / – |
| `reasoning.planning.andOr` Depuis quels états autorisés peut-on garantir de rester indéfiniment dans la zone admise en choisissant une action dont toutes les issues restent sûres ? | rows, set | 33/0, 182/0 | set | 2 / 0 | – / – |
| `reasoning.planning.policy` Quelles valeurs terminales peut-on garantir sur un horizon fini si l'adversaire choisit les transitions à ses propres états et les impasses conservent leur valeur ? | sets, seq, set, n | 57/0, 138/0, 183/0, 97/0 | seq | 3 / 0 | – / – |
| `reasoning.planning.blind` Quelle suite unique sans nouvelle observation atteint la cible pour tous les états initiaux plausibles ? | rows, set, set | 33/0, 183/0, 183/0 | seq | 4 / 0 | – / – |
| `reasoning.planning.risk` Quelles méthodes garantissent assez de masse de réussite si une valeur strictement positive dans une colonne désigne le succès dans le scénario ? | matrix, line, r | 7/0, 54/0, 71/0 | set | 2 / 0 | – / – |
| `reasoning.planning.prefix` Combien d'actions déjà communes à toutes les variantes peuvent être engagées dans le temps disponible ? | rows, seq, n | 33/0, 139/0, 96/0 | n | 3 / 0 | – / – |
| `reasoning.planning.enable` Quelles opérations encodées par conditions positives et retraits négatifs sont à la fois applicables et sans destruction d'acquis protégés ? | rows, set, set | 33/0, 182/0, 182/0 | set | 2 / 0 | – / – |
| `reasoning.planning.elide` Quels gestes peut-on retirer isolément d'une suite sans perdre la possibilité de l'exécuter ni changer son état final ? | seq, rows, n | 139/0, 33/0, 97/0 | set | 3 / 0 | – / – |
| `reasoning.planning.insertion` Quel délai supplémentaire minimal faut-il pour insérer une tâche indivisible dans un créneau après les occupations qui lui sont déjà réservées ? | windows, seq, n | 14/0, 139/0, 96/0 | n | 2 / 0 | – / – |
| `reasoning.planning.buffer` Quelles bornes de stock initial évitent déficit et dépassement du plafond à tous les bilans de fin d'étape ? | seq, seq, n | 139/0, 139/0, 97/0 | i | 2 / 1 | – / – |
| `reasoning.planning.stn` Quelles dates maximales finies découlent de bornes de décalage entre tâches indexées, relativement à la date zéro de l'ancre ? | arcs, n | 1/0, 97/0 | line | 2 / 1 | – / – |
| `reasoning.planning.reserve` Quels retraits supplémentaires minimaux par inclusion font tomber au moins un but encore réalisable dans la limite de pannes donnée ? | sets, set, n | 56/0, 183/0, 97/0 | sets | 3 / 0 | – / – |
| `reasoning.planning.team` Comment répartir des travailleurs entre tâches simultanées pour que leurs compétences se complètent dans chaque équipe, moins un indiquant un travailleur libre ? | sets, sets | 57/0, 57/0 | seq | 3 / 1 | – / – |
| `reasoning.planning.frontier` Pour chaque besoin demandé, quelles dépendances faut-il ouvrir si on exige uniquement celles qui sont communes à tous ses moyens ? | set, sets, sets | 183/0, 56/0, 56/0 | sets | 3 / 0 | – / – |

## reasoning / projection

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `reasoning.projection.difference` Quels participants ont une position prévue différente de leur position initiale sous l'hypothèse retenue ? | path, path | 22/0, 22/1 | set | 2 / 0 | – / – |
| `reasoning.projection.branch` Quels rôles distinguer entre pas inchangé par l'obstacle, arrêt à l'origine, redirection et immobilité déjà attendue à vide ? | path, path, path | 22/1, 22/1, 22/0 | seq | 3 / 0 | – / – |
| `reasoning.projection.counterfactual` Quel participant gagne ou perd sa cible propre sous l'effet du blocage relativement au déplacement libre ? | path, path, path | 22/1, 22/1, 22/0 | seq | 2 / 0 | – / – |
| `reasoning.projection.prefix` Après combien de lectures chaque hypothèse devient-elle seule dans sa classe observable, si tous les symboles invisibles partagent la même apparence et si moins un indique une ambiguïté persistante ? | rows, set | 33/0, 183/0 | seq | 3 / 0 | – / – |
| `reasoning.projection.sets` Quelles issues à chaque horizon restent possibles pour les seuls scénarios encore compatibles avec au moins un groupe d'hypothèses ? | sets, rows | 56/0, 33/0 | sets | 2 / 0 | – / – |
| `reasoning.projection.uncertain` Comment évolue la frontière des états possibles sous la répétition d'un même geste à effets multivoques explicitement énumérés ? | rows, n, n, set | 33/0, 97/0, 97/0, 183/0 | sets | 2 / 0 | – / – |
| `reasoning.projection.mass` Quelle distribution reste après propagation répétée d'une loi d'état par un réseau probabiliste stationnaire aux impasses absorbantes ? | arcs, line, n | 1/0, 53/0, 97/0 | line | 2 / 0 | – / – |
| `reasoning.projection.hit` Quelle masse de première visite de la cible est prévue à chaque date, sans recompter les retours ? | arcs, line, set, n | 1/0, 53/0, 183/0, 97/0 | line | 2 / 0 | – / – |
| `reasoning.projection.interval` Quelles bornes successives couvre la somme cumulative de variations indépendantes données par intervalles entiers ? | i, windows | 9/0, 13/0 | windows | 2 / 0 | – / – |
| `reasoning.projection.envelope` Quelle enveloppe inférieure et supérieure de valeurs est atteinte à chaque instant par les scénarios complets ? | matrix | 6/0 | matrix | 2 / 0 | – / – |
| `reasoning.projection.prefixRisk` Quelle probabilité de premier échec porte chaque étape si une sortie sûre peut d'abord soustraire les survivants au risque conditionnel de cette étape ? | line, line | 53/0, 53/0 | line | 4 / 0 | – / – |
| `reasoning.projection.correlation` La suite cible est-elle compatible avec au moins un scénario complet, en conservant les corrélations entre positions ? | rows, seq | 33/0, 139/0 | b | 2 / 0 | – / – |
| `reasoning.projection.order` Quelles suites peuvent se prolonger sans geste après leur fin jusqu'à l'horizon commun en ne stationnant que sur les états autorisés par leur propre hypothèse ? | rows, sets | 33/0, 57/0 | set | 2 / 0 | – / – |
| `reasoning.projection.defer` Quelles conditions seront déjà réalisées et encore valides quand le plan les consommera, une date de retrait négative indiquant aucune fin prévue ? | seq, seq, seq | 139/0, 139/0, 139/0 | bits | 2 / 0 | – / – |
| `reasoning.projection.regime` À quelle date chaque futur entre-t-il pour la dernière fois dans un état acceptable sans le quitter avant la fin observée ? | rows, set | 33/0, 183/0 | seq | 2 / 0 | – / – |
| `reasoning.projection.actionTree` Quelles paires exigent des gestes distincts avant qu'une observation passée ait permis de les départager ? | rows, rows | 33/0, 33/0 | edges | 2 / 0 | – / – |
| `reasoning.projection.inertia` Comment évolue une position si chaque impulsion modifie la vitesse avant le mouvement sans la remettre à zéro ? | p, p, path | 18/0, 18/1, 21/0 | path | 2 / 0 | – / – |
| `reasoning.projection.reversal` Combien de positions antérieures à la position finale le retour effectif retrace-t-il exactement avant le premier écart ? | path, path | 22/0, 22/0 | n | 2 / 0 | – / – |
| `reasoning.projection.linear` Quel état final résulte de l'application répétée d'une dynamique linéaire avec impulsion additive à chaque pas ? | line, matrix, matrix | 53/0, 7/0, 7/0 | line | 2 / 0 | – / – |
| `reasoning.projection.bifurcation` Entre quels indices extrêmes deux historiques de même durée diffèrent-ils avant une éventuelle reconvergence ? | seq, seq | 139/0, 139/0 | i | 2 / 0 | – / – |

## reasoning / reflection

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `reasoning.reflection.replay` Quelles étapes d'une démonstration citent une règle absente ou dont un antécédent manque, sans accorder les conséquences des étapes invalides ? | rows, set, seq | 33/0, 182/0, 139/0 | set | 3 / 0 | – / – |
| `reasoning.reflection.strata` À quelle strate minimale peut-on examiner chaque proposition si le recours à une absence exige d'attendre la stabilisation d'une strate antérieure ? | edges, edges | 62/0, 62/0 | edges | 2 / 1 | – / – |
| `reasoning.reflection.descent` Quels appels ne diminuent pas strictement un rang lexicographique proposé sur des entiers naturels ? | edges, rows | 62/0, 33/0 | edges | 2 / 0 | – / – |
| `reasoning.reflection.attack` Quels arguments sont acceptés, rejetés ou encore indécis dans le plus petit étiquetage où tous les attaquants doivent être rejetés pour accepter leur cible ? | set, edges | 183/0, 63/0 | sets | 3 / 0 | – / – |
| `reasoning.reflection.access` Dans quels états la proposition est-elle connue à travers une suite ordonnée d'observateurs disposant chacun d'une partition des états ? | rows, set, seq | 33/0, 182/0, 139/0 | set | 5 / 0 | – / – |
| `reasoning.reflection.alias` Pour quelles clés une réponse mémorisée serait-elle incohérente entre deux contextes tout en étant stable dans chacun d'eux ? | seq, seq, seq | 139/0, 139/0, 139/0 | sets | 2 / 0 | – / – |
| `reasoning.reflection.nested` Combien de places temporaires faut-il au minimum par expression sans partage, si chaque argument désigne une feuille par zéro ou une expression antérieure par son rang à partir de un ? | rows | 33/0 | seq | 4 / 1 | – / – |
| `reasoning.reflection.shadow` À quelle déclaration remonte chaque référence si les redéfinitions de même nom entrent en vigueur à leur date et que la dernière prime à date égale ? | path, path | 22/0, 22/0 | seq | 2 / 0 | – / – |
| `reasoning.reflection.consensus` Quelles preuves peuvent être jointes deux à deux sans supposer deux prémisses déclarées incompatibles, même à l'intérieur d'une preuve ? | sets, edges | 57/0, 62/0 | edges | 3 / 0 | – / – |
| `reasoning.reflection.independence` Quel plus grand ensemble de justifications peut-on retenir sans réutiliser une seule de leurs prémisses élémentaires ? | sets | 57/0 | set | 3 / 0 | – / – |
| `reasoning.reflection.frontier` Quelles demandes ouvertes réinterrogent la question d'un ancêtre ouvert sur leur chemin de preuve si chaque lien va du parent à son enfant ? | seq, set, edges | 139/0, 182/0, 63/0 | set | 3 / 0 | – / – |
| `reasoning.reflection.laws` Quelles paires d'applications empêchent une opération de passer au quotient parce que des arguments équivalents ont donné des images non équivalentes ? | rows, seq, seq | 33/0, 139/0, 139/0 | edges | 5 / 0 | – / – |
| `reasoning.reflection.cheat` Quelles confrontations méthode–test invoquent comme preuve une conclusion qui descend du résultat même qu'elles prétendent prédire ? | sets, sets, sets | 57/0, 57/0, 57/0 | edges | 2 / 0 | – / – |
| `reasoning.reflection.fold` Quelles paires de preuves économiseraient du calcul en partageant les étapes communes malgré un coût de communication payé une fois ? | sets, seq, n | 57/0, 139/0, 97/0 | edges | 2 / 0 | – / – |
| `reasoning.reflection.normalization` Quels embranchements immédiats d'une réécriture ne peuvent jamais rejoindre un même état par la suite ? | edges | 63/0 | rows | 2 / 0 | – / – |
| `reasoning.reflection.argument` Quelles paires de méthodes prétendent la même conclusion mais se distinguent sur les faits car seule l'une a prédit toutes les observations ? | seq, rows, seq | 139/0, 33/0, 139/0 | edges | 6 / 0 | – / – |
| `reasoning.reflection.vacuous` Comment répartir les essais d'une implication entre confirmations non vacues, contre-exemples, antécédent absent et essai inobservable ? | bits, bits, bits | 16/0, 16/0, 16/0 | sets | 2 / 0 | – / – |
| `reasoning.reflection.sound` Pour chaque problème du domaine examiné, une méthode à réponses multiples produit-elle seulement des solutions valides et toutes les solutions valides, deux garanties à vérifier indépendamment ? | sets, sets | 57/0, 57/0 | bits | 4 / 0 | – / – |
| `reasoning.reflection.redundant` Quelle méthode en domine une autre si elle fournit au moins ses garanties en exigeant au plus ses prémisses, avec une inclusion stricte ? | sets, sets | 57/0, 57/0 | edges | 3 / 0 | – / – |
| `reasoning.reflection.choke` Quelles décisions perdraient toutes leurs justifications si les prémisses indiquées devenaient indisponibles ensemble ? | sets, seq, set | 57/0, 139/0, 182/0 | set | 2 / 0 | – / – |

## reasoning / revision

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `reasoning.revision.grounded` Quelles conclusions perdent tout appui après retrait de faits de base, sans que des justifications circulaires les maintiennent ? | set, rows, set | 182/0, 33/0, 182/0 | set | 2 / 0 | – / – |
| `reasoning.revision.responsible` Quelles règles individuelles sont irremplaçables pour établir cette conclusion avec les faits actuellement consentis ? | rows, set, z | 33/0, 182/0, 59/0 | set | 3 / 0 | – / – |
| `reasoning.revision.repair` Quel retrait de coût minimal rétablit la cohérence de tous les faits signés sans toucher aux dossiers protégés ? | sets, seq, set | 57/0, 139/0, 182/0 | set | 5 / 0 | – / – |
| `reasoning.revision.last` Quels littéraux datés restent admis par mise à jour la plus récente si des rapports opposés de même date restent tous deux visibles ? | seq, seq | 139/0, 139/0 | set | 2 / 0 | – / – |
| `reasoning.revision.retain` Quels mondes candidats minimisent le nombre de désaccords avec l'observation lorsque les propriétés observées sont signées et le monde fermé ? | sets, set | 56/0, 183/0 | sets | 2 / 0 | – / – |
| `reasoning.revision.specific` Quelles conclusions restent concurrentes si les règles applicables plus spécifiques écartent seulement leurs généralisations strictes ? | sets, bits, set | 57/0, 15/0, 183/0 | bits | 3 / 0 | – / – |
| `reasoning.revision.counter` Pour quels auteurs la somme des erreurs signées est-elle non nulle, et de combien décalent-ils leurs prévisions au total ? | seq, seq, seq | 139/0, 139/0, 139/0 | rows | 2 / 0 | – / – |
| `reasoning.revision.separate` Quels traits de l'exception sont absents de tout exemple positif, donc de possibles inhibiteurs simples ? | sets, set | 57/0, 182/0 | set | 2 / 0 | – / – |
| `reasoning.revision.demote` Comment classer les prétendants en intégrant les précédences défendables tout en gardant l'ordre antérieur des choix libres ? | seq, edges | 138/0, 63/0 | seq | 2 / 1 | – / – |
| `reasoning.revision.suspect` Quels composants expliqueraient exactement toutes les anomalies si un seul était en panne et que seuls les composants atteints transmettaient l'anomalie ? | sets, set | 57/0, 182/0 | set | 2 / 0 | – / – |
| `reasoning.revision.reopen` Quelles obligations ne disposent plus d'aucune voie de preuve dont les prémisses restent toutes disponibles, chaque ligne portant d'abord la conclusion puis ses prémisses ? | set, rows, set | 182/0, 33/0, 182/0 | set | 2 / 0 | – / – |
| `reasoning.revision.dropHypothesis` Quelles interprétations complètes restent possibles si une objection exclut toute interprétation qui contient conjointement toutes ses prémisses, en conservant les plus informatives par inclusion ? | sets, sets | 56/0, 56/0 | sets | 3 / 0 | – / – |
| `reasoning.revision.disprove` Quel premier indice jugé invalide chaque prédiction, avec priorité aux observations disponibles dans l'ordre chronologique ? | rows, seq, set | 33/0, 138/0, 183/0 | seq | 2 / 0 | 411 / 411 |
| `reasoning.revision.protect` Jusqu'où un retrait se propage-t-il dans des dépendances obligatoires si certaines conclusions disposent d'une preuve extérieure ? | edges, set, set | 63/0, 182/0, 182/0 | set | 2 / 0 | – / – |
| `reasoning.revision.recency` Quelle proportion de confirmations pondérée reste-t-il lorsque chaque témoignage plus ancien vaut une fraction du suivant ? | bits, r | 16/0, 70/0 | r | 3 / 0 | – / – |
| `reasoning.revision.interval` Quelles plages d'entiers restent possibles après retrait de tous les intervalles réfutés, même s'ils se recouvrent ? | i, windows | 9/0, 13/0 | windows | 2 / 0 | – / – |
| `reasoning.revision.contest` Quelle masse de soutien positive moins négative reçoit chaque proposition signée si un même témoin peut être indécis ? | line, sets | 53/0, 57/0 | line | 2 / 0 | – / – |
| `reasoning.revision.scope` Pour chaque conclusion, quelles valeurs effectivement lues diffèrent entre deux états ou sont devenues illisibles depuis l'état initial ? | sets, seq, seq | 56/0, 139/0, 139/0 | sets | 3 / 0 | – / – |
| `reasoning.revision.selective` Quels raisonnements non négatifs peuvent être réemployés dans leur contexte si la dernière épreuve de ce couple les confirme ? | seq, bits, seq | 139/0, 16/0, 139/0 | edges | 2 / 0 | – / – |
| `reasoning.revision.partial` Quelle partie initiale de la suite conserve-t-on en remplaçant une étape invalidée seulement si elle a un substitut admissible et unique ? | seq, set, edges | 138/0, 183/0, 63/0 | seq | 2 / 0 | – / – |

## mobilization / attention

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `mobilization.attention.react` À quelles occasions relancer une méthode sur un front montant après une période réfractaire ? | bits, n | 16/0, 97/0 | set | 2 / 0 | – / – |
| `mobilization.attention.latch` Quand maintenir une enquête ouverte sans osciller entre deux décisions proches ? | line, i | 54/0, 9/0 | bits | 2 / 0 | – / – |
| `mobilization.attention.surprise` Quand les surprises successives franchissent-elles le seuil cumulé de vraisemblance ? | line, r | 54/0, 71/0 | z | 2 / 0 | – / – |
| `mobilization.attention.drift` À quel instant ouvrir une révision pour dérive persistante des résidus ? | line, r, r | 54/0, 71/0, 71/0 | z | 2 / 0 | – / – |
| `mobilization.attention.quorum` Quand dispose-t-on d'assez de sources admissibles distinctes pour ouvrir l'enquête ? | seq, set, n | 139/0, 183/0, 97/0 | z | 2 / 0 | – / – |
| `mobilization.attention.cycle` Quelle plus courte boucle terminale de demandes se répète exactement deux fois de suite ou davantage ? | seq | 139/0 | n | 2 / 0 | – / – |
| `mobilization.attention.budget` Quel gain total peut-on retenir avec des analyses indivisibles utilisables une fois ? | seq, seq, n | 139/0, 139/0, 97/0 | z | 2 / 0 | – / – |
| `mobilization.attention.fairness` Comment partager des unités de calcul par tours égaux en rendant les unités inutilisées ? | seq, n | 138/0, 97/0 | seq | 2 / 0 | – / – |
| `mobilization.attention.credit` Quelle file accuse le plus grand retard sur sa part pondérée après la prochaine attribution ? | seq, seq | 139/0, 139/0 | z | 2 / 0 | – / – |
| `mobilization.attention.rotation` Quelle demande en attente vient après la dernière servie dans un cycle ? | bits, z | 16/0, 58/0 | z | 3 / 0 | – / – |
| `mobilization.attention.bottleneck` Quelles obligations ont un seul moyen disponible, y compris si d'autres sont déjà insolubles ? | sets, set | 57/0, 182/0 | set | 2 / 0 | – / – |
| `mobilization.attention.novelty` Quelle sonde couvre la plus grande proportion de signes encore inédits parmi ses effets possibles ? | sets, set | 57/0, 183/0 | z | 2 / 0 | – / – |
| `mobilization.attention.sparse` Quel noyau ordonné de demandes représente la masse minimale de priorité visée ? | line, r | 54/0, 71/0 | set | 2 / 0 | – / – |
| `mobilization.attention.age` Dans quel ordre examiner les demandes si leur priorité croît avec un taux de vieillissement propre ? | line, seq, line | 54/0, 138/0, 54/0 | seq | 2 / 0 | – / – |
| `mobilization.attention.fatigue` Quelle surcharge introduisent les changements de méthode sans facturer les répétitions ? | seq, line | 139/0, 54/0 | r | 2 / 0 | – / – |
| `mobilization.attention.coverage` Quel capteur additionnel apporte le plus de propriétés demandées encore invisibles ? | sets, set, set | 57/0, 183/0, 183/0 | z | 2 / 0 | – / – |
| `mobilization.attention.preempt` L'attente menace-t-elle une urgence encore tenable malgré le coût d'interruption ? | n, n, n, n | 97/0, 97/0, 97/0, 97/0 | b | 3 / 0 | – / – |
| `mobilization.attention.concentration` Combien de voies de recherche équivalentes subsistent après concentration de l'effort ? | line | 54/0 | r | 2 / 1 | – / – |
| `mobilization.attention.stale` Quelles demandes doivent être revues car au moins une de leurs prémisses a changé ? | sets, set | 57/0, 182/0 | set | 2 / 0 | – / – |
| `mobilization.attention.congestion` Quel est le plus grand retard accumulé par des capacités de calcul non stockables ? | seq, seq | 139/0, 139/0 | n | 2 / 0 | – / – |

## mobilization / continuity

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `mobilization.continuity.temporal` Une obligation encore pertinente doit-elle être maintenue, satisfaite maintenant, différée ou laissée indécise faute de connaissance ? | n, n, b, b, b | 97/0, 97/0, 21/0, 21/0, 21/0 | z | 5 / 0 | – / – |
| `mobilization.continuity.hold` Pour chaque occupant, faut-il le conserver, le dégager, ignorer son effet ou arbitrer un conflit entre les participants concernés dont le but reste ouvert ? | seq, bits, sets | 138/1, 16/0, 57/0 | seq | 5 / 0 | – / – |
| `mobilization.continuity.pivot` À quelles étapes défaillantes la solution de repli reste-t-elle encore réalisable avec le délai disponible sans changer les étapes qui réussissent ? | bits, bits, seq, n | 16/0, 16/0, 139/0, 97/0 | set | 2 / 0 | – / – |
| `mobilization.continuity.restart` Quel est le départ le plus tardif d'un suffixe exécutable depuis l'état actuel, si les produits s'ajoutent et que les buts finaux doivent tous être préservés ? | sets, sets, set, set | 57/0, 57/0, 183/0, 183/0 | n | 4 / 0 | – / – |
| `mobilization.continuity.continue` À quelles dates la vérification d'un contrôle prévu suit-elle effectivement une transition depuis un contrôle différent ? | seq, seq, bits | 139/0, 139/0, 16/0 | set | 2 / 0 | – / – |
| `mobilization.continuity.patience` Quand un plan doit-il être réexaminé pour contradiction explicite ou série trop longue d'étapes sans progrès confirmé ? | bits, bits, n | 16/0, 16/0, 97/0 | z | 3 / 0 | – / – |
| `mobilization.continuity.silence` À quels intervalles d'un tour correspond une seconde tentative du même raisonnement après un démenti sans changement visible ? | bits, bits, bits | 16/0, 16/0, 16/0 | windows | 2 / 0 | – / – |
| `mobilization.continuity.branch` Quelles branches de rechange partagent exactement les commandes déjà engagées et offrent encore au moins une étape à venir ? | rows, seq, n | 33/0, 139/1, 97/0 | set | 2 / 0 | – / – |
| `mobilization.continuity.detour` À quelles dates après un geste de restitution la commande suivante rejoint-elle une position de la suite sauvegardée ? | seq, seq, set | 139/0, 139/0, 183/0 | edges | 2 / 0 | – / – |
| `mobilization.continuity.progress` Quels blocs successifs d'une même méthode aboutissent à une distance au but strictement plus faible qu'à leur entrée, détours intermédiaires compris ? | z, seq, seq | 59/0, 139/0, 139/0 | windows | 2 / 0 | – / – |
| `mobilization.continuity.aging` Quels acquis non requis peuvent être oubliés parce que leurs derniers usages sont passés et qu'ils existaient déjà lors de cet usage ? | seq, seq, bits, n | 139/0, 139/0, 16/0, 97/0 | set | 2 / 0 | – / – |
| `mobilization.continuity.commit` Quelle première commande irréversible de la suite ferme au moins une alternative encore compatible jusque-là ? | seq, rows, set | 139/0, 33/0, 183/0 | z | 2 / 0 | – / – |
| `mobilization.continuity.hysteresis` Quand le choix bascule-t-il entre deux méthodes si le gain de changement doit dépasser strictement son coût, avec mémoire de la méthode en cours ? | line, line, r | 54/0, 54/0, 71/0 | set | 2 / 0 | – / – |
| `mobilization.continuity.ownership` Quels transferts distincts d'une compétence initiatrice vers une autre correspondent à au moins une continuation réussie et à aucun transfert en échec ? | seq, seq, bits | 139/0, 139/0, 16/0 | edges | 2 / 0 | – / – |
| `mobilization.continuity.economy` À quel premier instant les gains de remplacement attendus sur l'horizon restant couvrent-ils les travaux perdus et le coût de reprise ? | n, n, seq, n | 97/0, 97/0, 139/0, 97/0 | z | 3 / 0 | – / – |
| `mobilization.continuity.suspend` À quelles dates une réfutation maintient-elle la suspension tant que les témoins n'ont pas changé ou que le raisonnement concurrent continue à progresser ? | bits, bits, bits | 15/0, 15/0, 15/0 | bits | 3 / 0 | – / – |
| `mobilization.continuity.locks` Quelles étapes gardent tous leurs moyens en tenant compte de chaînes de remplacement orientées menant à un moyen non bloqué ? | sets, set, edges | 57/0, 183/0, 63/0 | bits | 2 / 0 | – / – |
| `mobilization.continuity.merge` Quelle suite résulte de l'insertion d'un sous-plan juste avant la première commande qui exige son achèvement ? | seq, seq, set | 138/0, 138/0, 183/0 | seq | 2 / 0 | – / – |
| `mobilization.continuity.obligations` Quelles obligations demandées précédemment sont redevenues nécessaires après révocation de leur dernier acquis ? | sets, sets, sets | 56/0, 56/0, 56/0 | sets | 2 / 0 | – / – |
| `mobilization.continuity.branchCost` Pour chaque branche, quelle dépense du préfixe déjà réalisé deviendrait irrécupérable après la première divergence ? | seq, seq, rows | 138/1, 138/0, 33/0 | seq | 2 / 0 | – / – |

## mobilization / deadlines

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `mobilization.deadlines.laxity` Quelles demandes encore finissables ont la plus faible marge à partir de l'instant indiqué ? | seq, seq, n | 139/0, 139/0, 97/0 | set | 3 / 0 | – / – |
| `mobilization.deadlines.pipeline` À quelle date au plus tard faut-il lancer chaque étape d'une suite ordonnée pour respecter toutes les échéances intermédiaires sans chevauchement ? | seq, seq | 138/0, 138/0 | seq | 2 / 0 | – / – |
| `mobilization.deadlines.release` Quand peut commencer au plus tôt une enquête indivisible après une date de libération, sans chevaucher aucun intervalle d'indisponibilité inclusif ? | windows, n, n | 14/0, 97/0, 97/0 | z | 2 / 0 | – / – |
| `mobilization.deadlines.intersection` Quel nombre minimal de dates suffit pour répondre à toutes les demandes groupables et quelles dates choisir par fin de fenêtre croissante ? | windows | 14/0 | seq | 2 / 0 | – / – |
| `mobilization.deadlines.deadline` Quel retard maximal minimal est obtenu si toutes les demandes doivent être traitées sans interruption dès la date zéro ? | seq, seq | 139/0, 139/0 | z | 3 / 0 | – / – |
| `mobilization.deadlines.poll` Quelles modifications d'un état fugitif n'auront aucune lecture dans leur fenêtre de visibilité avant le prochain changement ? | seq, bits, n | 139/0, 16/0, 97/0 | set | 3 / 0 | – / – |
| `mobilization.deadlines.batch` Quelle première date offre le plus grand lot admissible de demandes simultanément prêtes et non expirées dans la capacité donnée, en servant les plus proches de l'échéance ? | seq, seq, n | 139/0, 139/0, 97/0 | set | 2 / 0 | – / – |
| `mobilization.deadlines.edf` Quelle est la première échéance de fin exclusive manquée si le traitement préemptible donne chaque tour au dossier dû le plus tôt ? | seq, seq, seq | 139/0, 139/0, 139/0 | z | 2 / 0 | – / – |
| `mobilization.deadlines.call` Quelle consultation est la dernière à procurer un gain net cumulé strictement positif avant l'échéance si son préfixe doit également être payé ? | seq, seq, n | 139/0, 139/0, 97/0 | z | 2 / 0 | – / – |
| `mobilization.deadlines.stagger` Quelle plage de dates reste à chaque mesure en tenant compte d'un écart minimal à toutes les mesures qui la précèdent et la suivent dans l'ordre imposé ? | windows, n | 13/0, 97/0 | windows | 2 / 1 | – / – |
| `mobilization.deadlines.quota` Combien d'exécutants en parallèle sont nécessaires pour achever toutes les tâches unitaires disponibles dès zéro avant leur échéance respective ? | seq | 139/0 | n | 3 / 0 | – / – |
| `mobilization.deadlines.harmonic` Quelle fraction de temps est absorbée en moyenne par les consultations périodiques avec un coût d'initialisation à chaque appel ? | seq, seq, n | 139/0, 139/0, 97/0 | r | 3 / 0 | – / – |
| `mobilization.deadlines.shelf` Quels résultats encore valides maintenant auront expiré lorsque la méthode qui en dépend se terminera ? | seq, seq, seq | 139/0, 139/0, 139/0 | set | 3 / 0 | – / – |
| `mobilization.deadlines.interrupt` Quel nouveau travail en ordre de libération interrompt un travail antérieur encore inachevé et strictement moins prioritaire ? | seq, seq, seq | 139/0, 139/0, 139/0 | edges | 7 / 0 | – / – |
| `mobilization.deadlines.window` À quelle date de première opportunité commence la fenêtre entière de valeur cumulée maximale lorsqu'une enquête reste ouverte un nombre fixé de tours ? | seq, seq, n | 139/0, 139/0, 97/0 | z | 2 / 0 | – / – |
| `mobilization.deadlines.expire` Combien de retard cumulé se transmet de dossier en dossier dans un ordre imposé lorsque les tâches terminées ne consomment plus d'effort ? | seq, seq, bits | 138/0, 138/0, 16/0 | seq | 2 / 0 | – / – |
| `mobilization.deadlines.maximum` Quand se termine une suite de calculs suspendus puis exactement repris pendant les intervalles fermés d'indisponibilité ? | seq, windows | 139/0, 14/0 | n | 3 / 0 | – / – |
| `mobilization.deadlines.horizon` Jusqu'à quelle date entière une consultation à valeur décroissante reste-t-elle strictement rentable, moins un pour jamais et moins deux pour toujours ? | seq, seq, n | 138/0, 138/0, 97/0 | seq | 3 / 0 | – / – |
| `mobilization.deadlines.catchUp` Combien de rendez-vous périodiques ont été manqués depuis le dernier appel, une période nulle désignant une tâche sans répétition ? | seq, seq, n | 138/0, 138/0, 97/0 | seq | 3 / 0 | – / – |
| `mobilization.deadlines.releaseOrder` Dans quel ordre s'exécutent les consultations non interruptibles si l'on choisit la plus courte parmi celles déjà libérées ? | seq, seq | 138/0, 138/0 | seq | 2 / 0 | – / – |

## mobilization / economy

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `mobilization.economy.breakEven` Pour quelles probabilités du succès la méthode indiquée maximise-t-elle le gain net entre toutes ses rivales, chaque ligne donnant le gain en cas d'échec puis de succès ? | matrix, n | 7/0, 97/0 | line | 3 / 0 | – / – |
| `mobilization.economy.ratio` Quel bénéfice maximal procurent des analyses fractionnables proportionnellement au temps qu'on leur consacre ? | line, line, r | 54/0, 54/0, 70/0 | r | 2 / 0 | – / – |
| `mobilization.economy.stop` Quelle dépense moyenne entraîne une recherche qui cesse au premier succès, chaque probabilité étant conditionnelle à la poursuite ? | line, line | 54/0, 54/0 | r | 2 / 0 | – / – |
| `mobilization.economy.shared` Quelle économie produit le partage des calculs identiques effectués au plus une fois entre demandes ? | sets, line | 57/0, 54/0 | r | 2 / 0 | – / – |
| `mobilization.economy.pair` Quelle paire de consultations offre le meilleur gain conjoint net strictement positif après facturation séparée de chaque méthode ? | matrix, seq | 7/0, 139/0 | p | 2 / 0 | – / – |
| `mobilization.economy.coupon` Combien coûte une suite de tâches représentées par leurs prix entiers si une remise sur les prix éligibles est utilisable seulement après un délai de recharge ? | seq, set, n | 139/0, 183/0, 96/0 | n | 4 / 0 | – / – |
| `mobilization.economy.regret` Dans le pire scénario, que perd-on avec cette méthode par rapport au meilleur choix connu après coup pour ce scénario ? | matrix, n | 7/0, 97/0 | r | 2 / 0 | – / – |
| `mobilization.economy.insurance` Quelle réserve minimale couvre toutes les pertes sauf la masse de scénarios que l'on accepte explicitement de ne pas couvrir ? | seq, seq, n | 139/0, 139/0, 97/0 | z | 2 / 0 | – / – |
| `mobilization.economy.reserve` Quel gain net moyen reste-t-il si l'on répète le même essai indépendant jusqu'à sa première réussite ou épuisement du quota ? | r, r, r, n | 70/0, 70/0, 70/0, 97/0 | r | 3 / 0 | – / – |
| `mobilization.economy.rent` À partir de quel tour le loyer cumulé a-t-il rejoint au moins une fois le prix de préparation définitive disponible ce jour-là ? | line, line | 54/0, 54/0 | z | 2 / 0 | – / – |
| `mobilization.economy.discount` Quelle valeur totale garde un ensemble de gains retardés si l'occasion de les exploiter peut disparaître à chaque tour ? | line, seq, r | 54/0, 139/0, 70/0 | r | 2 / 0 | – / – |
| `mobilization.economy.memory` Combien d'adresses faut-il avec une allocation contiguë au premier espace suffisant, sans déplacement des résultats encore vivants ? | seq, windows | 139/0, 14/0 | n | 3 / 0 | – / – |
| `mobilization.economy.lru` Combien de recalculs évite-t-on avec l'ordre de demandes entièrement connu et l'éviction de la plus lointaine réutilisation, par rapport à l'éviction de la référence la plus ancienne en usage ? | seq, n | 139/0, 96/0 | n | 3 / 0 | – / – |
| `mobilization.economy.charge` Quels rendements supplémentaires par unité investie observe-t-on entre deux points d'un effort cumulé croissant ? | line, line | 53/0, 53/0 | line | 2 / 0 | – / – |
| `mobilization.economy.costly` À quelle première date chaque analyse préalable peut-elle avoir été répétée selon son quota séquentiel si des analyses indépendantes tournent en parallèle ? | seq, seq, edges | 139/0, 139/0, 63/0 | n | 2 / 0 | – / – |
| `mobilization.economy.admission` Quelles demandes respectent chaque plafond séparément, sans compensation entre ressources ? | rows, seq | 33/0, 139/0 | set | 2 / 0 | – / – |
| `mobilization.economy.build` Quelle économie résulte d'un index reconstruit seulement à la première lecture suivant des modifications, si les changements précèdent les lectures du tour ? | seq, bits, n, n, n | 139/0, 16/0, 97/0, 97/0, 97/0 | z | 3 / 0 | – / – |
| `mobilization.economy.reuse` Quels résultats valent un entretien si l'on pondère la réutilisation par la probabilité de rester valides ? | line, line, line | 54/0, 54/0, 54/0 | set | 3 / 0 | – / – |
| `mobilization.economy.diversify` Quel risque quadratique porte la répartition des efforts si les erreurs coûtent ensemble selon une matrice symétrique de seconds moments ? | matrix, line | 7/0, 54/0 | r | 2 / 0 | – / – |
| `mobilization.economy.stopRule` À quel arrêt sans reprise le cumul des gains nets est-il maximal, avec préférence au plus tôt, y compris avant tout calcul ? | seq, n | 139/0, 96/0 | n | 3 / 0 | – / – |

## mobilization / inquiry

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `mobilization.inquiry.contact` Quels participants permettent de prévoir et de vérifier un effet différent de la trajectoire libre sans qu'il soit nécessaire de proposer un geste ? | seq, b, b | 139/1, 21/0, 21/0 | set | 3 / 0 | – / – |
| `mobilization.inquiry.offer` La mesure discriminante relève-t-elle d'un suivi passif déjà engagé, d'une proposition encore permise et finançable, d'un blocage ou d'une absence de contraste ? | set, b, b, b | 183/1, 21/0, 21/0, 21/0 | z | 4 / 0 | – / – |
| `mobilization.inquiry.novel` Combien de lectures demandées inédites propres à une seule des sondes peuvent être acquises par chacune ? | sets, set, set | 57/0, 183/0, 183/0 | seq | 2 / 0 | – / – |
| `mobilization.inquiry.decide` Quelle proportion pondérée des paires effectivement séparées par la sonde aurait des choix distincts si l'on tirait deux scénarios indépendamment ? | seq, seq, line | 139/0, 139/0, 54/0 | r | 3 / 1 | – / – |
| `mobilization.inquiry.sequential` Combien de sondes successives d'un ordre donné suffisent à distinguer toutes les paires encore décisives, moins un si l'ordre ne suffit jamais ? | rows, edges | 33/0, 63/1 | z | 3 / 0 | – / – |
| `mobilization.inquiry.entropy` Combien de bits d'incertitude chaque sonde déterministe retire-t-elle en moyenne avec le poids courant des hypothèses ? | rows, line | 33/0, 53/0 | line | 2 / 0 | – / – |
| `mobilization.inquiry.worst` Dans la pire réponse à chaque question, combien d'hypothèses resteront encore indiscernables parmi les candidates ? | rows, set | 33/0, 183/0 | seq | 2 / 0 | 7 / 7 |
| `mobilization.inquiry.tester` Quelles sondes activables retrouvent toutes les propriétés protégées avec le geste de reprise prévu pour chacune ? | set, sets, sets, sets, set | 182/0, 57/0, 57/0, 57/0, 182/0 | set | 3 / 0 | – / – |
| `mobilization.inquiry.refinement` Toute distinction du second capteur est-elle conservée par le premier, indépendamment du nom de leurs résultats ? | seq, seq | 139/0, 139/0 | b | 2 / 0 | – / – |
| `mobilization.inquiry.decisionTree` Combien de questions adaptatives au minimum faut-il dans le pire cas pour fixer le choix sans nécessairement identifier tout le scénario ? | rows, seq | 33/0, 139/0 | n | 2 / 1 | – / – |
| `mobilization.inquiry.testReuse` Quelle première commande d'une suite publique déjà prévue informe chaque enquête avant sa date limite incluse ? | sets, seq, seq | 57/0, 138/0, 138/0 | seq | 2 / 0 | – / – |
| `mobilization.inquiry.rollback` Dans quel ordre essayer les méthodes si l'on doit payer une annulation seulement en cas d'échec, avec gain nul en cas de restauration ? | line, line, r | 54/0, 54/0, 71/0 | seq | 2 / 0 | – / – |
| `mobilization.inquiry.pairwise` Quelles paires de grandeurs apparaissent ensemble dans une lecture possible alors qu'aucune des deux n'a été mesurée ? | sets, set | 57/0, 183/0 | edges | 2 / 0 | – / – |
| `mobilization.inquiry.latency` Combien d'essais séquentiels de chaque type peuvent encore informer au moins une action ultérieure si chaque résultat arrive après un délai propre ? | seq, seq, n | 138/0, 138/0, 97/0 | seq | 3 / 0 | – / – |
| `mobilization.inquiry.ambiguity` Après une lecture effectivement obtenue, quels choix distincts les modèles qui l'admettent encore proposent-ils ? | sets, z, seq | 57/0, 59/0, 139/0 | set | 2 / 0 | – / – |
| `mobilization.inquiry.abstain` Quel verdict prudent donner lorsque la borne basse du bénéfice dépasse la pire perte, ou que sa borne haute ne couvre même pas la perte minimale et le prix ? | i, i, n | 9/0, 9/0, 97/0 | z | 3 / 0 | – / – |
| `mobilization.inquiry.contradict` Quels prédicteurs ont émis une prévision incompatible avec la mesure sur toutes leurs occasions jugées ? | sets, seq, seq | 57/0, 139/0, 139/0 | set | 2 / 0 | – / – |
| `mobilization.inquiry.complement` Quels blocs indépendants d'inconnues restent à interroger si deux questions qui partagent une variable non résolue doivent être traitées ensemble ? | sets, set | 56/0, 183/0 | sets | 3 / 0 | – / – |
| `mobilization.inquiry.retry` Quelles enquêtes encore ouvertes peuvent être réexaminées après une attente doublée à chaque échec consécutif ? | seq, set, seq, n, n | 139/0, 182/0, 139/0, 97/0, 97/0 | set | 2 / 0 | – / – |
| `mobilization.inquiry.joint` Quels capteurs ont une issue commune aux deux camps et une autre qui n'est possible que dans un seul camp ? | rows, set, set | 33/0, 182/0, 182/0 | set | 6 / 0 | – / – |

## mobilization / oversight

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `mobilization.oversight.scope` Quels raisonnements réexaminer pour un démenti central, un démenti tiers ou les deux, en laissant à part ceux épargnés par ces deux sources ? | sets, sets | 56/1, 56/0 | sets | 2 / 0 | – / – |
| `mobilization.oversight.stage` Jusqu'où chaque occasion a-t-elle franchi les contrôles successifs, en distinguant par un rang négatif le premier étage sans examen du premier refus constaté ? | sets, sets, seq | 57/0, 57/0, 138/0 | seq | 2 / 0 | – / – |
| `mobilization.oversight.redress` Quelles erreurs restent sans réparation si chaque correction résout la plus ancienne erreur ouverte et qu'une clôture interdit toute correction ultérieure du dossier ? | bits, bits, bits | 16/0, 16/0, 16/0 | set | 3 / 0 | – / – |
| `mobilization.oversight.survive` Quelles conclusions ont perdu toutes leurs voies d'appui si chaque voie appartient à son groupe et porte la liste des prémisses à réexaminer ? | sets, sets | 57/1, 57/0 | set | 3 / 0 | – / – |
| `mobilization.oversight.commit` Pour chaque exécution, l'engagement déclaré de son auteur est-il confirmé, contredit sur au moins un point jugé ou encore indécidable ? | seq, sets, sets, sets | 138/0, 57/0, 57/0, 57/0 | seq | 2 / 0 | – / – |
| `mobilization.oversight.absence` Comment répartir les retraits appariés entre avantage, perte, égalité et absence de comparaison, séparément selon le changement visible immédiat ? | bits, bits, bits, bits | 16/0, 16/0, 16/0, 16/0 | sets | 2 / 0 | – / – |
| `mobilization.oversight.quarantine` À quelles visites d'un même contexte une réfutation antérieure reste-t-elle opposable avant le nouveau verdict, sauf changement pertinent depuis cette réfutation ? | seq, bits, sets, sets | 139/0, 15/0, 57/0, 57/0 | bits | 3 / 0 | – / – |
| `mobilization.oversight.cursor` Pour chaque méthode, quel premier démenti survient après une prévision précédemment confirmée, en ignorant les occasions non jugées ? | rows, seq, bits | 33/0, 139/0, 16/0 | edges | 4 / 0 | – / – |
| `mobilization.oversight.veto` Quel garant peut lever le dernier empêchement de chaque réexamen en couvrant à lui seul toutes les objections encore actives ? | sets, set, sets | 57/0, 183/0, 57/0 | edges | 2 / 0 | – / – |
| `mobilization.oversight.stopping` Quel candidat est encore strictement meilleur après coût même à sa borne basse contre toutes les bornes hautes rivales, si chaque estimation est entourée d'une marge symétrique ? | line, line, line | 54/0, 54/0, 54/0 | z | 5 / 0 | – / – |
| `mobilization.oversight.mislead` Sur les échecs d'une recherche limitée, le premier coût certifié d'une solution révèle-t-il une omission dans le budget exploré, une réponse accessible par approfondissement, un résultat trop tardif ou une impasse encore ouverte ? | seq, seq, seq | 138/0, 138/0, 138/0 | seq | 3 / 0 | – / – |
| `mobilization.oversight.confidence` À quel seuil de confiance observé trouve-t-on le plus fort excès moyen de confiance positif parmi les cas conservés, en privilégiant le seuil le plus faible ? | line, seq, seq | 53/0, 139/0, 139/0 | line | 6 / 0 | – / – |
| `mobilization.oversight.deepen` Quels paliers de recherche restent possibles en reprenant au premier coût précédemment écarté sans refacturer les travaux conservés ? | seq, seq, n | 138/0, 138/0, 97/0 | seq | 3 / 0 | – / – |
| `mobilization.oversight.atRisk` Quelles demandes suspendues sur une boucle peuvent passer à une méthode concurrente déjà fondée sans se rappeler elles-mêmes ? | set, edges, set | 183/1, 62/0, 183/0 | edges | 3 / 0 | – / – |
| `mobilization.oversight.selection` Quels premiers choix changent lorsqu'on retire conjointement plusieurs contributions au classement, en gardant le premier candidat à égalité et en retraçant le couple avant–après ? | matrix, set | 7/0, 183/0 | edges | 3 / 0 | – / – |
| `mobilization.oversight.budget` Combien de coût cumulé a été consacré à des enquêtes qui n'ont révélé aucun élément demandé encore inconnu à leur date, toutes lectures incidentes comprises ? | sets, sets, line | 57/0, 57/0, 54/0 | r | 3 / 0 | – / – |
| `mobilization.oversight.dispute` Pour chaque décision, quels candidats non examinés auraient obtenu strictement plus que la décision prise avec le même évaluateur indépendant ? | rows, seq, sets | 33/0, 139/0, 56/0 | sets | 3 / 0 | – / – |
| `mobilization.oversight.pivot` Pour quels groupes un solde de points strictement positif dissimulerait-il au moins une perte individuelle ? | seq, seq, seq | 139/0, 139/0, 139/0 | set | 10 / 0 | – / – |
| `mobilization.oversight.missing` Quels besoins n'ont jamais reçu d'offre et lesquels, offerts à temps, sont restés inexécutés avant la demande suivante du même besoin ? | sets, sets, sets | 56/0, 56/0, 56/0 | sets | 2 / 0 | – / – |
| `mobilization.oversight.account` Combien de confrontations appariées donnent avantage, égalité ou perte pour chaque témoin face à la première méthode sur les seuls essais éligibles ? | rows, set | 33/0, 183/0 | seq | 2 / 0 | – / – |

## mobilization / protection

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `mobilization.protection.readOnly` Quels actes demandés restent interdits quand les permissions explicites ne valent que pour leur propre étage et qu'un étage non déclaré est interdit ? | bits, set | 16/1, 182/0 | set | 2 / 0 | – / – |
| `mobilization.protection.causal` Quelles preuves publiques étaient déjà disponibles au moment où il fallait fixer le pronostic ? | seq, seq, n, set | 139/0, 139/0, 97/0, 182/0 | set | 2 / 0 | – / – |
| `mobilization.protection.exclude` Quelles propositions dépendent même indirectement d'une source interdite et doivent être écartées de l'évaluation publique ? | edges, set, set | 63/0, 182/0, 182/0 | set | 2 / 0 | – / – |
| `mobilization.protection.overlap` Quels couples d'ensembles de mise au point et d'évaluation partagent au moins une origine ? | sets, sets | 57/0, 57/0 | edges | 2 / 0 | – / – |
| `mobilization.protection.verify` Quels retours à l'état de référence peuvent être considérés comme vérifiés sur le périmètre exigé quand un contrôle indépendant les a certifiés ? | rows, seq, set, set | 33/0, 139/0, 182/0, 182/0 | set | 2 / 0 | – / – |
| `mobilization.protection.escape` Quelles expériences ont au moins une issue de repli encore accessible et indépendante de toutes les ressources qu'elles risquent de détruire ? | sets, sets, set | 57/0, 57/0, 182/0 | set | 2 / 0 | – / – |
| `mobilization.protection.spent` Quel budget est disponible après chaque geste lorsque le crédit éventuel arrive strictement après le paiement et que les découverts sont interdits ? | n, seq, seq | 97/0, 138/0, 138/0 | seq | 2 / 1 | – / – |
| `mobilization.protection.funding` Quels essais sont finançables avec leur retour obligatoire dans le pire cas sans toucher à la réserve indisponible ? | seq, seq, n, n | 139/0, 139/0, 97/0, 97/0 | set | 2 / 0 | – / – |
| `mobilization.protection.veto` Pour chaque intervention, quels acquis protégés restent perdus ou quelles obligations minimales manquent au gain annoncé ? | sets, sets, set, set | 56/0, 56/0, 183/0, 183/0 | sets | 2 / 0 | – / – |
| `mobilization.protection.fragile` À quelle date chaque propriété protégée et initialement présente disparaît-elle avant son autorisation de retrait donnée dans l'ordre canonique des propriétés ? | set, rows, seq | 183/0, 33/0, 139/0 | edges | 3 / 0 | – / – |
| `mobilization.protection.legal` Quels gestes indexés sont absents du menu ou portent un point différent de la sentinelle moins un hors du cadre de lecture ? | set, seq, path, p | 182/0, 139/0, 22/0, 18/0 | set | 2 / 0 | – / – |
| `mobilization.protection.anonymous` Quels identifiants doivent rester hors de toute décision si une seule de leurs occurrences dérive d'un champ réservé ? | seq, sets, set | 139/0, 57/0, 182/0 | set | 2 / 0 | – / – |
| `mobilization.protection.dependence` Quels groupes n'ont aucune réalisation apparentée à une réalisation ayant servi au réglage, y compris par une chaîne de parentés partagées ? | seq, seq, bits | 139/0, 139/0, 16/0 | set | 2 / 0 | – / – |
| `mobilization.protection.escrow` Combien d'unités restent bloquées par des propositions encore valides si chaque nouvelle réservation est indivisible et si les expirations précèdent les demandes ? | n, seq, seq | 97/0, 138/0, 138/0 | seq | 2 / 0 | – / – |
| `mobilization.protection.scope` Quelles conclusions restent hypothétiques parce qu'elles descendent d'une simulation dans leur propre contexte et sans emprunter de lien intercontexte ? | seq, bits, edges | 139/0, 16/0, 63/0 | set | 2 / 0 | – / – |
| `mobilization.protection.partition` Quelles associations de deux supports de rôles violent une incompatibilité croisée explicite ? | sets, sets, edges | 57/0, 57/0, 62/0 | edges | 2 / 0 | – / – |
| `mobilization.protection.transfer` Quelle voie de sortie autorisée minimise la perte non remboursée sous plafond de perte, sans compter d'excédent comme un gain ? | n, seq, bits, n | 97/0, 139/0, 16/0, 97/0 | z | 3 / 0 | – / – |
| `mobilization.protection.target` Pour quelles interventions la perte moyenne sur les scénarios les plus lourds jusqu'à la masse demandée reste-t-elle bornée par zéro ? | matrix, line, r | 7/0, 54/0, 71/0 | set | 3 / 0 | – / – |
| `mobilization.protection.override` Quels requérants d'une même ressource ont une autorité maximale unique lorsqu'un verrou local peut exclure certains indices ? | seq, seq, sets | 139/0, 139/0, 57/0 | set | 2 / 0 | – / – |
| `mobilization.protection.limited` À quel premier tour un budget devient-il insuffisant si le coût de restauration du préfixe doit rester réservé après chaque geste ? | seq, seq, n | 139/0, 139/0, 97/0 | z | 2 / 0 | – / – |

## mobilization / relevance

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `mobilization.relevance.partition` Quelles paires d'hypothèses proposent des suites différentes et sont séparées par la mesure ? | seq, seq | 139/0, 139/0 | edges | 2 / 0 | – / – |
| `mobilization.relevance.conditional` Après chaque résultat possible, quelles décisions restent admissibles pour toutes les hypothèses du groupe, dans l'ordre du premier résultat rencontré ? | seq, sets | 139/0, 56/0 | sets | 2 / 0 | – / – |
| `mobilization.relevance.horizon` À quelle étape deux suites encore candidates divergent-elles, y compris par terminaison ? | rows | 33/0 | z | 3 / 0 | – / – |
| `mobilization.relevance.leverage` Si une seule mesure était retirée, laquelle rendrait à nouveau possible une prédiction évincée portant la conclusion visée ? | rows, seq, seq, z | 33/0, 139/0, 139/0, 59/0 | set | 2 / 0 | – / – |
| `mobilization.relevance.cone` Quels producteurs se trouvent dans le cône de dépendances de la demande, y compris en présence d'une boucle ? | sets, seq, z | 57/0, 139/0, 59/0 | set | 2 / 0 | – / – |
| `mobilization.relevance.marginal` Quel gain moyen permet une observation avant décision si les scénarios ont même probabilité et les colonnes désignent les choix ? | matrix, seq | 7/0, 139/0 | r | 2 / 0 | – / – |
| `mobilization.relevance.urgent` Pour quelles décisions une seule méthode nommée sera prête à temps ? | seq, seq, sets | 139/0, 139/0, 57/0 | set | 2 / 0 | – / – |
| `mobilization.relevance.passive` Quelles enquêtes peuvent recevoir une mesure sur cette commande déjà fixée et admise par le menu ? | set, z, sets | 182/0, 59/0, 57/0 | set | 2 / 0 | – / – |
| `mobilization.relevance.rights` Quels étages de la chaîne observer, prévoir, proposer, exécuter sont autorisés quand chacun exige les précédents ? | b, b, b, b | 21/0, 21/0, 21/0, 21/0 | bits | 3 / 0 | – / – |
| `mobilization.relevance.sunk` Parmi les révisions qui changent l'avis, lesquelles précèdent encore strictement l'engagement de décision ? | bits, n | 16/0, 97/0 | set | 2 / 0 | – / – |
| `mobilization.relevance.role` Pour chaque besoin, l'occupation protège-t-elle une issue utile, la supprime-t-elle ou ne change-t-elle pas sa satisfaction ? | seq, seq, set | 138/0, 138/0, 183/0 | seq | 2 / 0 | – / – |
| `mobilization.relevance.differentiate` Quelles colonnes de mesure séparent toutes les paires de scénarios dont la décision dépend ? | rows, edges | 33/0, 63/1 | set | 2 / 0 | – / – |
| `mobilization.relevance.reopen` Quelles recherches auparavant suspendues pour plusieurs motifs ont maintenant tous leurs motifs résolus et au moins une révision pertinente ? | sets, set, set | 57/0, 182/0, 182/0 | set | 2 / 0 | – / – |
| `mobilization.relevance.viable` Quelles méthodes garantissent, dans chacune de leurs issues possibles, au moins un bénéfice requis et aucun effet interdit, sans imposer le même bénéfice à toutes les issues ? | sets, sets, set, set | 57/0, 57/0, 182/0, 182/0 | set | 2 / 0 | – / – |
| `mobilization.relevance.cheaper` Quelles enquêtes ont un substitut de coût strictement moindre couvrant chacun de leurs bénéfices ? | line, sets | 54/0, 57/0 | set | 2 / 0 | – / – |
| `mobilization.relevance.joint` Quelles paires de lectures rendent la décision déterminée alors qu'aucune des deux ne suffit seule ? | rows, seq | 33/0, 139/0 | edges | 2 / 0 | – / – |
| `mobilization.relevance.recoverable` Quelle est la dernière date d'enquête tenant compte d'une bifurcation et du temps nécessaire pour revenir sur un choix provisoire ? | n, n, n, b | 97/0, 97/0, 97/0, 21/0 | z | 3 / 0 | – / – |
| `mobilization.relevance.alternates` À quels changements de contexte le premier choix d'une liste de préférences change-t-il effectivement ? | seq, rows | 139/0, 33/0 | set | 2 / 0 | – / – |
| `mobilization.relevance.transferable` Quels savoirs utilisables reposent sur des prémisses toutes disponibles et dont le nombre distinct tient dans la mémoire de travail ? | sets, set, n | 57/0, 182/0, 97/0 | set | 2 / 0 | – / – |
| `mobilization.relevance.ambiguity` Quelles paires de cas indiscernables pour toutes les sondes n'ont pourtant aucune interprétation commune ? | sets, sets | 57/0, 57/0 | edges | 2 / 0 | – / – |

## mobilization / surprise

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `mobilization.surprise.scope` Quels démentis concernent seulement l'engagement central, seulement le regard tiers, les deux ou aucun des deux ? | set, set, set, b&#42; | 183/0, 183/0, 183/0, 21/0 | sets | 2 / 0 | – / – |
| `mobilization.surprise.immobile` Quels segments non triviaux de vues successives identiques restent continus entre les ruptures d'épisode ? | seq, bits | 139/0, 16/0 | windows | 2 / 0 | – / – |
| `mobilization.surprise.local` De la réfutation initiale à quelle observation peut-on maintenir la suspension si tous les témoins requis restent présents et si de nouveaux signes sans rapport sont permis ? | sets, n | 57/0, 97/0 | i | 2 / 0 | – / – |
| `mobilization.surprise.flip` Dans quels contextes observés une même prévision binaire a-t-elle rencontré les deux issues opposées ? | seq, bits | 139/0, 16/0 | set | 2 / 0 | – / – |
| `mobilization.surprise.newest` Quels signes non expliqués apparaissent pour la première fois depuis leur dernière disparition ou explication réussie ? | sets, sets | 56/0, 56/0 | sets | 2 / 0 | – / – |
| `mobilization.surprise.confidence` Quel gain moyen de coût quadratique sur les retours binaires la prévision apporte-t-elle face au témoin fixé sur les mêmes cas ? | line, bits, line | 54/0, 16/0, 54/0 | r | 4 / 0 | – / – |
| `mobilization.surprise.evidence` Quelle quantité d'information apporte le résultat observé sous un mélange d'hypothèses décrites par leurs effectifs historiques de résultats ? | line, rows, n | 54/0, 33/0, 97/0 | r | 3 / 0 | – / – |
| `mobilization.surprise.tail` Quelle fraction de rang corrigée par l'observation courante place celle-ci dans la queue supérieure des erreurs antérieures ? | line, r | 54/0, 70/0 | r | 2 / 0 | – / – |
| `mobilization.surprise.outlier` Quelles mesures s'écartent de la médiane de plus d'un multiple de l'écart absolu médian ? | line, r | 54/0, 71/0 | set | 2 / 0 | – / – |
| `mobilization.surprise.rare` Quelles paires d'indices consécutifs signalent une transition inédite depuis un état qui avait déjà une autre sortie connue ? | seq | 139/0 | edges | 2 / 0 | – / – |
| `mobilization.surprise.timeout` Quelles requêtes par indice ont dépassé leur échéance absolue sans retour à temps, un indice de livraison négatif signifiant aucun retour ? | seq, seq, n | 139/0, 139/0, 97/0 | set | 2 / 0 | – / – |
| `mobilization.surprise.bursts` Quel premier instant voit le nombre d'échecs dans une fenêtre complète dépasser la tolérance ? | bits, n, n | 16/0, 97/0, 97/0 | z | 2 / 0 | – / – |
| `mobilization.surprise.silent` Combien de prévisions visibles intégralement démenties consécutives ont été jugées à chaque date sans compter les dates illisibles ni les confondre avec un succès ? | sets, sets, sets | 57/0, 57/0, 57/0 | seq | 3 / 0 | – / – |
| `mobilization.surprise.counterclaim` Quelles méthodes concurrentes corrigent au moins une erreur de la principale sans dégrader aucune réponse correcte sur le même support ? | seq, seq, rows | 139/0, 139/0, 33/0 | set | 3 / 0 | – / – |
| `mobilization.surprise.revision` Quels échecs sont suivis immédiatement d'une réussite sans intervention intermédiaire déclarée ? | bits, bits | 16/0, 16/0 | edges | 2 / 0 | – / – |
| `mobilization.surprise.instability` Quels triplets de méthodes présentent une préférence majoritaire cyclique sur les classements fournis ? | rows | 32/0 | rows | 2 / 0 | – / – |
| `mobilization.surprise.switchback` À quelles dates revient-on à l'avant-dernière méthode après un détour d'un pas sans aucun gain aux deux étapes précédentes ? | seq, bits | 139/0, 16/0 | set | 2 / 0 | – / – |
| `mobilization.surprise.overconfidence` Quelle erreur moyenne pondérée sépare fréquence observée et confiance moyenne par tranche de confiance ? | line, bits, n | 54/0, 16/0, 97/0 | r | 4 / 0 | – / – |
| `mobilization.surprise.contradiction` Quand l'accumulation de nouvelles obligations et de nouveaux interdits rend-elle pour la première fois l'engagement incohérent ? | sets, sets | 57/0, 57/0 | z | 2 / 0 | – / – |
| `mobilization.surprise.blind` Quelles méthodes avaient émis une prévision sans disposer d'aucune variable observée et certifiée pour la juger ? | sets, set, set | 57/0, 182/0, 182/0 | set | 2 / 0 | – / – |

## mobilization / transfer

| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |
|---|---|---|---|---:|---:|
| `mobilization.transfer.units` Quels exposants d'unités restent à fournir pour que la quantité obtenue par le produit de puissances ait les dimensions requises ? | rows, seq, seq | 33/0, 138/0, 138/0 | seq | 2 / 0 | – / – |
| `mobilization.transfer.mergers` Pour chaque emploi envisagé, quelles distinctions de rôles exigées seraient perdues par la traduction vers un même objet local ? | seq, edges, sets | 139/0, 63/0, 56/0 | sets | 2 / 0 | – / – |
| `mobilization.transfer.commute` Sur quels couples état–geste la prédiction transportée diffère-t-elle de la transition calculée directement dans le nouveau cadre, malgré deux commandes réalisables ? | rows, rows, seq, seq | 33/0, 33/0, 139/0, 139/0 | edges | 3 / 0 | – / – |
| `mobilization.transfer.blind` Quelle proportion du contexte d'arrivée repose sur des catégories qui n'ont jamais contribué à la méthode d'origine ? | line, line | 54/0, 54/0 | r | 3 / 0 | – / – |
| `mobilization.transfer.shift` Quel gain moyen espérer si seule la fréquence des strates change et si toutes les strates demandées disposent d'un essai à la source ? | seq, line, line | 139/0, 54/0, 54/0 | r | 6 / 1 | – / – |
| `mobilization.transfer.outside` Pour quelles coordonnées la demande sort-elle du domaine observé, vers le bas ou vers le haut, codés respectivement par zéro et un ? | matrix, line | 7/0, 54/0 | edges | 2 / 0 | – / – |
| `mobilization.transfer.hindsight` À quelle date unique passer d'une méthode héritée à une méthode locale afin de maximiser le gain cumulé après apprentissage payant, en préférant le remplacement le plus tardif ? | seq, seq, n | 139/0, 139/0, 96/0 | n | 3 / 0 | – / – |
| `mobilization.transfer.repair` Quels dictionnaires partiels possèdent au moins un prolongement qui respecte toutes les égalités et différences de rôles dans un domaine d'arrivée ouvert où une valeur négative reste à déterminer ? | rows, edges, edges | 33/0, 63/0, 63/0 | set | 3 / 0 | – / – |
| `mobilization.transfer.reorder` Quelle première obligation ordonnée ne trouve aucune réalisation restante dans les observations locales, même par un substitut explicitement autorisé ? | seq, seq, edges | 139/0, 139/0, 63/0 | z | 3 / 0 | – / – |
| `mobilization.transfer.applicability` Une méthode est-elle transposable avec toutes ses conditions établies, en attente d'une mesure, en conflit de sources ou effectivement contredite ? | sets, set, set | 57/0, 183/0, 183/0 | seq | 2 / 0 | – / – |
| `mobilization.transfer.homology` Quels plongements injectifs conservent à la fois les liens positifs et les absences de lien entre les objets transportés, en tolérant l'extérieur ? | edges, edges, rows | 63/0, 63/0, 33/0 | set | 2 / 0 | – / – |
| `mobilization.transfer.carry` Quelles valeurs par rôle sont imposées par toutes les correspondances compatibles avec les domaines locaux, moins un signalant un choix encore ouvert ? | sets, rows | 57/0, 33/0 | seq | 2 / 1 | – / – |
| `mobilization.transfer.schedule` Quels ensembles de décalages entiers communs placent chaque besoin temporel dans une seule des sessions d'accueil proposées, même si les sessions sont disjointes ? | windows, windows | 13/0, 13/0 | windows | 3 / 0 | – / – |
| `mobilization.transfer.roundTrip` Quels rôles nécessaires sont perdus ou confondus après traduction aller et retour si une correspondance absente est repérée par une valeur négative ? | seq, seq, set | 139/0, 139/0, 182/0 | set | 3 / 0 | – / – |
| `mobilization.transfer.calibrate` Quel intervalle de facteurs multiplicatifs positifs ou nuls respecte toutes les tolérances de comparaison, dès qu'il existe une référence non nulle ? | line, line, r | 53/0, 53/0, 71/0 | line | 2 / 1 | – / – |
| `mobilization.transfer.choice` Quelles politiques traduites maintiennent exactement les décisions locales demandées dans tous les états, malgré le renommage des gestes propre à chacune ? | rows, rows, seq | 33/0, 33/0, 139/0 | set | 2 / 0 | – / – |
| `mobilization.transfer.boundary` Depuis quels points d'arrivée la méthode peut-elle quitter sa zone de validité dès le prochain geste, même si une autre suite sûre existe ? | edges, set, set | 63/0, 182/0, 182/0 | set | 3 / 0 | – / – |
| `mobilization.transfer.fallback` À quel ancêtre disponible confier chaque question en remontant sa spécialisation, si une interdiction locale ferme aussi la voie de ses ancêtres et qu'une racine se désigne elle-même ? | seq, set, set, seq | 138/0, 183/0, 183/0, 138/0 | seq | 3 / 0 | – / – |
| `mobilization.transfer.negative` Entre quels domaines le transfert paie moins que la compétence locale du destinataire après coût propre à la source, d'après les performances croisées et la diagonale locale ? | matrix, line | 7/0, 54/0 | edges | 2 / 0 | – / – |
| `mobilization.transfer.rehearsal` À quel premier stade d'adaptation le domaine cible progresse-t-il strictement depuis l'état initial sans qu'aucun domaine protégé régresse par rapport à cet état ? | matrix, set, n | 7/0, 183/0, 97/0 | z | 3 / 0 | – / – |
