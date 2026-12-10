# SK48 — revue complète du natif a738, lot 2

**Source évaluée : `a7382ae96a4e05159326c5b18dd4a37d1b59ea7c` · 8 niveaux · 348 actions · 1 044 champs · note dynamique provisoire 3,0/5.** La trace et les 27 préfixes engagés sont identiques à F. Le jeu termine les huit niveaux. Aucun changement de stratégie, de producteur commun, de grammaire ou d’admission dans cette revue.

[Manifeste, liste des moments et empreintes](sk48-actions-review-a738.json) · [Note du producteur et reçus F](sk48-producer-review.md) · [Barème](../sic-choice-rationale-109/explainability-rubric.md) · [Run natif 48487009279, job 148948287316](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48487009279/job/148948287316).

## Ce qui change pour un lecteur

**L7 A255, Left** : l’hérité dit « It temporarily moves a piece out of an already matched position ». Le texte composé précise « The projected move removes 1 current match temporarily. The selected route can restore the reference order. » Cette nuance est essentielle : **la pièce bleue reste immobile** ; c’est la pointe du support horizontal qui recule de (50,23) à (44,23). La correspondance horizontale passe de 1/3 à 0/3, l’autre ordre reste à 3/3. Le geste sert à reconstruire les deux ordres ; l’omission bloque la suite choisie. Why et Check favorables. Observed reste orange : « 9 pixels changed. » ne situe ni ce retrait ni la pièce restée fixe. [Comparaison A255](sk48-a738-visuals/SK48-A255-348.png) · [faits, preuves et textes L7](sk48-field-review-a738-L7.json).

**L1 A12 → A13, Down puis Left** : la preuve montre trois pièces descendre ensemble ; la prédiction est contredite. L’hérité suivant dit « Account for the earlier contact that moved several pieces together. » Le composé dit seulement « The new route includes the displacement of the pieces. » Le lecteur perd précisément le mouvement couplé qui explique le changement de modèle. Les références A12 avant/après (révisions 12 et 13, empreintes `c6facbac7af1facf` et `f8828ab792ad8a19`) sont retenues dans `counterexample` et `transferred`. Le test doit distinguer l’apprentissage acquis du mouvement simplement projeté à A13. [A12–13, A53 et A98](sk48-a738-visuals/SK48-A12-98.png) · [animation A12](sk48-a738-visuals/SK48-A12-animation-0.png).

**L4 A124, Up** : l’hérité parle de l’ordre sur les guides récepteurs. Le candidat ajoute « 0 of 4 pieces should match the prefix of the reference order. » Or la preuve de fin montre bleu/vert à gauche et rouge/orange à droite. `matchingRootedPrefix` ne mesure que les pièces encore chargées sur le support horizontal mobile ; cette valeur ne mesure pas le but des deux guides. Garder les 27 Why et les 27 Check A98–124 en orange. Récupérer les deux ordres et leurs positions depuis le modèle de réception retenu, ou omettre ce compteur sans inventer un progrès global. [Fin A124](sk48-a738-visuals/SK48-A91-124.png).

**L7 A261 → A262, Up puis clic (8,59)** : le support vertical se raccourcit mais les cubes restent dans les rails. L’hérité le dit. Les candidats « 8 pixels changed. » ou « The return contradicted the prediction after Up. » perdent la limite découverte. La branche `observeCrossedStockBoundary` mémorise `layout.innerStockOnly=true`, sans enregistrer de refus générique. A262 choisit correctement le support horizontal mais ne rattache pas le nouveau plan de 45 commandes à cette contrainte. Le Why doit relier cette limite à sa paire d’observations avant/après, seulement une fois acquise. [Comparaison A261–262](sk48-a738-visuals/SK48-A261-312.png) · [les deux frames A261](sk48-a738-visuals/SK48-A261-animation-0.png).

## Verdicts séparés

Chaque JSON de niveau conserve l’anglais hérité et le composé de la **même action**, les faits utilisés, les références, le contrôle natif, les positions et empreintes des entrées de l’artefact, et trois décisions motivées. Les nombres sont les **propositions favorables** de cette revue. Le registre commun garde la décision finale. Un compteur de présence n’autorise aucune admission par lot.

| Niveau | Actions globales | Nombre | Why | Check | Observed |
| --- | --- | ---: | ---: | ---: | ---: |
| [L1](sk48-field-review-a738-L1.json) | A1–19 | 19 | 7 | 11 | 0 |
| [L2](sk48-field-review-a738-L2.json) | A20–58 | 39 | 15 | 36 | 0 |
| [L3](sk48-field-review-a738-L3.json) | A59–91 | 33 | 0 | 33 | 0 |
| [L4](sk48-field-review-a738-L4.json) | A92–124 | 33 | 0 | 1 | 1 |
| [L5](sk48-field-review-a738-L5.json) | A125–157 | 33 | 0 | 33 | 0 |
| [L6](sk48-field-review-a738-L6.json) | A158–226 | 69 | 15 | 69 | 0 |
| [L7](sk48-field-review-a738-L7.json) | A227–306 | 80 | 13 | 79 | 0 |
| [L8](sk48-field-review-a738-L8.json) | A307–348 | 42 | 5 | 41 | 0 |
| **Total** | **A1–348** | **348** | **55** | **303** | **1** |

