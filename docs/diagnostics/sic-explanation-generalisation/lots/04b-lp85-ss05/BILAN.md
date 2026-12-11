# Lot 04b · LP85 et SS05 · Quand la mesure permet-elle de construire une route utilisable ?

**Verdict · contraste.** Dans LP85, le retour d’A184 apprend à SIC ce que fera le prochain clic. Dans SS05, celui d’A139 lui montre où il peut désormais passer avec des mouvements déjà connus. Dans les deux cas, le geste suivant répète la même commande et commence un nouveau plan. Que peut encore calculer SIC si on lui laisse l’image finale avec les connaissances d’avant l’essai ?

| Contrôle déjà documenté | LP85 L8 · A184 → A185 | SS05 L3 · A139 → A140 |
|---|---|---|
| Image de fin d’essai, connaissances antérieures | [35 clics au minimum][controleLP] sans la permutation d’A184. Le plafond local ne dépasse jamais 32. | [Les mêmes 13 pas][controleSS] avec la mémoire du début du ticket. Il en reste 24 disponibles. |
| Première route utilisable dans cet épisode | Au retour d’A184, avec la nouvelle permutation et les couleurs relues. **5 clics**. | À l’image 8 d’A139, une fois les deux cases reconnues libres. **13 pas**. |
| Premier choix qui en dépend | A185 engage la route. Le premier clic applique déjà l’effet appris. | A140 engage le trajet. Le premier pas approche du passage. Les pas 2 et 3 doivent en occuper les deux cases. |

« Utilisable » signifie ici que SIC dispose d’une suite justifiée jusqu’au but visible, dans les limites de sa recherche et de son budget. Le retour officiel reste à obtenir. Les minima hors budget et les comparaisons à image fixe sont des **calculs de l’analyste**. Les tickets attestent les choix de SIC.

## LP85 · Une permutation pour trois marques

Sur la grille de 64 × 64 pixels, 69 carrés de 2 × 2 portent des couleurs. Huit commandes se trouvent à droite et en bas. Il faut du jaune **en même temps** sur les trois marques du bas. Les coordonnées indiquent le pixel (colonne, ligne) à partir de 1, au coin supérieur gauche d’une case.

**Avant [A184][a184].** La contradiction d’A182 a retiré à (50, 25) son seul modèle compatible. SIC conserve les deux commandes du bas, le jaune inattendu en (22, 13) et l’effet de (50, 30) mesuré à A183. Avec ces trois commandes, le minimum reconstruit est encore de **51 clics**. La [recherche][rechLP] limite la profondeur au plus petit des deux nombres, le budget restant et 32 moins le compteur local. Aucune suite abordable ne se dégage. Parmi quatre commandes sans mesure, aucune ne présente d’alignement inédit. L’[ordre de sélection][ordre] donne la plus à gauche, **(50, 35)**. Le ticket d’un clic (`slots.measure`, P05) prévoit de comparer les couleurs. Il ne prédit ni leur destination ni le coût d’une future solution.

**Ce que le clic change.** Sept cases changent de couleur. Aucune des trois marques ne contient de jaune. Sur les 29 pixels modifiés, 28 appartiennent à ces sept cases et un se trouve en (1, 6), hors des cases. Trois positions suffisent à suivre le passage de la mesure à la prédiction.

| Case | Avant A184 | Retour A184 | Prévision A185 | Retour A185 |
|---|---|---|---|---|
| (16, 25) | Jaune | Gris | Bleu | Bleu |
| (13, 22) | Bleu | Jaune | Gris | Gris |
| (10, 19) | Violet | Bleu | Jaune | Jaune |

**Ce que SIC apprend.** Une seule [permutation testée][ajust] explique les 69 couleurs. Elle envoie notamment la couleur de (13, 22) en (10, 19). À A184, cette correspondance explique l’arrivée du **bleu**. À A185, la même relation permet de prévoir celle du **jaune**. Les pixels seuls ne permettent pas de distinguer deux jaunes.

