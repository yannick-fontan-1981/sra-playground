# Lot 2 — CATR : choix adressés et lignes répétées

## Reprise

- Branche : `codex/sic-clarity-lot-2`.
- Base vérifiée : `966661d1a2537918c5bb9be20f980efafdabd2ef` (main, PR #318).
- Référence de parcours et de notes : F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`.
- Reçu F : [candidate-f-native-receipts/CATR.json](../sic-choice-rationale-109/candidate-f-native-receipts/CATR.json). 121 actions, six niveaux, répartition `32,4,5,6,66,8`, zéro récupération. La raison composée manque à l'action 105.
- Note historique conservée : **2,5/5 provisoire**, six actions relues sur 121. La nouvelle rédaction n'est pas créditée à F.
- État de ce checkpoint : sources et tests préparés, pas encore qualifiés par un rejeu du commit contenant cette modification. L'environnement local est devenu indisponible ; le contrôle ciblé doit être exécuté dans les artefacts CI.
- Prochaine action exacte : lancer les deux tests de clarté, puis CATR depuis L1 sur le SHA de ce commit ; comparer les commandes, effets et frontières aux 121 actions F, puis relire dans l'ordre les actions 22–36, 48–54, 68–74, 105–121. Consigner le SHA exécuté et le résultat dans le fichier de reprise du lot.

## Lecture chronologique et première lacune

Les explications et les faits des points de bascule ont été rapprochés de la trace F. Ce travail ne vaut pas revue intégrale des 363 champs ni vérification exhaustive des images.

Au L1, les actions 22 et 25 révèlent des changements après clics sur le panneau. Les actions 27–32 essaient des combinaisons de commandes déjà observées. L'action 32 termine le niveau. **À l'action 33, première action du L2, le moteur utilise le modèle acquis et une combinaison de quatre commandes.** Le texte composé F devient une longue chaîne abstraite : il ne nomme plus les échantillons, le contrôle et son adresse. Le lecteur doit reconstruire seul pourquoi ces essais autorisent maintenant un plan.

Le témoin consommé par `createSicObservedSharedRelations` exige un effet mesuré et une frontière officielle dont l'animation correspond à la projection. Ses références sont transmises au nouveau certificat sous `learnedEvidence`. La phrase sur le retour antérieur n'est émise que si ces références existent.

Au L5, l'action 52 atteint tous les cadres reconnus dans le modèle courant sans terminer officiellement. L'exploration reprend et le nombre de cadres reconnus évolue. Une prévision de remplissage ne doit donc jamais devenir une déclaration de victoire. Le nouveau Check demande explicitement le verdict officiel lorsque tous les cadres prévus seraient remplis.

## Modifications limitées aux producteurs du lot

1. `choice-shared-relation-rationale.ts` compose Why et Check avec la grammaire commune existante. Les données proviennent du réglage sélectionné, du masque choisi par la recherche, du nombre de changements, des positions avant/prévues et du témoin d'acquisition. Le module ne recherche ni ne choisit une commande.
2. `observed-shared-relations.ts` appelle ce module pour la proposition native et pour le rappel de relation. Les chaînes héritées, les commandes, l'arbitrage, les garde-fous, la projection et les règles d'apprentissage restent identiques.
3. `choice-repeated-linear-rationale.ts` réemploie la comparaison de `inputChoiceRationale`, ajoute les lignes mesurées et construit une attente propre à ce test. Un trajet préparatoire décrit son clic immédiat séparément du test futur.
4. `trial-repeated-linear-controls.ts` conserve ce certificat dans `resolutionExplanation.choice`. Il ne change ni le choix de la ligne ni l'ordre des essais.

Les nouveaux critères sont distincts (`relations.addressed_minimum_toggles_*`, `repeated_linear.input.*`). **Aucun registre d'admission n'est modifié.** Les textes hérités restent visibles tant que la comparaison exacte du canal correspondant et ses preuves n'ont pas été admises.

## Exemple avant/après : L6, action globale 114

### Why hérité

> The small panel shows the blue and orange samples on either side of the control at row 48, column 11. Changing it is predicted to make 2 neighbouring pairs of those colors tend to move toward each other. The plan fills all 8 frames in 8 control changes, the fewest found. SIC starts with the first control in panel order within that combination.

### Why composé F

> The modeled plan can fill all 8 frames with 8 planned changes and the selected plan minimizes the count of the changes among the compared plans and 2 adjacent pairs may move toward the paired pieces with the selected control and the selected control ranks first among 8 planned controls with the order of the panel.

### Why candidat, rendu attendu à confirmer dans le reçu du nouveau SHA

> The earlier return confirmed the predicted positions of the pieces. The small panel shows the blue sample and the orange sample beside the control at pixel (11, 48). Click at pixel (11, 48) may reduce the separation between the blue pieces and the orange pieces. 2 neighboring pairs share this control. The search found a plan of 8 changes to fill all 8 frames. This plan requires the fewest changes among the compared plans. The order of the panel ranks the control at pixel (11, 48) first among 8 planned controls.

### Check, évalué séparément

Hérité : `3 pieces should move after the control changes. 2 of the 8 framed positions should then be occupied.`

Composé F : absent.

Candidat :

> 3 pieces should move after Click at pixel (11, 48). 2 of 8 frames should be occupied.

### Observed, évalué séparément

Hérité : `The selected control reversed the arrangement of the two samples. 3 pieces moved as projected, and 2 of the 8 framed positions are occupied.`

Composé F : `77 pixels changed. The return supported the prediction after Click.`

**Refus maintenu pour Observed** : le compte de pixels perd le réglage retourné, les trois pièces et les deux cadres sur huit. Ce patch ne prétend pas corriger le raccord commun du résultat.

### Preuve et faits préalables

Le certificat F114 conserve `selected=0`, `mask=3415`, `flips=8`, `sign=-1`, `pairs=2`, `moved=3`, `seated=2`, `targets=8`. Le réglage sélectionné porte `relation="9,12"`, `point=[10,47]`, `switchBox=[10,45,10,49]` et les deux boîtes d'échantillons. Les couleurs sont rendues depuis la palette publique ; les coordonnées internes sont indexées à zéro. Le champ `expected` contient les quinze positions projetées, comparables aux positions avant. Le nouveau certificat conserve ces tableaux et les références du témoin d'acquisition avant le geste.

## Exemple avant/après : L5, action globale 105

Producteur : `sic_trial_repeated_linear_controls`. F ne conserve aucune raison ni attente composées.

Why hérité :

> Several visible lines have the same length. A click on the position at row 48, column 11 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 48, column 11 or Click at row 48, column 32. The test order breaks the tie by putting Click at row 48, column 11 first. There are 17 other inputs to test on this board.

Why candidat attendu pour les mêmes mesures :

> 18 visible lines have the same length of 5 pixels. The effect of Click at pixel (11, 48) is unknown in this arrangement. Click at pixel (11, 48) and Click at pixel (32, 48) have no recorded test in this comparison. The test order ranks Click at pixel (11, 48) first. This comparison has 17 other inputs to test.

Check candidat :

> Check whether the selected line at pixel (11, 48) changes. Check whether the other lines with the same length respond. Check whether the board changes elsewhere.

Les preuves sont la capture courante, les compteurs et l'ordre transmis par `observedCommandFrontier`, la ligne choisie et les boîtes des lignes de même longueur. Le certificat copie les faits à la décision. Une mutation ultérieure ne réécrit pas son motif. Le résultat hérité rapporte le changement local, l'absence de changement des dix-sept lignes comparables et les régions distantes ; le seul compte de pixels demeure insuffisant.

## Contrôles ciblés préparés

- `tests/sic-shared-relation-clarity.test.ts` : couleurs et lieu adressés, origine de l'effet appris, plan minimal et ordre réellement consommés ; inversion du signe ; autre palette et autre position ; copie immuable ; tous les cadres prévus distincts d'une victoire ; réglage absent ou incohérent.
- `tests/sic-repeated-linear-clarity.test.ts` : longueur commune et classement des sondes ; préférence pour moins d'essais ; préparation distinguée du clic futur ; conservation des faits ; entrée invalide.
- Rejeu natif requis depuis L1 : même parcours chronologique, six frontières et 121 effets comparés à F. Les textes ci-dessus sont des candidats, pas la preuve d'un rejeu réussi.
- La continuité SIC reste une porte de l'intégration commune. Aucun nouveau résultat de continuité n'est revendiqué dans ce checkpoint.

## Intégration commune demandée

**Observed / mesure de relation.** `NativeAfterResult.resolutionObservation` peut porter un reçu de relation avec avant/après, réglage, positions mesurées, pièces déplacées, cadres occupés, concordance et référence de retour. `resolution-reasoning.ts` doit lire ce reçu et composer un constat complet. Ce fichier central n'est pas modifié ici.

Tests à ajouter avec ce raccord :

1. CATR114 : le constat contient trois pièces déplacées, deux cadres sur huit et le changement de réglage ; le nombre de pixels ne le remplace pas.
2. CATR121 : huit cadres occupés dans **une même image gagnante**, reliée à son index d'animation ; aucune reconstruction depuis le plateau suivant.
3. CATR52/106 : tous les cadres actuellement reconnus remplis mais aucun verdict officiel ; ne pas fabriquer une victoire.
4. Retour contradictoire ou scène illisible : conserver l'incertitude et ne pas substituer les positions prévues aux positions mesurées.
5. CATR105 : préserver le détail local, les dix-sept lignes restées identiques et les régions distantes du retour.

**Grammaire commune.** Le précédent `sharedRelationRationale` emploie `move from the paired pieces` pour l'éloignement réciproque. Le producteur local utilise désormais une séparation mesurée entre deux couleurs avec les verbes existants `reduce/increase`. Les autres appelants du producteur commun restent à inventorier avant toute modification centrale.

## Actions exactes à ouvrir dans Playground

Choisir CATR, démarrer SIC au **niveau 1**, ouvrir Resolution Summary, puis :

- **L2 / action globale 33** — premier plan issu de l'effet appris.
- **L2 / action globale 35** — éloignement réciproque.
- **L5 / actions globales 52, 53 et 54** — projection complète sans victoire, puis reprise d'exploration.
- **L5 / action globale 105** — sélection de la ligne répétée.
- **L6 / action globale 114** — contrôle bleu/orange, colonne 11, ligne 48.
- **L6 / action globale 121** — dernier contrôle magenta/violet et huit cadres.

La vérification doit porter sur la version de la branche, pas sur le site publié. L'intégration main, la campagne complète et la publication attendent le rapprochement des cinq lots.
