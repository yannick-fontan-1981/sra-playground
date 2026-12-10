# ESCT — revue complète de la candidate F

## Résultat et portée

**Note provisoire : 3,3/5**, sur la lecture des **118 opérations et 354 champs** du rejeu natif local propre de F, SHA `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`. Le rejeu termine **6 niveaux / 6 en 118 actions** depuis L1, avec un seul worker et les budgets exacts du manifeste. Son parcours public complet et ses six préfixes de niveau correspondent à E (`d634ed055be4d381f9fcf57d31f436cc0c84a3a8`). Cette revue locale n'est pas le résultat du run distant F `48395000648` ; les deux origines restent séparées.

| Axe | Note / 5 | Constat déterminant |
| --- | ---: | --- |
| Clarté et vocabulaire | 2,5 | Objets colorés et retours physiques plus faciles à retrouver ; raisons encore répétitives, longues et parfois moins naturelles que l'ancien texte. |
| Fidélité | 3,0 | Les 101 choix de route se recomposent à partir de leurs faits ; quelques phrases déforment encore le délai, l'état préalable d'une marque ou l'incertitude d'un maintien. |
| Enchaînement | 3,0 | Les huit trous de retour pendant les préfixes ont disparu ; dix-sept attentes et deux fins de niveau restent insuffisantes. |
| Utilité des preuves | 4,0 | Chaîne de reçus et observations précise sur les 118 actions, faits physiques explicites sur les 101 choix de route ; les résultats génériques n'exploitent pas encore toute cette preuve. |
| Couverture décisive | 3,9 | **36 / 46** moments mécaniquement repérés possèdent le triplet composé et ses faits/preuves préalables. |

Calcul : `(2,5 + 3 + 3 + 4 + 3,9) / 5 = 3,28`, arrondi à **3,3**. Les **41 variantes de Why** du corpus canonique sont toutes représentées dans la lecture complète. Le compteur du lecteur de preuve peut distinguer davantage de combinaisons Why/Check/Observed ; ce n'est pas le dénominateur du barème.

| Niveau | Actions | Temps actif local | Plafond original |
| --- | ---: | ---: | ---: |
| 1 | 16 | 4 851 ms | 14 000 ms |
| 2 | 17 | 5 478 ms | 12 000 ms |
| 3 | 21 | 8 844 ms | 15 000 ms |
| 4 | 22 | 11 845 ms | 16 000 ms |
| 5 | 17 | 9 307 ms | 14 000 ms |
| 6 | 25 | 15 096 ms | 18 000 ms |

Les limites d'actions et tous les champs des budgets ont été comparés au manifeste. Le rejeu de développement `50fd9c0` qui avait omis la référence supplémentaire reste un document de développement ; sa note, son temps L6 et son plafond incorrect ne sont pas crédités à F.

## Couleurs et admission séparées de la note

| Champ | Textes composés présents | Blanc au SHA rejoué | Orange au SHA rejoué | Absence de texte affichable | Avis d'admission inactif |
| --- | ---: | ---: | ---: | ---: | --- |
| Why | 118 / 118 | 0 | 118 | 0 | 19 acceptés, 99 retenus |
| Check | 101 / 118 | 0 | 118 | 0 | 96 acceptés, 22 retenus, dont 17 compositions absentes |
| Observed | 118 / 118 | 0 | 118 | 0 | 84 acceptés, 34 retenus |

Les **199 avis favorables** sont indépendants et portent sur des formulations exactes. Ils ne sont pas 199 phrases déjà blanches. Le catalogue `review-esct-candidate-f.json` reste **inactif** : l'intégration du registre, ses gardes et la vérification de l'interface sont d'autres étapes. Les 155 autres champs restent retenus. Un test, un AST, une provenance correcte ou la victoire n'a fourni aucun avis éditorial à leur place.

Les gardes retiennent les branches sémantiques et leurs prémisses : intervention ou approche, préfixe actif, retour précédent, cible gardée, présence de marque, rencontre mémorisée, phase d'abri. Aucun identifiant de jeu, numéro d'action, couleur absolue ou coordonnée fixe n'est un prédicat d'admission. Le contrôle anticollision n'a trouvé aucun champ refusé qui devienne blanc par une autre variante de ce catalogue.

## Avant / après : changements utiles

### L3, action 39 — le bon moment pour tester l'ouverture

**Ancien Why :** “The wall at row 2, column 5 blocks the marked piece’s observed heading. The rival markers leave the nearby route clear, so SIC attempts to open the way.”

**Why composé :** “The return of action 38 supported the prediction. The gray wall at row 2, column 5 remains closed. The magenta cursor occupies the square at row 2, column 5, so check whether Space opens the gray wall at row 2, column 5.”

Le texte indique le retour qui autorise la suite, conserve la fermeture observée du mur et distingue l'approche précédente du vrai test Space. Le Check attend l'ouverture et demande d'identifier la prochaine position de la pièce verte. Observed constate l'ouverture et la nouvelle marque vers la case libérée. Les trois champs sont acceptés séparément.

### L5, action 85 — la marque autorise la libération

**Ancien Why :** “The next-position mark now points through the new opening. This is the cue SIC was waiting for before releasing the marked piece.”