**Avant [A185][a185].** Le champ `facts.projection.modelRef` renvoie au retour d’A184. La [recherche en largeur][bfs] remonte ensemble les trois marques jusqu’à trois sources jaunes. Posons **q** = (50, 35), **p** = (50, 30) et **u** = (32, 58). Le ticket `slots.route` (P07) retient **q → q → p → u → u**. Les départs q, p et u permettent chacun cinq clics. L’autre commande du bas, (37, 58), n’offre aucun départ aussi court. SIC trouve q en premier. Avec ces opérateurs, toute route dans le budget doit employer q, éventuellement plus tard.

| Jaune lu avant A185 | Après q, q, p | Après le premier u | Après le second u |
|---|---|---|---|
| (13, 22) | (7, 16) | (4, 13) | Gauche (25, 52) |
| (13, 13) | (10, 10) | (7, 7) | Centre (31, 52) |
| (22, 13) | (22, 13) | (19, 10) | Droite (37, 52) |

À A185, le premier q est confirmé sur **69 cases sur 69**, avec sept changements et toujours 0/3. Les quatre autres clics sont projetés. Le [contrôle de poursuite][gardeLP] exige la même disposition et les couleurs prévues. Un écart suspend la suite dépendante.

**Pourquoi distinguer 35 de 51 ?** Ces minima portent sur des images différentes. En gardant l’image obtenue par A184 et en retirant seulement le modèle de q, on trouve un minimum de **35** clics. Sur cette même image, l’ajout de q ramène le minimum à **5**. Ce contrôle isole l’apport de la connaissance. Il ne simule pas l’omission physique du clic et ne prouve pas qu’aucun autre essai n’aurait convenu.

## SS05 · Rendre un passage praticable

Ici, SIC déplace une pièce entourée d’un contour dans des couloirs. Deux motifs rouges et noirs de 3 × 3 pixels peuvent suivre le mouvement. La sortie est en **(7, 5)**. On compte désormais en cases (ligne, colonne) à partir de 1, comme dans l’anglais de SS05.

**Avant [A139][a139].** Les quatre directions sont connues. La mobilité des motifs est attestée à la révision 108, *Up* à la révision 123. À la révision 134, la [recherche de sortie][rechSS] qui évite notamment les nouveaux contacts échoue dans la profondeur allouée, avec un plafond de 18 000 états. Aucune marque active ne réclame d’accès. La recherche d’interaction trouve un premier contact accessible en six gestes, *Right* puis cinq *Up*. A139 exécute le dernier, après confirmation d’A138. Il reste 25 gestes disponibles, dont celui-ci. Ce ticket se termine sur le test du contact (`carry.test_joint_effect`).

- **Prévisible.** Depuis (10, 16), la portée de deux cases inclut le motif en (8, 16) et exclut celui en (7, 15). *Up* doit amener le contour en (9, 16) et le premier motif en (7, 16), à côté du second.
- **Inconnu.** Les deux motifs resteront-ils là ? Le [contrôle][gardeSS] accepte ici leur présence aux positions prévues ou leur absence commune, si le contour arrive comme prévu. La disparition fait partie des issues admises. SIC ignore laquelle se produira.

**Ce que le retour départage.** Les bords se touchent déjà sur un pixel à l’image 1. Aux images 3 et 8, le contour et la sortie occupent les mêmes positions. Seuls les 18 pixels des deux cases de contact diffèrent entre ces images. La case (7, 16), libre avant le geste, a été occupée puis dégagée. Celle en (7, 15) était déjà occupée au départ.

| Lecture de la scène | Image 3 | Image 8, retour final |
|---|---|---|
| Ligne 7, colonnes 15 et 16 | Deux motifs entiers côte à côte | 15 pixels de sol et 3 points du contour superposé. Les deux cases sont reconnues comme du sol. |
| Contrôle de l’essai | Accepté en appliquant le contrôle à cette image | Accepté dans le reçu, `reachable_composition_observed` |
| Possibilité de sortie | La garde de voisinage écarte déjà l’approche. Même en la tolérant, le second *Up* buterait sur le motif adossé au mur en (6, 16). | La [lecture][scene] ne relève plus d’objet dans `other`. La [recherche locale][routeSS] peut viser la sortie. |

