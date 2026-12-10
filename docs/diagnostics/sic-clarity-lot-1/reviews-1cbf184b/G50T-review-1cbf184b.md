# G50T — distinguer l'approche, le maintien et la traversée

**90 champs admis sur 903**, aucun triplet complet. Les 813 autres conservent leur texte hérité. Le [catalogue de comparaison](G50T-editorial-1cbf184b.json) rattache chaque décision aux textes exacts, à leurs empreintes et aux faits du [reçu natif](../native-1cbf184b/G50T-source-proof.json.gz), source propre `1cbf184b1993db969491a811fd242a7ecadd962f`, [run 48474411488](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48474411488).

| Lecture dans l'ordre | Actions | Why admis | Check admis | Observed admis |
|---|---:|---:|---:|---:|
| L1 A1–27 | 27 | 5 | 2 | 0 |
| L2 A28–59 | 32 | 0 | 12 | 1 |
| L3 A60–124 | 65 | 0 | 23 | 1 |
| L4 A125–156 | 32 | 0 | 10 | 1 |
| L5 A157–207 | 51 | 1 | 13 | 1 |
| L6 A208–257 | 50 | 0 | 4 | 1 |
| L7 A258–301 | 44 | 1 | 13 | 1 |
| **Total** | **301** | **7** | **77** | **6** |

## Ce qui passe, champ par champ

**Why A1, A2, A4, A5.** SIC cherche comment atteindre (21, 9) depuis (15, 9). Le premier test Up est justifié par son rang parmi cinq commandes encore à essayer, sans prédire que Up déplacera la pièce vers la droite. Les comptes suivants admis sont quatre, trois et deux. À A3 et A9, employer « untested commands at » sans préciser le filtre sur les mouvements déjà connus pose problème. À A3, SIC vient d'arriver en (15, 15) et connaît déjà le déplacement de Down. Il reste quatre commandes de mouvement inconnu dans la liste, alors que les cinq n'ont pas encore été testées depuis cette case. Preuves dans `choice.facts.current`, `proposed`, `controls`, `input` et `untested`.

**A10.** Le départ en A9 a restauré les 23 pixels modifiés en A8. Right déplace la pièce de six pixels, de (33, 9) au contact (39, 9). Le Why conserve la question de répétabilité et nomme les deux endroits où regarder. Le Check est admis indépendamment.

> Check whether the controlled piece reaches pixel (39, 9) and the remote obstruction at pixel (15, 39) opens.

Les faits `restored=true`, `reversible=false`, `changed=23`, `node.peer_support` et `controls.ACTION4` précèdent le geste. Les 23 pixels changent de nouveau en A10. La traduction d'un motif seule, suivie d'une confirmation générique, perd cette preuve. Observed reste orange.

**Why A164 et A261.** L'approche s'achève sur le contact. Le lien visible, le segment à surveiller et le déplacement mesuré depuis la position actuelle donnent au lecteur le geste qui déclenche le test. À A164, Down relie (21, 21) à (21, 27), avec le segment en (39, 27). À A261, Left relie (27, 39) à (21, 39), avec le segment en (3, 39). Les étapes d'approche qui répètent la même instruction alors que la pièce reste loin du contact gardent le texte hérité.

**Check.** Les 77 champs retenus comprennent 24 tests d'arrivée sans partenaire, huit contrôles d'arrivée et d'effet à distance, puis 45 contrôles associant la position de la pièce commandée à celle d'une seule pièce rejouée, mobile ou maintenue. En A34, l'ancien texte demandait deux inspections séparées. La nouvelle phrase lie explicitement le déplacement à la condition à maintenir au même instant.

> Check whether the controlled piece reaches pixel (51, 45) and the recorded piece holds the contact at pixel (39, 27).

Les positions de ces 77 arrivées concordent avec le déplacement prévu et la silhouette publique sur le tableau stabilisé. Les 45 partenaires distincts occupent chacun leur emplacement prévu. Ces constats vérifient les prédictions sans servir de justification préalable.

**Observed A28, 60, 125, 157, 208, 258.** L'anneau suivi en haut à gauche reste centré sur (3, 3). Le candidat dit explicitement qu'il est resté sur place, là où l'ancien texte ne donnait que la position finale. `receipt.nativeCheck.observationFacts` donne `from=actual=[4,4]`, `indicated=[12,4]`, `status=contradicted`, en coordonnées doublées. Le Why perd le fait que Space avait produit l'arrivée antérieure. Le Check retire à raison les pairs absents, mais « covers pixel » reste ambigu pour une silhouette dont le centre est vide. Il faudrait décrire le déplacement du centre de l'anneau. Le texte hérité a lui aussi besoin d'une correction sur ce point.

## Là où le récit rompt

