# Cycle 4 · Un déplacement contredit la commande attendue

Le candidat `dc0ac236` part du moteur actif `2af85797`. Après un déplacement cardinal contraire à une direction connue, il ouvre un ensemble d’explications propre à l’acteur et à l’épisode. Chaque explication propose une permutation des quatre commandes. Les retours observés éliminent les permutations incompatibles. À chaque essai le moteur choisit la commande qui minimise la taille du plus grand groupe d’explications restant, compte tenu des cases voisines apparemment libres. Il a droit à trois sondes. Quand il reste une seule correspondance étayée par plusieurs observations, il peut aussi proposer la direction d’une commande encore non essayée. Une contradiction qui élimine la dernière explication annule cette inférence. Le moteur reprend alors son apprentissage ordinaire commande par commande.

L’ouverture de cette enquête exige un déplacement inattendu. Une immobilité seule ne suffit pas à la déclencher. La mémoire conserve les observations dans le périmètre de l’acteur et du niveau. La famille des explications, le critère de séparation et le plafond d’essais viennent du programme. Le moteur choisit lui-même les explications compatibles, la sonde et la suite admissible. [Protocole fixé avant l’implémentation](cycle-04-protocole.md) · [Code des hypothèses](../../../src/sic/motion-rivals.ts)

## Réserve à budget égal

| Comparaison appariée | Avant | Candidat | Victoires nouvelles | Victoires perdues |
|---|---:|---:|---:|---:|
| Composant, commandes inchangées, 12 gestes | 683/683 | 683/683 | 0 | 0 |
| Composant, permutation fixe, 12 gestes | 211/683 | 500/683 | 289 | 0 |
| Composant, commande dépendante du lieu, 12 gestes | 314/682 | 445/682 | 132 | 1 |
| Famille native, deux acteurs et deux destinations, 48 gestes | 18/32 | 29/32 | 11 | 0 |

Les 2 048 épisodes mesurent le composant avec le même planificateur de déplacement et un modèle de référence qui révise les commandes une à une. La carte contient un obstacle intérieur. La dynamique cachée sert uniquement à produire le retour physique. Un troisième bras garde les hypothèses mais laisse les déplacements ordinaires fournir les observations. Il gagne 81 cas supplémentaires à permutation fixe et 55 dans les contextes variables, sans perte. Le bras qui choisit les sondes gagne davantage et subit une perte. Ces calculs portent sur cette distribution générée par l’auteur.

La deuxième réserve exerce les deux versions de la famille de production sur 32 départs depuis une mémoire vide, avec proposition, garde, application physique, observation et enregistrement du retour. Les deux acteurs doivent être ensemble aux destinations visibles. Le moteur expérimental y joue 30 sondes. Les huit cas où les deux acteurs conservent les commandes initiales sont tous gagnés dans les deux bras. Sur les 24 autres, le score passe de 10 à 21. Le total dépensé sur 32 épisodes passe de 779 à 386 commandes. Les terrains construits emploient un dispositif de test séparé de SS08. Les résultats de cette réserve ne constituent pas des niveaux officiels du jeu.

## Résultat officiel SS08

Depuis N1, plafond de 160 gestes et 180 secondes actives par niveau. Les deux moteurs gagnent les six premiers niveaux en 32, 51, 59, 66, 33 et 46 gestes. N7 s’arrête au plafond de 160. Les 447 commandes sont autorisées, avec les mêmes empreintes de trajectoire. Sur N7, 98 gestes cherchent un alignement de transfert, 40 vérifient une destination et 22 testent une interaction avec un objet. Tous changent l’image. Aucune sonde de départage des commandes n’est sélectionnée.

Au rejeu instrumenté de N7, les 160 commandes partent de seulement 13 observations publiques distinctes et forment 15 couples observation–commande. Les 145 répétitions donnent chaque fois le même retour public que lors d’un essai précédent. Dès le geste 11 le moteur répète le couple du geste 9. Cette mesure inclut le raster, le niveau, le statut et les commandes disponibles. Elle décrit ce que le moteur pouvait distinguer. Le rejeu conserve exactement l’empreinte de trajectoire de la comparaison.

N8 est aussi testé à froid par l’entrée publique de sélection du niveau, sans mémoire des sept niveaux précédents. Le lanceur présente ce départ comme un épisode isolé visant une victoire. Le backend démarre avec zéro niveau crédité et fournit les retours et le verdict. Les deux bras jouent 160 gestes, sans victoire, avec la même empreinte. Le rejeu instrumenté retrouve 48 observations publiques distinctes, 87 couples observation–commande et 73 répétitions donnant le même retour. N8 après un franchissement autonome de N7 demeure non mesuré.

