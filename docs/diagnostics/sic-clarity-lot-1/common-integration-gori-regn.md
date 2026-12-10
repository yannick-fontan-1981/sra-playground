# Lot 1 — cas à rapprocher pour l’intégration commune

## Statut et provenance

Ce dossier prépare le rapprochement des cinq lots. Il ne modifie ni la grammaire commune, ni le rendu, ni les producteurs communs, ni le registre d’admission.

Base de lecture du code : `966661d1a2537918c5bb9be20f980efafdabd2ef` (`main`, PR #318). Les exemples et parcours historiques ci-dessous appartiennent à F, source native `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`. Ils ne deviennent pas des reçus de la branche du lot 1.

Le producteur propre à la famille de trajectoires est ajouté dans `src/sic/choice-animation-contact-rationale.ts` et attaché dans `src/sic/animation-contact.ts`. Il fournit les candidats Why et Check à partir des faits conservés avant la commande. Le texte hérité reste inchangé. Les tests nouveaux sont dans `tests/sic-choice-animation-contact-rationale.test.ts`. Le SHA source du rejeu et son résultat sont tenus dans le fichier de reprise du lot ; aucun succès natif supplémentaire n’est déclaré dans cette note.

Les fichiers d’origine relus sont :

- [Notes F, dont GORI et REGN](../sic-choice-rationale-109/candidate-f-explainability.md).
- [Comparaisons F exactes des trois champs](../sic-choice-rationale-109/candidate-f-sampled-quality-review.md).
- [Jugements et périmètres F](../sic-choice-rationale-109/candidate-f-sampled-quality-review.json).
- [Reçu natif F GORI](../sic-choice-rationale-109/candidate-f-native-receipts/GORI.json).
- [Reçu natif F REGN](../sic-choice-rationale-109/candidate-f-native-receipts/REGN.json).
- [Audit final F](../sic-choice-rationale-109/candidate-f-campaign-audit.json).

| Élément historique | GORI | REGN |
| --- | --- | --- |
| Note conservée | 1,4/5, provisoire | 2,0/5, provisoire |
| Périmètre réellement noté | 3 actions : L1 A1, L5 A32, L6 A46 | 2 actions : L4 A45, L6 A132 |
| Parcours F depuis L1 | 6 niveaux, 46 actions | 6 niveaux, 132 actions |
| Actions par niveau | 2, 6, 7, 3, 25, 3 | 2, 7, 10, 59, 26, 28 |
| Why dynamiques absents | 32 | 2 |
| Famille des absences | `sic_animation_contact` | `sic_recheck_directional_controls` |
| Empreinte finale du parcours | `42300732e791649c4f0644baa828503be1239d5129dd795174dd6f85f6617639` | `da4ea6f5c5907f172d7ba57c080bb7ba44d6cad3bed85579c19a7808e0885807` |

Les 134 Why manquants prioritaires sont donc **KLOT 100 + GORI 32 + REGN 2**. Une raison désormais présente ne vaut pas admission ; une victoire ne vaut pas revue éditoriale.

La présente lecture relie les notes, reçus et producteurs. Elle ne remplace pas une lecture intégrale des champs de chaque niveau dans le viewer. Les notes F ci-dessus restent inchangées.

## 1. GORI — conserver l’observation physique dans Observed

### Cas exacts

**GORI L1, action 1.**

- Why hérité : “This visible point is above the gap between a single pair of comparable pieces. Test whether it controls motion between them.”
- Check hérité : “Look for a moving object and track where it starts and ends in the animation.”
- Observed hérité : “The animation traced motion from board position (7, 44) toward a stationary piece at board position (56, 42). Those observations support a new contact test.”
- Observed composé F : “6 pixels changed.”

Le nombre de pixels ne donne ni le mouvement intermédiaire ni la raison du prochain essai. `createSicAnimationContact().record()` appelle `measureAnimatedContact()` et conserve `source`, `peer`, `contact`, `disclosure`, `frames` et les références avant/après. Ce sont les faits à exposer. Les phrases ne doivent pas déduire le trajet du seul tableau final.

**GORI L6, action 46.**

- Why hérité : “At the current 29-pixel setting, the measured path projects a contact with the target at board position (59, 41) when aimed at board position (31, 3). The projected path stays clear of the visible portals.”
- Check hérité : “Follow the motion through the animation and check where it ends relative to the target at board position (59, 41).”
- Observed hérité : “The animation follows the moving object from its source to pixels of the stationary target. The game recorded another completed level.”
- Observed composé F : “SIC completed level 6.”

`observeWinningContact()` exige un suivi non ambigu depuis la source, plusieurs positions distinctes, un recouvrement avec les pixels de la cible et une stabilité suffisante ailleurs. Il fournit `resolutionCompletion.frameIndex` et les bornes utiles. Cette preuve est plus forte qu’un score officiel seul. Elle doit alimenter un constat typé lié au retour, sans transformer la cible prédite en contact observé.

### Proposition pour l’intégration commune

Dans `src/sic/resolution-reasoning.ts`, `projectResolutionReasoning()` dispose déjà de lecteurs typés pour les compartiments, les expériences préparées, les commandes et certaines routes. Une branche équivalente est nécessaire pour les trajectoires. Le code propre au lot ne l’ajoute pas.

Le reçu devrait distinguer au minimum :

- le changement de remplissage de la jauge et le maintien des deux pièces ;
- la source suivie, la cible antérieure et l’extrémité ou le point le plus proche réellement enregistré ;
- l’arrêt par un obstacle ;
- le contact effectivement vu, son image et le verdict officiel ;
- l’absence de mesure suffisante ou un contact resté non confirmé.

Il faut enregistrer les références avant/après et l’indice d’image effectivement utilisé. Le changement de niveau ne doit jamais autoriser l’emploi du plateau suivant comme image de victoire.

**Tests proposés :**

1. Un trajet part puis revient au même plateau final : le composé décrit le mouvement conservé, sans se réduire au nombre de pixels.
2. Le réglage passe d’une valeur mesurée à une autre et les deux pièces restent fixes : le résultat nomme la jauge, les deux valeurs et ce maintien. Une pièce qui bouge invalide cette conclusion.
3. Le trajet se termine près de la cible sans recouvrement : aucune phrase n’affirme le contact.
4. Le score avance mais aucune image de contact n’est mesurable : la victoire reste officielle, le contact reste non vérifié et le texte hérité utile reste disponible.
5. L’image gagnante présente un recouvrement traçable ; remplacer cette image ou ses bornes retire seulement l’admission Observed concernée.
6. Modifier le retour courant ne peut pas réécrire le Why enregistré avant l’action.

**Actions à ouvrir dans Playground après rejeu depuis L1 :** GORI L1 A1–A2 ; L3 A13–A15 ; L5 A21–A29 puis A32 ; L6 A44–A46. A13→A14→A15 est le lien prioritaire entre une trajectoire arrêtée, le réglage préparatoire et la répétition de la même visée.

### Repères de coordonnées

Le helper hérité `position()` de cette famille emploie les coordonnées brutes, à partir de zéro, sous le nom `board position`. Le rendu commun `site(..., 'pixel')` et les commandes `input()` exposent les pixels à partir de un. Ainsi, la même visée brute `[31, 3]` apparaît comme `pixel (32, 4)`. Les faits et les commandes conservent les coordonnées brutes. Toute comparaison éditoriale doit vérifier le même emplacement physique, sans déclarer un changement de trajet à cause de cette conversion.

## 2. REGN — deux Why absents dans un producteur partagé

Les effets du reçu F identifient **L5 A83 (Left)** et **L5 A84 (Right)**, stratégie `P05`, famille `sic_recheck_directional_controls`. Cette famille est responsable des deux Why absents de REGN.

`src/sic/recheck-directional-controls.ts` conserve bien `ObservedCommandChoice` à la sélection de la frontière. Il appelle `explainInputChoice()` pour les chaînes héritées mais n’attache pas de certificat `choiceRationale`. Le producteur générique `inputChoiceRationale()` existe dans `src/sic/choice-input-rationale.ts`.

**Proposition commune :** attacher un certificat à partir de la comparaison réellement choisie, de sa profondeur, du dernier changement et des références utilisées. Conserver les prémisses des phases activation/recheck sous forme de faits typés : leurs anciennes phrases ne doivent pas être perdues lorsqu’on ajoute le certificat.

**Tests proposés :**

- Sur un essai direct P05, le certificat nomme la commande et la comparaison qui la place en premier.
- Sur un trajet P07, il explique que la commande actuelle prépare l’accès à l’expérience, et n’attribue pas encore à cette commande le résultat de l’essai futur.
- Après une activation, la preuve du changement d’interface est antérieure au nouvel essai de directions.
- Une preuve future, une comparaison manquante ou un point non lié refuse le champ concerné.
- Le nombre, l’ordre et les données des commandes restent identiques à la référence.

Cette correction touche un producteur commun : le lot 1 consigne les cas et garde les deux lacunes ouvertes jusqu’à son intégration.

## 3. REGN L4 A45 — remplacer le score brut par les facteurs du choix

Why composé F :

> The earlier route did not reach the new region. The reachable piece has the unverified displacement. The planned displacement requires the contact with the piece. The planned contact requires the actor at pixel (54, 54) so the measured route prepares the position to check whether the placement of the piece changes the access. -1.132127296307101 selected scores equal -1.132127296307101 competing scores. The choice follows the order of the search.

Why hérité :

> Approach column 54, row 54 to test moving the part at column 54, row 58 to column 54, row 62. This is the first of 1 remaining approach move before the test.

Le candidat conserve le statut expérimental, mais demande au lecteur de trouver la pièce et de déduire la préparation utile. Le score flottant n’explique pas pourquoi les deux préparations ont le même intérêt.

Le producteur est `preparedChoiceRationale()` dans `src/sic/choice-prepared-rationale.ts`, branche `experiment.mechanism`, critère `prepared.approach_mechanism_test`. Le choix possède `plan.rankBasis.factors`, `mechanism.selection.compared`, le prochain geste, la garde et le retour précédent. Le code émet actuellement les rangs bruts.

Le Check composé est absent. Le Check hérité localise l’acteur attendu à (54,54) et la pièce maintenue à (54,58). Observed composé F dit “188 pixels changed”, alors que l’ancien texte rapporte le déplacement de quatre pixels vers le bas et conserve les deux positions.

**Proposition commune :** commencer par la position à atteindre, la pièce à tester ensuite et ce que son déplacement pourrait changer. Rendre les facteurs de comparaison effectivement présents, puis annoncer le départage par ordre de recherche si l’égalité persiste. Ne pas inventer un avantage causal lorsque les facteurs manquent. Composer le Check de cette étape préparatoire indépendamment de celui du contact futur.

**Tests proposés :**

1. Sur les faits retenus de A45, le Why contient la pièce, la position d’approche et la destination projetée ; il n’imprime plus le rang flottant comme explication.
2. Deux préparations à égalité conservent l’explication du départage réellement utilisé.
3. Une modification d’un facteur de classement modifie seulement les affirmations justifiées par ce facteur ; elle ne reconstruit pas le choix après le retour.
4. Le Check distingue acteur déplacé et pièce encore immobile.
5. Le résultat ne dit pas que le déplacement de la pièce a réussi lorsque seule l’approche a été exécutée.

La preuve complète doit être reprise depuis A44 et prolongée au-delà de A45, en particulier au retour du même motif à A51. Le fait qu’une préparation ait été exécutée n’explique pas à lui seul pourquoi son essai doit être répété.

## 4. REGN L6 A132 — nommer les commandes comparées et conserver la limite de la victoire

Why hérité :

> SIC is checking which visible shape, if any, Left can move in this arrangement. This comparison has counted the same number of tests for Left and Right (6 each). The test order breaks the tie by putting Left first.

Why composé F :

> The effect of Left is unknown in this arrangement. 6 tests equal 6 tests. The test order ranks Left first.

La comparaison numérique a perdu ses deux sujets. Le producteur partagé est `inputChoiceRationale()`, branche d’égalité avec compte non nul. Les tests existants couvrent notamment l’égalité zéro/zéro, mais le cas six/six doit garder les deux commandes.

Check composé F :

> Check whether Left changes the board. Compare the animation with the settled board. Check whether the available commands change.

Le Check hérité demande de comparer les positions et l’apparence des formes. Ce détail reste utile ; un contrôle général du plateau n’est pas automatiquement plus clair.

Observed hérité :

> One of the 3 vertical bars became taller by 6 pixels before the level completed. The other bars ended at their previous heights. The area occupied by the red shape at column 22, row 7 became white across its full outline in two consecutive frames. The exact winning condition remains open. The game recorded another completed level.

Observed composé F :

> SIC completed level 6.

Les changements physiques et la limite de connaissance sur la condition gagnante doivent survivre à la composition. Le score seul n’explique pas ce qui a changé.

**Tests proposés :**

- Construire le cas Left/Right à six essais chacun ; la phrase nomme Left et Right avec leurs comptes, puis le départage.
- Varier les commandes et les comptes sans modifier le producteur par identifiant de jeu.
- Conserver la distinction entre déplacement de forme, changement d’apparence et commandes disponibles dans le Check.
- Sur le résultat final, rapporter uniquement la barre dont la croissance est mesurée, les autres hauteurs conservées et le contour recoloré réellement confirmé.
- Si la preuve ne distingue pas la condition gagnante, le résultat doit garder cette incertitude même quand le score avance.

## Admission et prochaine vérification

Why, Check et Observed ont chacun leur propre comparaison avec l’ancien texte, leur propre texte exact et leur propre preuve. Les nouveaux Why/Check GORI ne doivent pas donner du blanc aux Observed génériques. La présence d’un AST, sa recompilation exacte et un parcours inchangé sont des contrôles techniques ; ils ne remplacent pas le jugement de clarté.

Prochaine action commune : reprendre ces quatre dossiers sur le SHA d’intégration des cinq lots, produire les reçus typés manquants, revoir les actions dans l’ordre depuis L1, comparer séparément les trois champs, puis seulement régénérer le registre d’admission et les projections. Les notes évoluent uniquement sur le périmètre réellement relu.

## Complément GORI après revue des 46 actions natives — source `475de557`

Source exacte : `475de557a0086129a9bf0c3bd9283dd24c66c830`, run `48466663429`, job `148880312237`. Le fichier `reviews-475de557/GORI-editorial-475de557.json` conserve les 138 comparaisons exactes avec verdict par canal. La preuve est `native-475de557/GORI-source-proof.json.gz` ; chaque entrée donne la séquence, les trois emplacements dans les journaux et leurs empreintes. Les 46 actions et les six préfixes de niveau reproduisent F. Cette égalité de parcours ne vaut pas admission éditoriale.

### Distinguer une vérification manquée d’une contradiction

À **L5 A29**, le retour natif contient `matched=false`, `reason=magnitude_adjustment_unconfirmed` et l’observation héritée “The return did not isolate a change to the same gauge and stationary pieces.” Le candidat dit “3 pixels changed. The return contradicted the prediction after Right.” Le garde n’a pas isolé la même jauge ; il n’a pas établi une contradiction physique du modèle. Le lecteur n’apprend donc pas pourquoi A30 revient à un test d’entrée générique.

À **L2 A7**, le garde garde même `experimentVerdict=undecided`. Le retour précise que la pièce suivie est à la ligne 34, colonne 47, à 9,2 pixels des anciens pixels de la cible. Le résultat composé remplace cette mesure et cette incertitude par un compteur et une contradiction générique. À **L5 A21/A22**, l’hérité conserve du mouvement observé et un contact non vérifié, détails également perdus.

**Demande commune :** composer le statut à partir du verdict expérimental et de la nature du garde, pas de `matched=false` seul. Conserver les observations physiques qui permettent de comprendre le constat et la décision suivante.

**Test proposé :** trois reçus de même commande, l’un confirmant une hypothèse, l’autre ne permettant pas de la vérifier, le troisième apportant une contradiction mesurée. Le second ne doit pas produire “contradicted”. Ajouter le cas A7 avec distance suivie et verdict `undecided`, et A29 avec association de jauge non isolée. Changer le booléen de garde sans ajouter de preuve physique ne doit pas créer de connaissance supplémentaire.

### Le passage A29 → A30 → A32 doit rester intelligible

**A30/A31 Why** disent que l’effet de Left/Right est inconnu dans cet arrangement, après une longue série utilisant Right pour augmenter la jauge. Les comptes de la comparaison publique sont exacts ; le résumé ne rapporte pas la portée de l’échec d’association à A29. Le lecteur doit deviner le passage de la famille de trajectoire à l’exploration générale.

**A32–A43 Why** conservent la forme choisie, l’alternative, les comptes et le rang. La finalité héritée — tester si le clic provoque une réponse locale ou un effet ailleurs — disparaît derrière “effect ... unknown” et l’ordre des essais. Les Check de ces clics sont meilleurs : ils nomment la forme, sa position, l’animation et les commandes disponibles. Leur admission séparée ne justifie pas d’admettre les Why.

**Demande commune :** conserver dans le certificat du passage la limite de l’association précédente réellement constatée, puis la question concrète du nouvel essai. Ne pas prétendre que le moteur a oublié un effet, qu’il a appris une nouvelle règle ou qu’il prévoit la victoire lorsque ces faits ne sont pas retenus.

**Test proposé :** garder le même jeu de comptes publics zéro/zéro, avec puis sans le retour `magnitude_adjustment_unconfirmed`. Seul le cas doté de cette preuve peut expliquer la réouverture de l’exploration. Le motif local/ailleurs et le départage doivent rester présents dans les deux cas. Vérifier aussi le Check directionnel, qui ne doit pas perdre la distinction position/apparence dans “changes the board”.

### A42 : ne pas réduire un changement à la couleur sélectionnée

À **L5 A42**, l’hérité décrit un patch de cinq pixels dans la forme et une autre région. Le candidat nomme correctement quatre pixels violets devenus gris et deux régions au total, mais il omet le centre noir devenu gris. La preuve conserve `observationFacts.target.regionChanges=5`, `replacements=[[3,4]]`, six pixels changés au total et un autre pixel en ligne 63, colonne 5. Le total des remplacements de la couleur sélectionnée n’est donc pas le total des changements de la région.

**Demande commune :** conserver les autres changements utiles de la forme ciblée ou qualifier explicitement le sous-ensemble décrit. Les compteurs de régions ne remplacent pas le changement manquant.

**Test proposé :** une forme avec quatre pixels de sa couleur propre et un centre d’une autre couleur passent à la même couleur, plus un changement séparé. Le résultat ne doit pas donner l’impression que les quatre remplacements rendent compte de tout le patch ; il garde le centre ou le total complet, ainsi que l’autre région.

### A32/A40 : alléger le retour sans réponse

Les deux résultats sont fidèles, mais répètent que la forme, le plateau final et l’unique image sont inchangés, avant de réannoncer l’absence de réponse et le nombre d’entrées restantes. L’hérité dit plus clairement que le plateau et les commandes sont restés identiques. Garder en commun une seule observation négative avec sa portée d’une image et les commandes inchangées. Le catalogue garde ces deux résultats orange pour clarté ; une information vraie n’est pas automatiquement une amélioration.

Ces demandes ne modifient aucun producteur partagé dans le lot 1. Les corrections du Check numérique GORI, de la condition de projection inférieure, du lien au précédent essai, de la première recherche de mouvement et de l’ambiguïté des sources sont propres au producteur du lot et sont suivies séparément sur leur prochain reçu natif.
