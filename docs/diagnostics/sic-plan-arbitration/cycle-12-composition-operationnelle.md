# Cycle 12 · Des preuves aux commandes

SS10 à SS25 restent sous scellés. La référence native est le moteur 5ed02d8e, à 6/8 sur SS09 depuis N1, avec 160 gestes et 180 secondes actives par niveau et un worker.

## Banc du composeur de production

Le banc énumère 8⁶ affectations de relations pour chacune de quatre topologies. Les six opérations peuvent dépendre en chaîne, converger depuis des branches, avoir des dépendances circulaires ou réutiliser une même preuve. Les actions peuvent requérir une preuve, en combiner deux, choisir entre elles, être inhibées par une autre, maintenir une condition pendant la transition, vérifier un destinataire au retour ou consommer une preuve et retarder l'acquisition de la suivante. Les opérations peuvent produire des états intermédiaires et des effets différés. Tous les bras ont huit commandes et 256 états examinés au maximum.

Le programme appelle composePlan de production. Un interprète opérationnel séparé calcule les transitions admissibles, recherche le plus court accès dans la même borne et rejoue chaque commande du plan retourné par le composeur complet.

| Topologie | Configurations | Accès trouvés | Transitions rejouées |
|---|---:|---:|---:|
| Chaîne | 262 144 | 188 107 | 1 129 332 |
| Branches parallèles | 262 144 | 163 760 | 986 200 |
| Dépendances circulaires | 262 144 | 178 096 | 1 074 535 |
| Preuve réutilisée | 262 144 | 188 356 | 1 134 045 |
| **Total** | **1 048 576** | **718 319** | **4 324 112** |

Les décisions du composeur complet concordent avec l'interprète sur toutes les configurations, y compris la longueur optimale sous la borne. Dans 14 082 cas, le plan comporte une attente explicite. Les retraits changent une condition de contrôle, puis l'interprète rejoue le plan proposé avec toutes les conditions physiques.

| Contrôles retirés | Plans dont une transition est invalide | Accès proposé alors que l'interprète n'en trouve aucun dans la borne |
|---|---:|---:|
| Maintien pendant la transition | 54 805 | 8 287 |
| Preuve requise au retour | 52 960 | 64 |
| Les deux | 103 118 | 8 319 |

Dans 514 configurations, un plan invalide apparaît seulement sous le retrait conjoint. Les comptes des trois bras se recoupent. Ces résultats mesurent des dépendances et des effets du composeur sur ce banc généré. Les victoires natives sont mesurées à part.

Reproduction

    node scripts/sic-operational-composition-reserve.mjs

## SS09 N7 · Du cycle d'états à une nouvelle observation

Les deux premiers essais de révision gardent les 633 effets du témoin. Le troisième ouvre une mesure via la batterie du moteur et termine également à 6/8. Il ramène le nombre de transitions répétées du N7 de 97 à 91 et le nombre de poses publiques passe de 52 à 54. Le premier clic inédit sélectionne l'acteur déjà actif et rend la même image. Sur la même observation native après 72 gestes, un déplacement contrôlé et un contact donnent chacun un retour différent. Ces deux branches restent sans passage dans les 88 gestes restants au rejeu ciblé de la famille.

Le même point de reprise explique pourquoi le clic de sélection est vide. Les deux buts sont visibles et le jeu a deux acteurs vivants. Le décodeur ne restitue qu'un acteur. L'autre conserve les cinq pixels de son motif connu. Deux pixels de son contour ont la couleur de l'acteur actif. Le premier correctif de ce contour dépendait d'un plan d'appui mobile. Le rattachement est désormais autorisé sur ce motif déjà connu, avec un contour lié à l'unique acteur marqué. Le test construit rejette le contour d'une couleur étrangère. À la même observation native, le nouveau décodeur restitue les deux acteurs et permet une vraie sélection du partenaire. Le rejeu chronologique de ce raccord est la mesure de score.


## Portée du rattachement de l'acteur

Le raccord général de 62afbdcd diverge au geste 108 de N1 et épuise ses 160 gestes à ce niveau. Il ne remplace pas la référence. Le raccord suivant exige que le partenaire et l'autre acteur aient déjà été vus en mouvement, puis observés ensemble avant une progression de niveau. Il conserve la référence de l'observation et celle du franchissement. La règle locale d'appui mobile déjà qualifiée conserve sa propre portée.

Le contrôle construit conserve l'acteur sous un contour de son partenaire après certification. Le moteur s'abstient quand la couleur est étrangère, quand deux candidats géométriquement compatibles portent le même motif, et quand la preuve du franchissement manque.


Le témoin à preuve de franchissement rétablit le N1 en 130 gestes. À N2, il change le troisième geste, choisit une question de contrôle avant la mesure de mouvement et perd le niveau dans la borne. Le raccord suivant attend en plus trois retours cycliques dans l'observation publique, alors que le moteur ne voit qu'une partie des acteurs précédemment attestés. Cette preuve motive la réouverture du rattachement. Avec une préparation en cours, l'ancienne voie reste disponible.


Le rejeu e173a727 depuis N1 conserve les six victoires, les nombres de gestes et les empreintes du témoin jusqu'au N6 inclus. Le N7 épuise ses 160 gestes. Après le geste 72, la preuve de cycle réouvre la lecture du second acteur. La première divergence physique est au geste 73 de N7. Le témoin calibre une commande stationnaire, le candidat sélectionne le partenaire et le retour change de 30 pixels. Ce nouveau rôle visible conduit ensuite à un deuxième cycle. Au total, 93 sélections sont jouées sous la recherche d'interaction, dont 86 pour alterner entre deux poses.

