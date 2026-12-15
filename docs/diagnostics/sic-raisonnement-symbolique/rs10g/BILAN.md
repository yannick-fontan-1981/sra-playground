# 28 cohérences présupposées et 32 principes dans le même parcours de chaque jeu

[Conditions de la mesure et limites](README.md) · [Comparaisons](comparaisons.json) · [Détail par jeu des questions](questions.csv) · [Détail par jeu des calculs](appels.csv)

## Les 28 présuppositions

Une condition minimale autorise une question. Le résultat du test peut contredire la présupposition. Les conditions et les témoins renvoient à l’[inventaire](../rs09j/INVENTAIRE.md).

Les trois premières colonnes numériques comptent les jeux où la question apparaît à la source avant le geste, sur le nouveau retour et dans le registre des commandes exécutées. Les quatre dernières comptent les gestes de ce registre, ceux dont le plan montre aussi une ouverture à sa source, les retraits comparés et les choix différents. Une commande peut relever de plusieurs lignes. Le registre suit aussi des circuits qui ne passent pas par le lecteur des relations.

| Cohérence | Condition minimale | Avant | Retour | Jeux liés | Gestes liés | Aussi à la source | Retraits | Choix différents |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| C01 · Correspondance | Deux éléments distincts portent un même signe discriminant. | 64 | 29 | 0 | 0 | 0 | 0 | 0 |
| C02 · Complétude | Un motif se répète et une place attendue de ce motif est visible et vide. | 63 | 0 | 1 | 3 | 0 | 3 | 3 |
| C03 · Symétrie | Un axe est repérable et un élément se trouve hors de cet axe. | 20 | 0 | 0 | 0 | 0 | 0 | 0 |
| C04 · Conservation | Une grandeur mesurable est attachée à une entité qui peut être transformée. | 2 | 0 | 1 | 58 | 58 | 0 | 0 |
| C05 · Continuité | Deux segments distincts présentent des extrémités en contact et compatibles. | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| C06 · Exclusivité | Deux candidats distincts visent la même ressource délimitée. | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| C07 · Complémentarité | Un résultat a deux composantes distinctes et deux contributions disponibles couvrent ces composantes. | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| C08 · Dépendance | Une commande variable et un élément à deux états partagent un indice. | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| C09 · Utilité fonctionnelle | Un élément devient accessible et offre une interaction possible. | 5 | 28 | 0 | 0 | 0 | 0 | 0 |
| C10 · Progression | Un acquis est observable et il reste une obligation ouverte du même but. | 2 | 2 | 0 | 0 | 0 | 0 | 0 |
| C11 · Cohérence causale | Une intervention datée précède un changement observable dans le même intervalle. | 3 | 8 | 3 | 85 | 85 | 1 | 1 |
| C12 · Cohérence temporelle | Une même transition de phase est observée deux fois à intervalles comparables. | 0 | 2 | 2 | 8 | 0 | 0 | 0 |
| C13 · Cohérence informationnelle | Deux modèles compatibles prédisent des observations différentes pour le même essai disponible. | 10 | 1 | 12 | 146 | 128 | 43 | 42 |
| C14 · Cohérence du but | Un but présumé présente au moins deux contraintes distinctes. | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| C15 · Consensus | Deux modèles encore possibles recommandent indépendamment le même geste. | 6 | 0 | 2 | 10 | 10 | 0 | 0 |
| C16 · Réciprocité | Un effet orienté de A vers B a été observé et B peut agir en retour. | 1 | 0 | 1 | 3 | 3 | 0 | 0 |
| C17 · Réversibilité | Une transition est attestée et une opération de sens opposé est disponible. | 1 | 70 | 0 | 0 | 0 | 0 | 0 |
| C18 · Compensation | Deux contributions jouent sur une même grandeur bornée et l’une peut varier. | 4 | 0 | 1 | 58 | 58 | 0 | 0 |
| C19 · Substitution | Un corps occupe un contact et un autre corps de gabarit compatible est visible. | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| C20 · Équivalence fonctionnelle | Deux formes différentes offrent la même interface observable. | 2 | 0 | 2 | 3 | 3 | 3 | 3 |
| C21 · Composition | La sortie possible d’une opération correspond à l’entrée d’une autre. | 5 | 0 | 0 | 0 | 0 | 0 | 0 |
| C22 · Propagation | Une impulsion est plausible et un chemin de contact prolonge sa direction vers une cible distincte. | 2 | 1 | 0 | 0 | 0 | 0 | 0 |
| C23 · Synchronisation | Deux conditions variables distinctes concernent le même événement. | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| C24 · Provenance | Un fait a une source identifiée et une utilisation ultérieure est possible. | 13 | 28 | 7 | 170 | 170 | 4 | 4 |
| C25 · Persistance conditionnelle | Un effet actif coexiste avec une condition active dont on peut provoquer la fin. | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| C26 · Déblocage | Un accès est indisponible et une commande modifiable porte un indice lié à cet accès. | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| C27 · Minimalité | Un même ensemble comporte une relation satisfaite et une relation insatisfaite. | 6 | 0 | 0 | 0 | 0 | 0 | 0 |
| C28 · Hiérarchie des contraintes | Une opération envisagée requiert une condition manquante qu’une autre opération pourrait produire. | 6 | 0 | 0 | 0 | 0 | 0 | 0 |

