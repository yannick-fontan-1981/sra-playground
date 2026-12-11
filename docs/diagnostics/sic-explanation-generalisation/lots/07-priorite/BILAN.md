# Lot 07 · Quand le maintien coûte deux pas et la mesure six

**La priorité apprise change la commande et préserve des effets effectivement utilisés. La protection de l'obligation complète reste indéterminée.** Dans les deux modes, le spécialiste et le programme font franchir deux passages à deux reprises chacun. Le privé n'en fait franchir aucun. Aucun des six essais n'atteint le récepteur sous le plafond de 60 gestes du L5. La condition de réussite fixée avant l'expérience n'est donc pas satisfaite.

## 1. Une seule question, deux bornes déclarées

La priorité « mesurer avant de maintenir » protège-t-elle une contribution quand le maintien est moins coûteux que la mesure restante ? Le [lot 06](../06-obligations/BILAN.md) observait quatre recherches supplémentaires sous privation, sans changement de commande. Les contacts ajoutés étaient inaccessibles au planificateur au L3, puis plus coûteux au L5. La nouvelle expérience procède sans réentraînement, avec les mêmes rôles, les mêmes gardes et le candidat 05 toujours actif.

Les [six reçus réutilisés](roots.json) du [run 48787233717](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48787233717) donnent les mêmes données masquées. Aucune des six sessions officielles n'a été relancée. La [première recherche](PROTOCOLE.md) a été figée au commit 6e8aa933 avant de jouer les variantes.

| Racine publique | Préfixes, racine comprise | Profondeur atteinte | Mesure moins coûteuse | Égalité des minima | Autre |
|---|---:|---:|---:|---:|---|
| L3 avant A60 | 12 | 10 | 0 | 0 | Racine sans route de maintien et 11 refus de reprise |
| L5 avant A155 | 11 | 6 | 7 | 4 | Aucun |
| L5 avant A156 | 16 | 10 | 11 | 5 | Aucun |

Les [39 préfixes](search.json) ne fournissent aucune inversion stricte. Le cas limite le plus parlant est une position d'où mesure et maintien coûtent un pas chacun. L'ordre stable laisse la mesure devant même en privation. On ne peut en déduire l'impossibilité d'inverser les coûts. Les marches sont limitées à dix pas sur sol libre, une histoire par position et par racine, avec un plafond de 128 préfixes par racine.

Cette réduction a aussi révélé un angle mort. Avant A155, la préparation la plus courte peut changer. Les marches neutres s'arrêtaient avant de voir ce que sa mesure laisserait à faire. Un [complément exploratoire](COMPLEMENT.md), figé séparément au commit 150c9295 **après** la recherche initiale et **avant** cette mesure, autorise une seule continuation autonome, au plus six gestes. Les trois marches admissibles donnent trois inversions, dont deux ont exactement la même histoire exécutée. La troisième produit la première mesure au septième pas. Ces observations ne constituent pas trois réplications indépendantes.

## 2. Quel choix a réellement changé ?

Le [témoin](TEMOIN.md) a été fixé au commit 1105385b avant toute observation de sa suite. On note **H** le rang global hors score, à partir du L1. A désigne le parcours officiel antérieur. Le L5 commence à H155. Les 154 premiers gestes donnent 27, 32, 64 et 31 gestes aux quatre niveaux précédents.

| Moment | Observation ou choix | Interprétation |
|---|---|---|
| H60 | Le privé ajoute deux maintiens sans trajet trouvé. | Premier écart des ensembles. Même destination et même commande. |
| H155–157 | Bas, droite, droite, seuls gestes imposés. | Déplacement public compté au budget, sans cible d'objet. |
| H158 | Deux mesures à 4 et 2 pas. Le privé considère aussi un maintien à 8 pas. | Premier écart d'ensemble du L5. Tous choisissent la mesure à 2 pas. |
| H158–159 | Droite puis bas, choisis par les moteurs. À H159, 45 pixels changent. | La seconde préparation historique devient la première mesure. Sa persistance reste à établir. |
| H160 | La mesure restante coûte 6 pas. Le maintien coûte 2 pas. | Spécialiste et programme montent. Le privé descend. Première divergence de destination, commande et retour. |

L'image avant H160, les 159 commandes et leurs paquets publics, le chemin déjà parcouru, la preuve de mesure et les rôles liés concordent. Il reste 55 gestes sur 60. À H160, les deux départs constatent la persistance du premier déplacement. La privation retire uniquement la relation d'ordre du lot 06. Le spécialiste et le programme prédisent la même sélection au moyen de deux chemins de code distincts. Seul le privé offre encore le maintien au classement par coût. Le trajet moins coûteux est effectivement parcouru.

