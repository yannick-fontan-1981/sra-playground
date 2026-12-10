# CRAF — série 2, revue des preuves F

## Périmètre, source et résultat

Source native **F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`**, run `48395000648`.
Revue chronologique des **niveaux 1, 2 et 3 complets (A1–36)**, puis du **niveau 6 complet (A80–106)** : **63 actions, 189 champs**. Les niveaux 4 et 5 ne sont pas déclarés relus.

F a atteint 6/6 niveaux en 106 actions, sans récupération. Trace `35ede3d950cc656d021d22f93eee9d75aafd29b6cbff327f1c993883bea7da58`. Aucun nouveau rejeu CRAF n’a été lancé et aucun producteur partagé n’a été modifié.

Les **189 champs restent orange**. Les raisons relues comportent une contradiction de couleur au premier niveau, une perte de repères ou un lien de recette insuffisamment expliqué ; aucun Check composé n’existe ; tous les Observed perdent leur constat matériel.

La source native de 12 cas a été extraite en contrôlant exactement offset, taille et SHA-256. Les images avant/après A2, A7 et A106 ont été vues. Archive F lot21 : `744e991e40ce0437cd5795a86b8b05b7e6d5575e3f71bc21e74949da4002a666`, 66 976 044 octets, artefact `16332986790`.
Les textes et décisions par champ sont dans `CRAF-review.json.gz`, les faits de contre-épreuve dans `CRAF-common-cases.json.gz`.

## Défaut de fidélité : couleur du point cliqué prise pour celle du symbole sélectionné

Les faits avant action doivent distinguer le symbole tenu, le centre du slot vide et le centre creux de la demande. Le producteur actuel les confond lorsqu’il suit le guide :

`value: transfer?.step.value ?? rows[y]?.[x]`

Le producteur commun `symbolChoiceRationale` réutilise ensuite ce `value` dans « selected … symbol ». Le code source et le reçu concordent ; cette concordance ne rend pas l’énoncé vrai.

| Chaîne | Élément réellement sélectionné | Valeur au point cliqué avant le geste | Composé erroné | Retour mesuré |
| --- | --- | --- | --- | --- |
| L1 A1→A2 | jaune, 11 | fond du slot, noir 5 | « The selected black symbol… » | Le slot (col.47, ligne15) devient jaune. |
| L1 A3→A4 | bleu, 9 | fond du slot, noir 5 | « The selected black symbol… » | Le slot (col.55, ligne15) devient bleu. |
| L1 A6→A7 | vert, 14 | centre creux gris foncé, 4 | « The selected dark gray symbol… » | La demande (col.51, ligne45) devient verte. |
| L1 A8→A9 | cyan, 10 | centre creux gris foncé, 4 | « The selected dark gray symbol… » | Soumission acceptée puis fin officielle ; ne pas inventer la frame de remplissage. |

A2, Why hérité :
> The indicated position needs an input for the operation. A symbol is already selected, so SIC can test placing it there.

A2, Why composé :
> The selected black symbol matches the next input of the recipe and the slot of the operand at pixel (47, 15) stays empty.

A2, Observed hérité :
> The input slot at row 15, column 47 now shows yellow. The selection outline disappeared.

A2, Observed composé :
> 63 pixels changed. The return supported the prediction after Click.

L’image A2 montre bien le symbole jaune encadré dans le stock avant le geste et son arrivée dans le slot gauche. Le grand cadre du guide passe ensuite au symbole bleu ; il ne doit pas être confondu avec le petit contour de sélection. Le natif distingue ces cadres par leurs marges (`maximum_equal_padding`).

A7, Why hérité :
> The selected symbol matches the hollow request shown by the guide, giving SIC a direct delivery to test.

A7, Why composé :
> The selected dark gray symbol matches the open request at pixel (51, 45) so the selected dark gray symbol can satisfy the request without the other operation.

L’image A7 montre le symbole vert sélectionné et la demande creuse verte avant le clic. Le nouveau texte perd « hollow » et attribue au symbole la couleur du trou, pas celle de son contour.

**Correction proposée pour l’intégration commune, non exécutée :** retenir séparément `selectedValue`, `selectedBox`, `targetValueBefore`, `targetRole`, `guideBox` et la preuve de sélection. Extraire la valeur sélectionnée du contour serré réellement mesuré. Si cette sélection n’est pas unique ou liée au bon retour, fermer le candidat plutôt que lire le fond du slot. Faire varier palette, emplacement et couleur de fond dans les tests ; ne pas coder les valeurs de CRAF en production.

## Lien entre les recettes : A91→A94→A99→A104

Le niveau 6 se lit intégralement A80–106. A80–A81 livrent le cyan déjà disponible. A82–A84 utilisent une recette à un seul input pour obtenir du bleu, livré par A85–A86. La préparation du magenta passe ensuite par plusieurs productions intermédiaires.

Les propositions natives vérifiées contiennent :

| Action | `step.job.recipe.left_values` | `right_values` | Rôle de la sortie |
| --- | --- | --- | --- |
| A91 | jaune 11 + bleu 9 | vert 14 | Intermédiaire, pas une demande ouverte. |
| A94 | rose 7 | bleu 9 + bleu 9 | Deux exemplaires produits ; le certificat courant ne conserve que `value=9`. |
| A99 | jaune 11 + bleu 9 | vert 14 | Deuxième production de vert avant la recette finale. |
| A104 | vert 14 + vert 14 | magenta 6 | Sortie destinée à la demande ouverte. |
| A105→A106 | sélection puis livraison du magenta | demande au pixel (48,45) | Dernière livraison. |

À A91, A94 et A99, le même Why générique apparaît :
> The loaded inputs match the visible recipe and the later recipe needs the intermediate symbol.

A104 :
> The loaded inputs match the visible recipe.

Le lecteur doit deviner **quel symbole est produit, combien d’exemplaires, quelle recette l’emploie et pourquoi SIC ne le livre pas immédiatement**. L’ancien texte conserve le caractère expérimental de l’opération et ses deux côtés ; la nouvelle phrase le perd. Les deux textes sont encore insuffisants pour expliquer le plan de fabrication.

La recherche `plan` compare des chemins complets de stock et de demandes afin de ne pas consommer un ingrédient nécessaire par une livraison prématurée. Elle ne renvoie aujourd’hui que le premier job. `nextSymbolStep` garde la recette choisie et son input suivant ; `intermediate` vient de l’absence de demande correspondant à une sortie. La narration ne doit pas nommer une future recette précise si ce lien n’est pas conservé comme fait du chemin retenu. Pour le futur correctif, transmettre le témoin du besoin en aval au lieu de le reconstruire à partir des actions qui réussiront ensuite.

## Validation indépendante des trois champs

- **Why** : quatre contradictions matérielles au L1 (A2/A4/A7/A9). Les sélections guidées perdent le repère « solid ». Les sélections transférées ne disent plus explicitement que le symbole est actuellement disponible. Les chargements disent « stays empty » au lieu de dater l’état vide avant le geste. Les transformations ne disent ni le test de sortie, ni les couleurs/quantités, ni les liens précis du plan. Les livraisons transférées ajoutent des coordonnées utiles mais « the other operation » introduit une opération non identifiée ; aucun nouveau blanc.
- **Check** : absent dans les 63 cas relus et, par décompte mécanique, dans les 106 actions F. Conserver séparément les attentes de contour de sélection, de slot rempli/contour disparu, d’inputs vidés et de stock produit, puis de demande remplie.
- **Observed** : les comptes de pixels perdent les contours, les couleurs de slot/demande et les quantités du stock. Les quatre fins relues (A9/A20/A36/A106) perdent la preuve détaillée de livraison. A9 possède seulement le plateau de soumission et l’acceptation, tandis que les fins transférées peuvent disposer d’une frame montrant la demande remplie ; ces preuves doivent rester distinctes.

## Tests communs proposés

1. Reprendre les cadres publics exacts de A2/A4/A7/A9 : une couleur de fond différente de la couleur sélectionnée ne doit jamais colorer le terme « selected symbol ». Ajouter déplacement, palette permutée, sélection absente et deux contours concurrents.
2. À A15/A17/A83, composer l’état **avant** « slot is empty », puis une attente de remplissage. Un Observed ne peut venir que du retour ; « stays empty » ne doit pas promettre que le slot reste vide après chargement.
3. Garder le tableau complet des inputs et sorties d’A94 : une entrée rose et **deux** sorties bleues. Le test doit refuser une narration qui omet la multiplicité effectivement comparée par `verifySymbolStep`.
4. Comparer A91 et A104 : distinguer un output destiné à une autre recette et un output destiné à la demande. Garder le besoin en aval du chemin choisi, son ancrage et l’identité de la demande ; ne pas déduire ce besoin d’un résultat futur.
5. Quatre tests Check/Observed indépendants, un par instruction, avec retour contradictoire. Une sélection sans transfert, un slot de mauvaise couleur, un stock ne contenant qu’une sortie attendue sur deux, ou une demande inchangée ne doivent pas être dits confirmés.
6. A9 versus A106 : succès officiel sans frame de remplissage versus frame qui montre le remplissage et la disparition du contour. Conserver les détails réellement vus, sans généraliser la preuve forte à la soumission faible.

## Identité des producteurs et note bornée

Blobs comparés, identiques entre F et la branche du lot 4 au moment de la revue :
- `symbol-contribution.ts` : `4a52d42e9221da16315af20eafe163a8cdd5e804`.
- `choice-family-rationales.ts` : `06bfa5dfd8f184eac8de54c06a128578c193c669`.
- `observed-symbol-transactions.ts` : `65c3f86ccb1b1128f550e320f9ccf9e49d8cae81`.

**1,5/5 pour ces 63 actions F** : clarté 2,5 ; fidélité 1,5 ; enchaînement 1,5 ; utilité des preuves 2 ; couverture décisive 0 (aucun Check candidat, 0/17 moments du corpus historique). La note F historique 2,0/5 sur A1/A7/A106 reste distincte. La baisse reflète la lecture des chargements et chaînes complètes, dont les erreurs de couleur étaient absentes de l’ancienne appréciation.

Cette identité de sources ne transforme pas F en un rejeu sur la branche actuelle. Aucun test de correction ni aucune admission n’est revendiqué.

## Reprise et actions exactes à ouvrir

Dans les preuves F de Playground, ouvrir **CRAF L1 A1–9**, puis **L2 A10–20**, **L3 A21–36**, **L6 A80–106**. Points décisifs : L1 A1→A2, A3→A4, A6→A7, A8→A9 ; L3 A27→A28→A29 ; L6 A91 (action locale12), A94 (15), A99 (20), A104 (25), A105–106 (26–27).

Prochaine action : rapprocher ces cas des propriétaires des producteurs communs ; corriger les faits de sélection et la conservation du chemin de recettes, puis exécuter les contre-épreuves et seulement ensuite CRAF depuis L1. Suite confiée à cet agent : **SERI, SKBN, SS02** (série6), sans nouveau rejeu en l’absence de modification.
