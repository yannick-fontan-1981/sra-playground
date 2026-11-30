# Cycle 17 · Pression, passage et relève

Le moteur passe de **0/17 à 17/17** sur le banc de composition, à **64 gestes et 180 secondes actives** par départ. Les variantes couvrent la pression par un acteur déplacé par le chant, le maintien de cette pression pendant plusieurs traversées, la pression par deux poids sur un circuit commun et les preuves d’ouverture acquises à deux moments sur des circuits distincts. Les niveaux SS10–SS25 sont restés sous scellés.

## Ce qui bloquait et ce qui change

Le premier blocage se produisait à l’observation initiale. Un même glyphe superposait une destination à la commande dans une case, et une destination à une porte dans une autre. SIC lisait zéro but, zéro commande et zéro porte malgré deux acteurs reconnus. Après le geste témoin du Barde, l’occupation de la plaque masquait aussi le bord du Guerrier. Le moteur consomme maintenant une hypothèse de deux couches quand le raccord entre le contour des destinations, la signature de porte et le pigment de la commande est unique. Il relit le marqueur du corps et les coins du contrôle séparément à l’arrivée du Guerrier.

Le plan teste d’abord quel acteur peut exploiter le passage. Le clic sélectionne le Barde. Le vrai retour au geste 5 fait occuper la plaque par le Guerrier et change la porte fermée en porte ouverte. La traversée cite la paire d’observations et garde la pose du Guerrier comme condition à chaque geste jusqu’au passage. Dans le contre-rejeu, le Guerrier quitte la plaque par les commandes physiques puis le Barde est resélectionné à la même position. Le service refuse le préfixe déjà proposé et écarte la continuation dépendante de l’ouverture. Rétablir physiquement la pression rend une nouvelle offre admissible et le rejeu termine la salle. [Contrôles de perte de pression](../../../tests/sic-observed-passage.test.mjs)

Sur la relève par poids, le moteur atteste le déplacement de la file en comparant les formes intérieures des poids sur leurs cases de départ et d’arrivée, et en observant les portes qui changent effectivement. Il garde les poids tant que des partenaires doivent encore passer. Une fois les autres destinations occupées, il cherche le dernier trajet en traitant les sorties dépendantes comme déjà fermées. L’autorisation vérifie à chaque geste que les partenaires sont encore en place et que l’état des poids est celui attendu. Les témoins précoces enlèvent les poids avant l’arrivée d’un partenaire et bloquent physiquement son approche.

Les trois cas à circuits séparés ont mis en défaut la première version au même budget. Un seul fait d’ouverture général faisait manquer la seconde preuve. La version finale conserve une paire de références par porte. Retirer l’une ou l’autre preuve au même plateau écarte la relève. Les restaurer réadmet le plan. La vérification porte sur deux ouvertures acquises dans des retours physiques différents. [Fournisseur et gardes](../../../src/sic/observed-actor-composition.ts)

Dans ces trois relectures, les premières portes s’ouvrent au geste 4. Celles de l’autre circuit s’ouvrent au geste 19 avec trois acteurs et au geste 30 avec quatre ou cinq. Le plan de relève commence respectivement aux gestes 31, 42 et 53, une fois tous les partenaires arrivés. La première fermeture réelle survient deux gestes plus tard dans chaque cas. Le rejeu des commandes sélectionnées reproduit toutes les empreintes du plateau.

## Comparaison sur des mondes construits

| Cohorte | Configurations | Victoires avant → après | Gestes avant → après |
| --- | --- | ---: | ---: |
| Chant et destination verrouillée | Salle initiale | 0/1 → 1/1 | 64 → 11 |
| Relève par poids | Trois, quatre et cinq acteurs | 0/3 → 3/3 | 192 → 150 |
| Transfert d’aura | Quatre rôles récepteurs et deux orientations | 0/4 → 4/4 | 256 → 39 |
| Transfert de relève | Trois groupes avec trajet et pressions inversés | 0/3 → 3/3 | 192 → 153 |
| Deux circuits indépendants | Départ de deux groupes de portes à des gestes distincts, trois arités | 0/3 → 3/3 | 192 → 147 |
| Maintien commun sur plusieurs traversées | Trois, quatre et cinq acteurs, le Barde puis d’autres partenaires traversent | 0/3 → 3/3 | 192 → 74 |
| **Total** | **17 cas** | **0/17 → 17/17** | **1 088 → 574** |

