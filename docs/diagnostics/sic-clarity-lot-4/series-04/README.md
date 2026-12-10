# Série 4 — HPDL, LS19, MIND : faits immédiats et suite du plan

## Périmètre de cette revue

Les reçus F existants sont réutilisés : source native `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`,
run `48395000648`. Aucun de ces jeux n'a été relancé et aucun producteur partagé n'a été modifié.
Les fichiers sources examinés sont identiques entre F et la branche du lot ; leurs blobs figurent
dans chaque JSON. Cette identité ne transfère pas les reçus ni les notes à la branche actuelle.

| Jeu | Actions effectivement relues | Champs | Note bornée /5 |
| --- | --- | ---: | ---: |
| HPDL | A1–3, A24–34, A51–54 : 18/54 ; L1 et L5 complets | 54 | 1,6 |
| LS19 | A1–5 et A279–332 : 59/332 ; L1 et L8 complets | 177 | 1,9 |
| MIND | A1–8 et A70–93 : 32/93 ; L1 et L6 complets | 96 | 2,1 |

**109 actions / 327 champs**, jugements Why/Check/Observed séparés dans les fichiers
`HPDL-review.json.gz`, `LS19-review.json.gz`, `MIND-review.json.gz`.
Les 327 champs restent orange. Les variantes de soumission de MIND sont plus concrètes,
mais leur admission commune nécessite encore un témoin précis et ses contre-épreuves.
Les cas à reprendre sont dans les trois fichiers `*-common-cases.json.gz`.

Les images effectivement examinées sont HPDL A32, MIND A72 et LS19 A315/A317/A324/A332.
D'autres images ont seulement été rendues et ne sont pas comptées comme inspectées.
Neuf lignes natives ont été vérifiées par offset, taille et SHA256 avant le rendu.

## HPDL — distinguer la valeur après ce clic de la valeur finale

Le niveau 5 est lu A24–34. Il alterne réglages d'une sortie, d'une capacité puis de filtres,
avec des valeurs intermédiaires qui ne sont pas encore le réglage recherché.

À **L5 A32**, l'hérité indique le récepteur 6 et la couleur de sortie gris clair.
Son Check annonce **cyan → rouge**, puis A33 annonce **rouge → gris clair**.
Le composé Why dit notamment :

> the modeled arrangement requires the light gray setting of the selected receiver

Il perd le numéro du récepteur et le nom « output color » ; aucun Check composé ne restitue
le pas immédiat. La présence du mot « requires » ne dit pas où regarder ni pourquoi deux clics sont nécessaires.

Faits réellement utilisés à A32 : `edit.field=second_field`, `current=9`, `expected=8`,
`desired=14`, `cost=3`. Les couleurs sont celles de la palette HPDL.
Le producteur `window-coverage.ts` calcule `expected` dans le domaine cyclique du champ,
conserve `edit.box` et `edit.point` pour choisir la commande, mais ne transmet au certificat
ni le récepteur ni le point. Le helper `windowCoverageChoice` n'emploie pas `current` ni `expected`.

L'image A32 montre bien le récepteur inférieur droit : la petite sortie change de couleur,
tandis que la séquence en haut reste présente. Le fond ou la ligne de liaison qui change aussi
ne suffit pas à identifier le réglage effectué.

Le même défaut se lit A24→25 (sortie en deux étapes), A26→27 (capacité 1→2→3),
A29→30 (filtre en deux étapes) et A52→53 (orange→gris clair→jaune).
À A54, la simple fin officielle ne remplace pas les dix-huit unités marquées et la bande pleine
décrites par le reçu hérité.

### Cas et tests proposés pour le producteur commun

- Retenir le récepteur, son point, le rôle du champ, `current`, `expected` et `desired` comme faits distincts.
Composer le geste et son attente depuis `expected`, le plan depuis `desired`.
- A32/A33 doivent produire des attentes différentes malgré le même réglage final.
Un changement de palette ou de position doit déplacer les repères et changer les couleurs sans modifier la règle.
- Une variation `expected===desired` peut conclure le réglage ; `expected!==desired` doit garder
l'étape restante. Le nombre de commandes de configuration inclut aussi le lancement final.
- Le retour doit comparer le champ ciblé, la séquence et les autres réglages.
Un autre récepteur modifié invalide la confirmation.
- Le lancement A54 exige une preuve du traitement de la séquence et de la bande remplie ;
un compteur de niveau seul ne permet pas de fabriquer ce constat.

