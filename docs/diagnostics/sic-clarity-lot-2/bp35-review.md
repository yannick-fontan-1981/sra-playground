# BP35 — revue chronologique de la série 2 du lot 2

## Résultat et reprise

**Source relue : `874aeb063c4f63bbbe7b9abf35fe207809b4cccb`. Les 397 actions natives, dans leurs neuf niveaux, ont été relues dans l'ordre.** Why, Check et chacune des alternatives Observed ont été comparés séparément au texte hérité de la même action. Cette revue propose **91 Why blancs, 243 Check blancs, aucun Observed blanc**. Ce sont des propositions locales ; le registre commun et les couleurs affichées n'ont pas été modifiés.

**Note du périmètre relu : 2,9/5 provisoire.** Le calcul et ses limites sont détaillés plus bas. La note F, fondée sur ses cinq échantillons, n'est pas modifiée.

Le parcours reste identique à F : **9 niveaux, 397 actions**, empreinte `2bb8a8821410f494a366540b02717f15aa4324f6038e8440742ed5a748419735`. Le reçu de cette source ne relève aucune raison absente, aucun certificat invalide et aucune référence non traçable, future ou étrangère. La présence d'un texte et la victoire ne suffisent pas à l'admettre en blanc.

Les correctifs trouvés pendant cette lecture sont regroupés dans **`ef17f7a67381dd6e271e963dfa2c1ed0a900016a`**, avec AR25 et CATL. La CI [48474417311](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48474417311), job `148906342719`, s'est arrêtée au typecheck avant tout rejeu : deux appels passaient un boolean à `plural`, qui accepte `true` ou l'absence. Le module corrigé est le blob **`070886039a52c41d8cc7ab107408bb0bb598f3c8`** ; son typecheck ciblé final et les 17 tests passent. L'intégrateur relance la série groupée après ce correctif. **Aucun résultat natif ef17, ni ces corrections, n'est crédité dans les verdicts ou la note de la source 874.**

**Prochaine action exacte :** prendre le reçu du rejeu groupé après le correctif de typage de `ef17f7a6`, vérifier le parcours BP35 de 397 actions contre l'empreinte ci-dessus, puis relire seulement les champs changés par rapport au JSON de cette revue. Vérifier en premier le témoin de propagation acquis à A237, réutilisé à A239 et conservé à A288, les références d'inversion entre niveaux, les supports nouvellement créés et les quatre inversions sans déplacement immédiat. Garder les lacunes de plan, de référentiel spatial et d'Observed en orange. Aucun second rejeu isolé BP35 n'est demandé.

## Sources conservées

