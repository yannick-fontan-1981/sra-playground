# Lot 04 · LOGI et LP85 · Que change la mesure dans le plan restant ?

**Verdict · contraste.** Dans LOGI, le clic qui devait préparer 19 réussit. Le nouveau relevé change le réglage que SIC préfère tester. Dans LP85, la couleur attendue manque à une source indispensable. SIC interrompt la route avant d’en connaître une autre. Le filtrage des modèles est comparable. La relation qui autorise le prochain geste diffère.

Une seule paire de la [phase B](../../README.md) · **LOGI L5 A20 → A21** et **LP85 L8 A182 → A183**. A181 situe l’engagement du ticket. A184–185 permettent de dater la reprise. Une fois les objets renommés, la même dépendance doit expliquer ce qui autorise la poursuite, ce qui la suspend et le premier choix qui en découle.

## Ce que cachent deux totaux stables

Lecture des grilles de 64 × 64 avant et après chaque clic. Les pixels sont donnés en (colonne, ligne) à partir de 1. Pour une case de LP85, on indique son coin supérieur gauche.

| Où regarder | [LOGI · images 28 et 29][images] | [LP85 · images d’A182][paquet] |
|---|---|---|
| Organisation | Cinq interrupteurs en bas, des lignes colorées, trois blocs logiques et trois voyants en haut. Une même combinaison doit allumer les trois. | 69 carrés de 2 × 2, des commandes sur le côté et en bas. Trois marques bordées de jaune doivent contenir du jaune ensemble. |
| Retour | (6, 51) passe au vert. Les signaux (10, 31) et (56, 31) changent. Le voyant gauche s’éteint, celui de droite s’allume. **1/3 → 1/3.** | Le jaune quitte (19, 10) et apparaît en (22, 13). La case (19, 19) reste gris clair. Les trois marques gardent leurs couleurs. **0/3 → 0/3**, comme prévu. |
| Information décisive | La couleur du voyant indique l’état d’une sortie. Il faut rapprocher chaque entrée et chaque sortie des réglages déjà essayés. | La couleur d’une case sert de source aux déplacements suivants. Il faut savoir quelle case alimentera quelle marque. Les images ne donnent aucune identité individuelle aux jaunes. |

## LOGI · Le réglage prévu est atteint, la cible change

**Avant [A20][choix].** Les relevés 0, 4, 20 et 28 laissent dix hypothèses locales au total. SIC [classe les réglages][classement] inédits accessibles en multipliant les estimations des trois sorties sur un même réglage, puis en déduisant 0,12 par clic supplémentaire. Sur 28 options, **19** obtient 0,5000 − 0,36 = **0,1400**, juste devant **21** à **0,1374**. Les quatre changements nécessaires à 19 concernent les interrupteurs 1 à 4, numérotés de gauche à droite. SIC privilégie une étape inédite, puis la plus à gauche. Le premier interrupteur permet d’atteindre **29**. L’estimation de 0,5 porte sur 19. Aucune couleur précise des voyants à 29 n’est exigée.

**Au retour.** Le contrôle natif confirme `cascade_switch_changed_as_projected`. Pour atteindre 19 depuis 29, il reste à activer le deuxième interrupteur et à éteindre le troisième et le quatrième. SIC recalcule la cible avant de choisir lequel toucher. Il conserve les quatre mesures antérieures et ajoute la cinquième.

**Dépendances des trois sorties, reconstituées pour ce bilan.** À partir des [cinq lectures][lectures], on applique le [filtre de SIC][filtre]. Pour chaque entrée, comparer ses changements depuis le réglage initial à ceux de chaque interrupteur. Garder les sources distinctes compatibles, puis les règles qui reproduisent la sortie en fonction du nombre d’entrées actives. Les nombres de modèles s’additionnent sur les trois sorties.

| Sortie | Modèles avant → après A20 | Interrupteurs retenus après A20 | À 19, interrupteurs 1, 2, 5 actifs | À 21, interrupteurs 1, 3, 5 actifs |
|---|---:|---|---|---|
| Gauche (11, 6) | 4 → 2 | 1, 2, 4 | 2 entrées actives → éteinte | 1 → allumée |
| Centre (33, 6) | 4 → 2 | 2, 3, 4 | 1 → allumée | 1 → allumée |
| Droite (55, 6) | 2 → 1 | 1, 5 | 2 → allumée | 2 → allumée |

