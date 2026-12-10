# SPOR G — revue finale des 363 champs

## Résultat et périmètre

Les **121 actions des six niveaux**, soit **363 champs distincts**, ont été relues intégralement avec les phrases orange des mêmes actions. La lecture commence par les actions demandées 23, 31 et 48, puis reprend les niveaux 1 à 6 dans leur ordre natif. Les jugements récupérés sont confirmés : **92 Why, 102 Check et 113 Observed** présentent une amélioration suffisante. Les **56 autres champs** restent refusés. La projection conserve aussi trois Why acceptés localement mais dont la garde recouvre un retest refusé : **304 blancs attendus, 59 orange, aucun absent**.

La source de ces phrases et du reçu reste **`81e97572a31cb2b1592d21ab0f71e86de0d32066`**. Il s’agit d’une relecture et d’une projection du reçu local existant, sans nouveau rejeu et sans campagne G des 109 jeux. F reste l’historique complet ; sa note SPOR **3,8/5** et ses preuves ne sont pas rebaptisées G. Le contrôle réel des couleurs et des liens dans le viewer est consigné par la livraison principale, séparément de cette revue.

Les paragraphes du [rapport récupéré](spor-g-editorial-review.md) consacrés à une future source H décrivent un chantier séparé. Les producteurs H ne sont pas intégrés ni qualifiés par le présent document.

## Note G confirmée : 3,9/5, provisoire

| Axe | Note /5 | Justification après lecture intégrale |
| --- | ---: | --- |
| Clarté | 3,5 | Les motifs courants commencent par la matière disponible ; les mélanges gardent leurs couleurs. Observed23 décrit enfin le changement local et Observed31/48 expliquent la limite du constat. Les préambules de lot et les phrases de comparaison restent parfois répétitifs. |
| Fidélité | 4 | Les choix, vrais concurrents et départages sont conservés. L’absence de correspondance n’est pas transformée en déplacement certain ; les différences de quantité et de couleur sont explicites. Plusieurs retours initiaux omettent encore un changement d’animation ou une région importante. |
| Enchaînement | 3 | Les sorties, les nouveaux mélanges et les contrôles suivants sont suivables dans les niveaux 2 à 4. Les retests et les continuations 96/97/107/109/110 n’expliquent pas encore assez ce que le retour précédent change. |
| Preuves | 4 | Chaque texte dispose de ses faits et de son emplacement dans les journaux natifs. Les coordonnées permettent la vérification ; l’identité visuelle de la pièce suivie aux actions 15/29/63/92 reste insuffisante. Cette sous-revue ne certifie pas la navigation du viewer. |
| Couverture décisive | 5 | Les 41 moments sélectionnés mécaniquement disposent des trois canaux, des faits et des preuves préalables. Ce dénominateur mesure la présence des éléments ; il ne transforme aucun refus de clarté en accord. |

Calcul : `(3,5 + 4 + 3 + 4 + 5) / 5 = 3,9`. Le périmètre évalué est **121/121 actions et 363/363 champs**. Le caractère provisoire porte sur les limites éditoriales et sur la qualification visuelle restante, pas sur un échantillonnage du texte.

## Couleurs, champ par champ

| Canal | Acceptés après relecture | Refusés | Blanc attendu après garde | Orange attendu | Absent |
| --- | ---: | ---: | ---: | ---: | ---: |
| Why | 92 | 29 | 89 | 32 | 0 |
| Check | 102 | 19 | 102 | 19 | 0 |
| Observed | 113 | 8 | 113 | 8 | 0 |
| Total | 307 | 56 | **304** | **59** | **0** |

Les Why23, Why70 et Why83 restent orange pour protéger respectivement les refus de Why24, Why71 et Why84. Les formulations identiques ne justifient pas de nouvelles expériences lorsque le retour préalable et son intérêt ne sont pas expliqués. Chaque Check et chaque Observed garde son jugement indépendant.

## Ouvrir les trois cas demandés

Les numéros d’action ci-dessous sont ceux du parcours continu depuis L1. Ils ne redémarrent pas au changement de niveau.

| Jeu | Niveau | Action globale | Geste dans le niveau | Champ à lire en premier | Couleurs attendues Why / Check / Observed |
| --- | ---: | ---: | ---: | --- | --- |
| SPOR | 2 | 23 | 9 | Observed, puis Why23 et Why24 | orange / orange / blanc |
| SPOR | 3 | 31 | 3 | Observed, puis Why et Check | blanc / blanc / blanc |
| SPOR | 4 | 48 | 3 | Observed, puis Why et Check | blanc / blanc / blanc |

Les textes exacts et leurs trois emplacements de journal sont regroupés dans [les comparaisons prioritaires](spor-g-priority-comparisons.json). Les [363 comparaisons](spor-g-editorial-comparisons.json), [jugements indépendants](spor-g-qualification-review-notes.json), [faits source](spor-g-editorial-source-proof.json.gz), [reçu natif](candidate-g-spor-native-quality-receipt.json) et [archives des journaux](candidate-g-local-native-checkpoint.json) donnent la provenance complète.