- Branche de travail : `codex/sic-clarity-lot-2`, base `966661d1a2537918c5bb9be20f980efafdabd2ef`.
- Source native relue : [874aeb06](https://github.com/yannick-fontan-1981/sra-playground/tree/874aeb063c4f63bbbe7b9abf35fe207809b4cccb).
- [Run 48468246045](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48468246045), job `148885648545`, [artefact 16365410739](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48468246045/artifacts/16365410739).
- Journal source : `BP35/native.jsonl.audit.jsonl.gz`, SHA-256 **`2f4084b85e5dea2482b1a89a44469ed0b9d5153f81777c5aa3148dc4025006e8`**. Il contient 399 lignes, dont 397 actions.
- [Revue complète, 397 actions et 1 191 comparaisons de champs](bp35-actions-review.json.gz). Chaque entrée conserve l'anglais composé, l'hérité, les faits compacts, leurs empreintes exactes, les références d'observation, la ligne du journal, les verdicts et les raisons. Les tableaux de terrain/mémoire volumineux restent dans le journal désigné ; leur empreinte est vérifiée, sans réécrire un faux équivalent réduit.
- [Reçu F](../sic-choice-rationale-109/candidate-f-native-receipts/BP35.json), [revue F](../sic-choice-rationale-109/candidate-f-sampled-quality-review.md), source `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`.
- Empreinte des cinq échantillons F relus avant le premier rejeu : `2e91dccf40c86038a17f2317ff8a08ecdbb31c5195d0f6499027197e196d27b4`. Ancres F : A1, A5, A65, A288, A397.

Les comparaisons ont été lues de A1 à A397. Les phrases répétées ont été relues avec un catalogue sans perte de leurs formes et de leurs valeurs, accompagné des faits de chaque action. **65 variantes Why distinctes** sont identifiées par le calcul de forme du script de la source 874. Cela ne constitue pas une admission de branches non rencontrées.

Les faits source et les empreintes des cadres avant/après ont été rapprochés du journal pour les 397 actions. Toutes les références citées ont été acquises au plus tard au choix. Une inspection visuelle de douze paires de cadres a complété la lecture : **A5, A65, A100, A156, A184, A197, A237, A242, A288, A361, A395, A397**. Les 397 animations n'ont pas été visionnées intégralement.

## Lecture du parcours

| Niveau | Actions globales | Commandes | Ce que la lecture permet de suivre | Lien qui reste à expliciter |
| --- | --- | ---: | --- | --- |
| L1 | A1–16 | 16 | Approche d'une ouverture, retrait d'un bloc, arrivée au marqueur | Le premier contrôle est encore inconnu ; les options à égalité doivent être nommées ; Observed doit identifier la pièce. |
| L2 | A17–63 | 47 | Creusement par corridors et colonnes, puis marqueur dans une colonne | Les clics répétés au même pixel suivent un défilement ; le lecteur doit retrouver la tuile dans le terrain. A26 perd l'entrée de colonne en Check. |
| L3 | A64–97 | 34 | Arrêts, supports contre les dangers et ouverture plus haute distincte d'une sortie | A65 libère d'abord une tuile latérale. A85–92 voient la sortie mais visent encore une ouverture plus haute ; ce détour demande la raison retenue par la recherche. |
| L4 | A98–116 | 19 | Première hypothèse d'inversion, puis trajet vers la sortie | A100 doit rester un test. Le nœud futur de reachableStop et le retour qui a appris l'inversion ne sont pas conservés dans le texte. |
| L5 | A117–148 | 32 | Trajet via terrain mémorisé, support préparé, retour vers la sortie | A128 sépare mal les sept commandes du trajet futur de l'arrêt de la première commande. |
| L6 | A149–190 | 42 | Préparation d'un arrêt protégé, détour pour ouvrir le corridor de la sortie, retour dans la carte | A156 perd l'unique bloc devant la sortie ; A184 appelle inconnu un terrain déjà mémorisé. |
| L7 | A191–236 | 46 | Les gestes et arrêts locaux sont localisés | planSupportChain ne retient pas le nœud final qui justifie le premier geste. A197 reste sur place ; A211–212 inversent successivement sans que le but de la chaîne soit visible. |
| L8 | A237–287 | 51 | La contradiction A237 apprend la propagation ; la pièce avance sur les nouveaux supports | Le retour contradictoire ne dit pas ce qui a été appris ; les Why suivants perdent ce témoin. A242 annonce qu'un nouveau support « remains visible ». |
| L9 | A288–397 | 110 | Réutilisation de la propagation, déplacement sur les appuis et arrivée finale | La longue suite de propagations/inversions ne conserve pas son objectif de recherche. A395 ne crée aucun support. A397 doit garder sa preuve physique d'arrivée. |

## Verdicts indépendants

| Champ | Propositions blanches | Hérité à garder orange | Raison principale des réserves |
| --- | ---: | ---: | --- |
| Why | 91/397 | 306/397 | Le lieu immédiat devient clair, mais le but retenu de la recherche, l'apprentissage antérieur ou une incertitude sont parfois perdus. |
| Check | 243/397 | 154/397 | Nouveaux supports décrits comme déjà présents, inversions stationnaires, sens du déplacement omis, ou coordonnées de la vue de décision non reliées au retour défilé. |
| Observed | 0/397 | 397/397 | Les alternatives génériques ne conservent pas tous les détails physiques utiles de l'hérité. |
| Trois champs ensemble | 0/397 | 397/397 | Aucune admission globale n'est proposée tant qu'Observed reste incomplet. |

`resultClauses` contient des **alternatives**. Le panneau choisit un finding ; il ne concatène pas toutes ces phrases. Chaque alternative a donc son propre verdict dans le JSON. Un candidat identique répété dans la liste n'est pas compté comme un doublon affiché et ne retire aucun point à la note.

Pour Observed, les 96 actions offrant « A pattern moved… » perdent l'identité de la pièce et l'arrêt utile. Les 292 actions offrant un compteur de pixels perdent l'effet mécanique. Les verdicts supported/contradicted ne décrivent pas le retour. Les neuf fins de niveau perdent l'animation d'arrivée et, lorsque l'hérité le précise, l'alignement du terrain. Ces effectifs se recoupent puisqu'une action peut proposer plusieurs alternatives.

## Exemples sur la même action et preuves

### A65, L3 étape 2 — l'ouverture haute n'est pas une sortie connue

**Hérité :**

> The tile at row 7, column 6 blocks the rise along the projected route. Opening it gives the piece room to move upward.

**Ancien composé F :**

> The selected tile blocks the upward fall so the modeled route preserves the safe landing after the removal and the modeled route reaches the next stop over 5 commands and the modeled route reduces the distance of the exit over 6 rows.

**Composé natif 874 :**

> The tile at row 7, column 6 blocks the upward movement. Open the tile at row 7, column 6 to prepare the upward route. The projected support at row 6, column 5 may stop the piece at row 7, column 5. The projected route reaches the higher opening at row 1, column 6 over 5 commands. The position of the exit is unknown.

Le défaut F est corrigé : `exit=null`, `routeBasis.kind=higher_outlet`, `target=5`, `moves=5`. L'ouverture visée est la case (colonne 6, ligne 1), tandis que le premier clic garde la pièce à (colonne 5, ligne 7). Le sélecteur conserve le nœud qu'il avait déjà choisi ; aucune recherche nouvelle n'est faite par le composeur.

Le Why 874 reste orange pour une raison plus fine : la tuile sélectionnée est latérale, à la colonne 6. « blocks the upward movement » peut suggérer un bloc directement au-dessus de la pièce. Le complément dédié écrit « blocks the upward route ». Ce complément attend son propre reçu.

**Check hérité :** « Check the piece at row 7, column 5 and the opened tile at row 7, column 6. »

**Check 874, proposé blanc :**

> Check whether the tile at row 7, column 6 opens. Check whether the support at row 6, column 5 remains visible. Check whether the piece reaches row 7, column 5.

**Observed :** l'hérité dit que la tuile s'est ouverte et que la pièce a atteint la colonne projetée. Les alternatives « 31 pixels changed. » et le verdict supported perdent cet effet. Elles restent orange.

Preuves : ligne native A65 ; `facts.sites.selected=[5,6]`, `landing=[4,6]`, `support=[4,5]` ; contrôle `blocking_cell_opened` ; cadre avant `93b7483c70d0e5c1…`, retour `244c530322484195…`. Le JSON conserve les empreintes complètes.

### A5, L1 étape 5 — une comparaison doit nommer ses deux options

Le Why 874 localise le bloc en pixel (46,34), le passage et quatre cellules libres. Il termine par :

> 1 command is less than 2 commands.

Le choix a réellement comparé la route choisie vers le pixel natif (45,33), une commande, à l'autre option vers (39,33), deux commandes ; leurs scores sont égaux à 16. Le lecteur ne peut pas attribuer les deux nombres à deux routes à partir de cette phrase. Le complément dédié nomme **les deux options localisées avant la comparaison**. La préférence et son fait source restent inchangés.

Le Check 874 est proposé blanc : ouverture de la tuile, passage de la pièce, identification de l'arrêt dans le retour et comparaison du terrain. L'hérité n'imposait pas un arrêt exact après le déplacement de caméra. Observed reste orange : « 1343 pixels changed » ne remplace pas la position de la pièce et le terrain modifié.

### A100, L4 étape 3 — le mécanisme n'est pas encore prouvé

L'hérité présente le bloc comme un contrôle possible et l'inversion comme suspectée. Le composé 874 demande de « identify the effect of the inversion », alors que `unknownEdit=true` et `memory.inverted=false`. Cette phrase suppose le mécanisme testé. Le complément dit que la tuile **may reverse** la direction et que son effet reste inconnu. Le Check demeure une prédiction ; le retour ne doit pas réécrire la raison du choix.

### A128, L5 étape 12 — arrêt immédiat et résultat du trajet

L'hérité conserve « a position 7 rows closer to the exit in 7 commands ». Le composé 874 juxtapose un arrêt local et « next stop over 7 commands », puis « distance of the remembered exit ». Les faits sont `routeBasis={kind:approach,moves:7,rows:7}`, avec une sortie mémorisée, pas visible. Le premier geste est latéral et s'arrête à ligne 5, colonne 7. Le gain de sept lignes appartient à la route projetée complète.

Le complément dédié rattache les deux quantités au même trajet futur : la route nécessite sept commandes pour se rapprocher de sept lignes de la sortie mémorisée. Les branches à sortie inconnue ne reçoivent jamais cette phrase.

### A156, L6 étape 8 — ouvrir la route avant le détour

Le Why hérité explique que la sortie visible est derrière un seul bloc. Le composé 874 ne garde que le besoin de mouvement vers le haut et la possibilité d'inversion. Il laisse sans réponse pourquoi SIC déclenche maintenant un geste qui l'éloigne de la sortie.

Le fait décisif est `routeBasis.kind=openExitCorridor` : la pièce est à `at=48`, la sortie à `exit=42`, et la tuile sélectionnée au milieu du corridor, ligne 5 colonne 5. Le complément ajoute explicitement ce bloc devant la sortie ligne 5 colonne 3, ainsi que l'ouverture à vérifier. Aucun objectif n'est déduit du résultat futur.

### A184, L6 étape 36 — hors de la vue ne signifie pas inconnu

Le composé 874 annonce « reveal the unknown terrain ». Or `landing=118` appartient au terrain mémorisé hors de la vue courante ; le retour hérité dit que les cellules étaient déjà cartographiées. Le complément parle de terrain **beyond the current view** et conserve le sens du déplacement en Check. Il ne transforme pas le défilement de caméra en découverte.

### A197, L7 étape 7 — inverser sans déplacer immédiatement

Le choix conserve `at=landing=47`, un support immédiat et la nouvelle direction vers le haut. Le Check 874 demande malgré cela que la pièce se déplace vers les lignes supérieures. La pièce est arrêtée sur place ; le geste prépare le mouvement suivant.

Le complément vérifie l'ouverture du contrôle et le maintien à l'arrêt projeté lorsque `landing===at`. Les cas où un déplacement est projeté conservent le Check directionnel. Le même défaut est présent à **A311, A318 et A361**. La réserve commune sur le référentiel après défilement reste distincte de ce garde.

### A237 puis A239 et A288 — garder le témoin de l'apprentissage

A237 choisit une inversion en réutilisant une hypothèse héritée. Le contrôle du nouveau niveau a `scene.inverterInk=15`, alors que les témoins d'inversion précédents utilisaient l'encre 8. Le retour dément la projection :

> The center cleared and new material appeared in adjacent cells. The piece’s landing is consistent with the existing fall direction.

Le contrôle natif est `matched=false`, raison `support_propagation_observed_instead_of_inversion`. Le crop et les cadres montrent le centre vidé et quatre voisins apparus. La référence du retour est :

`sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:8:revision:238:frame:f848be56e4718832`.

A239 emploie la propagation, et A288 la réemploie au niveau suivant. À A288, le Why 874 dit seulement :

> The projected change may extend into the adjacent cells. Clear the tile at row 3, column 7 to prepare the projected supports at row 2, column 7, row 4, column 7, row 3, column 6, and row 3, column 8. The projected support at row 6, column 4 may stop the piece at row 7, column 4.

Les voisins et l'arrêt sont précis, mais l'antériorité de l'apprentissage utile dans l'hérité disparaît. Le complément conserve **deux témoins distincts**, inversion et propagation, à partir de leurs vrais retours enregistrés. Il les ajoute aux preuves du choix sans modifier la navigation. Le témoin de propagation accompagne l'encre apprise et survit au passage L8→L9 ; le témoin d'inversion ne prétend pas que le contrôle nouveau d'A237 a la même apparence. `evidenceActionRef` lie la proposition grammaticale au retour correspondant.

Le nouveau témoin n'est accepté que s'il est antérieur, présent parmi les preuves acquises et appartenant à la même session. Les tests rejettent la référence courante comme apprentissage antérieur, ainsi que les références futures ou d'un niveau futur. Le rejeu ef17 doit confirmer la persistance native réelle ; le test unitaire seul n'est pas cette confirmation.

### A242, L8 étape 6 — le support doit apparaître, pas rester

Le centre sélectionné est ligne 6 colonne 6. Le support de l'arrêt, ligne 5 colonne 6, figure dans `newSupports` ; sa case était `air`. Le Check 874 demande à la fois que les nouveaux supports apparaissent et que ce support « remains visible ». Le complément distingue présence avant le geste et création par le geste. La lecture reste orange tant que le référentiel entre les deux vues n'est pas expliqué.

**Cas de preuve commun :** la caméra se décale d'une ligne. Le crop « Clicked area » prélève le même pixel avant/après et montre une tuile violette identique, alors que le centre réellement ouvert s'est déplacé dans la vue. Pour vérifier cette ouverture, la case retournée est `advance.index - result.shift * width` (ici `55 - (-1)*10 = 65`). Les cadres globaux, le contrôle natif et les supports observés permettent le rapprochement ; le crop seul masque le lien.

### A395 puis A397, L9 étapes 108 et 110 — finir le passage, puis atteindre la sortie

À A395, `newSupports=[]`. « prepare the projected supports » promet une création absente du modèle. Le complément explique l'ouverture du passage au centre sélectionné, ligne 5 colonne 2. Le fait n'est pas une nouvelle propagation voisine.

À A397, le Why 874 est proposé blanc :

> The projected stop at row 5, column 3 aligns with the visible exit at row 5, column 3. The projected support at row 6, column 3 may stop the piece at row 5, column 3.

Le Check, proposé blanc, surveille ce support et l'arrivée ligne 5 colonne 3. `landing=exit=42`, le support est la case 52. En revanche, « SIC completed level 9. » ne remplace pas :

> The animation shows the piece reach the exit. Matching terrain aligns the exit across the two views. The game recorded another completed level.

La preuve source « Completion animation » retient le cadre 5 de l'animation gagnante et l'alignement autour de la sortie. Observed reste orange.

## Correctifs dédiés regroupés dans ef17, puis correctif de typage

Le producteur dédié `choice-gravity-clarity.ts` et son raccord `protect-gravity-route.ts` corrigent les cas confirmés dans le parcours :

- Degré de certitude des déplacements non appris ; test d'une inversion inconnue.
- Comparaisons d'options à égalité localisées, avec garde stricte pour les quantités.
- Entrée de colonne conservée lors d'un déplacement dont l'arrêt dépend du retour.
- Blocage de la route verticale, sans prétendre qu'une tuile latérale bloque directement le mouvement actuel.
- Sortie derrière un bloc explicitée ; quantité de commandes et gain de lignes attachés au trajet futur.
- Terrain hors de la vue distinct du terrain inconnu ; direction conservée en Check.
- Nouveau support distinct du support présent avant ; singulier lorsque le choix n'en projette qu'un.
- Témoin réel d'inversion et témoin réel de propagation conservés, avec leur référence d'observation.
- Absence de nouveaux supports traitée comme ouverture du passage.
- Inversion stationnaire distinguée d'une inversion qui projette un déplacement immédiat.

Blobs du groupe corrigé (le module remplace celui d'ef17 après l'arrêt de compilation) :

| Fichier | Blob |
| --- | --- |
| `src/sic/choice-gravity-clarity.ts` | `070886039a52c41d8cc7ab107408bb0bb598f3c8` |
| `src/sic/protect-gravity-route.ts` | `251ccdc33534f8d9977e133257d0eaec29dec4dc` |
| `tests/sic-gravity-clarity.test.ts` | `ac3d61edff1482c25cc9fee216dd0c54c3b23615` |

**17 tests ciblés ont réussi dans le runtime local de vérification**, avec les producteurs exacts et les dépendances de travail. Le typecheck ciblé du dernier module corrigé (`07088603`) et de son raccord a réussi après le défaut `plural`; les 17 tests ont ensuite été relancés avec succès. La CI du SHA groupé reste la validation exacte de l'intégration ; aucun résultat ef17 n'est anticipé ici.

Les tests comprennent le vrai sélecteur de l'ouverture haute, son contre-exemple transformé en mur, les sorties visibles distinctes, les options égales/moins profondes, la caméra sans arrêt exact, l'effet inconnu, les témoins absents/courants/futurs, la restauration d'un témoin au bon changement de niveau et les inversions stationnaires. Les recherches, leur ordre et les commandes ne sont pas modifiés.

## Cas à rapprocher dans l'intégration commune

### 1. Conserver le nœud qui justifie les longues chaînes

Aux niveaux 7–9, **203 actions** n'ont pas de `routeBasis` alors que la destination immédiate n'est pas la sortie. Les fonctions `planSupportChain` et `planPropagatingGravity` gardent le premier geste d'un nœud classé mais abandonnent les faits qui expliquent le but du trajet. Le composeur ne peut pas les retrouver honnêtement à partir de ce seul geste.

Le contrat à ajouter doit conserver au moment du choix : nœud terminal, sens de progression, terrain réellement nouveau ou connu, sortie visible/mémorisée, passage à travers le danger, supports préparés et nombre de commandes, **seulement lorsqu'ils ont réellement participé au classement ou au retour de la recherche**. Il ne s'agit pas d'afficher les poids numériques de classement.

Tests proposés : A211–212 et A350–357 doivent expliquer pourquoi les inversions opposées servent deux étapes d'un même objectif ; A390 doit dire pourquoi la propagation continue lorsque la sortie devient visible. Retirer le fait retenu doit supprimer la phrase correspondante, sans changer la commande ; remplacer le retour futur ne doit jamais changer Why.

### 2. Arrêt immédiat, nœud futur et protection

Les 18 cas `reachableStop` ne localisent pas le nœud futur ni la nouveauté/progression qui le rend utile. Les six cas `protected` perdent le danger explicite derrière « protected stop ». Les huit choix A85–92 à sortie déjà visible demandent aussi la justification du détour vers l'ouverture haute. Conserver le fait à la branche qui retient le nœud, sans relancer une recherche dans le composeur.

Tests proposés : garder des coordonnées différentes pour l'arrêt après une commande et le but après plusieurs commandes ; ne pas attribuer un support immédiat au danger du nœud futur ; distinguer sortie connue inaccessible dans la recherche et sortie encore inconnue.

### 3. Retour physique et apprentissage

Le producteur commun d'Observed doit recevoir les mesures déjà vérifiées par les familles : tuile ouverte/solidifiée, position de la pièce en coordonnées de terrain, supports réellement apparus, sens conservé ou inversé, terrain nouveau ou reconnu, et preuve d'arrivée finale. Un verdict supported ne remplace pas ces faits.

Tests proposés : A237 garde centre ouvert + propagation + absence d'inversion ; A288 garde ses quatre supports ; A184 garde le terrain déjà connu ; A397 garde arrivée dans l'animation + alignement. Un contrôle contradictoire, un alignement impossible ou un support attendu absent doit conserver l'incertitude, pas produire une réussite physique.

### 4. Référentiel de Check et preuve après défilement

**135 Checks** portent des coordonnées de la vue de décision alors que le retour natif change de référentiel et que l'arrêt reste exprimé en coordonnées locales. La réserve est distincte de la validité du trajet dans la carte de SIC. Il faut indiquer au lecteur quelle vue définit la case et comment retrouver le même terrain après défilement.

Le crop A242 doit suivre la tuile alignée, pas le pixel écran inchangé. Tests : défilement d'une ligne, inversion qui recentre la caméra sans déplacer la pièce (A197/A361), grande translation reconnue par la mémoire et fin de niveau dont l'image reçue est déjà une nouvelle scène. Si l'alignement manque, ne pas certifier un contact ou une ouverture à la même coordonnée écran.

### 5. Construction anglaise et admission

Le cas « contact of the hazard » doit être testé dans la grammaire commune pour conserver le contact entre la pièce et le danger. Les erreurs d'appel du producteur sur un support unique sont corrigées dans le complément dédié ; aucune règle de grammaire générale n'est changée ici.

Conserver l'admission par champ et par variante réellement relue. La présence d'un triplet, la réussite des tests, un témoin acquis et un parcours gagnant ne suffisent pas ensemble à rendre un Observed plus clair que l'hérité.

## Note sur 5 — source 874 seulement

Le [barème](../sic-choice-rationale-109/explainability-rubric.md) donne le même poids aux cinq axes. Les phrases héritées ne sont pas comptées comme qualité du nouveau texte.

| Axe | Note | Justification |
| --- | ---: | --- |
| Clarté | 2,5 | Les lieux et supports remplacent les scores opaques. Les quantités sans options, le nœud futur confondu avec l'arrêt immédiat et les retours génériques restent des obstacles. |
| Fidélité | 2,5 | La fausse sortie A65 est supprimée. Les témoins d'apprentissage disparaissent ; A184 appelle inconnu un terrain mémorisé ; des Checks présupposent un support déjà présent ou un déplacement absent. |
| Enchaînement | 2,0 | Les préparations locales sont visibles, mais les longues chaînes ne conservent pas le but qui motive leur choix. La contradiction A237 et les inversions successives demandent encore un lien explicite. |
| Preuves | 2,5 | Tous les faits et cadres sont liés au SHA ; douze paires sont inspectées. Observed perd les effets physiques et le crop A242 ne suit pas la tuile après défilement. |
| Couverture décisive | 5,0 | 83/83 moments ont trois textes candidats, des faits source et une référence acquise : 75 moments mécaniques plus huit ajouts distincts de la revue, issus de 25 annotations. Ce calcul mesure la présence, pas la qualification. |

**Calcul : (2,5 + 2,5 + 2,0 + 2,5 + 5,0) / 5 = 2,9/5.** La note est provisoire malgré la lecture de tout le parcours : les branches non rencontrées, l'admission commune et le rendu final ne sont pas validés. Les corrections ef17 et leur futur delta restent hors de ce score.

## Actions exactes à ouvrir dans Playground

Charger BP35 avec SIC et le reçu du SHA choisi ; partir de L1 pour reproduire le parcours. Dans le journal des actions, ouvrir le numéro global indiqué et comparer les trois champs avec les preuves de cette même action. Les pixels natifs du clic sont donnés en base 0 ; les sites « row/column » composés sont en base 1.

| Action globale | Niveau / étape | Commande exacte | Point à relire |
| --- | --- | --- | --- |
| A1 | L1 / 1 | Right | Premier effet encore inconnu. |
| A5 | L1 / 5 | Click `x=45,y=33` | Deux options et leurs coûts, passage puis arrêt inconnu. |
| A11 | L1 / 11 | Left | Entrée dans la colonne avant le changement de vue. |
| A65 | L3 / 2 | Click `x=33,y=39` | Bloc latéral, ouverture haute et sortie inconnue. |
| A85 | L3 / 22 | Click `x=39,y=33` | Sortie visible, détour encore retenu vers l'ouverture haute. |
| A100 | L4 / 3 | Click `x=33,y=3` | Test initial d'inversion. |
| A128 | L5 / 12 | Left | Gain futur de sept lignes en sept commandes. |
| A156 | L6 / 8 | Click `x=27,y=29` | Seul bloc devant la sortie visible. |
| A184 | L6 / 36 | Right | Terrain mémorisé au-delà de la vue. |
| A197 | L7 / 7 | Click `x=3,y=29` | Inversion sans déplacement immédiat. |
| A211–212 | L7 / 21–22 | Click `x=3,y=29`, puis `x=3,y=39` | But manquant des inversions successives. |
| A237 | L8 / 1 | Click `x=15,y=21` | Hypothèse transférée, contradiction et apprentissage de la propagation. |
| A239 | L8 / 3 | Click `x=21,y=21` | Première réutilisation de ce témoin. |
| A242 | L8 / 6 | Click `x=33,y=33` | Support créé, caméra et crop à réaligner. |
| A288 | L9 / 1 | Click `x=39,y=15` | Témoin de propagation conservé au niveau suivant. |
| A311 / A318 | L9 / 24 / 31 | Click `x=3,y=27` / `x=3,y=41` | Inversions stationnaires. |
| A350–357 | L9 / 63–70 | Suite de clics d'inversion du reçu | Pourquoi ces allers-retours servent le plan. |
| A361 | L9 / 74 | Click `x=33,y=3` | Arrêt conservé avant la longue descente. |
| A390 | L9 / 103 | Click `x=3,y=35` | La sortie apparaît ; pourquoi continuer la propagation. |
| A395 | L9 / 108 | Click `x=9,y=29` | Ouverture du dernier centre, zéro support nouveau. |
| A397 | L9 / 110 | Right | Arrivée ligne 5 colonne 3 et preuve de l'animation finale. |

L'intégration sur main, l'admission commune, la campagne complète et la publication du site restent réservées au rapprochement des cinq lots.