Le sélecteur d'interaction perd la suite de l'essai quand il doit d'abord changer d'acteur. Un prototype conserve l'intention après la sélection, puis reconstruit l'essai sur le retour courant et demande un nouveau ticket. Au point de reprise reconstruit, il joue un mouvement juste après le clic. Sur 88 gestes dans chaque bras, les répétitions de la même image, commande et image de retour passent de 84 à 12. Les images publiques distinctes passent de 2 à 56. Les deux bras épuisent les 88 gestes. Cette contre-épreuve sert au diagnostic, et son verdict ne compte pas comme une victoire.

## Comparaison native hors SS09

Le bras de référence emploie le module d'acteurs d'ab2c3b0c et le bras candidat celui d'e173a727. Ce module constitue le seul écart sous src. Le banc démarre SS03 et PORT depuis N1, cible le jeu complet et fixe les mêmes bornes de 160 gestes, 180 secondes actives par niveau et un worker. Les résultats natifs sont enregistrés par niveau, séparément des observations sur banc généré. SS10 à SS25 demeurent sous scellés.


### Verdict de la comparaison hors SS09

| Jeu | Référence | Candidat | Gestes dans chaque bras |
|---|---:|---:|---:|
| SS03 | 8/8 | 8/8 | 491 |
| PORT | 6/6 | 6/6 | 116 |

Les 14 empreintes de niveau et les 607 effets sont identiques. L'essai confirme la continuité sur les deux jeux complets. Le nombre de nouvelles victoires transférées est zéro.

## Conserver l'intention après sélection

Le bras qui conserve l'intention choisie après une sélection confirmée a été joué depuis N1 sur SS09. Les six victoires précédentes et leurs empreintes sont identiques. Au N7, le premier écart avec e173a727 se produit au geste 74, après la même sélection. Le moteur reconstruit l'essai pour l'acteur désormais actif et autorise une commande de mouvement par un nouveau ticket. Il devait auparavant resélectionner l'autre acteur.

À budget égal au N7, les répétitions exactes image, commande et retour passent de 95 à 23 et les poses publiques distinctes de 53 à 107. Le niveau reste ouvert après 160 gestes. Après le point de reprise, le témoin ne joue que des sélections ou des actions stationnaires. L'essai avec conservation joue en plus 20 marches, 13 activations et trois poussées. Aucun des deux bras ne retrouve une autre configuration de contrôle ni ne déplace de nouveau le miroir dans cette fenêtre.

Ce relevé renvoie au geste 24 du même préfixe. Les images officielles séparent une poussée locale et le déplacement ultérieur d'un corps distant. Parmi les deux modifications locales, une seule empreinte opaque de réflecteur se conserve intégralement. Le corps distant change de case et occupe ensuite un contrôle visible. La lecture retrouve ces faits avec les images ordonnées et s'abstient avec les seules images de début et de fin ou quand l'ordre est inversé. La preuve garde séparément la translation du réflecteur, la translation distante et la pression du récepteur. Le lien qui déclenche la translation distante reste à mesurer.


## Une empreinte pour proposer une question de contrôle

Le rejeu qui consomme aussitôt le réflecteur reconnu dans le retour ordonné du geste 24 conserve les six premières victoires. Il change la commande suivante au N7 et épuise encore 160 gestes. Reconnaître la fonction du réflecteur sous la superposition ouvre une autre recherche, mais ce seul classement ne trouve pas la topologie manquante.

Dans l'observation publique après 72 gestes, une seule surface candidate présente la même empreinte que le siège observé avant le déplacement du réflecteur. La surface est lisible comme terrain praticable et son rôle de contrôle reste indéterminé. Le moteur en fait une question à vérifier. Il compose cette empreinte avec la preuve indépendante du mouvement conjoint et conserve la pression du récepteur déjà mesurée. Le plan intermédiaire a cinq mouvements. Sa projection ne déclare aucun changement de porte préalable.

Sur le point de reprise reconstruit, le bras complet joue l'essai et occupe la surface au douzième geste. Les autres contrôles connus conservent leur pression. Un retour distant supplémentaire est observable. Le relevé physique indépendant confirme un changement de configuration des contrôles. À 32 gestes, retirer l'empreinte seule, le mouvement conjoint seul ou les deux supprime le changement. La suite de comparaison à 88 gestes ne donne aucune victoire. Le rejeu depuis N1 doit confirmer le chemin d'acquisition et de consommation des deux preuves par le même moteur.


## Rejeu chronologique de la question de contrôle

Le prototype acquiert ses preuves en jouant depuis N1 sous les mêmes plafonds que le moteur actif eecf6c4a. Les 473 gestes et les six empreintes de niveau jusqu'au N6 inclus concordent. Au N7, la première différence est le geste 25, où ACTION4 remplace ACTION6. Le vrai geste lié à la question de contrôle atteint la surface candidate à la révision 551. Le contrôle déjà tenu reste occupé, et le retour présente un effet distant supplémentaire. L'examen des effets physiques relève deux changements de configuration des contrôles après la mise en place du premier effet, sans déplacement supplémentaire du réflecteur. Le prototype et le moteur actif jouent chacun 160 gestes au N7, terminent à 6/8, et n'atteignent aucun des deux buts dans ce niveau.

Le prototype conserve le statut de question jusqu'au retour. L'identité visuelle du support seul ne constitue ni un effet attendu de la commande, ni une mesure de l'ouverture d'une porte. Dans le test de retrait, la portée de mouvement conjoint et l'empreinte sont deux préconditions indépendantes. La stabilité du contrôle déjà occupé est vérifiée séparément. Les retraits simples ou conjoints restent des essais au point de reprise reconstruit.