## Action 23 — niveau 2

Le compartiment est encore marqué en blanc alors qu’il ne contient aucune matière. Le clic cherche donc à comprendre ce que ce contrôle fait dans cet état. Le retour indique que le compartiment est resté vide, tandis qu’une petite tache noire du contrôle est devenue blanche. Ce fait ne justifie pas à lui seul de répéter le clic ; c’est la question encore ouverte à24.

### Why

**Avant — formulation héritée :**

> SIC tries the marked control in the chamber at row 49, column 39 to see whether it changes the chamber or makes material available farther along.

**Après — phrase composée G :**

> The selected compartment at pixel (39, 49) has a white mark but the selected compartment contains no material pixels. SIC uses the control at pixel (40, 53) to check whether it changes the selected compartment or material appears in a neighboring compartment.

**Décision :** Accord local, mais orange conservé : la même garde recouvre Why24 refusé.

### Check

**Avant — formulation héritée :**

> Compare the material and marking of the chamber at row 49, column 39 before and after this command, and look for a response in the neighboring chambers.

**Après — phrase composée G :**

> Check whether the material of the selected compartment changes or the mark of the selected compartment changes. Check whether the control at pixel (40, 53) changes. Check whether the empty region at pixel (35, 55) changes. Check whether the empty region at pixel (44, 45) changes.

**Décision :** Orange conservé : les régions vides restent surtout désignées par leurs coordonnées.

### Observed

**Avant — formulation héritée :**

> The compartment still holds 0 visible material pixels. The measured amount of each color stayed the same. Transfer to another compartment remains unverified in this return.

**Après — phrase composée G :**

> The selected compartment at pixel (39, 49) stayed empty. Its white mark stayed visible. The black patch of the selected compartment at pixel (40, 53) changed to white over 4 pixels. This return did not confirm a transfer to a different compartment. The level did not advance.

**Décision :** Blanc attendu : le changement de la petite tache est localisé sans inventer de transfert.


## Action 31 — niveau 3

Le geste précédent a laissé de la matière grise près de la sortie. Le compartiment retenu est plus avancé sur l’axe horizontal que le concurrent brun à gauche ; SIC essaie son contrôle pour comparer le contenu local à celui de la sortie. Le résultat distingue le compartiment vidé, la sortie remplie, la correspondance de matière non confirmée et l’absence de progression officielle.

### Why

**Avant — formulation héritée :**

> In the earlier winning animation, the outlet at row 21, column 60 emptied after a click on the separate control at row 24, column 51. SIC tests whether the control for the chamber at row 22, column 55 can send its 2 gray pixels toward the outlet at row 21, column 60. SIC also considered the chamber at row 49, column 8. Both controls have the same priority. SIC uses the one farther along the axis toward the outlet at row 21, column 60 first.

**Après — phrase composée G :**

> The selected compartment at pixel (55, 22) contains gray material. SIC uses the control at pixel (56, 30) to check whether this material moves toward the confirmed outlet at pixel (60, 21). The selected compartment and the other compartment at pixel (8, 49) have the same priority. SIC uses the selected compartment first because it is farther along the horizontal axis toward the outlet at pixel (60, 21).

**Décision :** Blanc attendu : la matière grise et la position plus avancée que le concurrent donnent le motif du choix.

### Check

**Avant — formulation héritée :**

> Compare the contents of the chamber at row 22, column 55 and the outlet at row 21, column 60 before the click and in the settled image.

**Après — phrase composée G :**

> Check whether the material of the selected compartment changes or the mark of the selected compartment changes. Check whether the material of the outlet at pixel (60, 21) changes during the same turn.

**Décision :** Blanc attendu : vérifier séparément matière/marque du compartiment et matière de la sortie.

### Observed

**Avant — formulation héritée :**

> The compartment held 2 visible gray pixels before the command and 0 after it. The outlet at row 21, column 60 held 0 visible green pixels before the command and 30 after it.

**Après — phrase composée G :**

> The selected compartment at pixel (55, 22) became empty. It held 2 gray pixels before the command. Its white mark disappeared. The outlet at pixel (60, 21) filled with 30 green pixels. 2 gray pixels do not match 30 green pixels, so this return did not confirm a transfer to a different compartment. The level did not advance.

**Décision :** Blanc attendu : la différence de matière explique pourquoi le transfert reste non confirmé.


## Action 48 — niveau 4

Le geste précédent a laissé de la matière grise près de la sortie. Le compartiment retenu est plus avancé sur l’axe horizontal que le concurrent brun à gauche ; SIC essaie son contrôle pour comparer le contenu local à celui de la sortie. Le résultat distingue le compartiment vidé, la sortie remplie, la correspondance de matière non confirmée et l’absence de progression officielle.