Référence `1e7d93c5`, candidat `b02d8a0e`. Les salles du banc ont des témoins physiques séparés et un même point de départ public pour chaque comparaison. Les variantes à deux circuits ont servi de contre-épreuves au cours de ce cycle. Elles complètent les sept cas de transfert par rôles et orientation ainsi que les trois trajectoires supplémentaires où la pression est maintenue par le Guerrier pendant plusieurs traversées. Ces chiffres attestent la réussite de ce banc à budget fixe. La synthèse des 16 premières ouvertures SS10–SS25 garde les besoins de reconnaissance sous recouvrement, d’appuis transportés, d’optique et de révision d’hypothèses à qualifier en trajectoire complète. Une mesure de score sur les niveaux cibles serait une campagne distincte. [Carte des besoins](cycle-16-aura-et-obligations.md#obligations-des-seize-ouvertures)

## Reproduction

Pour chaque nom de profil dans `aura-relay`, `relay`, `reserve-aura`, `reserve-weights`, `reserve-split` et `reserve-groups`, exécuter depuis la racine avec Node 24.

    node scripts/sic-roster-world-cycle.mjs native <profil> avant.json 1e7d93c5
    node scripts/sic-roster-world-cycle.mjs native <profil> apres.json
    node --test tests/sic-observed-passage.test.mjs tests/sic-anchored-aura.test.mjs tests/sic-world-obligations.test.mjs tests/sic-solo-destination.test.mjs

Les 13 tests ciblés et TypeScript passent. Le moteur est publié sur une branche expérimentale.

## Contrôles de régression

Le contrôle local SS01–SS09 part de N1 avec un plafond égal de 96 gestes. Les deux moteurs produisent cinq victoires et 592 gestes au total, avec les mêmes empreintes sur les neuf trajectoires.

Les 100 jeux historiques conservent **636 niveaux et 15 254 gestes**. Le rapprochement retrouve 100 lignes de synthèse identiques à la campagne précédente sur `4e794dc6`, y compris les effets physiques exportés. Le run du candidat exact a pris 15 min 24 s de sa création à sa clôture. Les 20 lots ont cumulé 100 min 26 s de rejeu, avec un pic de 19 rejeux simultanés. [Campagne historique sur le candidat exact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46441685140) · [Campagne précédente](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46435398108)

## Mesure du transfert sur SS10–SS25

La campagne chronologique part de N1 en SIC strict, avec un worker par jeu, 160 gestes et 180 secondes actives par niveau. Les 16 jeux totalisent 128 niveaux. Le lot teste le moteur exact `b02d8a0e` avec l’arbre source `27b602607b572ed03d7fdc8e0c2e5eb1de0a96d7`. Le commit de rejeu `ee1d26fc` adapte uniquement le workflow historique à cette version. La référence chronologique `dbed4b56` a le même protocole. [Campagne du candidat](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46445626496) · [Campagne de référence](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46341217088)

**1/128 → 1/128 (0,78 %)**. SS14 reste à **1/8**. Son N1 passe de 68 à 147 gestes et son N2 atteint toujours le plafond de 160 gestes. SS10–SS13 et SS15–SS25 restent chacun à **0/8** après 160 gestes sur leur N1. Le total de la cohorte passe de **2 628 à 2 707 gestes**. Les empreintes de N1 changent dans SS12, SS14, SS15, SS18, SS19, SS20, SS22, SS24 et SS25. Ces changements de trajectoire donnent zéro nouvelle victoire au budget testé.

Les 16 lots se terminent et l’agrégat confirme la couverture. Le run prend 3 min 19 s jusqu’à sa clôture. Les étapes de rejeu cumulent 15 min 46 s avec un pic de 15 étapes simultanées. Les reçus confirment l’autorisation SIC de chaque geste.

Le banc de 17 salles regroupe des parcours complets conçus pour isoler des obligations de pression et de passage. Le corpus au million couvre la génération de mondes de un à cinq acteurs avec une transition physique contrôlée par monde. Les 17 parcours autonomes restent un échantillon ciblé de trajectoires gagnantes. [Bilan de la génération au million](cycle-15-un-a-cinq-acteurs.md)
