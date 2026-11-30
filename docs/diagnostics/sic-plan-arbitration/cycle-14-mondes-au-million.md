# Passage de la génération physique à un million de mondes

Ce cycle étend la génération de cartes. Les 18 combinaisons déjà approuvées restent les mêmes. Les lois associent le terrain sec ou humide, le câblage de deux portes, le nombre de commandes du circuit et la polarité de chaque porte. Les niveaux et les parcours SS10–SS25 sont restés hors de la génération et du rejeu.

[Catalogue des lois et raccord au moteur de jeu](../../../scripts/sic-independent-worlds.mjs) · [Lanceur de génération](../../../scripts/sic-independent-world-scale.mjs) · [Banc des 54 mondes](cycle-13-mondes-physiques.md)

## Ce qui change au million

Le générateur varie les jonctions du couloir supérieur et du couloir inférieur indépendamment, la longueur des couloirs et la place de chacun des deux buts. La même physique peut ainsi ouvrir un détour, déplacer une destination derrière une condition ou changer le coût d’une relève. Il conserve deux acteurs et les éléments déjà compris par le moteur de jeu. La capacité de ce produit est de 1 474 560 configurations. La graine choisit l’ordre de parcours de ce produit sans tirage avec remise.

Sur **1 000 000** cartes matérialisées, **1 000 000** imports dans le moteur physique et initialisations légales sont passés. Les cartes et leurs circuits donnent **1 000 000** empreintes distinctes. Les lois sont représentées à raison de 55 555 ou 55 556 cartes chacune. Après contraction des colonnes de couloir sans élément ni jonction, il reste **307 449 signatures**. Une signature préserve l’ordre et l’alignement des jonctions, des acteurs, des objets, de l’eau, des commandes et des buts, ainsi que la loi de circuit. Deux signatures différentes peuvent admettre la même stratégie. La nécessité d’un effet est mesurée par l’oracle dans un lot distinct.

Le rejeu du lot précédent redonne les 54 cartes, les 51 solutions et la même empreinte de reçu, SHA-256 **1ae93ea6b434bad69b4046a8fd689b5acfb349a6f91dc6e829b46e67c6077941**. Le million obtenu avec la graine 1 316 483 donne l’empreinte ordonnée **399d769946097c44132973f82769799ee922b87afeef1c1806ccfb0389056776**.

## Contrôle de la solvabilité

L’échantillon est fixé avant recherche. Il contient 36 ordinals du million, à raison de deux par loi. Le plafond est de 36 gestes et 160 000 états consultés par recherche.

| Résultat | Mondes | Portée du certificat |
| --- | ---: | --- |
| Minimum trouvé et victoire rejouée par recherche exhaustive | 10 | 19 à 33 gestes. |
| Témoin trouvé après un arrêt de la recherche exhaustive | 21 | 26 à 36 gestes. Le trajet a donné la victoire sur le moteur natif. Sa longueur minimale reste ouverte. |
| Recherche encore bornée | 5 | Le plafond d’états est atteint. La solvabilité reste ouverte. |

Les **31 témoins valides** couvrent **16 des 18 lois** dans cet échantillon. Les 10 recherches exhaustives réussies fournissent aussi **14 retraits d’effets concluant à l’absence de solution sous plafond**. Dans six mondes, il faut changer chacune des deux portes. Dans deux autres, l’immersion qui crée l’appui est indispensable. Le second chercheur est guidé par les distances, l’état des portes et la présence d’un appui. Ses résultats positifs sont intégralement rejoués. Les retraits d’effets et les longueurs minimales restent soumis à la recherche exhaustive.

Ce contrôle porte sur 36 mondes. Le million atteste la génération, la validité initiale et l’absence de duplicat exact. Le passage de ce volume au banc d’entraînement demande encore une certification plus large et des contrôles humains.