**Orange : 293 Why, 45 Check et 347 Observed. Aucun triplet entièrement favorable.** Les 1 025 alternatives Observed sont exclusives ; chaque alternative a été comparée séparément. Deux alternatives textuellement identiques ne sont pas deux phrases simultanément affichées. La réussite officielle ne remplace jamais l’événement physique dans Observed.

A1–71 : reprise de la lecture chronologique de catr, mêmes textes et mêmes métadonnées, complétée par les nouvelles preuves ; A72–348 : lecture de upst dans l’ordre en réutilisant les formulations strictement identiques après normalisation numérique, avec toutes les valeurs variables, anciens textes et faits revus. Les Checks A12/A13/A43/A53 initialement favorables sont gardés orange après inspection de leur crop natif insuffisant ; même réserve A261/A311. Un Check peut décrire honnêtement une prévision ensuite contredite : la contradiction seule n’est pas un motif de rejet. A92 est le seul Observed favorable.

## Actions exactes à ouvrir dans Playground

Numérotation globale, à partir du niveau 1. Les pixels indiqués sont les coordonnées affichées, base 1. Les textes complets, les points internes en base 0 et les preuves par action figurent dans les fichiers de niveau.

| Niveau | Actions | Où regarder, décision attendue et limite restante |
| --- | --- | --- |
| L1 | A1, A4, A5, A11–13, A19 | Mesures initiales puis passage au modèle. « Up lacks the measured effect » peut indiquer à tort l’absence d’effet. Crop A11 gris ; A12 chaîne acquise, A13 révision, A19 ordre rouge/vert/bleu avant le changement de niveau. |
| L2 | A20, A43, A52–53, A58 | À A43, trois pièces changent déjà de position. Distinguer 14 commandes réelles dont l’actuelle, contact dans 2 commandes, 13 commandes hypothétiques sans le geste. A52 abandon du transport ; A53 reprise du contact sans explication d’arbitrage. |
| L3 | A59, A68, A91 | Le modèle utilise un guide fixe. Le compteur ne dit pas où il se trouve ni quelle pièce se libère. Capturer le contact réellement retenu avant d’en nommer l’objet. |
| L4 | A92–98, A124 | A92 le geste Up a produit l’arrivée passée ; le composé omet le lien de commande dans Why. A96–97 essaient deux couples acteur/marqueur différents sur un plateau inchangé. A98 retour au contact. A124 dernier guide complété malgré 0/4. |
| L5 | A125, A136, A157 | Trois positions de référence avec des copies interchangeables ; quatre pièces peuvent bouger sans changer le dénominateur. Why perd l’interchangeabilité de l’hérité ; la référence stockée n’est pas située dans display. |
| L6 | A158–159, A161, A173, A180, A226 | Le mouvement distingue les supports ; le clic A161 teste la sélection. A159 le contact dans six commandes perd le support vertical, sa pointe (38,29) et la pièce (38,35) que l’hérité situe. Pour les progrès, garder « from its base » dans Why, indépendamment de Check. |
| L7 | A255, A261–262, A269, A285, A306 | Perte temporaire d’une correspondance ; découverte de la limite des rails ; interaction des deux supports. A285 le déplacement du vertical améliore l’ordre horizontal. A306 la dernière extension complète les deux ordres. |
| L8 | A307, A309, A311–312, A322, A337, A345–348 | A307 le résultat doit dire que seul l’horizontal répond. A322 clic de sélection, sans nouveau déplacement des rails. A337 l’ordre horizontal est déjà atteint. A348 l’orange rejoint la verticale sous le rouge ; les deux ordres apparaissent dans F2 avant les flashes. |

### Sources à corriger ou à transmettre