### Why

**Avant — formulation héritée :**

> In the earlier winning animation, the outlet at row 21, column 60 emptied after a click on the separate control at row 24, column 51. SIC tests whether the control for the chamber at row 22, column 55 can send its 2 gray pixels toward the outlet at row 21, column 60. SIC also considered the chamber at row 49, column 8. Both controls have the same priority. SIC uses the one farther along the axis toward the outlet at row 21, column 60 first.

**Après — phrase composée G :**

> The selected compartment at pixel (55, 22) contains gray material. SIC uses the control at pixel (56, 30) to check whether this material moves toward the confirmed outlet at pixel (60, 21). The selected compartment and the other compartment at pixel (8, 49) have the same priority. SIC uses the selected compartment first because it is farther along the horizontal axis toward the outlet at pixel (60, 21).

**Décision :** Blanc attendu : même texte que31, mais faits et reçu propres au niveau4.

### Check

**Avant — formulation héritée :**

> Compare the contents of the chamber at row 22, column 55 and the outlet at row 21, column 60 before the click and in the settled image.

**Après — phrase composée G :**

> Check whether the material of the selected compartment changes or the mark of the selected compartment changes. Check whether the material of the outlet at pixel (60, 21) changes during the same turn.

**Décision :** Blanc attendu : vérification propre à cette action, indépendante de celle du niveau3.

### Observed

**Avant — formulation héritée :**

> The compartment held 2 visible gray pixels before the command and 0 after it. The outlet at row 21, column 60 held 0 visible green pixels before the command and 30 after it.

**Après — phrase composée G :**

> The selected compartment at pixel (55, 22) became empty. It held 2 gray pixels before the command. Its white mark disappeared. The outlet at pixel (60, 21) filled with 30 green pixels. 2 gray pixels do not match 30 green pixels, so this return did not confirm a transfer to a different compartment. The level did not advance.

**Décision :** Blanc attendu : les deux observations coïncident dans le tour sans prouver une identité de matière.

## Questions qui restent ouvertes

- **16 → 17 :** après disparition de la matière orange et sortie restée vide, pourquoi l’entrée magenta constitue-t-elle la prochaine expérience utile ? Why17 ne reprend pas ce retour.
- **23 → 24, 70 → 71, 83 → 84, 103 → 104 et 116 → 117 :** quelle modification observée rend un second clic informatif ? Les changements de tache sont maintenant décrits dans Observed, mais le Why suivant ne les relie pas au nouvel essai.
- **84 → 85 :** pourquoi écarter la source orange encore remplie et marquée au profit du magenta ?
- **95 → 96, 96 → 97, 106 → 107, 108 → 109 et 109 → 110 :** quel retour confirme une partie du lot, laisse son effet incertain, ou impose un nouveau lot ? Les cinq Why restent orange.
- **15/29/63/92 :** quelle partie visible du symbole en haut à gauche correspond à « the tracked piece » ? Les coordonnées seules et la perte du détail sur les pièces voisines ne suffisent pas.
- **5/8/10/14 :** quel changement bref ou quelle région importante l’Observed composé omet-il encore ? Les anciens retours restent visibles.

## Reproductibilité de l’admission

Le compilateur sauvegardé ne reproduisait pas trois gardes déjà présentes dans le catalogue récupéré. Il exige maintenant explicitement l’absence de `batchContext`, `previousTurn` et `previousExclusion`, conformément aux faits G effectivement relus. Il refuse de compiler leur présence avant une revue distincte liée à la nouvelle source. Cette correction ne modifie ni les producteurs de phrases G, ni les décisions du moteur, ni les 363 jugements. Elle ne transporte pas le producteur H.

Le contrôle [spor-g-final-validation.json](spor-g-final-validation.json) recompile les comparaisons et le catalogue à l’identique, reproduit la projection, conserve chaque refus et teste la fermeture de l’admission si la preuve préalable manque ou si le texte attesté est altéré. Les [tests de frontière G](../../../tests/sic-spor-g-context-admission.test.mjs) et de [provenance candidate](../../../tests/sic-spor-candidate-provenance.test.mjs) passent : quatre tests. La projection est une vérification de l’affichage possible sur le reçu conservé ; elle n’est pas un nouveau rejeu.

**Prochaine action exacte :** activer le catalogue G dans le registre de livraison, recompiler les deux registres, reprojeter les 363 champs avec les autres catalogues actifs, puis ouvrir dans le viewer SPOR L2 action23 et24, L3 action31 et L4 action48. Vérifier les neuf couleurs attendues, le texte affiché et les liens vers les images/retours cités. La reprise du travail sur les continuations exigera une nouvelle source et de nouvelles preuves pour les phrases réellement modifiées.