La liste ordinaire `bodies` est vide dans **les deux** lectures. Le [traitement des motifs][motifs] retrouve les deux pièces dans `other` à l’image 3. Les [contrôles du lot 03][controleSS] situent la première route à l’image 8 avec chacune des deux mémoires. Les images intermédiaires ne sont pas des tours de jeu.

**Avant [A140][a140].** SIC [enregistre][memoire] le contact testé et actualise la preuve du déplacement *Up*. Le retour sert à la fois de référence de contact et de référence pour cette direction. Pourtant la direction était connue et le modèle de pièce antérieur suffit à satisfaire la condition `body` ou `contactRef`. La connaissance décisive est l’occupation actuelle du passage. Aucune des treize commandes ne demande de provoquer ou de prédire une nouvelle disparition.

Le nouveau ticket `carry.reuse_feasible_carry_route` prévoit **deux Up puis onze Left**. Seul le premier *Up*, jusqu’en (8, 16), est confirmé (`local_carry_witnessed`). La garde suivante est admise. Le deuxième pas doit entrer en (7, 16), le troisième en (7, 15). Il restera dix pas vers la gauche. Une pose ou une projection incompatible suspend la suite. Le caractère obligé des deux cases est une déduction sur le sol reconnu. Le ticket consigne le chemin trouvé.

**Portée.** Les écarts de deux lignes et onze colonnes imposent au moins 13 translations. Dans le modèle local du lot 03, depuis la pose étudiée, conserver les deux motifs laisse la sortie inaccessible. Les retirer au contact donne 14 gestes, essai compris. Le ticket explique le moment choisi. Ces données ne prouvent ni l’urgence du geste ni sa nécessité pour toutes les solutions du jeu.

## Fidélité des explications anglaises

Lecture séparée des douze paires hérité/composé. Les mentions « proposé » et « conservé » décrivent la revue LP85. Les six composés de [SS05][anglais] sont [qualifiés dans le rendu combiné][rendu]. L’audit natif conserve `criterion_semantics_not_reviewed` pour les deux décisions. Aucune admission modifiée.

| Geste | Why · avant | Check · quoi regarder | Observed · après |
|---|---|---|---|
| LP85 A184 | Le composé proposé explique le choix parmi quatre. Borner “found no route” au budget, puisque 51 clics suffiraient dans le modèle. | L’hérité conservé fixe mieux les deux instants que “earlier position”. Comparer les couleurs case par case. | L’hérité conservé donne sept cases et une permutation compatible. “The return supported the prediction” est faux ici. `prediction` et `matched` sont nuls. Seul l’essai reçoit `supported`. |
| LP85 A185 | Le composé proposé rétablit les trois marques et les trois départs à égalité. Préciser pourquoi le même clic peut maintenant être projeté. | Le composé proposé situe (10, 19) et annonce 0/3. Le contrôle natif compare les 69 cases. | La confirmation est exacte cette fois. L’hérité conservé donne le passage du bleu au jaune, les sept cases et le total que perd le composé. |
| SS05 A139 | L’hérité rappelle la préparation. Le composé situe le contact et son inconnue. Rattacher la recherche infructueuse au début du ticket. | Le composé vise les bonnes cases. Préciser que le motif de droite part de la ligne 8. | “Touched in frame 3” peut dater le premier contact trop tard. L’image 3 montre l’alignement complet. L’absence finale est bien localisée. |
| SS05 A140 | Le composé donne la longueur et la sortie. Relier explicitement les deux cases libérées aux pas 2 et 3. | Le composé isole le déplacement du contour. L’hérité invite à surveiller des pièces absentes. | Le composé se limite au pas observé. L’hérité affirme à tort que des pièces ont gardé leur position. |