- **Producteur propre** : [ordered-contact.ts](../../../src/sic/ordered-contact.ts) et [choice-ordered-contact-rationale.ts](../../../src/sic/choice-ordered-contact-rationale.ts). Localiser base, pointe, pièces et références au pas courant. Traiter le mouvement présent dans Why avant le contact ultérieur ; en croisé utiliser les arrivées de `display.landings`, pas le `moved` générique qui vaut zéro. Récupérer les positions du prochain contact dans le segment choisi, sans lire l’hérité ni le futur exécuté. Garder distincts les deux sens de lecture et les deux progressions ; vérifier la perte temporaire A255 même si une autre progression augmente. Les références de copies/guide et la limite `innerStockOnly` doivent être capturées là où le modèle les utilise.
- **Producteur commun de transport A52 et arbitrage A53** : rétablir la pièce (colonne 3, ligne 4), son pas vers (3,3), la position requise (3,5), l’approche de deux gestes, la cible ultérieure (5,3) et l’attente immédiate (4,5). Check composé absent. Le rejet de la prévision appartient au retour, avant toute explication de la famille suivante.
- **Producteur commun d’essais A92–97** : A92 le témoin et la tentative utilisent tous deux ACTION1. Check désigne la pièce (8.5,45.5) et la marque (8.5,41.5). Observed décrit la destination (8.5,39.5) et le recouvrement. `preview.peers=[]` : la phrase héritée inconditionnelle sur l’immobilité des autres pièces ne prouve aucun pair actuel. A93–97, rétablir l’incertitude et Check à partir du couple acteur/marqueur et des boîtes de contact courants. A96 et A97 ont la même empreinte de plateau stabilisé mais des sujets distincts ; tester que le changement de candidat reste lisible.
- **Résultat commun et portée de preuve** : A12/A261 doivent conserver le désaccord, la découverte et l’arrêt de la route ; A307 le support actif appris ; A19/A348 l’arrangement physique et le résultat officiel séparément. Sur les 28 retours marqués `crossed_rail_connections_changed`, `crossedOutcome` compare la scène d’origine du préfixe au nouveau modèle. A322 est la garde négative : les deux marques changent mais la géométrie reste fixe. Ne pas transformer l’hérité en affirmation d’une nouvelle modification physique à chaque action. Le changement signalé et la vérification du prochain segment restent distincts de la confirmation de position.
- **Grammaire et rendu communs** : A1, rendre l’effet non encore mesuré sans nier l’effet physique ; A19/A348, conserver le témoin d’omission sans « over 0 later commands » ; éviter les enchaînements « endpoint … at … at … ». Pas de modification partagée ni de routage par identifiant de jeu ici.

## Preuves et note

Artefact `16374130584`, SHA-256 `1e96b406a0e73f671c03045e3f517ca878cbd78105c714409e3e25e29709e954`. Trace F et a738 : `8a2de5509a5edd2f058a373dfd64b55a0e6434524d53d36e4c5cdcfd385ddf21`. Les 348 paires avant/après ont été reliées aux empreintes du reçu ; aucun fait inconnu, futur, étranger ou introuvable signalé. L’audit natif laisse 348 actions non qualifiées ; cette revue n’écrit pas dans le registre commun.

**Portée visuelle exacte :** 29 actions (20 de [l’export distant](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48489912881/job/148957994007), 9 reconstruites localement depuis le même natif). 86 images d’animation inspectées : A12 ×2, A19 ×39, A261 ×2, A307 ×2, A311 ×2, A322 ×1, A348 ×38. Les colonnes B/R sont les plateaux publics, P/Q les preuves retenues. A19 F38 est déjà le niveau 2. A348 F2 montre les couleurs en place ; le retour officiel `WIN`, huit niveaux terminés, est distinct. Aucun crédit visuel aux images non inspectées. [Animation A348, F0–7](sk48-a738-visuals/SK48-A348-animation-0.png) · [Sélection A322](sk48-a738-visuals/SK48-A322-322.png).

| Axe | /5 | Motif |
| --- | ---: | --- |
| Clarté et vocabulaire | 2,5 | Les projections et sélections sont situées, mais l’accumulation de références et d’horizons masque le lien du contact. A1 confond encore l’effet non mesuré et une absence d’effet ; A159 perd le point du prochain contact, A348 finit par « over 0 later commands ». |
| Fidélité | 3,0 | Les deux ordres simultanés, la reconstruction A255, les compteurs de commandes et les positions de Check sont repris des faits. A98–124 appliquent pourtant la mesure d’un support mobile au but des guides récepteurs. Les copies équivalentes A125 et le couplage acquis A13 disparaissent. |
| Enchaînement | 2,0 | Les sélections et l’effet temporaire A255 ont une logique compréhensible. La cause décisive se perd à A12→13, A52→53, A96→98, A261→262 et dans le résultat des essais A307. Le nombre de pixels ou le simple appui d’une prédiction ne remplace pas ces découvertes. |
| Utilité des preuves | 2,5 | Les références, les coordonnées des pièces et la preuve de fin vidéo permettent des vérifications ciblées. Les crops de racine A11–13/A43, le faible signal A261/A311 et la portée du signal de rails A322 empêchent de vérifier certains liens directement dans la preuve retenue. |
| Couverture | 4,8 | 71/73 moments mécaniques, plus 10/12 moments humains distincts. A52, A93, A96 et A97 sans Check composé. Présence de contenu et d’une preuve préalable, pas qualification sémantique. |

Calcul : (2,5 + 3,0 + 2,0 + 2,5 + 4,8) / 5 = 2,96, soit **3,0/5**. Les 62 variantes donnent 73 moments mécaniques. Ajouts humains dédoublonnés : A4, A43, A53, A96, A97, A262, A269, A309, A311, A312, A322, A337. Couverture de présence 81/85 ; cela ne vaut ni admission ni résultat d’intégration. La note F historique 1,8 reste inchangée. Aucun futur correctif n’entre dans cette note.

**Prochaine action exacte :** après correction du producteur propre, rejouer SK48 depuis L1 sur son nouveau SHA ; comparer la trace et les 27 préfixes avec F, contrôler le delta des trois champs et des preuves, puis rouvrir au minimum A1/A11–13/A43/A98/A124/A125/A159/A255/A261–262/A307/A311–312/A322/A348. Les producteurs communs, la grammaire, le rendu et l’admission restent au rapprochement des cinq lots.