## Généralité acquise, rigidité et articulation manquante

La distinction acquise porte sur des commandes différentes entre acteurs observables. Le changement permet de retrouver des solutions sur deux distributions réservées. Aucun gain sur les niveaux officiels N7 et N8. Les deux réserves, leurs graines et leurs critères sont publiés pour permettre le rejeu. Une validation ultérieure après correction doit employer une réserve fraîche.

La perte du cas 1631 montre une rigidité mesurable. Au sixième geste la référence avance vers la destination et gagne au septième. Le candidat sonde une commande pour départager deux explications. La commande dépend ici du lieu. À la fin du budget toutes les permutations stables ont été contredites. La politique révisée commande encore deux fois un déplacement bloqué. Le veto de promotion s’applique.

La prochaine articulation à éprouver est la **révision de la portée d’une hypothèse**. Quand deux retours valides se contredisent, conserver les deux expériences, proposer une condition observable qui les sépare, puis demander un essai dont le résultat change le choix du sous-but. Sur SS08 N7, l’indice est différent. Les gestes locaux réussissent et changent la scène, mais le niveau reste ouvert. Le test proposé est de conserver deux interprétations de la destination du transfert et de vérifier si une sonde change la destination poursuivie. Les reçus actuels ne prouvent pas que cette explication résoudra N7. Je testerais d’abord le raccord P12 → P13 → P04 → P15. P12 conserve la preuve qu’une transition reproduit un effet déjà connu. P13 rouvre le premier sous-but encore insatisfait. P04 construit une expérience discriminante. P15 compare sa valeur au coût de poursuivre la même trajectoire. Pour autoriser une répétition, une attente d’effet retardé, un nouvel acquis ou un progrès de sous-but devraient pouvoir la justifier. Ce cycle ne justifie pas l’ajout d’une seizième primitive. [Définitions des primitives](../../architecture/sic-v8-composition-des-98-strategies.md)

## Régressions et niveaux déjà réussis

Les deux campagnes ont exécuté le catalogue complet de 107 jeux, 692 niveaux ciblés, avec les budgets historiques de chaque niveau. Le témoin et le candidat résolvent tous deux 691 niveaux dans la campagne répartie. Les mêmes 106 jeux sont complets et ont des empreintes finales identiques entre eux et au jalon certifié `703cd1c3`. Sur WA30, les huit premières empreintes de niveau concordent aussi avec l’archive. Le neuvième niveau atteint sa limite de temps. Le témoin s’arrête à 610 gestes cumulés, le candidat à 609. Le reçu de coupure ne contient pas l’empreinte du parcours complet. Le jalon historique gagnait ce jeu en 613 gestes. [Campagne témoin](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46269935448) · [Campagne du candidat](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46270208125) · [Jalon historique](https://github.com/yannick-fontan-1981/sra-playground/blob/0f787d8f/docs/diagnostics/sic-coexistence-703cd1c3.md)

WA30 a ensuite été rejoué séparément dans chaque bras depuis N1 avec les mêmes budgets historiques. Les deux atteignent 9/9 en 613 gestes. Les neuf empreintes de niveau et l’empreinte finale correspondent entre elles et au jalon historique. Le niveau est reproductible sous ce budget, avec une sensibilité à la durée du calcul qui demeure visible dans les deux campagnes. Les 45 tests ciblés et TypeScript passent. [Reçu compact du cycle et veto de promotion](cycle-04-recu.json)

Les niveaux gagnés servent de témoins actifs de la boucle. On les rejoue avec la nouvelle politique, on vérifie chaque ancienne victoire et on compte les pertes même si le solde est positif. Les 683 navigations aux commandes inchangées gardent les mêmes 2 027 gestes cumulés et le candidat n’y ouvre aucune enquête. Les 107 épisodes historiques gardent leur rôle d’évaluation. Les utiliser pour modifier un candidat transformerait ces cas en données de développement et appellerait une autre réserve.

## Reproduction

Node 24. Pour le banc natif, passer successivement la racine du checkout de référence et celle du candidat, avec le même lanceur, les mêmes actifs et une sortie neuve à chaque fois.

```powershell
node scripts/sic-motion-rival-reserve.mjs reserve.json
node scripts/sic-native-rival-reserve.mjs <racine-du-moteur> natif.json
$env:SIC_COMPARISON_ACTION_CAP='160'
$env:SIC_COMPARISON_TIME_CAP_MS='180000'
node scripts/check-sic-chronological.mjs SS08 8 chronologique.jsonl 1 sic
$env:SIC_ISOLATED_LEVEL='8'
node scripts/check-sic-chronological.mjs SS08 1 depart-n8.jsonl 1 sic
```