- **L1.** A11 ne confirme que le retour au départ. Il faut encore identifier la seconde pièce. De A12 à A19, `remaining=1` et `route=[]` portent sur un essai local. À A12, le prochain arrêt est (15, 15) et la destination (45, 51). « The route requires 1 move to reach the marked destination » est faux. À A20, les huit mouvements de la route sont cette fois conservés, mais le texte n'explique plus que le contact libère le sol utilisé maintenant. A27 attend à tort un nouveau changement d'obstacle alors que la pièce rejoint le récepteur.
- **L2.** A31 sauvegarde le chemin de deux gestes. Le premier contact est occupé au pas 2 en A33. Le passage ainsi libéré sert au pas 6 en A37. Après A44, deux trajets sont enregistrés. Au pas 12 en A56, les deux contacts sont occupés. Répéter « the recorded piece » aux deux endroits ne distingue pas les acteurs.
- **L3.** Le déplacement du segment en A68 persiste au départ en A69. Le premier enregistrement A72 permet de reproduire le décalage au pas 8 en A80 et de marcher sur son ancienne empreinte au pas 11 en A83. A95–100 projettent deux enregistrements sur la case commandée. Une seule silhouette visible ne suffit pas à confirmer tous les acteurs. La suite A102, A105, A112, A115 et A122 distingue plusieurs ouvertures à utiliser à des pas différents.
- **L4 et L5.** A136 puis A182 montrent un signal bref, sauvegardé en A137 et A183. Les entrées A153 et A198 doivent coïncider avec les pas 11 et 15. Le numéro du pas ne remplace pas le compte à rebours `crossingDelay`. À A152 et A197, le mouvement courant prépare encore l'entrée. À A153 et A198, c'est le moment de la tester. Les résultats composés ne disent plus que le signal est apparu pendant l'entrée.
- **L6.** Les enregistrements A212 et A218 doivent maintenir les contacts (45, 27) et (33, 27). A221 projette deux rôles sur la même case, puis A223 les sépare. Le contact A238 déplace l'obstacle. A239 entame les 19 gestes vers (45, 51) par Down. La liste des autres directions rejetées ne donne pas le départ réel.
- **L7.** A262–266 invoquent une route enregistrée alors que `recordedCount=0`, `history.paths=[]` et qu'aucune impulsion antérieure n'est capturée. La première traversée est prévue à partir du plan de passage auxiliaire. À A266, l'entrée est en (15, 27), l'arrivée en (15, 15). A267 et A268 perdent cette preuve dès qu'une nouvelle cible de contact existe. A269 enregistre le premier trajet et A284 le second.

## A298–301, les deux appuis et le dernier mouvement

L'animation A283 a montré une impulsion au pas 14. A298 rejoue le même pas et teste la traversée de (51, 39) à (51, 51). La zone de 5 × 5 pixels située entre les cadres diffère du tableau initial pendant les images 15 à 28 sur 30, puis reprend son état initial. Ce contrôle a aussi retrouvé les changements transitoires en A136, A153, A182, A198, A266 et A283, chacun pendant quatorze images. Les numéros d'images commencent à un. Ce sont des mesures du retour, distinctes des numéros de pas de rejeu.

A301 conserve en amont `lastTransfer.entrance=[50,38]`, `arrival=[50,50]`, `replayTick=17`, `remaining=1` et deux entrées `holding=true` dans `projection.peers`. Les contacts (15, 3) et (51, 3) restent occupés sur les huit images. La silhouette commandée atteint la cible (33, 51) aux images 7 et 8.

**Les trois champs A301 restent orange.** Le Why a retrouvé le passage, les positions et le bon pas. Why et Check attribuent encore les deux contacts à « the recorded piece ». Observed ne garde que la fin officielle. Une formulation à tester, distincte de la phrase évaluée, serait « At replay step 17, one recorded piece holds the contact at (15, 3) and the other holds the one at (51, 3). Moving left from (39, 51) takes the controlled piece to the marked destination at (33, 51) in one step. » Conserver également le témoignage du passage A298 dans le Why.

## Note et limites

**3,0/5** selon le [barème](../../sic-choice-rationale-109/explainability-rubric.md). Clarté **2,5** pour les emplacements explicites mais les acteurs souvent confondus. Fidélité **2,5** pour les témoignages conservés et les erreurs de portée A12–19, A27 et A262–266. Enchaînement **2** pour les ruptures entre le signal, la traversée et le prochain contact. Utilité des preuves **3** pour les pas et coordonnées exploitables qui manquent toutefois souvent au retour. Couverture candidate **5** avec 88/88 moments mécaniques, 76 variantes de décision et des triplets pour les 301 gestes, y compris les 52 moments complémentaires de la lecture. La note F de 2,0/5 sur A1, A28 et A301 reste distincte de cette revue intégrale.

Les moments ajoutés sont A2, 3, 4, 5, 8, 9, 19, 37, 43, 44, 57, 68, 69, 71, 72, 78, 80, 90, 93, 94, 102, 112, 115, 122, 142, 148, 152, 164, 166, 167, 173, 174, 179, 183, 190, 195, 203, 211, 212, 215, 217, 218, 238, 261, 267, 268, 269, 283, 284, 297, 298 et 299.

Les [sept préfixes, les plafonds, la trace et la suite des opérations](../native-1cbf184b/G50T-route-comparison.json) concordent avec F. Aucun reset ni undo. Les 602 empreintes et tableaux publics correspondent au viewer, les 300 transitions concordent, et le validateur du viewer accepte les 903 comparaisons. La source native a recomposé 295 choix de `replayChoiceRationale`. Les six prévisions d'arrivée relèvent du producteur commun, contrôlé sur les faits conservés. Empreinte SHA-256 du fichier de preuve compressé `7d36bdc46a909822f1f9724189c8cbffc46e5f592efe4cd81c041332e410f3ad`. Ces vérifications de données ne constituent pas une revue visuelle exhaustive dans un navigateur.

Au prochain gel du producteur propre `choice-replay-rationale.ts`, distinguer d'abord le geste local sans route complète du dernier pas vers la destination. Tester A12 contre A27. Vérifier ensuite A262 contre A285 pour la provenance du signal, A267 contre A299 pour la conservation du passage et A143 contre A301 pour les enregistrements qui se superposent ou se séparent.
