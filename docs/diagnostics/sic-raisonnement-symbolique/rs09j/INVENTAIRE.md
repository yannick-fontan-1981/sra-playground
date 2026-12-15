# Les 28 cohérences présupposées et les 32 principes

[Conditions et témoins](../rs07d/README.md) · [111 jeux](../rs06m/README.md) · [Sept parcours](../rs09g/README.md) · [Retraits locaux](../rs09i/README.md) · [Tests proposés](questions.csv) · [Faits détaillés](inventaire.json)

La BCA ouvre une question dès que les relations minimales sont visibles. Une occurrence ne vaut ni confirmation ni preuve de son influence. Les principes décrivent des opérations que le moteur peut exercer sur ces questions.

## Cohérences

- 28 témoins reproduits et 75 retraits de prémisse. Plusieurs versions, y compris des observations guidées. Le retrait vérifie le minimum du témoin fourni.
- Sur les 111 jeux de 06M, 8 cohérences reliées à une exécution et 5 reliées à une différence de commande par retrait.
- Sur les sept parcours de 09G, 23 cohérences ouvertes et 11 reconnues dans une proposition. Les absentes sont C12, C15, C16, C17, C18.
- Sur la décision de 09I, 4 retraits changent le choix de la famille sur les trois présentations du même niveau. Le crédit sans chaque cohérence reste à mesurer.

Les trois premières colonnes chiffrées donnent des nombres de jeux. Pour 06M, il s’agit de commandes différentes lors du retrait. Pour 09G, il s’agit de questions ouvertes puis de propositions identifiées. La colonne 09I compte les présentations modifiées. Le contrôle de 09J ajoute les interventions réellement suivies sur SS13 L5 et les changements du premier choix du lecteur après retrait local sur trois présentations. Un tiret indique une absence de mesure dans ce périmètre. Zéro indique que le compteur du protocole est nul.

| Cohérence | Condition minimale | Exemple | 06M · choix /111 | 09G · ouverture /7 | 09G · offre /7 | 09I · choix /3 | 09J · gestes /38 | 09J · choix /3 |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| C01 · Correspondance | Deux éléments distincts portent un même signe discriminant. | COMB | — | 6 | 0 | — | 0 | — |
| C02 · Complétude | Un motif se répète et une place attendue de ce motif est visible et vide. | CONN | 1 | 6 | 0 | — | 0 | — |
| C03 · Symétrie | Un axe est repérable et un élément se trouve hors de cet axe. | SYME | — | 1 | 0 | — | 0 | — |
| C04 · Conservation | Une grandeur mesurable est attachée à une entité qui peut être transformée. | HANO | — | 2 | 1 | — | 0 | — |
| C05 · Continuité | Deux segments distincts présentent des extrémités en contact et compatibles. | GARE | — | 2 | 0 | — | 0 | — |
| C06 · Exclusivité | Deux candidats distincts visent la même ressource délimitée. | HANO | — | 1 | 1 | — | 0 | — |
| C07 · Complémentarité | Un résultat a deux composantes distinctes et deux contributions disponibles couvrent ces composantes. | SMLP | — | 2 | 1 | — | 0 | — |
| C08 · Dépendance | Une commande variable et un élément à deux états partagent un indice. | SS10 | 1 | 5 | 1 | — | 0 | — |
| C09 · Utilité fonctionnelle | Un élément devient accessible et offre une interaction possible. | KEYD | — | 1 | 0 | — | 0 | — |
| C10 · Progression | Un acquis est observable et il reste une obligation ouverte du même but. | SYME | — | 1 | 0 | — | 0 | — |
| C11 · Cohérence causale | Une intervention datée précède un changement observable dans le même intervalle. | COMB | — | 2 | 0 | — | 0 | — |
| C12 · Cohérence temporelle | Une même transition de phase est observée deux fois à intervalles comparables. | SMLP | — | 0 | 0 | — | 0 | — |
| C13 · Cohérence informationnelle | Deux modèles compatibles prédisent des observations différentes pour le même essai disponible. | COMB | 6 | 4 | 1 | 3 | 1 | 3 |
| C14 · Cohérence du but | Un but présumé présente au moins deux contraintes distinctes. | SMLP | — | 4 | 0 | — | 1 | — |
| C15 · Consensus | Deux modèles encore possibles recommandent indépendamment le même geste. | MIND | — | 0 | 0 | — | 0 | — |
| C16 · Réciprocité | Un effet orienté de A vers B a été observé et B peut agir en retour. | GARE | — | 0 | 0 | — | 0 | — |
| C17 · Réversibilité | Une transition est attestée et une opération de sens opposé est disponible. | SKBN | — | 0 | 0 | — | 0 | — |
| C18 · Compensation | Deux contributions jouent sur une même grandeur bornée et l’une peut varier. | RECR | — | 0 | 0 | — | 0 | — |
| C19 · Substitution | Un corps occupe un contact et un autre corps de gabarit compatible est visible. | HANO | — | 2 | 1 | — | 2 | 0 |
| C20 · Équivalence fonctionnelle | Deux formes différentes offrent la même interface observable. | UPST | 2 | 3 | 1 | 3 | 1 | 3 |
| C21 · Composition | La sortie possible d’une opération correspond à l’entrée d’une autre. | KEYD | — | 1 | 0 | — | 0 | — |
| C22 · Propagation | Une impulsion est plausible et un chemin de contact prolonge sa direction vers une cible distincte. | SK48 | — | 1 | 0 | — | 0 | — |
| C23 · Synchronisation | Deux conditions variables distinctes concernent le même événement. | SMLP | — | 1 | 0 | 3 | 1 | 3 |
| C24 · Provenance | Un fait a une source identifiée et une utilisation ultérieure est possible. | COMB | — | 3 | 0 | 3 | 0 | 3 |
| C25 · Persistance conditionnelle | Un effet actif coexiste avec une condition active dont on peut provoquer la fin. | SS10 | 1 | 4 | 1 | — | 0 | — |
| C26 · Déblocage | Un accès est indisponible et une commande modifiable porte un indice lié à cet accès. | KEYD | — | 1 | 1 | — | 0 | — |
| C27 · Minimalité | Un même ensemble comporte une relation satisfaite et une relation insatisfaite. | SYME | — | 2 | 1 | — | 0 | — |
| C28 · Hiérarchie des contraintes | Une opération envisagée requiert une condition manquante qu’une autre opération pourrait produire. | KEYD | — | 2 | 1 | — | 1 | — |