Exemple de rédaction **proposée**, non produite ni admise :
« Click the output-color control of receiver 6, at the lower right. This click should change
the output from cyan to red; one further change is needed to reach the planned light gray setting. »
Le témoin du cycle et les valeurs retenues doivent accompagner cette phrase lors du correctif.

Note : clarté1,5 ; fidélité2,5 ; enchaînement1,5 ; preuves2,5 ; couverture décisive0 = **1,6/5**.
Même valeur que l'ancien échantillon F, mais portée élargie explicitement à18 actions.

## LS19 — la réserve future n'est pas encore acquise

Le niveau8 est lu entièrement : exploration A279–285 ; forme A286–295 ;
recharge A296 ; exploration A297–309 ; couleur A310–314 ; recharge et orientation A315–324 ;
retour vers la sortie A325–332. Sans les Observed hérités, les allers-retours à une même station
ressemblent à des répétitions inexpliquées : le motif ou la réserve a changé entre deux passages.

À **A315**, le motif orange a la bonne forme et une orientation différente de la sortie.
Le plan prévoit trois contacts de rotation, six déplacements jusqu'au premier contact,
quatre mouvements actuellement disponibles et une recharge sur le chemin.
Le composé retient l'inégalité «6 required moves exceed4 available moves» et la nécessité d'une recharge,
mais perd les lieux et les étapes.

Les faits avant le geste sont sans ambiguïté :

- `reserve=4` : réserve observée maintenant.
- `step.to=[12,28]` : prochain déplacement, pixel humain (13,29).
- `step.refills=[[12,20]]` : recharge au pixel (13,21).
- `step.target=[24,20]` : station de rotation au pixel (25,21).
- `step.distance=6`, `step.units=19` : six mouvements jusqu'à la station et réserve projetée19 à cette arrivée.
- `rotationContacts=3` : nombre conditionnel de contacts si la station répète la rotation mesurée.

Après A315, la jauge vaut **3**, pas19. Après A316 elle vaut2.
**A317** atteint la recharge et le reçu mesure **2→22** ; seulement alors la réserve est acquise.
L'image A317 montre l'allongement de la jauge supérieure et la disparition du point violet de recharge.
A320, A322 et A324 changent l'orientation ; A324 obtient le motif de la sortie et autorise A325 à conserver
ce motif pendant le retour.

Les Check composés sont absents. Les Observed composés donnent une translation et un soutien générique
à la prédiction : ils suppriment la réserve, le changement de motif et le gain de carte qui expliquent la suite.

Autres différences à préserver : A291 atteint cinq carrés mais la disposition reste incorrecte ;
A293 réarrange ces cinq carrés sans obtenir encore le bon contour ; A295 obtient le contour.
A312 passe du cyan au rouge, A314 du rouge à l'orange.
A5 au niveau1 laisse explicitement le contact non vérifié malgré la réussite officielle ;
cette limite ne doit pas disparaître sous «SIC completed level1».

### Cas et tests proposés

- A315/A317 : interdire de présenter `step.units` comme réserve actuelle ; vérifier3 après A315
et22 seulement après le reçu de recharge A317.
- Nommer le prochain pas, la recharge et la station comme trois lieux distincts.
Un trajet plus long que la réserve est possible seulement si la recharge est accessible avant l'épuisement.
- A291/A293/A295 : même nombre de carrés ne signifie pas même forme. La phrase doit garder le masque
ou la différence spatiale réellement comparée.
- A320/A322/A324 : dater chacun des trois contacts et la réduction du nombre restant ;
ne pas appeler rotation un mouvement d'approche sans contact.
- A325–332 : conserver la référence de la sortie mémorisée, son lieu, le motif à préserver et la réserve.
- A5/A332 : traiter séparément une fin officielle avec contact non vérifié et une animation montrant
le motif et l'arrivée. Ne pas généraliser la preuve de la fin forte.

Note : clarté2 ; fidélité3 ; enchaînement2 ; preuves2,5 ; couverture décisive0 = **1,9/5**,
sur59 actions. L'ancienne note F2,1 sur trois actions demeure historique.

## MIND — saisie, essai et réduction conditionnelle

Les niveaux1 et6 sont relus entièrement. À **L6 A72**, SIC entre la troisième couleur d'un essai
de cinq cases. Le composé parle du préfixe et d'un pire cas de155 réponses, mais ne dit ni la couleur
entrée, ni la troisième case, ni la condition du futur rejet.

