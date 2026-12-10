# CD82 — producteur propre et préparation de la revue native

## Reçus et notes relus avant relance

Le reçu F `candidate-f-native-receipts/CD82.json` est de source **`4f9d2632957dfafcb9752a870435ca91d6ac4bc4`**. Il parcourt L1–L6, **111 actions**, soit **9, 12, 22, 27, 19, 22**, avec la trace publique `c57275d5e07b7b408beed7eef9ad330ad6d1081e23dddb6022394c9c1d534380` et l’empreinte `eventTrace` `5a27a69097809fc1d40cedfc19ba787d8879dec94b481f8b56a1aec490ee13cd`. Il ne manque aucun Why au sens mécanique ; les 111 choix restent non admis.

La note F **1,8/5 provisoire** porte seulement sur **A1, A88, A90, A111**. Ses cinq axes sont **2 / 3 / 1,5 / 2,5 / 0**, et aucun des 16 moments décisifs inventoriés n’avait ses trois textes composés. Les quatre comparaisons et les questions de la revue existante ont été relues : outil où, marque pour quoi, orientation sans peinture puis empreinte, et retour permettant de réduire les hypothèses. **Aucun nouveau score n’est attribué avant le nouveau reçu et sa lecture.**

## Problème propre au producteur

À **L5 A88**, l’hérité expliquait que la prochaine marque orange demandait l’outil en bas à droite et que Right l’y plaçait. Le candidat exposait un rang numérique et l’accord des modèles ; le coin nécessaire avait disparu. Son Check était absent, alors que l’hérité demandait d’atteindre cette position sans peindre.

Le choix natif avait déjà l’état courant, l’état attendu, la position voulue par la prochaine empreinte, sa couleur, les commandes classées et leurs états prédits. La correction capture ces valeurs avant la commande et compose la relation **position requise → geste préparatoire → prochaine marque**, avec un Check du mouvement qui maintient la surface inchangée.

La position utilise `SURFACE_RAYS`, déjà employé par l’observateur et le modèle d’orientation. `Term.relativeTo` rend les composantes unitaires seulement comme « below and to the right of », sans nombre de cellules. Il s’agit d’un secteur relatif à la surface, pas d’une fausse position en pixels. La surface et la référence sont en revanche localisées à partir de leurs boîtes réellement mesurées. **Aucune modification de grammaire n’a été nécessaire.**

## Changements limités à la famille

- `choice-surface-copy-rationale.ts` contient le seul producteur extrait. `choice-visual-rationales.ts` réexporte la même fonction ; ses autres familles restent intactes.
- `surface-copy.ts` transmet les deux états, les retours alternatifs du contrôle choisi, la référence, la surface, les boîtes de couleur/accessoire et la commande concurrente, à ses deux points de capture (première commande et suite déjà planifiée).
- Le choix de couleur explique le pigment requis avant la prochaine marque et vérifie la couleur de l’outil avec surface inchangée.
- Le mouvement distingue la position suivante de la position finale requise quand il reste une étape préparatoire.
- Un contrôle qui peint est expliqué comme l’application de la marque, avec le nombre de pixels attendus et l’écart restant à la référence ; il n’est plus décrit comme un mouvement préparatoire.
- Le petit accessoire reste un **test** tant que son effet n’a pas été confirmé. Le compte projeté peut augmenter ou rester égal ; il ne devient pas arbitrairement une réduction.
- Un contrôle encore ambigu énonce les alternatives effectivement prédites : position relative, pixels peints, changement de pigment ou absence de changement. Les commandes comparées sont nommées ; les rangs flottants ne remplacent plus leurs relations.

Les commandes, les hypothèses, le classement, le chemin, les critères natifs et les textes hérités ne sont pas modifiés. Les nouveaux champs restent candidats jusqu’à la comparaison éditoriale indépendante avec ces textes hérités.

## Vérification locale et limite

**28/28 tests ciblés** passent : le nouveau `sic-choice-surface-copy-rationale.test.ts` et le fichier existant `sic-choice-visual-rationales.test.ts`, dont seuls les deux tests surface sont ajustés. Ils couvrent les huit directions, une position intermédiaire, quatre alternatives d’un premier contrôle, la couleur seule, l’accessoire non confirmé, un geste qui peint, l’augmentation temporaire des écarts et l’impossibilité d’utiliser une preuve future. La recompilation depuis les faits conservés restitue exactement le certificat. Ces cas synthétiques ne sont pas des reçus CD82 et ne donnent aucune admission.

Le typecheck global et le rejeu de la petite série sont coordonnés sur le SHA gelé par le lot. Le premier passage local a révélé deux erreurs de typage propres à cette extraction (nom `part` absent du lexique, boîte d’accessoire trop largement typée) ; elles sont corrigées avec les termes existants et la boîte sélectionnée, sans nouvelle grammaire. Les journaux de validation appartiennent aux artefacts du nouveau run.

## Dossier d’intégration commune : Observed

`surface-copy.ts::record()` sait déjà comparer l’état de l’outil et le dessin, et rapporte les modèles conservés. Son texte utile est fourni par `reviewEvidence`, alors que le résultat composé reste un compteur générique ou une fin officielle. Le lot ne modifie pas le projecteur commun de résultat.

| Action F | Perte du composé | Faits/retour à conserver dans le producteur commun |
| --- | --- | --- |
| L1 A1 | “1 pixel changed” masque que l’outil et la surface sont inchangés. | `current`, `next`, référence et scène ; réduction **480 → 192** des modèles compatibles avec le retour. Le pixel du compteur n’est pas une peinture sur le dessin. |
| L5 A88 | “229 pixels changed” ne dit pas que la préparation a réussi sans peindre. | Position suivante de l’outil en bas à droite, `current[2] === next[2]` en contenu, et retour de commande confirmé. |
| L6 A90 | “107 pixels changed” confond changement de pigment et modification du travail. | Pigment de l’outil devenu vert, surface inchangée ; la marque préparée n’est pas encore appliquée. |
| L6 A111 | “SIC completed level 6” perd la copie exacte observée. | `resolutionCompletion` cherche l’image où la référence reste identique et où les **100 pixels** du travail lui correspondent, avant le changement de niveau. |

**Tests communs proposés :** garder séparément couleur, position et pixels peints ; conserver les mêmes deux matrices de travail pendant un déplacement de l’outil ; garder le nombre de modèles compatibles après un retour ambigu sans le présenter comme une cause gagnante ; choisir l’image de copie complète avant la transition officielle plutôt que le nouveau plateau. La présence d’une victoire ne doit pas supprimer l’observation physique qui la rend compréhensible.

## Reprise exacte

Base de travail : `0ebd49b4aefc387a5780fe588c8c496f89b006fc` plus les fichiers de cette extraction, en attente du gel de la petite série. **Prochaine action : rejouer CD82 depuis L1 sur ce nouveau SHA, comparer les 111 commandes et les six préfixes au reçu F, puis lire les 111 actions dans l’ordre en jugeant Why, Check et Observed séparément.** Commencer le contrôle attentif par A1–A9, A14–A16, A42–A43, A77–A78, A87–A90, A106–A111. Les numéros sont cumulés depuis L1. La note et les admissions changeront seulement sur les textes réellement relus de ce nouveau reçu.