Les deux propositions humaines suivantes explicitent le lien qui manque dans les *Why*.

- **A185** — “The only rearrangement that fit the last click moved blue from (13, 22) to (10, 19). Now (13, 22) holds yellow. Clicking (50, 35) again should move that yellow to (10, 19) as the first step of a five-click route to all three marks.”
- **A140** — “The two cells where the patterns met are now clear. This first Up should take the outlined piece to row 8, column 16. The next Up and the first Left would take it through those cells on the way to the exit.”

## Jusqu’où va la correspondance ?

1. **Ressemblance linguistique.** La succession de « aucun chemin trouvé » et de « chemin trouvé » masque les bornes de recherche. « Retour favorable » ne dit ni ce qui était prévu ni ce qui devient possible.
2. **Analogie stratégique.** L’essai se termine sans suite engagée vers le but. Sur l’état relu, une route entière entre dans le budget. Le premier choix influencé est l’engagement du nouveau ticket, à A185 ou A140. Observer la commande isolée ne permettrait pas de détecter ce changement. Les reçus ne donnent pas la commande qu’aurait choisie SIC privé du retour.
3. **Épreuve de la relation.** Dans LP85, la transformation mesurée est exactement celle que le plan doit pouvoir réappliquer. Dans SS05, ce que le test départage est la présence des obstacles. Le plan exploite une absence constatée et réutilise des translations connues. Assimiler les deux effets ferait prédire à tort que la mémoire antérieure échoue sur l’image finale de SS05. Réduire les deux cas à la nouvelle disposition ferait prédire à tort qu’elle suffit pour LP85.

**Contraste retenu.** « Rechercher une route dans le budget » résume une vérification commune. Cette formule ne désigne pas la condition à obtenir par l’expérience, ni comment elle sert aux gestes suivants. L’[alignement des dépendances][critere] s’arrête là. Après le [contraste du lot 04][lot04], les deux paires prévues en [phase B][phase] sont épuisées. Ces deux épisodes n’établissent pas de mécanisme commun de composition. Lot 05 différé, aucune troisième paire ouverte.

## Preuves et portée des vérifications

Base documentaire [`4a29a619`][base] · 10 décembre 2026. Sources figées des deux revues sur `1e48ce6c`. Aucun rejeu ni nouvelle variation de prémisse.

- **LP85** · [Run 48562912677][runLP], source `26a616e9`. [Paquets A184 et A185][paquets]. Vérification des SHA-256 décompressés, des 69 cases et du raccord à la révision 185 (`9d3fe96f066e0e71`). Avec les [cycles du lot 02][controleLP], on retrouve les minima 51, 35 et 5, l’ordre du ticket, les ouvertures comparées, les cinq projections et les trois sources. Budget global restant et temps par décision inconnus.
- **SS05** · [Run 48633893947][runSS], source `ccbfd53b`. SHA-256 de l’[archive][archive] conforme à la [revue][revueSS]. Extraction des deux entrées du journal par décalage et longueur, comparaison aux paquets d’action. Raccord à la révision 140 (`4f2411f567b38c9d`). Relecture des images 3 et 8, contrôle des deux issues et des treize projections avec les directions antérieures. Les 4 961 ms comptabilisées concernent tout le niveau.
- **Quatre gestes** · Empreintes des observations avant/après et des résumés, références de décision et de retour, commandes et textes vérifiés. Les prévisions sont relevées dans les propositions antérieures au retour. Aucune conclusion sur l’exécution des suffixes ou sur un transfert.

