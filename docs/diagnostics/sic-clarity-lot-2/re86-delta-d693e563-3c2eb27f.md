# RE86 — revue du delta natif d693 → 3c2eb27f

**Note du périmètre relu : 4,1/5, provisoire.** Les 561 actions des 8 niveaux ont été relues par champs indépendants, avec comparaison de l’anglais composé avant/après et de l’hérité sur la même action. Le texte candidat reçoit 511 avis favorables pour Why et 561 pour Check. Les 50 Why restants et les 561 Observed restent orange. Ces avis ne modifient pas le registre commun.

## Sources et parcours vérifié

- Branche : `codex/sic-clarity-lot-2`.
- Source native évaluée : `3c2eb27fe0d14d11e3a36ac82033c3293d8f9257`.
- Baseline relue : `d693e56307b373918d39644c2491a4cbe6c23afd`, revue historique `re86-actions-d693e563.json`, note 3,2/5 conservée ; note F 1,8/5 conservée.
- Rejeu depuis L1 : [run 48493618837](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48493618837), job 148970349293, artefact 16375203485, SHA-256 `e7b2d93fabe9f837baaf0fcbeef6413571c96fbaa2b9876248c0e9700f0ad982`.
- Typage complet et tests ciblés réussis. 8 niveaux, 561 actions ; préfixes 26/47/61/52/76/46/98/155 identiques à F. Trace `84051177248408ec33e9ec8107c0a602f3edc80c418aeed0548ea4849b080963`. Zéro raison absente, choix invalide, preuve future/étrangère/introuvable ou récupération.
- Export visuel sans rejeu : [run 48494800991](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48494800991), job 148974313808, artefact 16375958522, SHA-256 `82a12200427d0121a255ce6a11b2bc980bb472f5dacaebaec41a6b5e15b24f0b`.

Le [manifeste](re86-delta-d693e563-3c2eb27f.json) donne le reçu, les empreintes, les cas ouverts, les images et les huit fichiers de revue. Chaque action contient les faits réellement retenus, les références antérieures citées, les textes d693/3c/hérités, leurs empreintes, trois verdicts distincts, les alternatives Observed examinées séparément, les offsets des journaux et la portée exacte de l’inspection visuelle.

| Niveau | Actions globales | Actions | Why favorables | Check favorables | Observed favorables | Revue complète |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| 1 | A1–A26 | 26 | 26/26 | 26/26 | 0/26 | [Triplets et preuves](re86-delta-3c2eb27f-L1.json) |
| 2 | A27–A73 | 47 | 46/47 | 47/47 | 0/47 | [Triplets et preuves](re86-delta-3c2eb27f-L2.json) |
| 3 | A74–A134 | 61 | 61/61 | 61/61 | 0/61 | [Triplets et preuves](re86-delta-3c2eb27f-L3.json) |
| 4 | A135–A186 | 52 | 36/52 | 52/52 | 0/52 | [Triplets et preuves](re86-delta-3c2eb27f-L4.json) |
| 5 | A187–A262 | 76 | 53/76 | 76/76 | 0/76 | [Triplets et preuves](re86-delta-3c2eb27f-L5.json) |
| 6 | A263–A308 | 46 | 46/46 | 46/46 | 0/46 | [Triplets et preuves](re86-delta-3c2eb27f-L6.json) |
| 7 | A309–A406 | 98 | 98/98 | 98/98 | 0/98 | [Triplets et preuves](re86-delta-3c2eb27f-L7.json) |
| 8 | A407–A561 | 155 | 145/155 | 155/155 | 0/155 | [Triplets et preuves](re86-delta-3c2eb27f-L8.json) |

## Étendue réelle de la relecture

/root a relu A1–186 ; /root/r11l a relu A187–561 dans l’ordre. Les 728 champs modifiés comprennent 473 Why et 255 Check. Les 955 champs identiques ont été repris après égalité stricte des textes et contrôle des faits liés. Les familles de formulation identique ont été comparées à leur première occurrence complète, puis chaque liaison variable a été vérifiée action par action. Aucun résultat Observed n’a changé.

Les 416 certificats enrichis ajoutent 734 propriétés. Aucune valeur ancienne, commande, image publique ou référence de preuve n’a changé. Les 561 empreintes des faits, leurs copies dans les métadonnées et les références connues ont été vérifiées. Le redémarrage de l’environnement a nécessité de récupérer les verdicts d693 par projection compacte au [run 48497472527](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48497472527), sans refaire ni créditer une nouvelle lecture.

29 comparaisons ont été inspectées : A1/4/5/6/7/8/20/25/26/27/73/74/134/135/140/143/164/186/263/266/288/387/407/419/420/489/490/560/561. Les animations inspectées comptent 48 images : A5(1), A26(2), A419(22), A489(22), A561(1). Les 23 images intermédiaires d’A420 ne sont pas déclarées inspectées. La preuve exportée est native ; aucun essai dans le navigateur n’est revendiqué.

## Corrections utiles sur les mêmes actions

