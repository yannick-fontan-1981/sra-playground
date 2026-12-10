# Lot 4 — remise du chantier d’explicabilité SIC

## État de la remise

Le lot couvre les **21 jeux** confiés à la branche `codex/sic-clarity-lot-4`, issue du main incluant la PR #318, `966661d1a2537918c5bb9be20f980efafdabd2ef`. Le dernier gel de code est `d34b1d497de7a9d7ef388d6a1b864c5b6aaaa1da` ; les revues restent attribuées à leur source native individuelle.

**WA30 est vérifié sur `d34b1d497de7a9d7ef388d6a1b864c5b6aaaa1da` : TypeScript, tests ciblés et rejeu depuis L1 réussis, neuf niveaux et 613 actions, mêmes commandes, effets, préfixes et budgets que F.** La revue finale reprend exactement 70 actions : 16 Why modifiés relus, 194 champs conservés après contrôle d'identité brute. Les 70 triptyques d'images sont identiques à la source précédente ; 21 actions distinctes ont été inspectées visuellement en cumul, sans présenter cette identité comme 70 inspections. Sa note est **4,0/5 sur cette portée**, avec 65 Why, 47 Check et deux Observed éligibles. A558/A559 localisent la réfutation et A596 explicite la relation devant ; A548/A549/A570/A612/A613 restent orange pour leurs Why. Les autres revues conservent leur SHA natif individuel. Le [complément d’identité final](source-identity-d34b1d49.md) relie ce dernier delta privé au contrôle précédent sans réattribuer les anciens reçus.

Les corrections ont rendu explicites des faits que SIC utilisait déjà : lieu du geste, effet immédiat, étape suivante du plan, comparaison réellement effectuée et mesure antérieure qui autorise la continuation. La lecture dans l’ordre a aussi identifié les endroits où le lecteur devait encore deviner le rôle d’un objet ou transformer lui-même une projection en résultat.

Le dossier conserve les phrases héritées et composées sur la même action, les faits, les références, les images natives et les verdicts indépendants de **Why**, **Check** et **Observed**. Les limites de rendu et les cas à rapprocher des quatre autres lots sont regroupés dans [common-integration.md](common-integration.md).

## Portée mesurée

Le corpus archivé compte **1 128 actions relues et 3 384 champs examinés séparément**. Il comprend **cinq revues intégrales** — GRIL, GARE, PIPE, SERI et TICT — et **seize revues partielles**. Une revue intégrale couvre le parcours natif indiqué ; une revue partielle n’étend pas sa note aux actions absentes de sa matrice.