## Principes

**32 sur 32** disposent d’un calcul classé partagé dans la [revue des opérations](../rs05k7/operations.md). Les associations ci-dessous sont des expériences proposées. Le partage du calcul ne suffit pas à établir son effet sur une décision.

| Principe | Calcul partagé | Cohérences à éprouver | Épreuve discriminante |
| --- | --- | --- | --- |
| P01 · Départager | oui | C13 | Opposer la moindre dépense immédiate au premier retour réellement discriminant. |
| P02 · Choix commun | oui | C15, C13 | Comparer les choix encore viables dans chaque modèle. Conserver l’ambiguïté lorsque le geste est commun. |
| P03 · Appartenance | oui | C01, C03, C20 | Déplacer l’objet, garder le fond. Inverser ensuite les deux variations pour séparer marque et substrat. |
| P04 · Restauration | oui | C17, C04 | Vérifier le retour de l’acteur, des charges et du contrôle avant de répéter une expérience. |
| P05 · Prémisse commune | oui | C24, C15 | Retirer une source et toutes ses copies dans deux stratégies de la même décision. |
| P06 · Possibilité créée | oui | C09, C26 | Établir quelle opération nouvelle devient admissible et contrôler son premier effet. |
| P07 · Information conservée | oui | C13, C24 | Rétablir la scène et comparer le coût avec et sans le fait appris pendant le détour. |
| P08 · Transfert de rôle | oui | C20, C24 | Changer la forme et les commandes. Vérifier le réemploi au premier geste utile et la révision locale. |
| P09 · Étapes | oui | C24, C21 | Distinguer le choix d’un acteur, la préparation et l’intervention sur le même plan interrompu. |
| P10 · Obligation créée | oui | C02, C28, C10 | Provoquer un besoin par sa propre action, puis vérifier que le besoin expire au retour adéquat. |
| P11 · Viabilité | oui | C28, C06 | Rejeter une option qui condamne la suite. Distinguer limite de recherche et impossibilité. |
| P12 · État intermédiaire | oui | C21, C28 | Vérifier qu’une étape sans gain immédiat permet la suivante sur un terrain d’une autre famille. |
| P13 · Réserve | oui | C04, C18 | Comparer deux usages de réserve, dont un seul permet de satisfaire les obligations à venir. |
| P14 · Relève | oui | C19, C25 | Distinguer un effet continu d’un effet perdu puis rétabli pendant la relève. |
| P15 · Accès | oui | C26, C05 | Comparer l’ouverture visible, l’accès depuis la bonne position et la traversée. |
| P16 · Correction | oui | C27, C17 | Corriger un défaut tout en mesurant séparément chaque acquis préservé. |
| P17 · Composition | oui | C21, C07 | Permuter l’ordre des opérations et vérifier l’effet de chacune en gardant les autres conditions fixes. |
| P18 · Contraintes conjointes | oui | C06, C07, C14 | Chercher une affectation conjointe quand plusieurs solutions locales sont incompatibles. |
| P19 · Réception | oui | C11, C22 | Comparer deux récepteurs plausibles. Exiger l’effet sur la bonne cible et suspendre en cas de masquage. |
| P20 · Effet et information | oui | C13, C10 | Séparer la valeur d’un effet visible de la réduction d’incertitude pour un choix futur. |
| P21 · Détour et attente | oui | C12, C28 | Comparer deux détours de durées différentes à destination et ressources égales. |
| P22 · Synchronisation | oui | C12, C23 | Déplacer l’arrivée d’un instant avant et après la fenêtre prévue, sans changer la géométrie. |
| P23 · Réaction | oui | C16, C22 | Prédire quel partenaire réagit. Distinguer réaction provoquée et simple mouvement concomitant. |
| P24 · Histoires compatibles | oui | C11, C15 | Garder séparés deux historiques de même image qui prévoient des suites différentes. |
| P25 · Effet tardif | oui | C12, C11 | Rattacher le retour retardé à la bonne impulsion en présence de deux causes candidates. |
| P26 · Réfutation locale | oui | C13, C20 | Contredire une seule propriété. Garder les autres preuves quand le sujet est retrouvé. |
| P27 · Option d’annulation | oui | C17, C24 | Comparer annulation, réparation et abandon à information conservée égale. |
| P28 · Interruption | oui | C24, C28 | Vérifier que l’interruption suspend le plan sans transformer une absence de témoin en réfutation. |
| P29 · Comparaison appariée | oui | C08, C25 | Isoler une condition libre dans deux interventions dont tous les autres effets restent comparables. |
| P30 · Qualification | oui | C11, C24 | Distinguer le retour observé, le retour contradictoire et l’absence de mesure. |
| P31 · Progrès utile | oui | C09, C10 | Comparer deux effets confirmés dont un seul donne accès à la suite. |
| P32 · Valeur de l’information | oui | C13, C15 | Mesurer combien de décisions ultérieures réutilisent une distinction qui a coûté des gestes. |