## Réviser un sous-but après la relâche

Sur ce point de reprise, deux signatures de tuiles changent après l'occupation du contrôle. Elles reviennent à leur forme précédente après sa libération, avec maintien du récepteur initial. L'exploration physique bornée depuis le premier nouvel état a examiné 4 382 observations et 18 498 transitions. Elle trouve une deuxième impulsion à profondeur neuf après un changement de configuration, et un changement de phase d'une plateforme. Le premier récepteur reste occupé. Aucun but supplémentaire n'est atteint à profondeur onze. Ce témoin sert à délimiter la question et ses commandes observables ne sont pas inscrites dans le moteur.

Le premier prototype d'essai déduit deux destinations de charge possibles du retour ordonné et replanifie après chaque geste. Au même point et à 32 gestes, il produit 13 poses publiques et 15 répétitions exactes. L'instrument montre qu'il alterne entre des routes de deux et trois mouvements, enchaînant les sélections. Le second prototype lie le suffixe de l'essai à la sélection confirmée et à la pose mesurée après chaque mouvement. Il produit 16 poses et 10 répétitions à budget égal, puis réfute réellement l'une des deux destinations sans établir un placement. Aucun des deux essais ne gagne le niveau.

La suite doit distinguer le rôle de la charge déplacée, le rôle de la case dont l'état change, et la direction d'un effet distant. Un changement visuel réversible mesure une condition. Le moteur doit encore établir quelle action ou quelle charge en fait une capacité utilisable, puis confronter la projection du plan au retour. Le gain borné du prototype est une réfutation supplémentaire et la suppression de cinq répétitions. La qualification d'un mécanisme de placement ou d'une nouvelle victoire reste ouverte.


### Retraits croisés des trois acquis

Les huit combinaisons sont jouées séparément depuis le même point physique reconstruit, à 32 gestes par bras. Les observations publiques du départ restent identiques. Les trois interventions retirent l'empreinte du support, la preuve de déplacement conjoint dans les mémoires de niveau et de transfert, ou l'attribution du premier récepteur à un contrôle. Avec les trois acquis, le backend enregistre deux changements de configuration des contrôles. Chacune des sept autres combinaisons donne zéro changement. Les huit bras épuisent leurs 32 gestes sans victoire. Cela établit la nécessité conjointe de ces preuves pour l'effet mesuré dans ce préfixe.

Une variante traite les deux signatures distantes répétables de l'état pressé comme des effets de contrôle possibles, au lieu de les compter parmi les charges sûres. Le nombre de charges détectées revient de quatre à deux dans cet état. Les deux surfaces deviennent candidates à un essai d'appui, mais le planificateur ne trouve pas de trajet jusqu'à elles en tenant le contrôle actif. Les deux bras terminent avec 16 poses publiques et 10 répétitions. La reconnaissance et l'accès restent donc deux difficultés distinctes.


Un troisième bras tente de substituer une charge à l'acteur qui tient le contrôle, pour libérer l'acteur avant l'accès. À 32 gestes, il porte l'exploration de 16 à 23 poses publiques et ramène les répétitions de 10 à 4. Il garde les deux changements de contrôle déjà connus et n'en obtient aucun de plus. À 88 gestes, 53 poses et 16 répétitions, il ne déplace pas le réflecteur et ne gagne pas. Le remplacement du détenteur reste une hypothèse de composition.

### Nouvelles références hors SS09

Avec eecf6c4a et les mêmes plafonds chronologiques, SWCH gagne N1 à N5 en 151 gestes, et ESCT gagne N1 à N5 en 93. Ces parcours étendent les références disponibles et ne peuvent fournir une victoire additionnelle sur ces préfixes. Ils sont séparés de la comparaison à deux bras SS03 et PORT.


## Une charge préparée ouvre un appui au retour

Un diagnostic séparé explore les transitions physiques à partir d'un état tenu. Il trouve une continuation gagnante en 31 gestes sur 13 242 états, après avoir préparé une charge dans un passage libéré, refermé le passage et déplacé les deux acteurs. Le point de reprise obtenu depuis N1 au geste 77 donne un témoin physique de 30 gestes. Ces recherches utilisent le simulateur pour établir des dépendances et des bornes. Le moteur reçoit les observations, les commandes autorisées et leurs retours.

Les deux formes distantes mesurées dans les retours de fermeture et de relâche sont des passages. Leur cadre et leur repère se superposent. La lecture géométrique du cadre fermé et des trois côtés de la forme ouverte permet de les proposer comme sites de préparation. À la première tentative, le miroir disparaît du décodeur, alors que ses six pixels opaques sont toujours visibles. Le moteur ne peut continuer qu'en retrouvant une seule correspondance de son empreinte observée.

Le plan qui charge un passage puis traite la réactivation comme un autre problème place correctement la charge. Au geste 24 du rejeu ciblé, un mouvement conjoint retire cette charge. Le déclenchement suivant change la phase sans effet sur le matériau. Le plan composé exige simultanément la charge et l'occupation du contrôle, et chaque sélection ou déplacement contresigne le suffixe. La première variante pouvait céder la main à une reconnaissance de couverture au milieu de cette préparation. La priorité au suffixe attesté laisse le même plan atteindre l'essai final.

Sur ce retour, le moteur distingue la commande locale, le départ de la charge, son arrivée voisine, puis la nouvelle forme de l'appui. L'arrivée porte la même empreinte intérieure que la charge préparée. Le nouvel appui est le seul candidat qui passe de sa forme inactive à sa forme active. L'accès aux deux buts conserve la charge arrivée et le premier récepteur. Une nouvelle action est revalidée à chaque observation.

