# SPOR F — revue native des 363 champs

**Note d’explicabilité : 3,8/5, provisoire. La clarté du niveau complet reste à améliorer.**

Source évaluée : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`. Rejeu **local natif**, démarré au niveau 1, un worker, mode SIC : **6/6 niveaux, 121 actions**, réparties **14 / 14 / 17 / 17 / 29 / 30**. Les budgets du manifeste F ont été conservés. Le [run distant F 48395000648](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48395000648) est associé à ce SHA ; le reçu local n’est pas son résultat agrégé.

La note E **2,9/5** appartient toujours à `d634ed055be4d381f9fcf57d31f436cc0c84a3a8`. Cette revue F ne réécrit ni la note, ni les reçus, ni les conclusions E.

## Les cinq sous-notes

| Axe | /5 | Appréciation |
| --- | ---: | --- |
| Clarté | 3 | Les 363 champs natifs ont été relus contre l’héritage. Les douze essais initiaux nomment la cible et le vrai départage, sans «0 tests equal 0 tests». Les retours donnent les couleurs, le marquage et l’incertitude, avec cinq vidanges finales repérées à la frame 12. Mais 84 Why répètent l’acquisition de la sortie ; plusieurs mélanges deviennent «visible material». Les aperçus 15/29/63/92 restent sans repère humain et huit résultats parlent d’une région «nearby» non localisée. La lecture du niveau complet exige encore un effort significatif. |
| Fidélité | 4 | Les 121 choix, attentes préalables et résultats sont reconstruits depuis les faits effectivement retenus ; commandes, vues et toutes les animations égalent la trajectoire publique de référence. Aux actions 23/96, le contenu inchangé n’est plus transformé en transfert réussi par le garde natif. 98/106/111/119 distinguent une correspondance non retrouvée d’un compartiment vide. À 14, la fin officielle ne confirme pas les couleurs attendues, absentes des 26 frames de l’ancien plateau. Les omissions de #5/#8/#10 et la sélection insuffisante de certains repères restent des limites de fidélité narrative malgré ces faits exacts. |
| Enchaînement | 3 | Les 18 attentes auparavant absentes sont composées. Les résultats répondent désormais à des essais précis : gray au lieu de white à 12, matériau conservé à 84, lot encore indécis à 98/106/111/119, sortie vidée sans fin de niveau à 32/46/49/75/95/108. La chaîne reste incomplète : le motif du plan est répété au lieu d’expliquer le progrès courant, le retest 24/117 manque de justification, et les Why 12/14 n’expliquent pas assez la préparation. À 31/48, source vide et sortie remplie ne sont pas reliées à la raison de l’incertitude sur le transfert. |
| Preuves | 4 | Le reçu F propre, les captures avant commande, les acquisitions, les empreintes de journaux et les 121 références préalables sont vérifiés séparément. Les nouvelles observations conservent les boîtes, couleurs, quantités, correspondances et frames de fin ; les cinq sorties gagnantes utilisent réellement la frame 12 de l’ancien plateau. La revue a inspecté les animations ciblées : #5 comporte un clignotement rouge temporaire que le texte omet ; #8/#10 perdent la localisation du principal changement. La preuve est donc exploitable pour accepter ou refuser un champ, mais le parcours graphique du site doit encore être vérifié après activation. |
| Couverture décisive | 5 | 35/35 moments repérés ont les trois textes candidats, les faits retenus et une preuve préalable. Il s’agit de présence, sans admission sémantique. |

Calcul selon le [barème existant](explainability-rubric.md) : **(3 + 4 + 3 + 4 + 5) / 5 = 3,8**. Le taux de phrases blanches n’entre pas dans ce calcul. Une couverture de 5/5 ne neutralise pas les défauts de clarté.

## Couverture, qualité et couleurs restent distinctes

La lecture porte sur **121/121 opérations et 363/363 champs**, avec **26/26 variantes de Why**. Les couples exacts natif/héritage identiques ont été regroupés avec leurs actions ; chaque emploi a été replacé dans la chronologie. La présence d’une phrase ou la reconstruction d’une clause ne donne aucun verdict éditorial.

| Mesure | Why | Check | Observed | Total |
| --- | ---: | ---: | ---: | ---: |
| Composés candidats présents sur F | 121 | 121 | 121 | 363 |
| Acceptés par cette lecture exacte | 28 | 100 | 103 | 231 |
| Retenus par cette lecture exacte | 93 | 21 | 18 | 132 |
| Blancs admissibles après gardes, contrôle isolé | 26 | 100 | 103 | 229 |
| Orange conservés après gardes, contrôle isolé | 95 | 21 | 18 | 134 |
| Absents dans ce contrôle | 0 | 0 | 0 | 0 |

Le reçu natif a été produit **avant activation** : il garde **0 blanc / 363 orange / 0 absent** et aucune récupération. Les 229 blancs ci-dessus sont le résultat du compilateur et du mécanisme de présentation en environnement isolé, avec les producteurs F inchangés. Ils ne sont pas encore un constat du site publié. Les champs orange conservent leur héritage et **Prewritten explanation**.

### Deux admissions suspendues malgré une bonne phrase locale

Les Why #23 et #27 ont une formulation locale acceptable. Cependant leurs gardes et leur forme admettraient aussi le Why #24, refusé parce qu’il répète le même essai sans expliquer son utilité. Le contrôle de collision suspend les deux admissions. Il conserve les jugements originaux et ne touche pas aux autres champs. Un contexte de continuation plus précis sera nécessaire avant leur passage en blanc.

## Comparaisons exactes avant / après

Les extraits ci-dessous sont les champs complets issus des reçus ; les motifs de refus sont indépendants de la qualité de leurs compagnons.

### Action 2 — Accepté : le véritable départage

**Héritage**

> A click on the yellow shape at row 8, column 38 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 8, column 38 or Click at row 6, column 40. The test order puts the larger visible shape first (105 versus 90 pixels). There are 30 other inputs to test on this board.

**F composé**

> The effect of Click at the yellow shape at pixel (38, 8) is unknown in this arrangement. Click at pixel (38, 8) and Click at pixel (40, 6) have no recorded test in this comparison. The larger yellow shape at pixel (38, 8) ranks before the gray shape at pixel (40, 6) because 105 pixels exceed 90 pixels. This comparison has 30 other inputs to test.

**Lecture** — Accept this exact native Why. The unknown effect and actual tie-break are separate; the 0-versus-0 arithmetic is replaced by the meaningful absence of a recorded test. The colored target and alternative make the comparison easier to follow than an unnamed larger shape. This does not approve its Check or Observed.

### Action 5 — Retenu : le retour temporaire manque

**Héritage**

> A patch of 15 connected pixels changed from one color to another between row 7, column 51 and row 9, column 55. 3 other regions changed.

**F composé**

> The selected gray shape at pixel (21, 31) stayed unchanged in the settled board. The yellow horizontal bar at pixel (21, 7) shortened from 35 pixels to 30 pixels. 4 separate regions changed in the settled board. All 3 available commands stayed unchanged. This return did not establish direct control of the observed changes.

**Lecture** — Hold this exact Observed. Its settled-board claim is now correctly bounded, but the temporary red response of the clicked compartment is a meaningful test result and remains absent. Before/after equality alone does not answer the stated animation check. The bar shrink is real but not sufficient.

### Action 12 — Accepté : couleur et case attendues

**Héritage**

> Look for gray to become white at column 44, row 53 while the other tracked sites keep their colors.

**F composé**

> Check whether the gray site at pixel (44, 53) becomes white while the other sites keep their colors.

**Lecture** — Accept this exact Check even though Why is held. The site, current gray color, expected white color and preservation condition are stated before the click. The target is the current step’s expected configuration, not the later official board. This preserves the useful legacy check in composed form.

### Action 23 — Retenu : contenu exact, mais région vague

**Héritage**

> The compartment still holds 0 visible material pixels. The measured amount of each color stayed the same. Transfer to another compartment remains unverified in this return.

**F composé**

> The selected compartment at pixel (39, 49) stayed empty. Its white mark stayed visible. The nearby region changed. This return did not confirm a transfer to a different compartment. The level did not advance.

**Lecture** — Hold this exact Observed for full clarity. Its unchanged material and mark correctly prevent a matched guard from being read as a verified transfer. But the nearby change is not localized or described, so a key part of the return still cannot be found from the prose. The other fields are judged independently.

### Action 84 — Accepté : un résultat sans transfert confirmé

**Héritage**

> The compartment still holds 32 visible material pixels. The measured amount of each color stayed the same. The outlet at row 21, column 60 was empty before the click and is still empty in the settled image.

**F composé**

> The selected compartment at pixel (6, 18) kept 32 orange pixels. Its white mark stayed visible. The outlet at pixel (60, 21) stayed empty. This return did not confirm a transfer to a different compartment. The level did not advance.

**Lecture** — Accept this exact Observed. It preserves the useful legacy material counts and colors, adds the measured marking state, and reports the other watched compartment separately. Emptying or recoloring is an observed change; the text does not invent a verified destination or a completed level.

### Action 98 — Accepté : correspondance non retrouvée et preuve manquante

**Héritage**

> The compartment could not be matched reliably enough to compare its contents. The effect of this batch on the contents and the outlet remains open. A return that identifies the chamber again can test whether the batch moved material. The outlet at row 28, column 60 was empty before the click and is still empty in the settled image.

**F composé**

> SIC did not identify the selected compartment at pixel (17, 24) in the return board. The outlet at pixel (60, 28) stayed empty. The effect of the current batch remains unconfirmed. SIC must identify this compartment to check whether this batch moved the material. The level did not advance.

**Lecture** — Accept this exact Observed. It identifies the compartment that could not be matched, keeps the batch effect unconfirmed, and explicitly says what later evidence is needed before inferring material movement. At #98/#111 the separately matched outlet stays empty. Unknown correspondence is never presented as an empty chamber.

### Action 121 — Accepté : vidange physique puis fin officielle

**Héritage**

> The winning animation shows the outlet emptying while the earlier compartments remain visible. The game recorded another completed level.

**F composé**

> The outlet at pixel (60, 21) became empty. It held 30 green pixels before the command. Frame 12 showed the empty outlet at pixel (60, 21) before the transition of the board. SIC completed level 6.

**Lecture** — Accept this exact final Observed. The outlet held 30 green pixels, becomes empty on actual acquired frame 12 while the old board remains identifiable, and then the official level counter advances. This restores the physical final step omitted by E’s completion-only composed result.

## Questions encore ouvertes

- **Pourquoi répéter le plan ?** 84 Why racontent encore l’acquisition antérieure de la sortie. La plupart doivent être remplacés par ce que le geste courant vérifie ou change ; les mélanges ne doivent plus perdre leurs couleurs dans «visible material».
- **Pourquoi recommencer maintenant ?** #24/#117 reprennent le même essai après un retour sans transfert établi ; les suites de lots #96/#97/#107/#109/#110 ne relient pas assez leur prochaine action à l’incertitude précédente.
- **Comment ce geste prépare-t-il le test ?** Les Why #12/#14 décrivent une combinaison inédite et une route courte, mais ne relient pas l’effet antérieurement appris au pas actuel.
- **Que s’est-il passé pendant l’animation ?** #5 indique justement un compartiment inchangé dans l’image stabilisée ; il omet le clignotement rouge temporaire, pourtant demandé par Check. Le rectangle ciblé change de 32 pixels aux frames 21/23/25 sur 27.
- **Où est le changement principal ?** #8 perd le repère de la partie droite (46 pixels) ; #10 perd celui de la figure en haut à gauche (53 pixels). La barre jaune et la conversion blanc→gris sont utiles, mais ne remplacent pas ces observations.
- **Quels voisins, quelle région ?** 17 Check restent vagues sur les voisins. Les Observed #23/#70/#83/#85/#96/#97/#103/#116 ne localisent pas leur «nearby region».
- **Quel objet faut-il suivre ?** #15/#29/#63/#92 parlent d’une pièce et d’un indicateur par coordonnées fractionnaires. Un repère lisible du symbole en haut à gauche et de la partie suivie manque dans les trois champs.
- **Pourquoi le transfert est-il encore incertain ?** #31/#48 montrent la source vide et la sortie remplie, puis déclarent le transfert non confirmé sans préciser la correspondance ou la preuve causale qui manque.
- **Quelle modification termine le niveau 1 ?** #14 sépare correctement la fin officielle de la combinaison blanche non observée, mais la modification physique de fin reste un compte de pixels non expliqué.

## Preuves et vérification

Les 121 commandes, vues avant/après et animations acquises ont été comparées à la fixture publique figée C ; les six préfixes sont identiques. Les 121 choix sont reconstruits à partir de leurs faits retenus, dont 103 choix de compartiment. Toutes les références de Why/Check étaient disponibles avant le geste. Les Observed sont reconstruits depuis la réception acquise, indépendamment de leurs attentes. Les cinq fins #28/#45/#62/#91/#121 montrent l’ancien plateau identifiable et la vidange réelle à la frame 12.

**57/57 tests ciblés réussis sur F** : choix d’entrée, préparations, observations mesurées, compartiments et retours d’entrée. Les contre-épreuves comprennent changement de matériau/couleur/position, perte de prémisse, preuve future, correspondance ambiguë, attente contredite, absence d’animation et nouvelle image de niveau impropre à confirmer l’ancienne hypothèse. Le contrôle de présentation vérifie les 363 champs : aucun des 132 refus éditoriaux ne devient blanc par une autre variante ; retirer les preuves retenues referme les admissions. Le contrôle de collision générique dispose également de deux tests ciblés.

Un défaut **du lecteur de revue**, sans modification de producteur F, a été corrigé : le paquet pending cherchait `expectationClause` au lieu de `expectedClause`. Les 121 empreintes Check ont été recalculées depuis leurs clauses natives conservées. Les phrases, les acquisitions et le paquet de preuve source restent inchangés.

## Artefacts et reprise

- [Reçu natif exact](candidate-f-spor-native-quality-receipt.json).
- [Preuve source native](spor-f-editorial-source-proof.json.gz).
- [363 jugements séparés](spor-f-qualification-review-notes.json).
- [Comparaisons liées aux phrases](spor-f-editorial-comparisons.json).
- [Catalogue F séparé, non activé par son générateur](review-spor-candidate-f.json).
- [Contrôle des couleurs admissibles](spor-f-admission-check.json).
- [Corpus de qualité](candidate-f-spor-explainability-corpus.json.gz) et [jugement des cinq axes](candidate-f-spor-explainability-review.json).

Empreinte des échantillons qualité : `3fe4f96520b7c826a926229c0d09f4a670946b96c9aa58becbf2dabb57bdbd54`. Empreinte du paquet de preuve décompressé : `8150beaab2ab3ed37282118989e2ca20c3741d7d96b82cf9944d7fabb3fcafc5`.

**Point d’arrêt :** aucun producteur F supplémentaire n’a été modifié. Activer ce catalogue seulement avec les autres revues intégrées, reconstruire le registre puis vérifier les couleurs et les ouvertures de preuve dans l’interface livrée. Les réserves ci-dessus restent le prochain chantier source ; le bilan de campagne F et les autres jeux restent sous leurs propres SHA/périmètres.
