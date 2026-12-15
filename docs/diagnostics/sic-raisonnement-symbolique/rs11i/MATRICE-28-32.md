# Les 28 cohérences et les 32 principes à la pause

[Rapport transversal](RAPPORT-AVANCEMENT.md) · [Conditions déclarées](../rs04/catalogue.json) · [Inventaire des expériences](../rs09j/INVENTAIRE.md) · [Calculs et preuves par principe](../rs05k7/operations.md)

## Comment lire les deux tableaux

La [campagne RS-10T](../rs10t/BILAN.md) mesure 111 jeux. La dernière colonne numérique provient d’une autre expérience, le [retrait local sur HDL3 L4](impact.json) en RS-11I. Seule la partie de référence est créditée. Les compteurs ne s’additionnent ni entre protocoles ni entre lignes. Un zéro s’applique au périmètre mesuré. Le tiret indique une opération hors du protocole de retrait L4.

## BCA · Qu’est-ce qui autorise à poser la question ?

Le minimum est celui du catalogue de travail. Il décrit une condition suffisante pour envisager une relation, sans garantir sa vérité ni son caractère minimal pour tout jeu. Les [75 retraits de prémisses](../rs09j/INVENTAIRE.md) portent sur les témoins fournis.

- **Avant / retour** compte les jeux où la question est ouverte avant l’action puis ceux où elle apparaît à la lecture du retour.
- **Liés** compte les jeux où au moins une commande exécutée cite la cohérence. **Choix** compte les gestes dont le choix intégré change lors de son retrait. Pour connaître le nombre de comparaisons effectivement disponibles, voir le [registre détaillé](../rs10t/coherences.csv). Une absence de comparaison ne permet pas de conclure à l’inutilité.
- **Lecteur isolé** donne les nombres de premières commandes différentes, de suites différentes à première commande égale et de suspensions, sur le total des essais de la ligne. Le reste correspond aux seuls changements de critère ou à une absence d’écart. Un autre lecteur pourrait remporter l’arbitrage.
- **L4** compte les phases de proposition ou de lecture du résultat affectées par le retrait ponctuel. Certaines phases évaluent la décision suivante. Plusieurs phases peuvent donc dépendre du même geste.

| Cohérence | Disposition minimale | Avant / retour | Liés | Choix | Lecteur isolé | L4 |
|---|---|---:|---:|---:|---:|---:|
| C01 · Correspondance | Deux éléments distincts portent un même signe discriminant. | 64 / 29 | 1 | 0 | 3 / 0 / 7 sur 11 | 12 |
| C02 · Complétude | Un motif se répète et une place attendue de ce motif est visible et vide. | 63 / 0 | 1 | 3 | 1 / 0 / 0 sur 1 | 0 |
| C03 · Symétrie | Un axe est repérable et un élément se trouve hors de cet axe. | 21 / 0 | 0 | 0 | 1 / 0 / 16 sur 35 | 0 |
| C04 · Conservation | Une grandeur mesurable est attachée à une entité qui peut être transformée. | 3 / 0 | 2 | 0 | 0 / 2 / 17 sur 36 | 0 |
| C05 · Continuité | Deux segments distincts présentent des extrémités en contact et compatibles. | 1 / 0 | 1 | 0 | 0 / 0 / 9 sur 9 | 0 |
| C06 · Exclusivité | Deux candidats distincts visent la même ressource délimitée. | 3 / 0 | 0 | 0 | 0 / 0 / 0 sur 28 | 0 |
| C07 · Complémentarité | Un résultat a deux composantes distinctes et deux contributions disponibles couvrent ces composantes. | 1 / 0 | 1 | 0 | 1 / 0 / 2 sur 15 | 3 |
| C08 · Dépendance | Une commande variable et un élément à deux états partagent un indice. | 1 / 1 | 1 | 0 | 0 / 0 / 0 sur 0 | 0 |
| C09 · Utilité fonctionnelle | Un élément devient accessible et offre une interaction possible. | 5 / 29 | 3 | 0 | 0 / 0 / 6 sur 12 | 2 |
| C10 · Progression | Un acquis est observable et il reste une obligation ouverte du même but. | 2 / 2 | 0 | 0 | 0 / 0 / 10 sur 10 | 0 |
| C11 · Cohérence causale | Une intervention datée précède un changement observable dans le même intervalle. | 3 / 9 | 3 | 1 | 0 / 0 / 0 sur 0 | 20 |
| C12 · Cohérence temporelle | Une même transition de phase est observée deux fois à intervalles comparables. | 0 / 2 | 2 | 0 | 0 / 0 / 0 sur 0 | 0 |
| C13 · Cohérence informationnelle | Deux modèles compatibles prédisent des observations différentes pour le même essai disponible. | 11 / 1 | 12 | 42 | 12 / 11 / 0 sur 30 | 30 |
| C14 · Cohérence du but | Un but présumé présente au moins deux contraintes distinctes. | 2 / 0 | 1 | 0 | 0 / 0 / 15 sur 16 | 3 |
| C15 · Consensus | Deux modèles encore possibles recommandent indépendamment le même geste. | 7 / 0 | 3 | 0 | 1 / 0 / 8 sur 28 | 0 |
| C16 · Réciprocité | Un effet orienté de A vers B a été observé et B peut agir en retour. | 1 / 0 | 1 | 0 | 0 / 0 / 0 sur 5 | 0 |
| C17 · Réversibilité | Une transition est attestée et une opération de sens opposé est disponible. | 1 / 70 | 0 | 0 | 0 / 0 / 0 sur 7 | 0 |
| C18 · Compensation | Deux contributions jouent sur une même grandeur bornée et l’une peut varier. | 4 / 0 | 1 | 0 | 0 / 2 / 19 sur 38 | 0 |
| C19 · Substitution | Un corps occupe un contact et un autre corps de gabarit compatible est visible. | 2 / 0 | 0 | 0 | 0 / 0 / 0 sur 16 | 0 |
| C20 · Équivalence fonctionnelle | Deux formes différentes offrent la même interface observable. | 3 / 0 | 3 | 3 | 2 / 6 / 0 sur 8 | 0 |
| C21 · Composition | La sortie possible d’une opération correspond à l’entrée d’une autre. | 5 / 0 | 1 | 0 | 0 / 0 / 17 sur 30 | 6 |
| C22 · Propagation | Une impulsion est plausible et un chemin de contact prolonge sa direction vers une cible distincte. | 2 / 1 | 0 | 0 | 0 / 0 / 4 sur 11 | 4 |
| C23 · Synchronisation | Deux conditions variables distinctes concernent le même événement. | 1 / 0 | 1 | 0 | 1 / 0 / 2 sur 15 | 0 |
| C24 · Provenance | Un fait a une source identifiée et une utilisation ultérieure est possible. | 18 / 28 | 12 | 4 | 5 / 15 / 5 sur 76 | 32 |
| C25 · Persistance conditionnelle | Un effet actif coexiste avec une condition active dont on peut provoquer la fin. | 1 / 0 | 0 | 0 | 0 / 0 / 0 sur 0 | 0 |
| C26 · Déblocage | Un accès est indisponible et une commande modifiable porte un indice lié à cet accès. | 4 / 0 | 1 | 0 | 3 / 0 / 12 sur 15 | 0 |
| C27 · Minimalité | Un même ensemble comporte une relation satisfaite et une relation insatisfaite. | 6 / 0 | 1 | 0 | 0 / 2 / 18 sur 45 | 12 |
| C28 · Hiérarchie des contraintes | Une opération envisagée requiert une condition manquante qu’une autre opération pourrait produire. | 6 / 0 | 2 | 0 | 0 / 0 / 21 sur 35 | 6 |