À 29, la gauche s’éteint avec **1 et 4** actifs parmi ses entrées. À 19, **1 et 2** donneraient le même nombre. Les deux règles restantes prévoient donc la gauche éteinte à 19. Au centre, la première entrée (31, 33) était restée stable comme les interrupteurs 1 et 2. À A20, elle reste stable quand 1 change. Seul 2 reste compatible avec elle. Ces inférences valent dans la famille de modèles étudiée. SIC n’a jamais essayé 19 dans ce niveau.

**Premier choix influencé · [A21][choix].** Parmi 27 options, 21 arrive premier (1), devant 31 (0,25). L’activation estimée de 19 tombe à zéro et son score net à −0,24. Le [contrôle archivé du lot 01][temoin] garde image, visites, coûts et accès fixes. Sans le dernier échantillon dans les trois filtres, 19 reste devant 21 (0,2600 contre 0,2574) et le prochain réglage serait **31**. La mise à jour du seul filtre central suffit déjà à faire passer 21 devant (0,4604). Ces scores détaillés viennent du contrôle de l’analyste.

SIC choisit **21** en éteignant (39, 51). Ce clic rapproche aussi de 19, de trois à deux clics. Le changement de cible se lit dans `ranking.goalSetting`. La seule trajectoire serait ambiguë. SIC aurait poursuivi vers 19 si cette cible avait gardé la première place avec un prochain clic disponible. Seule l’image 2 **après A21** confirme les trois voyants allumés et la fin du niveau.

## LP85 · Une prévision échoue avant qu’une autre route existe

**Avant [A182][retour].** SIC [remonte ensemble les trois marques][route] par recherche en largeur. Chaque commande utilisable doit avoir une permutation unique dans le modèle courant. Les effets de (32, 58) et (50, 25) remontent à A178 et A180. La route de 17 clics engage un préfixe de 16. A181 confirme les 69 couleurs. SIC vérifie que le niveau et la disposition sont inchangés et que les couleurs correspondent à la prévision. Il autorise le deuxième geste du même ticket (`planRevision = 181`, indice 1). A182 doit amener le jaune de (19, 10) à **(19, 19)** par (50, 25). Il reste ensuite quinze gestes dans la route, dont quatorze dans le préfixe.

**Dépendances de la suite.** En remontant les quinze gestes du [calcul du lot 02][calcul], on obtient les sources suivantes. La troisième colonne suppose encore valides les permutations prévues, y compris les huit réemplois ultérieurs de la commande contestée.

| Marque finale | Source requise juste après A182 | Couleur projetée au terme des quinze gestes depuis le retour réel |
|---|---|---|
| Gauche (25, 52) | (16, 25) | Jaune |
| Centre (31, 52) | (16, 16) | Jaune |
| Droite (37, 52) | **(19, 19)** | **Gris clair** |

Le jalon affiché est à gauche. C’est la **marque droite** qui explique la nécessité d’A182 dans cet ordre. `facts.necessary` indique ce qui manquerait en sautant le clic. Le tableau part du clic exécuté et de son retour réel. Les deux calculs aboutissent au même manque à droite, à partir de dispositions différentes.

**Au retour.** Deux cases sur 69 démentent la projection. En (19, 19), gris clair au lieu de jaune. En (22, 13), jaune au lieu de gris clair. Le [contrôle du vecteur entier][garde] clôt le ticket (`slot_permutation_contradicted`). Le lot 02 identifie trois permutations compatibles avec ce seul retour. Aucune ne correspond à celle retenue auparavant. Il reste donc zéro modèle pour (50, 25). SIC garde la disposition lue, le but et les modèles de (32, 58) et (37, 58). Le premier vient d’être confirmé, le second reste disponible. [L’historique de révision][memoire] explique la rupture. Les [données de la recherche][recherche] sont les couleurs et les opérateurs encore justifiés.

**Premier choix influencé · [A183][essai].** Le clic prévu en (37, 58) est suspendu bien que sa propre commande reste utilisable. Les deux opérateurs conservés ne donnent aucune route depuis cette image. SIC passe de l’application d’effets mesurés (P07) à l’essai d’une autre commande (P05). Parmi cinq commandes sans mesure, aucune ne présente d’alignement inédit. L’[ordre de sélection][ordre] donne (50, 30), en haut de la colonne la plus à gauche. Aucune redistribution précise n’est annoncée.