### A191, L5/5 — pourquoi essayer Space maintenant

Avant d693 : « The selected route requires the selection of the different piece. Space lacks the measured displacement. »

Après 3c : « The earlier tests measured movement with Up, Down, Left, and Right. Space is an unmeasured command. Space can test the change of the selection. »

Le nouveau motif vient de `acquiredControls` et `knownSelector=false`, et ne déduit pas que toutes les pièces seraient déjà identifiées. L’action s’ancre à `epoch:5:revision:191:frame:13b27c5724a3fa06` et aux mesures précédentes 188–190. Why favorable ; Check favorable séparément, puisqu’il demande d’identifier le destinataire après l’essai ; Observed orange, car le compteur de pixels perd l’ancien et le nouveau surlignage.

### A192, L5/6 — pourquoi Up parmi les quatre commandes connues

Avant : « The selected test minimizes the score of the risk of the contact and the overlap among 4 compared commands. »

Après : « The scores of Up, Down, Left, and Right tie. Up ranks first among Up, Down, Left, and Right with the order of measurement. »

Les quatre candidats ont effectivement le même rang 2 ; la projection vient de la mesure déjà acquise. Le texte nomme la relation à tester entre surlignage et pixels voisins. Preuve de décision `epoch:5:revision:192:frame:2890ec865c056b9e`, `acquisitionCandidates`, `display.acquisitionOffsets` et mesures 188–191. Ce passage ne qualifie pas A33, où Left a déjà disparu avant le classement.

### A215, L5/29 — pourquoi quitter cette pièce

Avant : « The selected route requires the selection of the different piece. »

Après : « The selected blue piece at pixel (31, 16) covers 2 blue assigned marks. Use Space to select a different piece. »

`placement.pose=[30,15]`, deux marques bleues et `assignment` sont des faits retenus, ajoutés au certificat sans modifier le choix. La position humaine affichée est (31, 16). L’état acquis est `epoch:5:revision:215:frame:2c204dcedaa6d888`. L’effet de Space renvoie toujours à sa mesure précédente ; son futur destinataire reste une attente.

### A266, L6/4 — quel changement de forme sert le placement

Avant : « The untested contact may change the shape of the yellow outline at pixel (19, 43) to the yellow outline at pixel (21, 42). »

Après, le Why distingue largeur 19→16, hauteur 19→22 et taille finale 10×28. Il conserve « untested … may ». La pose laissée par le contact suivant est annoncée comme centre après contact, sans la présenter comme point touché.

Les formes `before`, `expected`, `final` et le `nextContactPiece` viennent du chemin choisi avant le geste ; preuve `epoch:6:revision:266:frame:8184c6f3b1a0e0f5`. Le crop de contact montre le cadre devenu plus étroit et plus haut. Check reste un test de la géométrie immédiate, avec l’invariance des autres pièces. Le plateau B/R complète le crop de contact.

### A387, L7/79 — où regarder lorsque le modèle déborde

Avant, Check demandait de regarder la ligne horizontale de (-2, 37) à (34, 37).

Après : « The projected outline extends beyond the visible board. » Le segment **visible** demandé va de (1, 37) à (34, 37). La verticale visible reste de (7, 28) à (7, 46).

Le fait projeté négatif `horizontal=[-3,36,33]` est conservé. `display.visibleBox=[0,0,63,63]` décrit seulement le champ réel. Le nouveau texte sépare donc géométrie modélisée et lieu accessible au regard. La paire native 64×64 montre le bord gauche et le reste du plateau, preuve `epoch:7:revision:387:frame:ce7d9e563815d3c1`.

### A419→420, L8/13→14 — pourquoi refaire la route

Le retour A419 est vert alors que la projection attendait cyan. L’ancienne raison A420 commençait directement par le placement projeté.

Après : « The returned color was green. The expected color was cyan. The search used the returned color to revise the route. »

Le fait `display.materialRevision={actual:14,expected:10,ref:…revision:420:frame:4baaaf19d794c154}` est déjà acquis avant A420. La raison distingue ensuite le contact cyan immédiat, le contact orange ultérieur et l’objectif magenta. Le plus court chemin est limité au modèle. Les 22 images d’A419 montrent la coloration progressive vers le vert ; le retour cyan d’A420 n’est pas utilisé pour justifier rétroactivement A419.

Observed reste orange : les alternatives « 73 pixels changed » et « return contradicted » perdent le contour conforme, l’identification de la source et l’arrêt/recalcul décrits par l’hérité. L’amélioration du Why suivant ne répare pas ce champ.

### A560, L8/154 — la preuve suit désormais la pièce

Le crop d693 de 7×19 était noir dans la revue antérieure. La comparaison 3c 64×64 montre le cadre jaune, son déplacement vers les dernières marques et le cadre magenta déjà placé. Les empreintes des images publiques sont inchangées : il s’agit d’un cadrage réparé. A561 conserve son crop d’achèvement et l’unique image native montrant la couverture finale dans L8.