**Why composé :** “The small mark of the green marked piece at row 4, column 5 points through the new passage at row 4, column 5. The last mark allows the release of the green marked piece at row 3, column 5.”

L'ouverture a été observée à l'action 83. À l'action 84, le curseur est revenu sur la pièce et le nouveau marqueur pointe maintenant dans cette ouverture. L'action 85 teste l'ouverture de la case qui la retenait ; Observed indique que le passage s'ouvre et que la pièce atteint la marque. L'action 86 peut alors essayer de fermer derrière elle. Cette portion du plan possède une préparation, un signal observé, un test et un retour identifiables.

### L3, action 54 — la fin physique du niveau

**Ancien Observed :** “The animation shows the marked piece leave its last square and appear inside the matching outline. The game recorded another completed level.”

**Observed composé :** “The green marked piece left row 8, column 10. The green marked piece appeared in the green matching outline at row 8, column 11. Level 3 is complete.”

La couleur et les cases permettent de retrouver les deux moments de l'animation. L'arrivée physique et l'enregistrement officiel restent distincts. Les actions 33, 76 et 93 ont été relues et acceptées de la même façon, chacune avec sa propre preuve.

### L6, action 115 — un bon résultat ne sauve pas une attente incorrecte

**Check composé retenu :** “Check whether the passage at row 8, column 9 remains open. Check whether the brown rival does not remain visible. Check whether the green marked piece at row 7, column 8 reaches row 8, column 8.”

Le passage est **fermé avant le geste**. “remains open” saute donc l'ouverture à vérifier. L'ancien Check demandant si la voie se rouvre reste orange.

**Observed composé accepté :** “The magenta cursor at row 8, column 9 stayed in place. The green marked piece reached the marked square at row 8, column 8. The passage at row 8, column 9 opened. The brown rival was not visible at the square at row 8, column 9. The small mark of the green marked piece points to row 8, column 9.”

Le résultat conserve l'ouverture réellement vue, l'absence locale du rival et la nouvelle marque. Son acceptation n'accorde aucun crédit au Check incorrect ni au Why répétitif.

## Questions encore sans réponse satisfaisante

- **L1, actions 1–16 :** quelle attente composée précise remplace chacun des anciens Check ? Le test Space de l'action 6 est compréhensible, mais “62 pixels changed” ne dit pas que le cadre s'est ouvert. L'action 12 fait grammaticalement atteindre la marque à Space plutôt qu'à la pièce.
- **Approches et escortes :** après la première explication du plan, quel fait nouveau chaque pas a-t-il vérifié ? Les longues raisons répètent trop souvent le but, plusieurs coordonnées et la même comparaison.
- **L3, action 40 :** comment exprimer correctement l'avance de cinq tours du rival et le fait que les sept mouvements du curseur laissent le temps de fermer l'entrée ? “before ... over 5 turns” confond ces relations.
- **L5, actions 81–84 :** pourquoi le maintien est-il d'abord indécidable, puis traité comme établi ? La pièce couvre la case d'intervention. La position stationnaire et l'état mémorisé de l'abri ne suffisent pas à expliquer cette transition à un lecteur.
- **L4, action 69 et L6, action 114 :** comment demander de regarder un marqueur absent sans prétendre qu'il était déjà visible ? Les attentes utilisant “remains visible” ou “does not remain visible” restent retenues.
- **L6, actions 112–113 :** quelles menaces ont réellement été départagées et y avait-il une égalité dans cette occurrence ? Une règle générale de départage ne prouve pas que ce critère a décidé ce choix.
- **Actions finales 16 et 118 :** quelle animation explique l'achèvement ? Les textes “SIC completed level 1/6” perdent les détails utiles de l'ancien retour. L'action 118 ajoute une raison de poussée qui n'explique pas le changement de famille ni les étapes restées en attente.

## Pièces de revue et reproductibilité

`esct-f-editorial-source-proof.json.gz` contient les 118 choix, leurs faits et clauses, attentes et résultats exacts, reçus, anciennes phrases, palettes, ancrages bruts et contrôles. Les 101 choix de route se recomposent à l'identique et leurs 101 retours physiques utilisent les bonnes références avant/après. `esct-f-editorial-judgments.json` conserve les 354 décisions séparées ; `esct-f-editorial-comparisons.json` lie chaque comparaison à son texte exact et à ses quatre questions. `candidate-f-esct-native-quality-review.json` fournit les quatre jugements éditoriaux et les 118 identifiants de lecture pour le compilateur du barème.

Les journaux natifs locaux ont été compressés sans perte après extraction, avec contrôle du SHA-256 et de la taille décompressés ; les offsets restent ceux des octets UTF-8 originaux. Les scripts de lecture sont extérieurs au checkout F immuable. Pour une nouvelle extraction, décompresser les deux journaux à leur nom d'origine avant d'appeler le lecteur. La source revue est le SHA figé, pas la tête ultérieure qui intégrera ce document ou activera le catalogue.

**Point d'arrêt :** aucun producteur n'a été modifié après le gel F. Les lacunes ci-dessus sont des travaux à corriger dans une candidate ultérieure, avec une nouvelle preuve et une nouvelle admission des formulations exactes. Les autres jeux gardent leurs notes historiques tant que leur propre texte F n'a pas été relu.