Le point de reprise ciblé donne sa première victoire en 64 gestes. Les sept bras qui retirent la conservation de l'empreinte, la priorité au suffixe ou la réutilisation de l'appui, seuls ou ensemble, épuisent les mêmes 70 gestes sans victoire. Le bras privé seulement de la priorité et le bras privé seulement de la réutilisation peuvent encore confirmer le déplacement distant. Celui privé de l'empreinte ne confirme aucun déclenchement chargé. La version TypeScript 90d0d868 reproduit octet pour octet le reçu de commandes du bras complet au point de reprise.


### Première victoire chronologique et contrôle de transfert

Sous 160 gestes et 180 secondes actives par niveau, le prototype joue depuis N1 et gagne les sept premiers niveaux. Les six premières empreintes de trajectoire sont identiques à la référence eecf6c4a. N7 passe de 160 gestes sans victoire à une victoire en 128 gestes, après un vrai retour de déplacement distant et d'activation de l'appui. N8 est atteint, puis le watchdog arrête la partie à 147 gestes au plafond mural. La campagne donne 7/8. Elle ne prouve aucune résolution du dernier niveau.

SS08 N7 à froid compare eecf6c4a et 90d0d868. Le plafond reste 160 gestes et 180 secondes actives. Les deux bras perdent avec les mêmes 160 commandes autorisées, effets et empreintes. Le gain de résolution transféré est nul sur ce témoin. Le TypeScript et les 59 tests ciblés passent. La continuité exacte de 90d0d868 est suivie dans le run 46326565667. La continuité précédente 46324265630 qualifie le point antérieur, sans couvrir ce nouveau changement.


La campagne de 90d0d868 sans crochet expérimental se termine également à 7/8. Elle joue 761 commandes autorisées, dont 128 au N7 et 160 au N8. Les sept empreintes gagnantes reproduisent celles du prototype chronologique. Le bilan de référence à 6/8 garde les six mêmes empreintes.

### Première bifurcation du dernier niveau

Le rejeu complet de N8 produit 64 observations publiques, 72 répétitions exactes et six changements de contrôle. Aucune charge ne tient une case de commande et aucun acteur n'atteint un but. L'expérience de sélection depuis le départ à froid distingue deux corps sélectionnables et une troisième silhouette qui ne l'est pas. Retirer cette silhouette de la liste des acteurs après son vrai refus laisse la séquence physique inchangée dans les deux bras à 160 gestes. Cette correction locale ne suffit pas à faire progresser le niveau.

Depuis la même initialisation, le contrôle expérimental de chacune des cinq commandes physiques distingue trois marches, un contact avec déplacement de charge et changement de porte, et un retour stationnaire. Le cas de contact porte sur l'unique objet contrasté adjacent à l'acteur. Il apporte une autre preuve exploitable que l'occupation temporaire du contrôle par un acteur. Le prochain contrat doit comparer ces deux rôles de détenteur, puis vérifier la persistance de l'ouverture quand l'acteur s'éloigne. Le moteur ne reçoit ni la commande discriminante de ce diagnostic ni une trajectoire tirée du simulateur.

SS10 à SS25 demeurent sous scellés.


## Remplacer une pression temporaire par un maintien autonome

Le N8 reçoit un contour de contrôle appris au N7 dans un vrai retour de relâchement. L'empreinte conserve le fond et la structure relative des pigments. Elle désigne au N8, avec une autre teinte, la surface située au-delà d'une charge visible et d'une direction déjà mesurée. Le moteur propose le contact comme une question. Le retour ordonné atteste le déplacement de la charge avec son empreinte intérieure inchangée sous la superposition. Un changement distant compatible avec l'ouverture suit le mouvement local. Un second geste éloigne l'acteur et confirme que la charge et l'ouverture demeurent.

La première composition de l'accès conserve l'ouverture pendant onze gestes. Le douzième déplace la charge hors du contrôle. Le modèle de mouvement conjoint avait exclu l'entrée de la charge dans le milieu, alors que le vrai retour l'y entraîne. Inclure cette conséquence dans le modèle invalide l'arête quand la charge doit être maintenue. Une seconde hypothèse permet le déplacement d'un partenaire jusqu'à un site intermédiaire, sous les mêmes contrôles d'appui et de pose. La version complète compare le déplacement projeté au vrai retour avant de poursuivre.

Le diagnostic physique trouve, après les deux gestes de préparation, une suite de 19 gestes qui neutralise les deux sujets gênants et une autre de 42 gestes jusqu'à la victoire. La charge reste en place. Ces suites restent dans le diagnostic. Le moteur autonome reçoit les observations et les commandes publiques.

Huit bras du rejeu ciblé partent de la même observation et des mêmes acquis mesurés, sous 160 gestes autorisés. Les facteurs retirés sont la reconnaissance du contour, le risque que le mouvement conjoint entraîne une charge dans le milieu, et la possibilité du déplacement intermédiaire du partenaire.

| Retrait | Gestes pendant lesquels la charge tient effectivement le contrôle | Score |
|---|---:|---:|
| Aucun | 79 | Victoire en 79 gestes |
| Contour seul | 0 | Échec à 160 |
| Entraînement de la charge seul | 11 | Échec à 160 |
| Déplacement intermédiaire du partenaire seul | 15 | Échec à 160 |
| Entraînement et déplacement intermédiaire | 11 | Échec à 160 |
| Contour et au moins un autre facteur | 0 dans les trois bras | Échec à 160 |