[Comparaisons A420/A489/A490/A560](re86-3c-a420-560.png) · [Achèvement A561](re86-3c-a561-561.png).

## Ce qui reste orange et le test suivant

**A33, L2/7 : exclusion de Left.** La phrase explique les mesures et l’intérêt de l’essai horizontal. Mais Right est le seul horizontal parmi les candidats retenus ; le fait qui a exclu Left en amont n’est pas exposé. Capturer l’exclusion réellement utilisée, puis tester un cas où Left est retenu. Ne pas inventer une collision ou un risque à partir de l’absence seule.

**39 déplacements matériels : « prepares ».** A155–163, A180–186, A201–214, A235–238, A258–262 gardent Why orange. Le modèle donne des poses et la longueur du chemin ; le texte perd encore le rapprochement explicitement dit par l’hérité. Le prochain correctif doit citer la relation géométrique réellement utilisée, ou le sous-but réel lorsqu’un pas est un détour. Le test doit couvrir un rapprochement, une arrivée et un pas qui s’éloigne de la cible ; une phrase universelle « reduces » serait fausse.

**10 transformations de cadre : rôle du détour.** A411/412/448/449/451/452/494/495/496/533 nomment correctement les tailles, mais ne disent pas pourquoi retenir maintenant une forme plus éloignée de la taille finale. A411 passe 16×10→19×7 pour un objectif 16×10 ; A494 passe 13×13→16×10 pour un objectif 7×19. Tracer le sous-but ultérieur effectivement consommé dans le chemin choisi, ou une alternative réellement comparée. Le fait que le trajet finit par réussir ne démontre pas que ce détour est nécessaire. Comparer ces cas avec A266, qui améliore les dimensions.

**Observed, 561 actions : intégration commune.** Les alternatives sont des candidats exclusifs ; le rendu Playground en choisit une seule. Aucun doublon concaténé du runner n’est imputé au produit. Chaque alternative générique reste moins informative que le retour hérité. Le test commun doit maintenir la sélection, le déplacement, la couleur/forme reçue, les invariances, la réfutation et la couverture finale à leurs références acquises. Ancres : A1/A26/A164/A266/A419/A420/A489/A561.

**Preuves de contact : contexte commun.** A266/A288 montrent utilement le contact et la transformation, mais leur crop ne représente pas le plateau entier. Tester le maintien d’un accès au contexte complet et les limites du crop sur la pièce sélectionnée et les autres formes.

## Note sur 5, pour ce seul périmètre

| Axe | Note | Motif principal |
| --- | ---: | --- |
| Clarté, vocabulaire |3,5| Essais, transformations et étapes de contact nommés ; longueur élevée et 50 Why encore ouverts. |
| Fidélité |4,5| Mesures, scores, centre après contact, positions hors champ et couleur révisée rattachés à leurs faits antérieurs. |
| Enchaînement |3,5| Passage mesure→sélection→placement et réfutation A419→420 lisibles ; résultats génériques et détours encore incomplets. |
| Preuves |4,0|561 ancrages contrôlés, 29 paires et 48 images vues ; 493 cadres utiles restaurés, crops de contact partiels et navigateur non testé. |
| Couverture décisive |5,0|71/71 moments canoniques possèdent les trois candidats, faits et preuve préalable liée. |

Calcul : (3,5+4,5+3,5+4+5)/5 = **4,1/5**. Le dénominateur mécanique passe 64→71 avec les nouvelles variantes ; il ne mesure pas l’admission sémantique. Huit des dix détours de forme sont des ancres éditoriales supplémentaires, déjà relues dans les 561 actions. Les notes d693 et F restent liées à leurs textes antérieurs.

## Actions exactes à ouvrir dans Playground

Charger RE86 sur le SHA 3c2eb27f et ouvrir, dans cet ordre :

| Action globale | Niveau / action du niveau | Question à vérifier |
| --- | --- | --- |
| A33 |L2/7| Pourquoi Right, et que manque-t-il sur Left ? |
| A191–192 |L5/5–6| Essai Space, puis départage de Up. |
| A201 |L5/15| Le « prepares » resté orange. |
| A215 |L5/29| Couverture acquise avant la sélection suivante. |
| A266 |L6/4| Transformation 19×19→16×22 et contact suivant. |
| A387 |L7/79| Projection hors champ et segment visible. |
| A411 |L8/5| Détour de dimensions restant orange. |
| A419–420 |L8/13–14| Vert reçu, cyan attendu, révision du trajet. |
| A489 |L8/83| Contact acquis vert→cyan et son animation. |
| A560–561 |L8/154–155| Déplacement visible puis couverture finale. |

**Prochaine action exacte :** rapprocher ces verdicts indépendants et leurs cas communs avec les autres lots ; conserver 50 Why et 561 Observed orange jusqu’à leurs corrections et qualifications. Pour la reprise propre du producteur RE86, commencer par l’exclusion A33, puis le rapprochement A201 et le détour A411. Aucun changement d’admission, intégration sur main, campagne complète ou publication du site n’est effectué par cette revue.