| Reçu JSON | SHA-256 |
| --- | --- |
| Génération complète | 05daf908ed3098961bcb92ecded5b9c22724837d184884386a27ffc7e9381fe7 |
| Certification exhaustive de l’échantillon | ffbdeb0542bc920da63688fa51aeb23118492ddd7d788a080037c1b7211aa533 |
| Recherche guidée des cas encore ouverts | 61484724b613a6b86121c38e8bc9a6809ba2b142540d34ec50b43c01c170f934 |

### Exemple reproductible

Le monde nº 190 000 de la graine ci-dessus câble les deux destinations sur deux commandes indépendantes. Une porte se ferme au relâchement et l’autre à la pression. Les jonctions au milieu ouvrent des détours propres à cette carte.

    ##############
    #M...........#
    #.##.##.####.#
    #.o........g.#
    #....##..###.#
    #W.o........g#
    ##############

Le fichier de description ajoute les coordonnées des deux commandes et leurs liaisons. Cette carte est une entrée du moteur natif. Il la rend comme celle du banc précédent, dans le même registre de 64 × 64 pixels.

## Suite proposée pour les besoins de SS10–SS25

| Besoin relevé dans les N1 | Couverture actuelle | Test à lancer en priorité |
| --- | --- | --- |
| Appui formé par une charge, pression et relâchement | Les transitions existent dans le simulateur. Le générateur les croise déjà et la causalité peut être éprouvée. | Faire varier des dépendances qui obligent à conserver une ouverture pendant le transfert, au lieu d’accepter le simple usage d’une porte. |
| Relève et maintien de deux obligations | Le banc précédent fait ouvrir deux portes au moteur. Le geste suivant retire un poids requis. | Construire des paires où le retrait d’un seul maintien change le vrai retour et le prochain choix. Tester le contrat commun P09/P10 avant de proposer une primitive supplémentaire. |
| Réidentification d’un acteur ou d’un but sous recouvrement | Le moteur de jeu sait dessiner plusieurs couches. Le générateur au million garde surtout des apparences stables. | Construire une famille où le même objet passe sous une marque, ressort et conserve sa fonction pour une autre interaction. Certifier la nécessité de cette connaissance. |
| Attribution d’un déplacement, du rôle actif au sujet déplacé passivement | Le catalogue de jeux connaît des effets de cette nature. Le corpus au million reste limité à son monde duo et aux lois testées. | Répertorier les règles déjà codées qui suffisent à construire un contraste, puis les recombiner hors des niveaux cibles. |
| Affectation de trois ou quatre rôles, effets en chaîne et changements de cible | Le générateur n’exécute pour l’instant que deux rôles. Le diagnostic décrit des tâches à davantage de rôles. | Vérifier les équivalences avec les physiques déjà existantes et la quantité d’information réellement visible. Une extension hors des lois approuvées demande d’isoler le contre-exemple et de faire valider le nouveau contrat. |

Le prochain cycle retient les mondes où l’oracle montre que l’ordre des effets ou l’identité du détenteur change la réussite. Il limite ensuite le coût du rejeu SIC en choisissant des familles entières pour le développement et d’autres pour la réserve. Les métriques de montée en charge restent séparées. Une carte légale, un monde gagné par l’oracle, un monde compréhensible par un humain et un monde gagné par SIC fournissent quatre preuves différentes.

[Diagnostic des seize N1 et leurs obligations](ss10-ss25-n1-blocages-et-oracles.md)

## Reproduction avec Node 24

    node scripts/sic-independent-world-scale.mjs scan 1000000 1316483 million-scan.json
    node scripts/sic-independent-world-scale.mjs qualify 1000000 1316483 million-certification.json
    node scripts/sic-independent-world-scale.mjs recover 1000000 1316483 million-witnesses.json million-certification.json
    node scripts/sic-independent-world-scale.mjs inspect 190000 1316483 monde-190000.json

Le dépôt contient le générateur et le protocole. Le million se reconstruit à partir de la graine et de l’ordinal, sans conserver un million de fichiers. Le moteur SIC de production garde le même arbre source.