La version TypeScript b9cf16db reproduit exactement les 79 commandes du bras complet. Deux tests de régression vérifient l'indépendance du maintien par charge et du déplacement du partenaire, puis refusent une translation conjointe qui consommerait la charge nécessaire. Le prototype chronologique depuis N1 termine **SS09 à 8/8** en **724 gestes autorisés**, dont 123 au N8. Les sept premières empreintes sont égales à celles de 90d0d868. Le N8 retrouve l'ouverture après une reprise. Ces résultats couvrent la preuve et la victoire sur SS09. Le même dispositif doit encore produire des gains indépendants à budget égal.


Le rejeu du commit b9cf16db depuis N1, sans crochets de diagnostic, confirme **8/8 sur SS09**. Il reproduit les **724 effets** du prototype, les **huit empreintes** et les mêmes deux resets, sans undo. Les gestes par niveau sont 130, 35, 49, 117, 22, 120, 128 et 123. Le moteur de référence 90d0d868 termine à 7/8, avec un N8 arrêté à 160 gestes. Les deux bras conservent le budget de 160 gestes et 180 secondes actives par niveau. La nouvelle victoire est obtenue après 123 gestes au N8, sans lecture des solutions du diagnostic.

La campagne de continuité 46326565667 sur 90d0d868 a réussi. Le run 46328790009 sur b9cf16db se termine à 28/28 groupes, agrégation comprise. L'évaluation de SS08 depuis N1 est un contrôle séparé et porte sur le même budget chronologique. SS10 à SS25 demeurent fermés.


### Comparaison hors SS09

Sur SS08 depuis N1, 90d0d868 et b9cf16db terminent tous les deux à **8/8 en 393 gestes**. Les 393 effets, les huit empreintes et le reset unique concordent. C'est un contrôle de continuité à pleine profondeur. Il ne change pas le nombre de victoires transférées, qui reste à zéro sur ce témoin. SC25 et COMB constituent le lot suivant, avec toutes leurs profondeurs et les mêmes plafonds par niveau. Les cas qui échouent dans le bras de référence serviront à vérifier des articulations différentes dans un autre contexte.


## Diversifier les liens entre preuves et mesurer le transfert

Le banc [sic-composed-handoff-reserve.mjs](../../../scripts/sic-composed-handoff-reserve.mjs) assigne une loi à chacune de six commandes dans huit graphes de dépendance. Les lois changent ce que la commande exige, conserve, produit ou invalide. Elles font aussi varier le retard de l'effet, l'acteur à qui le fait s'applique et le remplacement d'un détenteur par un autre. Une suite peut donc cesser d'être valide avec les mêmes commandes disponibles et le même but. Un interpréteur indépendant vérifie chaque état traversé et la longueur minimale avec un plafond commun de huit commandes et 256 états examinés.

| Dépendances | Affectations | Affectations solubles | Ordres gagnants distincts choisis | Échec détecté seulement en retirant plusieurs classes |
|---|---:|---:|---:|---:|
| Chaîne | 262 144 | 96 696 | 429 | 5 109 |
| Jonction parallèle | 262 144 | 169 513 | 368 | 348 |
| Réemploi | 262 144 | 162 882 | 452 | 328 |
| Cycle | 262 144 | 93 898 | 445 | 449 |
| Relais | 262 144 | 100 757 | 544 | 5 097 |
| Alternance | 262 144 | 169 666 | 627 | 118 |
| Deux maintiens | 262 144 | 146 430 | 472 | 171 |
| Preuves concurrentes | 262 144 | 113 315 | 227 | 12 432 |
| Total | 2 097 152 | 1 053 157 | | 24 052 |

Le composeur et l'interpréteur concordent sur toutes les affectations. L'interpréteur vérifie 6 442 368 transitions des plans retenus. Parmi ces plans, 823 916 changent l'acteur propriétaire d'un fait et 112 373 attendent un retour différé. Les ordres distincts sont dédupliqués par graphe. Les affectations de lois peuvent avoir des comportements équivalents sur les états atteignables, ce qui limite la portée du total brut.

Les sept retraits portent sur les préconditions, le maintien pendant l'action et la confirmation après l'action, seuls et combinés. Un essai sans plan après retrait compte séparément d'un plan invalide. Sur le cas 32 811 du graphe des preuves concurrentes, le maintien peut changer de détenteur. Le plan correct change d'abord le détenteur, puis exécute le transport. Retirer uniquement les préconditions ou uniquement le maintien conserve un plan admissible. Retirer ensemble ces deux classes fait passer le transport en premier et l'interpréteur le refuse. Le cas se reproduit avec `node scripts/sic-composed-handoff-reserve.mjs 1 competing-witnesses 32811`. Sans arguments, le script parcourt les 2 097 152 affectations.

### Rejeux natifs à budget égal

Tous les rejeux partent de N1 avec un worker, 160 gestes autorisés et 180 secondes actives par niveau.

- SC25 termine à 6/6 en 153 gestes sur 90d0d868 et b9cf16db. COMB termine à 6/6 en 90 gestes sur les deux. Les effets et les douze empreintes concordent.
- SIGN et SNAR atteignent déjà 6/6 sur b9cf16db, en 271 et 163 gestes. Ils mesurent la couverture du moteur actif dans ces deux familles à la profondeur testée.
- DC22 atteint 4/6 sur b9cf16db. Au N5, il épuise les 160 gestes après quatre niveaux gagnés en 187 gestes. Il dépense 36 commandes à mesurer des phases d'appui, et 25 commandes ne changent aucun pixel.