[controleLP]: https://github.com/yannick-fontan-1981/sra-playground/blob/4a29a619b21cc21aa78774cab5d06526905fbbdb/docs/diagnostics/sic-explanation-generalisation/lots/02-lp85/BILAN.md#L43-L73
[controleSS]: https://github.com/yannick-fontan-1981/sra-playground/blob/4a29a619b21cc21aa78774cab5d06526905fbbdb/docs/diagnostics/sic-explanation-generalisation/lots/03-ss05/BILAN.md#L31-L54
[a184]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/lp85-native-review-26a616.json#L3784-L3923
[a185]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/lp85-native-review-26a616.json#L3924-L4080
[rechLP]: https://github.com/yannick-fontan-1981/sra-playground/blob/26a616e971b3258216a4489f9d7b485e8073df65/src/sic/slot-permutation.ts#L368-L398
[ordre]: https://github.com/yannick-fontan-1981/sra-playground/blob/26a616e971b3258216a4489f9d7b485e8073df65/src/sic/slot-permutation.ts#L297-L328
[ajust]: https://github.com/yannick-fontan-1981/sra-playground/blob/26a616e971b3258216a4489f9d7b485e8073df65/src/sic/slot-permutation.ts#L504-L521
[bfs]: https://github.com/yannick-fontan-1981/sra-playground/blob/26a616e971b3258216a4489f9d7b485e8073df65/src/logos-engine/v6-orbit-constraints.ts#L175-L207
[gardeLP]: https://github.com/yannick-fontan-1981/sra-playground/blob/26a616e971b3258216a4489f9d7b485e8073df65/src/sic/slot-permutation.ts#L462-L478
[a139]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/series-17-review.json#L711-L777
[a140]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/series-17-review.json#L778-L843
[rechSS]: https://github.com/yannick-fontan-1981/sra-playground/blob/ccbfd53b4b0bb89a143d19b712c9a47145eea5d0/src/sic/observed-field-carry.ts#L535-L598
[gardeSS]: https://github.com/yannick-fontan-1981/sra-playground/blob/ccbfd53b4b0bb89a143d19b712c9a47145eea5d0/src/sic/observed-field-carry.ts#L855-L908
[scene]: https://github.com/yannick-fontan-1981/sra-playground/blob/ccbfd53b4b0bb89a143d19b712c9a47145eea5d0/src/sic/observed-field-carry.ts#L107-L230
[motifs]: https://github.com/yannick-fontan-1981/sra-playground/blob/ccbfd53b4b0bb89a143d19b712c9a47145eea5d0/src/sic/observed-field-carry.ts#L503-L525
[routeSS]: https://github.com/yannick-fontan-1981/sra-playground/blob/ccbfd53b4b0bb89a143d19b712c9a47145eea5d0/src/sic/observed-field-carry.ts#L759-L836
[memoire]: https://github.com/yannick-fontan-1981/sra-playground/blob/ccbfd53b4b0bb89a143d19b712c9a47145eea5d0/src/sic/public-input-exploration.ts#L2237-L2255
[anglais]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/series-17.md#L120-L142
[rendu]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/series-17-combined.json#L377-L406
[critere]: https://github.com/yannick-fontan-1981/sra-playground/blob/4a29a619b21cc21aa78774cab5d06526905fbbdb/docs/diagnostics/sic-explanation-generalisation/CHANTIER.md#L147-L158
[lot04]: https://github.com/yannick-fontan-1981/sra-playground/blob/4a29a619b21cc21aa78774cab5d06526905fbbdb/docs/diagnostics/sic-explanation-generalisation/lots/04-logi-lp85/BILAN.md#L73-L79
[phase]: https://github.com/yannick-fontan-1981/sra-playground/blob/4a29a619b21cc21aa78774cab5d06526905fbbdb/docs/diagnostics/sic-explanation-generalisation/README.md#L31-L39
[base]: https://github.com/yannick-fontan-1981/sra-playground/commit/4a29a619b21cc21aa78774cab5d06526905fbbdb
[runLP]: https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48562912677
[paquets]: https://github.com/yannick-fontan-1981/sra-playground/tree/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/evidence-26a616/LP85
[runSS]: https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633893947
[archive]: https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633893947/artifacts/16450288775
[revueSS]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/series-17-review.json#L1-L9