Les reçus retenus couvrent **17 jeux rejoués depuis L1, 105 niveaux et 2 734 actions**. Ces nombres décrivent les parcours individuels archivés, dont le dernier parcours WA30. Ils ne constituent pas une campagne commune exécutée intégralement sur un seul SHA. **AS66, LS19, SKBN et SS02** restent relus sur la source historique F, `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, sans nouveau rejeu attribué à la branche.

Sur le relevé initial de **128 Why dynamiques manquants**, **111 ont été comblés**. Ce bilan de présence reste distinct de la qualification de leur anglais. **Zéro nouvelle admission runtime a été activée.** Les phrases jugées éligibles ci-dessous sont des décisions éditoriales par texte exact, à reprendre lors de l’intégration commune. Un Check éligible n’admet ni le Why ni l’Observed voisins.

L’[index des revues](review-index.json) conserve les SHA complets, les reçus et les chemins des matrices. Les 70 actions de WA30 sont comptées une seule fois, sur la dernière matrice retenue. Sur le périmètre de 3 882 actions du lot, 2 754 restent à relire ; les notes partielles ne les qualifient pas.

## Tableau des 21 jeux

**W / C / O** comptent les champs éligibles éditorialement parmi les actions relues, dans l’ordre **Why / Check / Observed**. Les notes sur cinq sont bornées à cette même portée et à son SHA. Les champs non qualifiés gardent l’héritage orange ; GRIL conserve également un Why explicitement ouvert. Le total est de **1 192 champs éligibles éditorialement** — 491 Why, 686 Check, 15 Observed — sans activation du registre. Les 2 192 autres champs ne sont pas admis ; la matrice GRIL distingue son Why encore ouvert.

| Jeu et matrice | Portée relue | Note /5 | W | C | O | SHA de la revue |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| [GRIL](gril/review-2c1678a3.json.gz) | 74/74 — intégrale | 3,3 | 31 | 48 | 0 | `2c1678a3` |
| [GARE](gare/review-ed3accf7.json) | 56/56 — intégrale | 3,6 | 0 | 0 | 0 | `ed3accf7` |
| [PIPE](pipe/review-822f7bb7.json.gz) | 84/84 — intégrale | 3,3 | 12 | 83 | 0 | `822f7bb7` |
| [AS66](series-02/AS66-field-review-F.json) | 25/161 — partielle | 1,4 | 0 | 0 | 0 | `4f9d2632` · F |
| [CN04](series-02/CN04-native-review-1bdb9353.json.gz) | 68/240 — partielle | 3,2 | 20 | 32 | 0 | `1bdb9353` |
| [CRAF](series-02/CRAF-native-review-78666b51.json.gz) | 63/106 — partielle | 3,6 | 44 | 63 | 0 | `78666b51` |
| [FOGW](series-03/d2bb9230/review-d2bb9230.json.gz) | 47/173 — partielle | 3,6 | 33 | 41 | 0 | `d2bb9230` |
| [GABA](series-03/review-745d9eb4.json.gz) | 14/447 — partielle | 3,5 | 1 | 14 | 0 | `745d9eb4` |
| [HANO](series-03/review-745d9eb4.json.gz) | 28/60 — partielle | 3,2 | 0 | 14 | 0 | `745d9eb4` |
| [HPDL](series-04/review-1bdb9353.json.gz) | 18/54 — partielle | 3,6 | 11 | 14 | 0 | `1bdb9353` |
| [LS19](series-04/LS19-field-review-F.json) | 59/332 — partielle | 1,9 | 0 | 0 | 0 | `4f9d2632` · F |
| [MIND](series-04/78666b51/review-78666b51.json.gz) | 32/93 — partielle | 3,8 | 31 | 26 | 0 | `78666b51` |
| [PORT](PORT-review-b525faab.json.gz) | 39/116 — partielle | 3,8 | 33 | 39 | 0 | `b525faab` |
| [S5I5](S5I5-review-b525faab.json.gz) | 61/252 — partielle | 4,0 | 61 | 61 | 1 | `b525faab` |
| [SC25](SC25-review-b525faab.json.gz) | 62/153 — partielle | 3,7 | 60 | 60 | 0 | `b525faab` |
| [SERI](series-06/SERI-review-57a94cee.json.gz) | 54/54 — intégrale | 3,4 | 7 | 49 | 12 | `57a94cee` |
| [SKBN](series-06/SKBN-review.json.gz) | 62/109 — partielle | 1,8 | 0 | 0 | 0 | `4f9d2632` · F |
| [SS02](series-06/SS02-review.json.gz) | 112/546 — partielle | 2,2 | 0 | 0 | 0 | `4f9d2632` · F |
| [TICT](series-07/TICT-review-f12a6fb9.json.gz) | 58/58 — intégrale | 3,5 | 51 | 54 | 0 | `f12a6fb9` |
| [WA30](series-07/WA30-native-review-d34b1d49.json.gz) | 70/613 — partielle | 4,0 | 65 | 47 | 2 | `d34b1d49` |
| [ZIPP](series-07/ZIPP-review-f12a6fb9.json.gz) | 42/101 — partielle | 3,5 | 31 | 41 | 0 | `f12a6fb9` |

Les revues et reçus archivés de WA30 gardent leur attribution propre, notamment `d2bb9230` et `1d433334`. Le dernier delta est comparé à ces archives sur les mêmes actions ; les verdicts conservés sont étayés par l’identité des textes et des preuves.

Les liens du tableau ouvrent les matrices détaillées. Les bornes comptent : GABA porte sur A1–14, malgré un parcours de 447 actions ; HANO n’inclut pas A47–54 ; MIND A69 est un témoin consulté hors des 32 actions notées. Les quatre lignes marquées F conservent leurs résultats historiques, même lorsque les fichiers de leurs producteurs sont identiques sur la branche actuelle.

## Exemples qui montrent le résultat

### GRIL L6 A60 : distinguer le déplacement immédiat de la vue attendue

**Check hérité :**

> Check the first shift. The proposed view needs further shifts.

**Check composé au SHA `2c1678a3` :**

> Check whether the yellow shape at pixel (38, 13) moves 2 pixels toward the rightmost edge of the field while the other shapes stay in place. Check whether the yellow cards stay unchanged. The projected view requires 2 shifts. This command tests 1 shift. Compare the exposed pixels against the remaining arrangements.

Le lecteur peut retrouver la forme jaune à `(38,13)`, vérifier le pas immédiat de deux pixels et comprendre que la vue projetée exige deux déplacements au total, alors que la commande présente n’en teste qu’un. Ce Check conserve et précise le détail utile de l’héritage. Le fait `projection.shifts=2` et la base du déplacement sont liés à la décision avant le geste, révision 60 ; ils ne sont pas déduits de la victoire suivante.

Le **Check passe la revue éditoriale**. **Observed reste orange** : constater le premier mouvement ne prouve pas encore l’exclusion attendue après plusieurs gestes. Le [compte rendu GRIL](gril/review-2c1678a3.md) conserve les textes, l’offset de la ligne native et la preuve d’identité des autres champs.

Le cas prioritaire **A40→43** reste ouvert pour le rapprochement commun. Le contour blanc du sélecteur supérieur doit être distingué d’une forme du champ ; la raison préparée à A40 ne peut pas être remplacée après coup par celle de A43.

### GARE L5 A39 : la première réception explique le geste préparatoire

L’héritage annonçait qu’il restait quatre gestes pour amener une forme au logement. Le producteur conserve maintenant aussi la première réception que prépare le train déplacé :

> The current shift aligns the receiving position at pixel (35, 34) with the projected transfer at pixel (35, 29).

La première réception est prévue après **deux gestes**, puis vérifiée au retour de **A41**. Le remplissage terminal est prévu après **quatre gestes**. **Les deux horizons partent après A39** ; quatre ne désigne pas un supplément après la première réception. Les retours futurs vérifient le rejeu et sont absents des preuves disponibles au moment du choix.

Ce lien causal est corrigé, mais les mots `carrier / cell / transfer` et les cascades denses restent moins repérables que les trains, rails et bras de l’héritage. Les champs de GARE restent orange en attendant cette qualification commune. Les [preuves de première réception](gare/first-reception-verification.json) et la [revue finale](gare/review-ed3accf7.md) conservent la distinction.

### PIPE L5 A49 : retrouver la mesure réellement utilisée

**Check hérité :**

> Check for openings facing up, left on the tile that turns.

**Check composé au SHA `822f7bb7` :**

> Check that the tile at row 2, column 5 has an upward opening and a leftward opening. Check that the other tiles keep their openings.

Ce Check rend la tuile repérable à la ligne 2, colonne 5 et conserve les deux ouvertures à contrôler. Il est éligible éditorialement ; Why et Observed restent orange sur cette action. Le témoin A42 conserve le quart de tour unique et les ouvertures avant/après ; sa référence reste celle de `rotationProofRef` à A49–51.

La continuation A49 s’appuie sur la mesure de rotation de **A42**, et A84 sur celle de **A61**. Le témoin antérieur est conservé. La reprise commune doit rendre ces actions accessibles au lecteur : « the earlier action » ne suffit pas à désigner une mesure qui n’est pas le geste précédent.

Le retour terminal A84 dispose d’une frame gagnante et du contrôle `everyOpeningPaired`. Le récit Observed doit expliquer ce raccordement visible en plus de la progression officielle. Les faits de rotation et les retours par action restent séparés dans la [matrice PIPE](pipe/review-822f7bb7.json.gz).

### Trois autres corrections concrètes

- **HPDL L5 A26→27 et A32→33 :** le plan distingue la capacité finale 3 du clic immédiat 1→2, puis 2→3. La couleur de sortie passe cyan→rouge avant rouge→gris clair. La [revue HPDL](series-04/review-1bdb9353.md) garde les mesures du cycle ; un premier clic ne reçoit pas la réussite du second.
- **FOGW L4 A70–72 :** « cyan controlled piece » devient « white controlled piece », d’après les quatre coins courants, avec le support bleu nommé séparément. Le bleu reste un indice d’activation, pas une preuve de réception. Les [preuves FOGW](series-03/d2bb9230/review-d2bb9230.md) conservent l’arrivée encore non vérifiée à A70/A71.
- **MIND L6 A71 :** la raison conserve « among the compared trials » lorsque le nombre d’essais comparés n’est pas retenu. A70 garde son véritable compteur de 52 comparaisons. La borne 155 concerne un rejet de l’essai complet après soumission ; le retour de A75 conduit ensuite aux 104 réponses de A76. A75 cite l’acceptation A69, puis **A81 cite le retour de A75**. La [revue MIND](series-04/78666b51/review-78666b51.md) contient les deux références de chaque témoin durable.

## Ce que les validations établissent

Chaque producteur privé modifié est associé à ses tests ciblés et à un parcours depuis le niveau 1. Les reçus de l’index donnent les commandes, les préfixes par niveau, les budgets et les retours. Les comparaisons de sources permettent de rattacher les changements regroupés sur la branche aux versions effectivement rejouées ; elles ne changent pas le SHA des notes antérieures.

Deux distinctions doivent rester visibles lors du rapprochement :

- **GARE et PIPE :** les reçus bruts gardent `sameEffects=false` face à F. L’index 9 des tableaux compte des preuves ; le contrôle complémentaire vérifie séparément les effets physiques. Le booléen brut n’est pas remplacé par un succès fictif. Pour GARE, les 25 différences déjà expliquées concernent uniquement cette longueur de preuve.
- **SERI :** le [workflow global 48478834894](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48478834894) a échoué, tandis que **le reçu individuel SERI sur `57a94cee` réussit** : 54 actions, six niveaux et les quatre comparaisons F identiques. Cette preuve vaut pour SERI à cette source, sans transformer le workflow global en exécution réussie de tous ses jeux.

Les contrôles d’identité [78666b51](source-identity-78666b51.md), [1d433334](source-identity-1d433334.md) et [d34b1d49](source-identity-d34b1d49.md) conservent la chaîne des sources : 39 fichiers privés et associés, 33 fichiers de frontière et cinq agrégateurs sont contrôlés dans le premier audit ; deux fichiers WA30 changent jusqu’à 1d433334, puis seul le producteur privé change dans le dernier delta. Les métadonnées des derniers reçus WA30 distinguent le digest déclaré par GitHub d’un téléchargement et d’un hash indépendant du ZIP, indisponibles après l’arrêt local.

Pour CRAF, les 63 localisateurs et empreintes de lignes natifs sont conservés ; leurs empreintes finales n’ont pas été recalculées indépendamment après l’indisponibilité de l’exécution locale. La revue s’appuie sur les textes exacts des journaux et les images dont l’identité est établie. Cette limite n’est pas remplacée par une déclaration de contrôle local.

### Où retrouver les journaux et les images

Les journaux restent dans les artefacts natifs, avec les cadres avant/après et les références. L’[index](review-index.json) conserve les noms d’archives et leurs empreintes. Les [actions Playground](playground-actions.md) donnent les points d’entrée humains.

| Parcours concernés | Sources et archives à consulter |
| --- | --- |
| GRIL | [Run 48470656875](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48470656875), source `2c1678a3`, archive `gril-2c1678a3.zip` |
| GARE | [Artefact 16366890415](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48471529024/artifacts/16366890415), source `ed3accf7`, archive `gare-ed3accf7.zip` |
| PIPE | [Run 48469574987](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48469574987), source `822f7bb7`, archive `priority-822f7bb7.zip` |
| GABA / HANO | [Run 48475744479](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48475744479), source `745d9eb4`, archive `series03-745d9eb4.zip` |
| CN04 / HPDL | [Run 48479980776](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48479980776), source `1bdb9353`, archive `series02-04-1bdb9353.zip` |
| PORT / S5I5 / SC25 | [Run 48479717980](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48479717980), source `b525faab`, archive `series05-b525faab.zip` |
| SERI | [Run 48478834894](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48478834894), reçu individuel `57a94cee`, archive `series02-06-57a94cee.zip` |
| TICT / ZIPP | [Run 48479074026](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48479074026), source `f12a6fb9`, archive `series07-f12a6fb9.zip` |
| FOGW | [Artefact 16370568883](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48481898597/artifacts/16370568883), source `d2bb9230`, archive `series03-07-d2bb9230.zip` |
| CRAF / MIND | [Artefact 16370364577](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48482958716/artifacts/16370364577), source `78666b51`, archive `series02-04-78666b51.zip` |
| WA30 | [Artefact 16376052368](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48493388728/artifacts/16376052368), source `d34b1d49`, [reçu final](series-07/native-receipt-d34b1d49.json), [métadonnées](series-07/artifact-metadata-d34b1d49.json) ; les reçus précédents gardent leurs sources historiques |
| AS66 / LS19 / SKBN / SS02 | [Run F 48395000648](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48395000648), source historique `4f9d2632`, matrices individuelles du tableau |

## Actions exactes à ouvrir dans Playground

**A** désigne le numéro global depuis L1 ; **local** désigne le rang dans le niveau. Ouvrir les entrées de Resolution Summary avec leurs trois champs et les images natives. Pour reconstruire un parcours, démarrer SIC au niveau 1 afin de conserver les apprentissages qui font partie des preuves.

| Jeu et niveau | Entrées précises | Question à suivre |
| --- | --- | --- |
| GRIL L6 | **A40→43, locaux 1→4** ; **A60, local 21** | Quel objet est réellement déplacé ? Pourquoi cette comparaison vient-elle ensuite ? Le Check A60 distingue-t-il un pas de la vue à deux pas ? |
| GARE L5 | **A39→41, locaux 5→7** ; A44→47, locaux 10→13 | Quelle réception le geste actuel prépare-t-il ? Les horizons intermédiaire et terminal partent-ils du même instant ? |
| PIPE L5 | **A49, local 8**, puis A50–51, locaux 9–10 ; ouvrir le témoin **A42** | Quelle mesure passée établit le sens de rotation ? |
| PIPE L6 | **A84, local 24**, avec le témoin A61 | Qu’est-ce que la frame gagnante permet réellement de constater ? |
| FOGW L4 | A48, local 5 ; **A58, local 15** ; A70–72, locaux 27–29 | Comment les retours au départ conduisent-ils à l’attente ? Où sont les coins blancs et le support bleu ? |
| HPDL L5 | A26→27, locaux 3→4 ; **A32→33, locaux 9→10** | Quelle valeur change maintenant, et quelle valeur reste la cible du plan ? |
| MIND L5 puis L6 | A69, local 18 ; A70, local 1 ; **A75→76, locaux 6→7** ; A81, local 12 | Distinguer l’acceptation passée, la soumission actuelle et le nombre de réponses après son retour. |
| WA30 L9 | **A558→559, locaux 11→12** ; **A596, local 49** ; A612→613, locaux 65→66 | Quelle cellule et quel bord contredisent la route prévue ? Quel porteur se trouve devant l’autre ? Pourquoi les dernières positions non conservées restent-elles non affirmées ? |

Le [guide complet des 21 jeux](playground-actions.md) et son [JSON de sources](playground-actions.json) conservent les autres ancres. Ces indications sont des points d’ouverture et de comparaison ; les inspections réalisées portent sur les artefacts natifs. Le contrôle du rendu commun de Playground, des liens de preuve et des couleurs de texte reste à effectuer lors de l’intégration.

## Ce qui reste à rapprocher

Le premier enjeu est le repérage des objets : contour du sélecteur GRIL, trains et bras GARE, témoin de rotation PIPE. Viennent ensuite les horizons : premier geste, réception intermédiaire, état projeté après plusieurs gestes et retour réellement observé. Enfin, les adaptations communes d’Observed doivent restituer les faits physiques utiles au lieu de les réduire à un nombre de pixels ou à une fin officielle.

Les [cas communs](common-integration.md) conservent notamment :

- **GRIL A40→43** : reprendre le but et le sujet réellement retenus avant le geste ; `preview.peers=[]` ne permet pas d’affirmer que des pairs suivis restent fixes.
- **GARE A39→41** : préserver le premier transfert utile, la stabilité du train préparé et les deux horizons ; traiter séparément les 16 Why/Check initiaux absents.
- **PIPE A49** : rendre le témoin A42 accessible et conserver les retours au bon geste. La cause des 48 reçus radiaux sans `observationFacts` par action reste à établir.
- **FOGW / GABA / HANO** : préserver position incertaine, remise au départ, accroche, orientation, libération, sélection et empilement. Dans HANO, A43→44 libère la pièce large de 19 pixels pour le transfert suivant. Les cellules projetées ne deviennent pas automatiquement des occupations constatées.
- **HPDL / MIND** : garder les étapes intermédiaires, les conditions des bornes, les couleurs et places réellement observées, ainsi que les témoins durables de soumission.
- **AS66 / LS19 / SKBN / SS02** : coordonner les vrais producteurs communs avec leurs autres consommateurs. Pour LS19, la réserve 3 après A315 reste distincte d’un coût ; la recharge A317 mesure 2→22, tandis que 19 reste la réserve projetée à l’arrivée à la station.

Les suivis privés encore documentés — par exemple les liens CRAF vers le consommateur futur — restent attribués à leur producteur. Leur présence dans ce dossier ne les transforme pas en modifications communes déjà achevées.

## Reprise exacte

**Prochaine lecture du lot : GABA L1 A15–47**, dans le reçu existant `745d9eb4`. Relire la suite chronologiquement avant tout rejeu ; A1–14 seuls ont une note dans cette remise. Relever pour chaque lien manquant le fait réellement retenu, comparer les trois champs et n’étendre la note qu’à la nouvelle portée relue.

**Première action commune ensuite :** ouvrir **GRIL L6 A40→43**, puis **GARE L5 A39→41** et **PIPE L5 A49**. Rapprocher les fonctions avec les quatre autres lots, désigner le responsable de chaque changement commun et retenir les tests sémantiques déjà décrits.

Tout texte modifié par une règle commune doit être relu sur la même action et admis champ par champ. Les familles modifiées seront rejouées depuis L1 aux budgets F, avec comparaison des parcours, retours, préfixes et chronologie des preuves. La vérification finale dans Playground, l’intégration sur main, la campagne complète et la publication du site sont les étapes communes à venir.