## 3. Ce que les pièces font ensuite

### Le programme et le spécialiste conservent les deux déplacements

Les contrôles du [lecteur d'images](physical.py) sont indépendants de la destination annoncée pour reconnaître l'ouverture du sol et la présence du corps. Les entrées sont ensuite reliées aux preuves natives antérieures par [verify.py](verify.py). Les dates suivantes correspondent aux deux modes.

| Effet initial | Production | Persiste au départ | Après restauration H174 | Après restauration H196 |
|---|---:|---:|---|---|
| Bloc mesuré en premier, 45 pixels | H159 | H160 | Rejeu H179, entrée H192 | Rejeu H201, entrée H214 |
| Autre bloc, 45 pixels | H165 | H166 | Rejeu H185, entrée H186 | Rejeu H207, entrée H208 |
| Maintien, 23 pixels | H173 | Enregistré à H174 | Rejeu H193, visible jusqu'à H195, aucune entrée | Date attendue hors budget |

À H174 et H196, le corps revient au départ, 17 pixels des indicateurs changent et les trois régions sont restaurées. Les deux blocs se déplacent aux pas 5 et 11 du rejeu. Le sujet utilise **d'abord** le passage du bloc mesuré en second, dès le pas 12. Il utilise l'autre au pas 18. Les quatre entrées reposent sur un sol libre avant l'arrivée et les 24 pixels du sujet après celle-ci. Le contrôle d'impulsion à H195 demeure indécis. L'enregistrement suivant ne le transforme pas rétroactivement en confirmation.

### Le privé produit un maintien trop tôt pour la garde

À H161, le contact moins coûteux ouvre bien le passage de 23 pixels. Au choix suivant, le sujet est à la position attendue et l'effet est en attente. Le premier bloc mesuré est resté déplacé, l'autre préparation est vierge. La garde de première contribution refuse donc l'enregistrement. Ce refus est interne à SIC. Le jeu n'a pas été interrogé sur un enregistrement à ce moment.

À H162, la famille de mémoire du curseur prend la main et remonte. Le passage se referme immédiatement. À H167, le sujet revient sur le site mesuré à H159 et le premier déplacement s'annule. Le sujet réactive directement le maintien à H169. L’enregistrement de H171 restaure la région. L'autre bloc est finalement déplacé à H173. Il reste déplacé au départ à H175 et est restauré à H177. Ces acquisitions tardives ne forment pas la contribution conjointe. Il y a récupération partielle d'effets isolés.

Le privé présente six prises de place avec retour au départ, puis, par groupes de deux, un retour des trois indicateurs à leur configuration initiale à H184, H199 et H214. Aucun undo ou reset du moteur. L'exploration publique dispose encore de 40 gestes, la mémoire du curseur de six, le contrôle directionnel de cinq et le test d'effets de deux, en plus des sept gestes de la famille du rejeu. Aucun sujet contrôlé n'entre sur les trois sols étudiés. Les ouvertures à H178, H190, H195, H205 et H210 restent d'origine inconnue en raison de superpositions possibles. L'absence de traversée ne suffit pas à en nier la reproduction.

## 4. Pourquoi le temps de G50T limite la conclusion

Le rang des commandes, le nombre de déplacements et le calendrier du rejeu peuvent diverger. Chez le privé, entre H171 et H177, cinq commandes ne donnent que deux changements de position. À H172 le sujet reste au départ. À H173 une autre silhouette apparaît sur le premier pas du trajet enregistré. Il serait imprudent de dater le rejeu en comptant toutes les commandes comme des déplacements.

Pour le spécialiste et le programme, les déplacements et les pas concordent sur la portion mesurée. La première contribution coûte 19 déplacements puis un enregistrement, contre 9 puis un sur la route historique. Le second trajet commence par trois allers-retours et coûte 21 déplacements puis un enregistrement, contre 15 puis un. À la seconde restauration, **42 gestes ont déjà été dépensés au lieu de 26**. Il en reste 18.

Le dernier trajet proposé à H197 comporte 30 pas. Les 18 exécutés concordent avec sa prévision. Le maintien serait dû au pas 19 et l'entrée prévue sur son passage au pas 26. Les 12 commandes restantes n'ont pas été envoyées. Le total de 72 gestes est la longueur de ce plan si son suffixe restait inchangé. Il ne constitue ni une victoire observée, ni une borne minimale. Aucun geste après H214 n'a été utilisé.

G50T distingue ici le coût de la prochaine cible et l'ordre appris. Il distingue moins bien la protection du but final et la synchronisation. Une contribution peut être correctement enregistrée puis utile sur deux passages et arriver trop tard pour en éprouver un troisième. L'arrêt au geste 60 laisse la nécessité de la priorité pour gagner indéterminée. Les essais du lot 05 où un enregistrement était physiquement possible sans ce maintien conservent toute leur portée.

## 5. Six cellules hors score sur une seule source

[Contrôle des six cellules](validation.json) · [Reçus](recus) · [Méthode de vérification](METHODE.md) · [Origine des artefacts](run.json). Les temps sont les temps actifs du L5, en secondes. La colonne avant H160 est une estimation à partir du compteur lu juste avant l'envoi, diminué des cumuls des quatre niveaux clos. Les plafonds et commandes imposées sont communs. Le temps réellement consommé varie.

| Mode | Sélecteur | Avant H160 | L5 total | Entrées liées aux déplacements | Entrée liée au maintien | L5 |
|---|---|---:|---:|---:|---:|---|
| SIC | Spécialiste | 2,724 | 32,714 | 4 | 0 | 60/60, inachevé |
| SIC | Programme | 2,867 | 38,986 | 4 | 0 | 60/60, inachevé |
| SIC | Privé | 3,331 | 39,041 | 0 | 0 | 60/60, inachevé |
| Fallback | Spécialiste | 3,091 | 42,037 | 4 | 0 | 60/60, inachevé |
| Fallback | Programme | 2,475 | 33,640 | 4 | 0 | 60/60, inachevé |
| Fallback | Privé | 3,405 | 41,713 | 0 | 0 | 60/60, inachevé |

Chaque cellule atteint la limite de gestes avant les 73 secondes actives. Les lignes du spécialiste et du programme donnent une même empreinte de trajectoire ea05d8ab. Celles du privé donnent 6fc04587. Le retrait couplé de sic_verify_remote_replay à H1 dans les trois cellules Fallback est observé. À H160, sic_learn_remote_replay y prend la décision. Les deux modes partagent le module étudié. Leur accord ne constitue pas une preuve de transfert.

Les deux privations ont abouti localement. Quatre autres processus locaux ont été interrompus sous charge au L2 ou au L3. Ces ébauches sans observation discriminante sont exclues. Seules les quatre cellules interrompues ont été reprises depuis L1 sur des runners indépendants du [run 48798523877](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48798523877), réussi. Toutes les sessions terminées utilisent l'arbre f386d11b du commit ef6c966b. Le harnais est le même. L'environnement d'exécution est corrélé à la privation, ce qui exclut toute comparaison de vitesse. Les paquets publics concordent jusqu'à H159, puis le choix prédit hors ligne apparaît dans les tickets natifs. Aucun arrêt temporel. Les six parcours retenus cumulent 789,268 secondes murales de jeu.

Cinq [tests du lecteur](test_reader.py) réussissent, sur copies ou extraits sans nouveau jeu. Ils vérifient la troncature avant passage, la géométrie absente, la superposition, le retour manquant et le sol incomplet. Le contrôle complet de continuité et la qualification interjeux ne sont pas engagés.

## 6. Périmètre du verdict et suite

Le programme sait faire préférer une mesure plus chère dans la situation observée. La privation isole un effet sur les commandes et sur l'usage des deux déplacements. La garde bloque le maintien précoce avant le premier enregistrement prévu, puis le changement de famille et la chronologie des explorations font partie du résultat. On ne peut attribuer à l'ordre appris une impossibilité physique d'enregistrer, ni le succès de toute la composition. Aucune généralisation entre jeux n'a été testée.

**Résultats conservés.** Les six parcours officiels du lot 06 restent à 7/7 en 296 gestes, avec cinq sélections remplacées et quatre recherches supplémentaires sans écart de commande sous privation. La compilation reste partielle et hors ligne. Les cinq gestes gagnés sur 301 relèvent du lot 05. Les contributions physiques du parcours initial au L3 et au L5 sont préservées. Aucun transfert de contribution G50T–GABA démontré. Les contrastes précédents restent clos. Aucun autre jeu exécuté, aucune nouvelle paire, aucune intégration ou publication.

**Suite proposée.** Tester séparément la censure par le plafond à H214. Le prochain lot pourrait observer hors score un court prolongement public après cette limite avec la même intervention et les mêmes règles d'observation. Il faudrait annoncer sa borne avant expérience, garder le résultat à 60 intact et vérifier la continuité des choix jusqu'à H214. La prédiction à éprouver est le franchissement pendant le maintien, puis le progrès officiel. Si le moteur a besoin d'une nouvelle décision ou ne peut continuer sans modification des gardes, le signaler et ne pas transformer un suffixe prévu en parcours constaté.