Le consensus sur le rail comporte deux modifications expérimentales. Il autorise la construction de tracés avec des vecteurs déjà acquis même si d'autres manquent, puis retient les emplacements communs aux tracés compatibles avec les arêtes déjà mesurées. Le premier effet divergent arrive au geste global 197, au N5/T10. Le bras augmente à 44 le nombre de commandes stationnaires et s'arrête à 4/6. Le fait de pouvoir projeter davantage de positions ne suffit donc pas à rendre leur usage pertinent. Cette articulation est rejetée dans cette forme.

La réutilisation d'un cycle à sa première fermeture intervient lorsque les phases vues sont distinctes et que le support de l'acteur est stable. Le moteur conserve la comparaison physique ordinaire sur chaque commande projetée. Premier écart au geste global 287, au N5/T100. Les gestes dédiés à mesurer des phases passent de 36 à 30 et le score reste à 4/6. Les quatre premières empreintes concordent dans les deux bras. La réduction des mesures ne produit pas de traversée supplémentaire. Le bras reste expérimental.

Sur la branche expérimentale au commit 714375be, les deux essais se reproduisent en réglant `SIC_SUPPORT_COMPOSITION_ARM` à `consensus` ou `first-closure`, puis en lançant `node --import ./scripts/sic-support-composition-ablation.mjs scripts/check-sic-chronological.mjs DC22 6 <reçu> 1 sic`. Utiliser `SIC_COMPARISON_ACTION_CAP=160` et `SIC_COMPARISON_TIME_CAP_MS=180000`. Le témoin utilise la même commande sans l'import.

Le rejeu instrumenté (`SIC_SUPPORT_COMPOSITION_ARM=audit`) reproduit les 347 effets et les cinq empreintes. Au premier appel du planificateur après la mesure des quatre cycles, il reste 31 gestes. Les périodes observées sont 6, 8, 2 et 2. Les quatre empreintes d'effet sont disjointes. Cette mesure écarte le chevauchement des effets comme explication de l'abstention à ce point. Le moteur possède dix positions de support et voit la cible. L'ordre actuel dépense le budget de mesure avant de tester quel préfixe de preuves autorise déjà un trajet entier.

Donner la priorité à un trajet déjà prouvé par les cycles acquis reproduit à lui seul les 347 effets du témoin. La version combinée utilise une première boucle observée avec une règle qui accepte deux phases intermédiaires de même apparence. Elle consacre 16 gestes aux mesures au lieu de 36. Elle effectue 18 marches planifiées avec les phases, dont 17 modifient effectivement le plateau. Au geste global 315, la dix-huitième marche rend un plateau stationnaire. Le moteur reprend les sondes du support. Les deux bras terminent à 4/6 et 347 gestes. Ils se reproduisent avec les modes `route-before-calibration` et `route-and-observed-loop` du même lanceur.

Le bras combiné échoue aussi au contrôle unitaire de conservation de la période 4 sous prolongation de la mesure avec deux phases visuellement égales. Une première fermeture peut servir d'hypothèse, et sa portée doit rester révisable en cours de mesure. Aucun de ces bras n'est intégré. Le premier échec après les 17 marches physiques devient le prochain point de départ pour tester la relation entre appui projeté, pas réellement possible et reprise de la traversée.

Le gain natif hors SS09 reste à zéro pour ces essais. SS10 à SS25 restent sous scellés.


## Vérifier les 100 jeux historiques avant de retenir un candidat

Le contrôle de continuité 46328790009 couvre 27 jeux dans 26 groupes de rejeu. Les 28 jobs incluent les contrats et l'agrégation. La campagne [46332080273](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46332080273) couvre les 100 jeux des quatre premiers groupes du catalogue. Elle porte sur les 636 niveaux et part de N1 avec un worker par jeu. Le commit audité f0e77f0b contient exactement l'arbre moteur de b9cf16db, qui résout SS09.