**Question absente avant décision** · C08 · Dépendance, C12 · Cohérence temporelle, C25 · Persistance conditionnelle.

**Question ouverte avant le geste sans commande liée dans le registre** · C01 · Correspondance, C03 · Symétrie, C05 · Continuité, C06 · Exclusivité, C07 · Complémentarité, C09 · Utilité fonctionnelle, C10 · Progression, C14 · Cohérence du but, C17 · Réversibilité, C19 · Substitution, C21 · Composition, C22 · Propagation, C23 · Synchronisation, C26 · Déblocage, C27 · Minimalité, C28 · Hiérarchie des contraintes.

**Commandes liées sans comparaison** · C04 · Conservation, C12 · Cohérence temporelle, C15 · Consensus, C16 · Réciprocité, C18 · Compensation.

## Quand le choix change

À connaissances conservées dans la décision enregistrée, le moteur compare la commande émise à son alternative locale. La partie suit uniquement la première. Il faut une expérience distincte pour savoir comment finirait l’autre trajet.

| Cohérence retirée | Jeux où le choix change | Premier écart enregistré |
|---|---|---|
| C02 · Complétude | CONN | CONN L1, geste 6 du parcours, ACTION6:49,15 devient ACTION6:20,15 |
| C11 · Cohérence causale | ONDE | ONDE L2, geste 11 du parcours, ACTION6:47,1 devient ACTION6:45,35 |
| C13 · Cohérence informationnelle | CATR, CONN, DICO, ONDE, RECR, UPST | ONDE L2, geste 11 du parcours, ACTION6:47,1 devient ACTION6:45,35 |
| C20 · Équivalence fonctionnelle | CATR, UPST | UPST L1, geste 16 du parcours, ACTION6:8,31 devient ACTION6:21,10 |
| C24 · Provenance | CATR, ONDE, UPST | ONDE L2, geste 11 du parcours, ACTION6:47,1 devient ACTION6:45,35 |

## Les 32 principes

Chaque ligne compte les jeux dont un [calcul suivi](calculs.json) a été appelé, puis le nombre de gestes concernés, avec une colonne réservée aux préparations où au moins une question s’ouvre à la même source. Un appel peut conclure à une absence de preuve. La dernière colonne est le test à exiger pour chaque principe, indépendamment du nombre d’appels.

