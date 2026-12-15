# RS-10B · Distinguer ce qui suit un objet de ce qui reste en place

[Contre-exemple initial](PROTOCOLE.md) · [Mesures actives](parcours.json) · [Retraits natifs](retraits.json) · [Vérification des observations](verify.mjs) · [Tests de contradiction](../../../../tests/sic-inner-voice-ownership.test.ts)

Le [calcul P03](../../../../src/sic/inner-voice-ownership.ts) est partagé par trois lecteurs. Il recherche une correspondance C01 entre un signe précédemment repéré et les sites admissibles d’un retour public. La correspondance seule ne prouve pas le déplacement. Une position unique et une disparition mesurée à l’origine permettent d’attribuer le changement de place. Une marque présente à l’origine et absente des autres sites reste fixe. Plusieurs correspondances, une occultation et une contradiction conduisent à trois résultats distincts.

## Une acquisition erronée corrigée

Sur le premier geste enregistré de R11L, le test déplace seulement le second marqueur dans une copie du retour. Avant la correction, le garde refusait la réponse mais la mémoire apprenait le lien. Le [contrôle natif et l’acquisition](../../../../src/sic/linked-midpoint.ts) vérifient désormais tous deux le centre, la marque commandée et le rôle de la seconde marque. Le [lecteur d’exploration](../../../../src/sic/observed-linked-target.ts) utilise le même calcul. Sur les deux retours altérés, mouvement et permutation, aucune nouvelle preuve n’est admise. Le savoir précédemment acquis reste disponible. Ces contradictions ont été construites à partir d’observations publiques.

## Résultats depuis L1

Moteur `7bca3b8808d968517928b025c080652bb2be9be0`, SIC actif, un travailleur, sans annulation ni remise à zéro. Les niveaux crédités et les commandes sont identiques aux références 06M pour CLRS et R11L, et [09V](../rs09v/README.md) pour HDLE.

| Jeu | Niveaux | Gestes | Observation et réemploi |
| --- | ---: | ---: | --- |
| CLRS | 6 | 84 | Huit déplacements sans ambiguïté sur les cinq premiers niveaux. Chaque réponse est citée à la commande suivante. |
| R11L | 6 | 97 | Six attributions sur trois commandes de L1. Deux positions qui changent et deux points fixes lors des déplacements. Deux échanges de rôle entre les mêmes sites au geste 2. |
| HDLE | 3 | 208 | Au geste 140, le corps avance avec les porteurs et le motif reste à l’ancienne position. Les deux faits ont la même origine. |

Dans [CLRS](CLRS.json.gz), le geste 2 établit un déplacement de cinq pixels. Les huit mesures couvrent trois commandes directionnelles. Dans [R11L](R11L.json.gz), la première action déplace le marqueur actif, la seconde échange les rôles et la troisième atteint la destination. Pour le troisième retour, le contrôle retrouve les positions dans les images de la transition. C03 ouvre la recherche de points reflétés sur deux axes. Les 25 lectures positives proviennent de 20 observations. Retirer un partenaire attendu invalide chaque motif. Ce décompte n’est pas un nombre de décisions changées.

Sur [HDLE](../../../../src/sic/handle-crew.ts), les 82, 56 et 70 gestes conservent les empreintes de 09V. Le contrôle relie la position prévue et le retour du geste 140 aux deux lectures du motif. Le cas d’une marque emportée a été vérifié [sur deux grilles de test](../../../../tests/inner-voice-cooperation.test.ts) dont la taille, les teintes et la direction changent. Seul le motif fixe est attesté sur ce parcours HDLE.

## Quel effet sur les décisions ?

[Retrait expérimental](retrait.mjs) limité à la cohérence considérée dans le nouveau calcul. Chaque partie commence au premier niveau, avec son plafond habituel et les autres stratégies disponibles.

| Retrait | L1 actif | L1 en retrait | Première commande différente |
| --- | --- | --- | ---: |
| C01 sur CLRS | 8 gestes | Plafond à 13 | 3 |
| C01 sur R11L | 3 gestes | Plafond à 8 | 2 |
| C03 sur R11L | 3 gestes | Plafond à 8 | 1 |

Il s’agit de dépendances de la version actuelle. L’ancienne version savait déjà reconnaître ces situations par des règles directes. La généralisation porte sur le calcul d’attribution et la cohérence du verdict utilisé pour apprendre. Les hypothèses sur la géométrie restent apportées par les lecteurs. L’identité de deux objets rigoureusement indiscernables reste indécidable. Aucune phrase composée nouvelle n’est revendiquée.

Le typage, 962 tests ciblés et le contrôle de continuité de 202 niveaux passent. Depuis ce répertoire, `node verify.mjs` vérifie les attributions, les observations des deux jeux du catalogue, le reçu de HDLE et les trois contrôles sans rejouer les parties.