La [qualification historique](https://github.com/yannick-fontan-1981/sra-playground/blob/6877b0e9/docs/diagnostics/sic-coexistence-0aef4289.md) donne 636 niveaux et 15 295 gestes pour ces mêmes 100 jeux. Le nouveau contrôle extrait cette référence de l'archive vérifiée et conserve les budgets historiques par niveau. Il compare les gains, les arrêts, les gestes, les récupérations et les empreintes des retours physiques. Toute perte de niveau, exécution non scellée ou comparaison sous un autre budget fait échouer le contrôle. Une hausse des gestes ou des récupérations reste visible dans le verdict pour examen. Le comparateur a rendu la parité sur les 100 reçus de référence comparés à eux-mêmes. Un reçu remplacé par un échec de harnais a bien fait tomber le contrôle.

Les 20 reçus de lots audités individuellement donnent **100/100 jeux, 636/636 niveaux et 15 295 gestes**. Les 636 budgets et les 636 empreintes par niveau sont identiques à la référence. Les effets physiques concordent sur les 100 jeux. Aucun jeu ne consomme plus de gestes ou de récupérations. L'arbre moteur reste `4bee21476c5e9386ffd600a6a776cd451308d854` dans les 20 reçus. Le résultat qualifie ce moteur et sert de référence de continuité pour les prochains candidats.

### Quand une même apparence appartient à deux phases différentes

Le rejeu instrumenté du retour stationnaire de DC22 au geste global 315 confirme un sol homogène dans la vue publique, hors de la plateforme portée et hors des quatre empreintes de phase apprises. Le retour garde l'acteur immobile sans trame intermédiaire. Le modèle peut donc encore confondre la présence d'un sol avec la possibilité de l'atteindre depuis cette pose.

Une seconde erreur apparaît dans la composition du détour. Le bras qui clôt au premier retour apparent conserve les périodes 6, 6, 2, 2. Le témoin prolongé mesure 6, 8, 2, 2. Avec 176 gestes et 180 secondes, le bras à fermeture précoce reste à 4/6 et s'arrête à 176 gestes au N5. Les deux rejeux de référence à ce plafond s'arrêtent à la limite murale avant d'épuiser leurs gestes. Ce contraste montre le défaut de périodicité, avec un score inchangé dans les bornes observées. Il ne départage pas les bras jusqu'au plafond de gestes. Le contrôle historique plus large finit le N5 en 185 gestes, dont 37 après le pas stationnaire.

Une variante qui vérifie une observation de plus quand deux phases se ressemblent fait 19 mesures au lieu de 36. Elle déclenche 18 marches de phase, dont 17 modifient le plateau. Elle reste à 4/6 à 160 gestes et 180 secondes par niveau. Les quatre niveaux précédents gardent leurs reçus. Le rejeu séquentiel à 176 gestes et 240 secondes fixe un plafond identique pour le témoin et le candidat afin de lever l'ambiguïté des arrêts muraux observés sous charge.

Dans ce rejeu séquentiel, le témoin épuise les 176 gestes au N5. Le candidat gagne le N5 en **172 gestes**, après les 187 gestes des quatre niveaux précédents. Il se heurte au même retour stationnaire, puis conserve assez de gestes et de phases utilisables pour reprendre la traversée. Le premier changement de score hors SS09 est attribué à la combinaison qui raccourcit les mesures, contrôle l'ambiguïté de phase et recompose la traversée après un refus. La version intégrée est évaluée séparément sur les mêmes budgets ainsi que sur les 100 jeux historiques.

Sur SIGN, le même principe de fermeture anticipée change le choix dès N4/T9. La référence continue les acquisitions connues autour d'un marqueur stationnaire. Le candidat quitte ce parcours pour une pause à deux tours estimée sur le marqueur mobile. À 76 gestes et 180 secondes par niveau, les trois premiers niveaux restent identiques. La référence gagne le N4 en 22 gestes puis termine à 5/6. Le candidat épuise 76 gestes au N4 et reste à 3/6. Les dix tests du marqueur passent malgré cette perte native. Le mode `marker-confirmed-alias` conserve ce contre-exemple reproductible. Une périodicité plausible doit rester distincte d'une fenêtre de contact réellement attestée.

SS10 à SS25 restent sous scellés.


### Rejeu du gain et contraste sous observation partielle

Sur le commit intégré `25cc49fa`, DC22 part de N1 avec 176 gestes et 240 secondes par niveau. Le rejeu reproduit exactement les 535 effets et les six empreintes du prototype. Les cinq premiers niveaux sont gagnés, dont le N5 en 172 gestes. Le N6 atteint le plafond de gestes. La [campagne des 100 jeux sur cet arbre moteur](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46333818711) réussit à son tour. Les 636 budgets et les 636 niveaux concordent. La campagne dépense **15 282 gestes contre 15 295**, avec aucun jeu qui demande plus de gestes ou de récupérations. Les effets physiques des 99 autres jeux restent identiques. DC22 conserve ses six niveaux et passe de 630 à 617 gestes. Le N5 explique les 13 gestes gagnés, de 185 à 172.

Sur le même arbre moteur, un rejeu indépendant de SS09 depuis N1 avec 160 gestes, 180 secondes par niveau et un worker confirme **8/8 et 724 gestes**. Les 724 effets, les huit empreintes et les deux resets sans undo sont identiques à ceux de b9cf16db. SS10 à SS25 demeurent sous scellés.

Sur SIGN, laisser le rendez-vous fixe prouvé devant le cycle mobile encore provisoire évite la perte du N4. Au budget commun de 76 gestes et 180 secondes, la référence et le mode `marker-preserve-proven-choice` produisent tous les deux 266 effets identiques et gagnent cinq niveaux. Une variante qui anticipe uniquement les cycles de la famille du champ mobile gagne également cinq niveaux. Elle dépense 20 gestes supplémentaires au N5 et ses reçus divergent dès ce niveau. La période estimée peut servir à générer un essai futur. Elle ne justifie pas à elle seule de remplacer une action appuyée par des observations.

Le [banc des trois phases encore possibles](../../../scripts/sic-rival-phase-reserve.mjs) énumère 2 097 152 affectations de commandes. Le temps peut être piloté par une commande ou avancer de façon autonome. La sélection peut libérer un appui et le propriétaire de l'appui peut dépendre de la phase. Le moteur d'essai n'observe que les retours publics et garde une commande commune tant que les trois hypothèses concordent. Il sépare les suites uniquement lorsque leurs observations réellement produites divergent, sous le même plafond de six commandes dans tous les bras.

Parmi les 268 320 affectations comportant les trois mécanismes indispensables, 112 440 ne mènent pas au but depuis toutes les phases même avec leur identité connue. Les 155 880 autres donnent 45 600 solutions garanties avec les deux sources d'observation et 110 280 cas qui demeurent sans trajectoire garantie à ce budget. Avec chaque source seule, les totaux sont respectivement 28 920 et 23 160. **Dans 1 440 cas, les deux sources sont nécessaires**. Chaque politique gagnante est rejouée en vérifiant les branches et les effets autorisés dans tous les états qui partagent le retour. Le composeur de production contrôle aussi un échantillon indépendant de 872 affectations avec la phase connue. Ce banc vérifie la composition des preuves dans un modèle fini et le rejeu natif vérifie séparément le transfert.

Dans le cas 43 383 à horloge contrôlée et appui stable, l'une des observations distingue la phase intermédiaire, tandis que l'autre distingue la phase initiale. Chacune laisse un autre couple de phases à départager avant de choisir le détenteur. Les observations réunies permettent de choisir ce détenteur puis de lier sa sélection à l'appui et à la préparation. Quand la sélection libère l'appui, le même ordre doit placer la sélection avant l'installation de l'appui.

SS10 à SS25 restent sous scellés.


### Répartir les déplacements entre plusieurs pièces

ELAS fournit un blocage différent. Une pièce déjà sélectionnée était prioritaire même si son trajet coûtait davantage que la sélection puis le trajet d'une autre pièce. Le mode `stack-action-cost` compare la somme des gestes déjà modélisés. La pièce sélectionnée garde la priorité à coût égal. Le moteur doit toujours obtenir le vrai retour de sélection, puis vérifier le déplacement et la pile révélée à chaque pas.

| Plafond par niveau | Référence | Coût de sélection et de trajet | Premier niveau différent |
|---|---:|---:|---|
| 102 gestes, 180 secondes | 5/6, 263 gestes | 5/6, 258 gestes | N4 de 46 à 40 gestes |
| 40 gestes, 180 secondes | 3/6, 73 gestes | 4/6, 113 gestes | N4 gagné au geste 40 du niveau |

Les trois premiers niveaux ont les mêmes effets. Au geste global 40, le témoin continue à déplacer la pièce excédentaire déjà sélectionnée. Le candidat sélectionne un autre objet avec un trajet total moins coûteux. Le test à 40 a été choisi après le premier contraste pour vérifier que les gestes gagnés donnent un vrai gain de score à budget identique. Au plafond de 102, le N5 coûte un geste supplémentaire et les deux branches restent arrêtées au N6. L'ajout d'une affectation conjointe calculée pour les pièces de même couleur reproduit les 258 effets et les six empreintes du bras de coût au plafond de 102. Cette variation reste expérimentale. Le calcul du coût de sélection et de trajet est intégré seul dans le candidat 0e74f35a. Le rejeu à 40 gestes reproduit les 113 effets et les cinq empreintes du prototype, avec quatre niveaux gagnés. Le contrôle à 102 gestes reproduit les 258 effets du prototype. La [campagne du 0e74f35a](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46335455108) réussit sur les 100 jeux, 636 niveaux et 636 budgets, avec 15 277 gestes contre 15 295. DC22 et ELAS sont les deux seuls jeux dont les effets changent. ELAS conserve six niveaux à ses budgets historiques et passe de 268 à 263 gestes. Aucun jeu ne dépense plus de gestes ou de récupérations.


### Révéler une couche et placer la pièce excédentaire en un seul déplacement

Au N6 d'ELAS, la comparaison à 102 gestes s'arrête après 102 effets identiques pour la référence et le seul classement par coût. Onze sélections distinctes sont suivies d'un seul geste pour révéler une couche. La nouvelle variation évalue la destination de la pièce excédentaire au moment de ce geste. Une case de l'exemple encore vide peut servir d'appui provisoire si aucun objectif courant ne réclame la pièce déplacée. Le moteur mesure ensuite le vrai retour et conserve les couches. Il peut reprendre l'affectation après la découverte d'une pièce différente de celle attendue.

Au même budget préétabli de 102 gestes et 180 secondes, la variation limitée aux couches enterrées déjà identifiées reproduit les 258 effets de la référence. Inclure les couches encore inconnues donne **6/6 et 240 gestes**, contre 5/6 pour la référence. Les gestes par niveau sont 2, 9, 22, 35, 72 et 100. Les trois premiers niveaux gardent leurs effets. SS10 à SS25 restent sous scellés.

Les modes `stack-uncover-parking-observed` et `stack-uncover-parking-question` se reproduisent sur 1cc1223c. L'affectation à coût total minimal des pièces d'une même couleur a été mesurée séparément au plafond de 102. Le commit `dbed4b56` reproduit en lanceur ordinaire les 240 effets et les six empreintes de la variante, sans reset ni undo. La [campagne 46336344928](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46336344928) confirme **100/100 jeux et 636/636 niveaux** au même budget pour chacun. Les effets physiques des 98 autres jeux concordent. DC22 passe de 630 à 617 gestes et ELAS de 268 à 240. Le total passe de 15 295 à 15 254. Aucun jeu ne consomme plus de gestes ou de récupérations.

Le rejeu de SS09 utilise les octets du module du même commit avec les autres sources inchangées. À 160 gestes et 180 secondes par niveau, il conserve **8/8 en 724 gestes**, les mêmes effets, les huit empreintes et les deux resets. La résolution de SS09 et les gains de DC22 et ELAS correspondent à trois articulations différentes. SS09 transfère l'intention à l'acteur sélectionné puis maintient l'appui par une charge. DC22 vérifie des phases voisines avant de reprendre une traversée sur un appui mesuré. ELAS conserve la couche révélée tout en plaçant la pièce excédentaire pour un futur recouvrement.

BP35 constitue un autre contraste natif à 104 gestes et 180 secondes par niveau. Le passage d'une mémoire de tous les états produits à une mémoire des états retenus par le faisceau laisse les 391 effets identiques. Les deux bras gagnent huit niveaux et épuisent le plafond au N9. Un troisième bras préserve des représentants selon l'appui qui soutient la pose, la réversibilité disponible et le type du premier effet. Son rejeu isolé reproduit lui aussi les 391 effets et les neuf empreintes. Le bras qui l'associe à la nouvelle mémoire du faisceau reproduit aussi les 391 effets et les neuf empreintes. Les quatre bras terminent à 8/9 au même plafond. La variation de BP35 reste expérimentale.