**Priorités de mesure.** Dans le contrôle isolé, C08, C11, C12 et C25 n’ont aucun essai. Pour C06, C16, C17 et C19, les essais n’ont changé ni première commande, ni suite, ni suspension. Il faut conserver les distinctions entre protocoles. C11 a changé un choix intégré. C12 intervient depuis dans [SIGN et SMLP](../rs10u/README.md), C17 dans [un détour provoqué](../rs11h/recovery.json), C08, C19 et C25 dans [l’étude des ouvertures et des relais](../rs10z/README.md). La prochaine preuve utile pour ces cas serait une modification du choix final après concurrence entre lecteurs, sur un exemple réservé.

## Principes · Quelle opération est réellement appelée ?

**Jeux** est le nombre de jeux distincts avec au moins un appel au calcul commun. **Avant / retour** distingue les jeux où il est appelé avant la commande et au retour. Un jeu peut appartenir aux deux groupes. **Gestes** compte les commandes avec appel. **L4** reprend la définition précédente. Les exemples renvoient à plusieurs révisions, détaillées dans la [revue des opérations](../rs05k7/operations.md) et dans le [registre des appels](../rs10t/principes.csv).

| Principe | Jeux | Avant / retour | Gestes | L4 | Fonction et point de vigilance |
|---|---:|---:|---:|---:|---|
| P01 · Départager | 9 | 9 / 0 | 185 | — | Comparer deux essais dont les premières images coïncident. CWSE. |
| P02 · Choix commun | 4 | 4 / 0 | 76 | — | Conserver les suites possibles de chaque recommandation. RSRV. |
| P03 · Appartenance | 4 | 3 / 2 | 42 | — | Attribuer une marque à son porteur malgré un reflet ou un masque. CLRS et HDLE. |
| P04 · Restauration | 70 | 1 / 70 | 6231 | — | Vérifier la propriété restaurée. Un retour visuel partiel peut tromper. REGN et SKBN. |
| P05 · Prémisse commune | 12 | 8 / 6 | 168 | — | Détecter les accords qui reposent sur une source unique. |
| P06 · Possibilité créée | 3 | 3 / 3 | 28 | — | Distinguer une possibilité créée de son utilisation effective. |
| P07 · Information conservée | 0 | 0 / 0 | 0 | — | Retrouver les preuves après retour. Mesures ciblées [SIGN et SMLP](../rs10u/README.md), puis [HDL3](../rs11h/recovery.json). |
| P08 · Transfert de rôle | 6 | 6 / 3 | 57 | — | Réaffecter un rôle à une autre instance compatible. [PRSM](../rs10l/README.md). |
| P09 · Étapes | 16 | 16 / 1 | 416 | — | Suivre séparément la sélection, la préparation et la validation. SB26 et COLM. |
| P10 · Obligation créée | 2 | 2 / 2 | 120 | — | Dater le besoin créé par un geste et vérifier sa réparation avant échéance. |
| P11 · Viabilité | 2 | 2 / 0 | 63 | — | Différencier conflit, offre absente et limite de recherche. |
| P12 · État intermédiaire | 2 | 2 / 2 | 79 | — | Relier un état de préparation au placement qui en a besoin. |
| P13 · Réserve | 2 | 2 / 0 | 86 | — | Calculer le stock minimal avant consommation et restitution. SB26 et SS05. |
| P14 · Relève | 1 | 0 / 1 | 2 | — | Vérifier qu’une condition reste vraie quand le porteur change. SS11 et SS15. |
| P15 · Accès | 12 | 11 / 2 | 361 | — | Distinguer un accès nouveau d’une suite encore réalisable. ETAG et SS05. |
| P16 · Correction | 2 | 2 / 2 | 180 | — | Protéger les acquis et reconnaître une relation qu’on peut restaurer. |
| P17 · Composition | 6 | 6 / 1 | 117 | — | Suivre une préparation jusqu’à son usage ou son expiration. HOLE et KEYD. |
| P18 · Contraintes conjointes | 1 | 1 / 0 | 16 | 3 | Exiger une solution commune à plusieurs contraintes. SS15, LOGI, HDL3. |
| P19 · Réception | 3 | 0 / 3 | 107 | — | Vérifier qui a reçu quoi et dans quel ordre. SB26, RECR et COLM. |
| P20 · Effet et information | 6 | 6 / 4 | 152 | — | Séparer effet physique et connaissance apportée par l’observation. RLAI et RSRV. |
| P21 · Détour et attente | 2 | 2 / 0 | 52 | — | Comparer détour et attente jusqu’au même état utile. SIGN et EVAS. |
| P22 · Synchronisation | 2 | 2 / 1 | 68 | — | Faire coïncider plusieurs fenêtres d’accès. SMLP et SIGN. |
| P23 · Réaction | 2 | 2 / 2 | 36 | — | Distinguer la réaction à une commande de l’évolution autonome. |
| P24 · Histoires compatibles | 2 | 1 / 2 | 43 | 32 | Garder plusieurs histoires si elles donnent la même réponse à la question posée. |
| P25 · Effet tardif | 2 | 2 / 2 | 80 | — | Faire remonter un effet retardé à ses contributions antérieures. |
| P26 · Réfutation locale | 4 | 0 / 4 | 82 | 20 | Réfuter seulement les prédictions que le retour permet de trancher. FUIT et HDL3. |
| P27 · Option d’annulation | 2 | 2 / 2 | 11 | — | Comparer les coûts vers un même état et le risque de perte de preuve. SS05 et HDL3 L2. |
| P28 · Interruption | 111 | 0 / 111 | 19532 | — | Arrêter une série sans conclure à l’impossibilité. L’appel systématique ne mesure pas son utilité. |
| P29 · Comparaison appariée | 1 | 1 / 1 | 5 | 0 | Isoler une différence entre deux essais comparables. SS10, SS15 et HDL2. |
| P30 · Qualification | 17 | 10 / 12 | 470 | 0 | Une lecture masquée reste inconnue. Un crédit terminal ne suffit pas pour confirmer l’effet local. |
| P31 · Progrès utile | 4 | 0 / 4 | 42 | — | Séparer progrès vers le but, effet observé et information nouvelle. VOIS. |
| P32 · Valeur de l’information | 5 | 5 / 0 | 41 | — | Comparer le prix du test à la valeur de ses usages restants. SS10 L2. |

**Lecture scientifique.** Quinze principes apparaissent sur deux jeux ou moins dans RS-10T, en comptant P07 à zéro. Onze apparaissent sur au moins cinq jeux. La priorité de transfert peut partir des principes rares et d’une variation qui oblige l’agent à changer d’avis. Pour P28, présent aux 19 532 gestes, la question décisive est de savoir quand une interruption évite un geste devenu faux et quand elle coupe inutilement une série.

**Sources de calcul.** Les colonnes du catalogue reprennent le [tableau chiffré RS-10T](../rs10t/BILAN.md). Les colonnes L4 comptent les entrées de `changed` dans [impact.json](impact.json), produites par [impact.mjs](impact.mjs). Le retrait EBG, distinct des 60 lignes, affecte sept phases. La mesure ne sépare pas les différents schémas EBG.