## Résultats après 09J

- [09K · C15, C13 et P02](../rs09k/README.md) · Sur GMAP, RLAI et RSRV, 13 décisions à explications multiples et 100 options vérifiées. Dix gestes accompagnés par C15. Sur RSRV L3, un accord local est écarté faute de suite sélectionnable. Les trois jeux restent à 18 crédits en 103 gestes. Les colonnes du tableau des cohérences conservent leurs périmètres historiques.
- [09L · C12, P21 et P22](../rs09l/README.md) · Sur SIGN et SMLP, 47 préparations puis huit interventions datées à parcours inchangés. En retirant la seconde occurrence sur SIGN, le geste 132 change et L4 atteint son plafond. P22 rejoint les calculs partagés.
- [09M · P21, P22 et limite de C12](../rs09m/README.md) · Les décisions sur le temps d’un détour s’étendent aux commandes de durée variable. EVAS conserve ses 86 gestes, les 14 clics chronométrés passent sous six décisions. La projection d’une phase seule ne justifie aucun crédit pour C12.
- [09N · C16, C13 et P23](../rs09n/README.md) · Sur GARE, 21 attentes de réciprocité, quatre testables, trois éprouvées et aucun choix modifié. Le retrait de C16 ou de C13 change le choix dans trois dispositions construites à effort égal.
- [09O · P23 et C13](../rs09o/README.md) · FUIT conserve ses six niveaux en 182 gestes contre 190. La préférence pour un test séparant les prédictions au geste 12 économise huit gestes au premier niveau. Sur 37 réponses comparables, 30 admettent les deux modèles et deux restent ambiguës.
- [09P · C17 et P04](../rs09p/README.md) · REGN donne six retours compatibles et trois répétitions probantes. SKBN ramène trois fois le personnage sans rétablir les charges. Seule la preuve de la commande testée est réutilisable.
- [09Q · P13, C04 et C18](../rs09q/README.md) · SB26 conserve ses 124 gestes en 44 décisions. Sans la conservation de la marque ou sans la compensation, les dix séries se limitent chacune au premier clic. RECR reprend le même calcul de réserve sur 39 décisions et reproduit le classement antérieur.
- [09R · P26 et C13](../rs09r/README.md) · FUIT conserve le modèle conditionnel après un désaccord. Le geste 24 change, 16 décisions au lieu de 19 et cinq écarts au lieu de sept en 40 gestes. Retirer la justification retrouve le parcours de 09O. Sur GARE trois réponses sont départagées, 18 restent sans essai.
- [09S · P09 et P19](../rs09s/README.md) · 107 réceptions observées, 96 départs vérifiés et 11 quotas illisibles sur trois jeux. C11 et C24 soutiennent chacun les 80 continuations de SB26 pour les mêmes dix séries. Six crédits de COLM ont aussi un témoin de réception distinct.
- [09T · P05 et C15](../rs09t/README.md) · Sur 13 gestes communs, dix questions C15 et toujours une lecture de départ. Dans les grilles, 27 retraits sur 192 changent la justification d’un réemploi. Quatorze duplications auraient gonflé le compteur antérieur sur des décisions distinctes.
- [09U · P29, C08 et C25](../rs09u/README.md) · SS10 L2 garde la sortie directe. Sur SS15 L4 les quatre relâchements sont suivis de quatre fermetures. Les deux lectures nécessaires à chaque rôle sont contrôlées avant transfert.
- [09V · P11, C07 et C14](../rs09v/README.md) · Les preuves de chaque paire doivent admettre une même affectation. 65 groupes observés sur SMLP et HDLE, 15 déplacements collectifs reliés aux prises de la même série. Les 328 210 cas construits concordent avec l’énumération.
- [09W · P16, C27, C10 et C18](../rs09w/README.md) · 52 corrections portent sur des acquis identifiés. 22 prévoient un emprunt. En regroupant les réévaluations, six rétablissements sont visibles et quatre restent à vérifier à une frontière.
- [09X · P10, C11 et C28](../rs09x/README.md) · Les dix pertes temporaires de 09W sont observées puis réparées à échéance, dont quatre sur une image finale. Vingt décisions réutilisent les deux sources de création. Trente variantes physiques isolent le rôle local et la réussite globale.
- [09Y · P12, C21, C28 et C09](../rs09y/README.md) · Six libérations et cinq arrivées mesurées, dont une après deux libérations. À 71 gestes VOIS L6 passe de cinq pertes à une, de 14 sélections à dix, mais de 16 décisions à 24.
- [09Z · P31, C10 et C24](../rs09z/README.md) · VOIS garde ses 196 gestes avec 61 décisions contre 74. SS08 et SS09 séparent les premières mesures des répétitions. SS09 change trois commandes en L1 et reconnaît une arrivée utile au dernier geste de L8.
- [10A · P20 et C13](../rs10a/README.md) · DICO conserve 6 niveaux en 52 gestes. Retirer le contraste bloque au cinquième après 212 gestes. Sur RLAI et RSRV, cinq départs perdent une garantie de suite commune ou adaptative sans changer le premier geste.
- [10B · P03, C01 et C03](../rs10b/README.md) · CLRS et R11L conservent douze niveaux. Le retrait de C01 bloque le premier niveau des deux jeux et celui de C03 bloque le départ de R11L. HDLE distingue le motif fixe au geste 140.
- [10C · P07, C13, C24 et C25](../rs10c/README.md) · Vingt reprises s’appuient sur 41 observations. Dans les contrôles, l’oubli de la réponse entraîne 17 échecs sur 19 salles et fait répéter le retrait sur SS10 L2.
- [10D · P27, C17 et C24](../rs10d/README.md) · Les 622 arbitrages retrouvent les coûts et décisions de la règle directe informée. Les 20 annulations sont confirmées dans le service, ainsi que les deux retraits. Dans SS10 le trajet de réparation remplace le retour si la preuve manque.
- [10E · P24 et C12](../rs10e/README.md) · À rythme identique le retrait de la phase arrête SIGN en L4 et SMLP en L5. Avec la phase, les douze niveaux gardent leurs 330 gestes.
- [10F · P25, C11 et C24](../rs10f/README.md) · Les 75 lectures qualifiées relient 25 placements et 69 contributions antérieures à leurs origines. Le retrait d’une preuve coûte cinq gestes à MOTO et bloque WEAV L2 dans son budget.
- [10G · Table des 28 cohérences et des 32 principes](../rs10g/BILAN.md) · 111 jeux et 720 crédits en 19 558 gestes. 25 ouvertures avant décision, 10 cohérences liées, 5 sensibles aux retraits. 30 calculs observés. Les colonnes historiques de 06M sont conservées.
- [10H · C08, C25, C13 et P32](../rs10h/README.md) · SS10 L2 coûte 61 gestes avec les appuis vérifiés et 85 en retirant le lien de C25 pendant la comparaison. P07 conserve la fermeture après une annulation. Deux changements de vue conservent le coût de 61.
- [10I · C08, C25, C13 et P15](../rs10i/README.md) · Une ouverture reste-t-elle nécessaire après la libération de son appui ? SS05 conserve huit crédits. Le retrait du lien en miroir coûte le premier crédit.
- [10J · C04, C26, C17, P13, P27 et P07](../rs10j/README.md) · Préserver les possibilités après une transformation. Coût mesuré de la direction réemployée à undo égal sur trois variantes de SS05.
- [10K · C01, C10, C13, C24, C27 et P05, P16, P20](../rs10k/README.md) · PRSM, six crédits en 28 gestes. L’absence de comparaison informative en coûte deux. Le retrait d’une preuve dans les réponses du L1 en coûte six.
- [10L · C01, C11, C24 et P08, P26](../rs10l/README.md) · PRSM garde un accès sans lecture et une lecture sans accès. Les deux preuves modifient les commandes. 26 gestes contre 28.
- [10M · C07, C14, C23 et C26](../rs10m/README.md) · SMLP L2 de 28 à 3 gestes. Deux décisions changent si une contribution, la synchronisation ou le lien du passage perd sa preuve.
- [10N · C06, C19 et C05](../rs10n/README.md) · P11 remplace la recherche spécialisée de deux lecteurs. P06 et P14 distinguent vacance, réemploi et rétablissement. HANO 4 en 60, trois vues, 180 retours. À budget complet la préférence raccourcit le calcul sans changer le geste.
- [10O · C21, C26, C28, C24, C01 et C03](../rs10o/README.md) · P17 suit chaque usage jusqu’à confirmation ou expiration. C01 et C03 retrouvent un cadre plus grand que la zone transférée. KEYD, 6 crédits en 153 gestes sur trois vues. Après échange des axes, 2 puis 6 crédits.
- [10P · C09, C20, C21, C24 et C28](../rs10p/README.md) · HOLE, 6 crédits en 78 clics. Sur les 28 transferts de la vue ordinaire, retirer C20, C24 ou la preuve raccourcit chaque série. C09 vérifie la possibilité créée. Les cinq régions satisfaites en même temps ne reçoivent aucun clic.
- [10Q · C01, C03, C20 et C24](../rs10q/README.md) · Un même contour active le transfert dans deux familles. Sur GARE les huit retraits du masque changent le point essayé, les deux reflets butent encore au L1.
- [10R · C13, C15, P20 et P32](../rs10r/README.md) · Dans 17 essais sur GARE, 8 commandes différentes à état égal. Les deux reflets passent de zéro à six niveaux. Une transposition réservée se bloque au troisième.
- [10S · C05, C01, C24 et C16](../rs10s/README.md) · 160 lectures suspendues sans C05, dont 16 transferts suspendus également sans C01 ou C24. Les dix épreuves de réponse ont une seule commande admissible.
- [10T · Les 28 présuppositions](../rs10t/README.md) · 27 ouvertes avant une commande sur 75 jeux, 21 rattachées à des gestes et 20 avec une conséquence sur une proposition lors des retraits locaux.

La séparation des phases de P09 est mesurée sur [09J](README.md). Les dossiers de chaque étape précisent les contrôles et les limites du transfert.