**Reprise distincte du premier choix.** A183 donne un modèle unique, mais la route minimale calculée au lot 02 demande encore 51 clics, au-delà du plafond local de 32. La borne effective est le minimum entre budget restant et 32 moins le compteur local. A184 mesure (50, 35). Les deux essais coûtent un clic chacun et changent aussi les couleurs. [A185][suite] réutilise (50, 35) en tête d’une route de cinq clics, première de trois ouvertures à égalité. Cette fois, le jaune inattendu de (22, 13) doit alimenter la droite. Seul le premier clic de cette nouvelle route est confirmé ici.

## Fidélité de l’anglais

Les extraits viennent des revues figées. Les [propositions du lot 01](../01-logi/BILAN.md) et du [lot 02](../02-lp85/BILAN.md) restent des formulations humaines. Aucun changement d’admission.

| Moment | Why | Check | Observed |
|---|---|---|---|
| LOGI A20 | Le texte composé situe les quatre clics. Garder distincts le score de la cible et l’étape 29. | Vérifier le vert à (6, 51) et comparer les signaux, sans imposer le résultat final. | Le [texte apparié][observed] précise les deux changements opposés. « 221 pixels changed » les perd. |
| LOGI A21 | « This comparison selects a different setting » signale la révision. Il manque le lien entre 29, la mesure et le nouveau rang de 21 devant 19. L’hérité omet aussi la bascule. | Tester ensemble les trois sorties après le passage au gris de (39, 51). | Le texte apparié date la réussite à l’image 2. |
| LP85 A182 | L’hérité préserve l’effet de l’omission à droite. Le candidat distingue les trois marques, mais le jalon gauche détourne encore l’attention. | Le candidat vérifie à la fois (19, 19) et le total nul. | L’hérité localise le gris clair. « 9 pixels changed » ne dit ni quelle prémisse cède ni où le jaune apparaît. |
| LP85 A183 | Le candidat relie mieux la rupture au choix d’essai. Préciser la limite de la recherche et distinguer le but collectif du jalon gauche. | Comparer chaque case juste avant et juste après ce clic. | L’hérité rapporte six cases modifiées et un seul modèle compatible parmi ceux testés. À A183 comme à A184, « The return supported the prediction » invente une prédiction. `prediction` et `matched` valent `null`. `supported` qualifie l’expérience. |

**Deux formulations proposées pour les Why, à distinguer des traces.**

- A21 · “We reached 29 as planned. The left indicator went out. Our remaining models now predict it would also be off at 19. Turning (39, 51) gray lets us test 21, where they predict all three lights will be on.”
- A183 · “The slot at (19, 19) stayed light gray. The rest of our route needed yellow there for the right mark. The remaining models give us no route. Try (50, 30). Of the five untested controls, it comes first when we look left to right, then top to bottom.”

## Jusqu’où tient la correspondance ?

- **Langage.** « The return supported the prediction » peut accompagner le contrôle réussi d’un interrupteur ou, à tort, un essai sans prévision. La formule ne permet pas d’identifier l’opération.
- **Relation vérifiable.** À but collectif constant, un relevé local écarte des modèles incompatibles alors que le total satisfait reste stable. Le calcul suivant exploite les modèles restants. Cette analogie stratégique repose sur des faits observés dans les deux épisodes.
- **Limite du mécanisme.** Dans LOGI, la nouvelle contrainte porte sur l’effet estimé d’un réglage encore inédit. Toutes les sorties gardent des modèles, et le classement fournit aussitôt une autre cible. Dans LP85, la contrainte porte sur l’effet prédit **pour le clic exécuté**. La commande perd son unique modèle et la suite perd une source requise. L’arrêt précède toute comparaison avec une meilleure route.

La règle « changer seulement si le geste échoue » manquerait A21. La règle « poursuivre tant qu’aucune meilleure route n’est connue » manquerait A183. **Contraste retenu.** Le filtrage commun ne suffit pas à déterminer l’action suivante. La paire n’établit ni mécanisme commun de composition ni transfert. Le lot 05 reste différé.

## Preuves et limites du contrôle