Faits retenus : `value=9`, `prefix=[8,14]`, `trial=[8,14,9,6,12]`,
`slots=5`, `candidates=7776`, `worstResidual=155`, `continuedPlan=true`.
L'image montre les deux premières cases rouge et verte conservées et une case bleue ajoutée en troisième.
A73–74 complètent encore l'essai ; **A75** le soumet. Le retour conduit à104 réponses à A76.
Le nombre155 n'était donc ni une connaissance déjà acquise à A72 ni une réduction due à ce clic seul.

À A70, `evaluatedTrials=52` compte des essais candidats comparés par le calcul.
La phrase «52 tested trials» peut faire croire à52 essais déjà joués ; l'hérité disait «trials compared».
Le vocabulaire commun doit distinguer comparaison de plans et observation de tests exécutés.

### Lacune de preuve de soumission au changement de niveau

À **A75**, `knownSubmission=true` produit «Space produced the positional feedback for the earlier trial».
Mais `feedbackRows=[]` et les références citées par ce choix sont les frames70–75 du niveau6,
toutes liées à la saisie de cet essai. Aucun essai antérieur soumis n'y figure.
L'acquisition peut être vraie dans l'état du moteur ; le certificat ne rattache pas cette phrase
au témoin qui l'a établie.

À A8, le choix conserve encore le couple A4→A5. À A81/A87/A93, les feedbacks récents sont dans
`feedbackRows`, avec leurs références de retour. Ces cas ne doivent pas donner automatiquement
une admission à la variante de transfert A75.

### Cas et tests proposés

- Séparer les faits de saisie (couleur, numéro et point du slot, préfixe préservé)
de ceux de soumission (ligne complète, commande, témoin de feedback).
- À A72, le Check doit viser la troisième case et la préservation des deux premières.
Un préfixe altéré invalide la confirmation, même si le troisième tile est correct.
- Le pire cas155 doit être explicitement conditionné au rejet de l'essai complet.
Contraster une réponse acceptée, un rejet compatible et un feedback inconnu.
- Les52 candidats de A70 sont comparés par le modèle, pas comptés comme52 commandes exécutées.
- Conserver un témoin de soumission durable au changement de niveau et après éviction des références récentes.
A75 avec preuve retirée ne doit plus affirmer que la commande a donné du feedback.
Ne pas remplacer ce témoin par le retour de la saisie A74.
- Chaque soumission doit avoir son Check de marques/acceptation et son Observed de ligne de retour
et ligne d'entrée vidée. La victoire A93 reste distincte de la preuve du code soumis.

Note : clarté2,5 ; fidélité2,5 ; enchaînement2,5 ; preuves3 ; couverture décisive0 = **2,1/5**,
sur32 actions. L'ancienne note F2,3 reste liée à son échantillon.

## Archives, identité et prochaine action

Archives téléchargées et vérifiées : HPDL lot07, artefact16331820774, SHA256
`0052d42992b9fac1e974da4931636c75b16a5a662b50adee401baaede6801281` ;
MIND lot20, artefact16332965130,
`79b431e5cad0f14b55787c17899d6030db0aed75e49bd887fb1ca59db8879a76` ;
LS19 lot22, artefact16333041245,
`f9e1d32edd164a0e6e314f33e9761c2d41e67677b185a5087a1cb3d843fee12b`.

Les producteurs communs à rapprocher sont `window-coverage.ts/windowCoverageChoice`,
`framed-contact.ts/framedChoiceRationale` et `feedback-trial.ts/feedbackChoiceRationale`.
Leurs appels conservent les faits concrets décrits ci-dessus ; aucune narration ne doit être reconstruite
depuis les succès futurs.

**Actions exactes à ouvrir dans Playground, source F :**

- HPDL L5 A24–34, surtout A31→32→33→34 ; L6 A51–54.
- LS19 L8 A279–332, surtout A289→295, A315→317→320→324→325 et A332 ; L1 A5 pour la limite de contact.
- MIND L1 A1–8 ; L6 A70–93, surtout A72 (saisie), A75 (soumission), A76 (104 réponses restantes).

Prochaine action : rapprocher ces cas des lots concernés, corriger les producteurs communs et les témoins,
exécuter les contre-épreuves, puis rejouer chaque jeu modifié depuis L1 sur un SHA identifié.
Poursuivre la remise par PORT–S5I5–SC25 (série5).