| Principe | Jeux | Avant le geste | Au retour | Gestes | Avec question avant | Test à exiger |
|---|---:|---:|---:|---:|---:|---|
| P01 · Départager | 10 | 10 | 0 | 187 | 130 | Opposer la moindre dépense immédiate au premier retour réellement discriminant. |
| P02 · Choix commun | 3 | 3 | 0 | 72 | 16 | Comparer les choix encore viables dans chaque modèle. Conserver l’ambiguïté lorsque le geste est commun. |
| P03 · Appartenance | 3 | 2 | 2 | 38 | 28 | Déplacer l’objet, garder le fond. Inverser ensuite les deux variations pour séparer marque et substrat. |
| P04 · Restauration | 70 | 1 | 70 | 6245 | 0 | Vérifier le retour de l’acteur, des charges et du contrôle avant de répéter une expérience. |
| P05 · Prémisse commune | 10 | 6 | 6 | 162 | 119 | Retirer une source et toutes ses copies dans deux stratégies de la même décision. |
| P06 · Possibilité créée | 1 | 1 | 1 | 22 | 1 | Établir quelle opération nouvelle devient admissible et contrôler son premier effet. |
| P07 · Information conservée | 0 | 0 | 0 | 0 | 0 | Rétablir la scène et comparer le coût avec et sans le fait appris pendant le détour. |
| P08 · Transfert de rôle | 4 | 4 | 0 | 12 | 7 | Changer la forme et les commandes. Vérifier le réemploi au premier geste utile et la révision locale. |
| P09 · Étapes | 12 | 12 | 1 | 267 | 235 | Distinguer le choix d’un acteur, la préparation et l’intervention sur le même plan interrompu. |
| P10 · Obligation créée | 2 | 2 | 2 | 120 | 61 | Provoquer un besoin par sa propre action, puis vérifier que le besoin expire au retour adéquat. |
| P11 · Viabilité | 1 | 1 | 0 | 31 | 31 | Rejeter une option qui condamne la suite. Distinguer limite de recherche et impossibilité. |
| P12 · État intermédiaire | 2 | 2 | 2 | 79 | 50 | Vérifier qu’une étape sans gain immédiat permet la suivante sur un terrain d’une autre famille. |
| P13 · Réserve | 2 | 2 | 0 | 86 | 64 | Comparer deux usages de réserve, dont un seul permet de satisfaire les obligations à venir. |
| P14 · Relève | 0 | 0 | 0 | 0 | 0 | Distinguer un effet continu d’un effet perdu puis rétabli pendant la relève. |
| P15 · Accès | 11 | 10 | 1 | 358 | 299 | Comparer l’ouverture visible, l’accès depuis la bonne position et la traversée. |
| P16 · Correction | 2 | 2 | 2 | 180 | 47 | Corriger un défaut tout en mesurant séparément chaque acquis préservé. |
| P17 · Composition | 6 | 6 | 1 | 160 | 141 | Permuter l’ordre des opérations et vérifier l’effet de chacune en gardant les autres conditions fixes. |
| P18 · Contraintes conjointes | 1 | 1 | 0 | 16 | 4 | Chercher une affectation conjointe quand plusieurs solutions locales sont incompatibles. |
| P19 · Réception | 3 | 0 | 3 | 107 | 0 | Comparer deux récepteurs plausibles. Exiger l’effet sur la bonne cible et suspendre en cas de masquage. |
| P20 · Effet et information | 5 | 5 | 3 | 147 | 79 | Séparer la valeur d’un effet visible de la réduction d’incertitude pour un choix futur. |
| P21 · Détour et attente | 2 | 2 | 0 | 52 | 0 | Comparer deux détours de durées différentes à destination et ressources égales. |
| P22 · Synchronisation | 2 | 2 | 1 | 62 | 24 | Déplacer l’arrivée d’un instant avant et après la fenêtre prévue, sans changer la géométrie. |
| P23 · Réaction | 2 | 2 | 2 | 36 | 26 | Prédire quel partenaire réagit. Distinguer réaction provoquée et simple mouvement concomitant. |
| P24 · Histoires compatibles | 2 | 1 | 2 | 43 | 13 | Garder séparés deux historiques de même image qui prévoient des suites différentes. |
| P25 · Effet tardif | 2 | 2 | 2 | 80 | 77 | Rattacher le retour retardé à la bonne impulsion en présence de deux causes candidates. |
| P26 · Réfutation locale | 4 | 0 | 4 | 82 | 0 | Contredire une seule propriété. Garder les autres preuves quand le sujet est retrouvé. |
| P27 · Option d’annulation | 2 | 2 | 2 | 11 | 10 | Comparer annulation, réparation et abandon à information conservée égale. |
| P28 · Interruption | 111 | 0 | 111 | 19558 | 0 | Vérifier que l’interruption suspend le plan sans transformer une absence de témoin en réfutation. |
| P29 · Comparaison appariée | 1 | 0 | 1 | 1 | 0 | Isoler une condition libre dans deux interventions dont tous les autres effets restent comparables. |
| P30 · Qualification | 17 | 11 | 11 | 470 | 120 | Distinguer le retour observé, le retour contradictoire et l’absence de mesure. |
| P31 · Progrès utile | 4 | 0 | 4 | 42 | 0 | Comparer deux effets confirmés dont un seul donne accès à la suite. |
| P32 · Valeur de l’information | 4 | 4 | 0 | 36 | 28 | Mesurer combien de décisions ultérieures réutilisent une distinction qui a coûté des gestes. |

**Calculs non rencontrés** · P07 · Information conservée, P14 · Relève.

P28 est consulté aussi quand un plan s’achève normalement. Sur 7901 retours où un geste restait prévu, 201 présentent une demande de clôture, un écart ou une limite hors changement de niveau. 1 rencontrent une frontière de niveau.

Les [compléments locaux](complements.json) sur SS10, SS11 et PRSM sont hors des 111 jeux et des totaux ci-dessus.