Base documentaire [`d4ae2958`](https://github.com/yannick-fontan-1981/sra-playground/commit/d4ae29585a7054d6cbb447012adfbec208bd49eb) · 10 décembre 2026. Lecture des archives et calculs sur les seuls états enregistrés. Aucun rejeu, aucune nouvelle variation de prémisse.

- **LOGI.** [Décisions et tickets][natif] `a988df13`, run [48483478029](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48483478029). [Observed][observed] `01422dd5`, run [48634502982](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982). Deux exécutions, raccordées sur niveau, action, commande, référence préalable, empreintes des faits et de l’image finale. Les cinq grilles reconstruites de `6f7c4cda` correspondent aux SHA-256 avant A17–21. Le calcul des entrées utilise ces observations, sans utiliser les règles cachées pour déduire les sorties. Le [contrôle de classement][controle] reprend un budget analytique de 80 moins l’indice de l’image.
- **LP85.** [Revue A181–185][revue] sur `1e48ce6c`, source `26a616e9`, run [48562912677](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48562912677). Pour les [cinq paquets][paquets], vérification des SHA-256 décompressés, des empreintes `before`, `after` et `summary`, des quatre raccords image/référence et des quinze paires de textes. Relecture des 69 cases par image. Les cycles du lot 02 reproduisent les projections du préfixe et les deux triplets de sources. Le budget global restant, les temps de décision et la cause physique de l’écart restent inconnus.

[images]: https://github.com/yannick-fontan-1981/sra-playground/blob/d4ae29585a7054d6cbb447012adfbec208bd49eb/docs/diagnostics/sic-explanation-generalisation/analyses/contraintes/logi-l5-source-fixtures.json
[lectures]: https://github.com/yannick-fontan-1981/sra-playground/blob/d4ae29585a7054d6cbb447012adfbec208bd49eb/docs/diagnostics/sic-explanation-generalisation/lots/01-logi/donnees.json#L372-L832
[choix]: https://github.com/yannick-fontan-1981/sra-playground/blob/d4ae29585a7054d6cbb447012adfbec208bd49eb/docs/diagnostics/sic-explanation-generalisation/lots/01-logi/donnees.json#L634-L832
[filtre]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/src/sic/logic-cascade.ts#L88-L145
[classement]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/src/sic/logic-cascade.ts#L147-L177
[temoin]: https://github.com/yannick-fontan-1981/sra-playground/blob/d4ae29585a7054d6cbb447012adfbec208bd49eb/docs/diagnostics/sic-explanation-generalisation/lots/01-logi/reference.json#L82-L165
[controle]: https://github.com/yannick-fontan-1981/sra-playground/blob/d4ae29585a7054d6cbb447012adfbec208bd49eb/docs/diagnostics/sic-explanation-generalisation/lots/01-logi/PREUVES.md
[natif]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-2/logi-field-review-a988df13.json#L10158-L11344
[observed]: https://github.com/yannick-fontan-1981/sra-playground/blob/7576efdb6a6cf08755e43a14c8e11c0f26736b0a/docs/diagnostics/sic-clarity-lot-2/campaign-3/reviews/LOGI.json#L22-L23
[paquet]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/evidence-26a616/LP85/action-182.json.gz
[paquets]: https://github.com/yannick-fontan-1981/sra-playground/tree/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/evidence-26a616/LP85
[retour]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/lp85-native-review-26a616.json#L3501-L3647
[essai]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/lp85-native-review-26a616.json#L3648-L3783
[suite]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/lp85-native-review-26a616.json#L3784-L4080
[revue]: https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-3/lp85-native-review-26a616.json#L3362-L4080
[calcul]: https://github.com/yannick-fontan-1981/sra-playground/blob/d4ae29585a7054d6cbb447012adfbec208bd49eb/docs/diagnostics/sic-explanation-generalisation/lots/02-lp85/BILAN.md#L19-L73
[route]: https://github.com/yannick-fontan-1981/sra-playground/blob/26a616e971b3258216a4489f9d7b485e8073df65/src/logos-engine/v6-orbit-constraints.ts#L175-L207
[garde]: https://github.com/yannick-fontan-1981/sra-playground/blob/26a616e971b3258216a4489f9d7b485e8073df65/src/sic/slot-permutation.ts#L462-L520
[memoire]: https://github.com/yannick-fontan-1981/sra-playground/blob/26a616e971b3258216a4489f9d7b485e8073df65/src/sic/slot-permutation.ts#L39-L70
[recherche]: https://github.com/yannick-fontan-1981/sra-playground/blob/26a616e971b3258216a4489f9d7b485e8073df65/src/sic/slot-permutation.ts#L368-L398
[ordre]: https://github.com/yannick-fontan-1981/sra-playground/blob/26a616e971b3258216a4489f9d7b485e8073df65/src/sic/slot-permutation.ts#L297-L328
