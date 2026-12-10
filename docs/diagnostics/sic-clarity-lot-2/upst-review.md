# UPST — revue chronologique du lot 2

## Point de reprise

- Branche : `codex/sic-clarity-lot-2`.
- Base demandée : `966661d1a2537918c5bb9be20f980efafdabd2ef`, main après PR #318.
- **Source effectivement rejouée et notée : `5c4e65977e91c78c68fa8b3ecca7304e4fb63659`.**
- Rejeu natif depuis le niveau 1, un worker : [run 48465920834](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48465920834), job `148877796639`, artifact `16364047274`.
- Résultat vérifié : **6 niveaux, 72 actions**, réparties **19 / 4 / 11 / 7 / 14 / 17**. Parcours identique à F selon le comparateur du runner. Empreinte du parcours : `eb53670dec4cedd4802ed4e627590c9d9c71e197d82179fa03bfc0a6acd5f091`.
- Revue effectuée dans l'ordre : **72/72 actions, 216 champs**, avec comparaison du texte composé au texte hérité de la même action. Les 18 variantes de Why de ce parcours sont incluses.
- Vérification : typecheck et 22 tests ciblés de la série prioritaires réussis, dont les 6 tests UPST de cette source. L'audit compte **0 Why absent, 0 choix invalide, 0 preuve introuvable, future ou étrangère**.
- Deux défauts propres supplémentaires ont été trouvés pendant cette relecture. Les blobs de correction et deux nouveaux tests sont préparés ; ils ne sont pas crédités à la source évaluée.
- **Aucune admission commune n'est modifiée.** Les verdicts ci-dessous proposent des champs blancs ; les champs refusés conservent le texte hérité orange.

Prochaine action exacte : intégrer le module UPST `c1bef4d734b0efe6f5f1935deb70d0b320c5e8a6` et le test `ad2ddf1d88c9140aca06a742d9272e6ce7473499`, rejouer les trois priorités depuis L1 avec un worker, puis contrôler **A28 Check, A38 Why et A39 Why** sur le nouveau SHA. UPST doit conserver 72 actions et les six niveaux. Relire ensuite les trois champs affectés sans réattribuer la présente note à ce nouveau code.

## Reçus et notes relus avant le rejeu

Le reçu et la note F étaient déjà disponibles :

- Source F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`.
- [Reçu natif UPST F](../sic-choice-rationale-109/candidate-f-native-receipts/UPST.json).
- [Revue F, section UPST](../sic-choice-rationale-109/candidate-f-sampled-quality-review.md).
- Les 72 actions du corpus F ont été relues dans leur ordre avant cette modification. **41 Why manquaient**, dans `sic_verify_compartment_growth`.
- La note F **2,0/5**, fondée sur A1 et A72, demeure historique. La nouvelle note examine un périmètre plus large et ne remplace pas cette ancienne appréciation.

Le nouveau producteur `src/sic/choice-compartment-growth-rationale.ts` reçoit la décision déjà retenue. Le raccord `compartmentGrowthChoiceRationale` de `compartment-growth.ts` capture pièces, passages, route, réserve et acquis avant le geste. La sélection, les gardes et le parcours n'ont pas été changés.

## Ce que montre la lecture dans l'ordre

Le premier lien que le novice doit encore reconstruire apparaît à **A8** : les deux entrées sont non testées, mais le Why composé dit seulement que l'ordre classe la première. L'ancien texte indiquait explicitement qu'il s'agit d'un départage à égalité. A8–13, A15, A16 et A18 gardent donc leur Why hérité.

**A15–19** est le premier changement de mécanisme. A15 et A18 ouvrent des marqueurs bruns et changent d'autres zones ; ces retours alimentent l'apprentissage. A19 teste ensuite la rencontre de deux pièces de même forme, après avoir reconnu un passage dont l'effet d'ouverture a déjà été observé. Le nouveau Why distingue cet acquis du résultat encore inconnu de la rencontre. Le résultat composé ne conserve pourtant que le niveau terminé, sans la preuve d'animation.

**Le niveau 2, A20–23**, réutilise le producteur commun `compartmentRecallRationale`. Ses raisons ajoutent une règle numérique, mais restent moins immédiates ou perdent un repère ; aucun Check composé n'est produit. L'accès aux ressources, le tour de croissance puis la connexion ne forment donc pas encore une chaîne composée complète.

**Au niveau 3**, A25 prépare un accès sur deux passages. La porte s'ouvre et le compteur passe de 12 à 11, mais les sept ressources demeurent visibles : l'alimentation reste non confirmée. A28 ouvre un accès à d'autres participants ; A29 ouvre la route aux grandes ressources. À A31 la taille est déjà 9/9, puis 13/9 à A32 : le nouveau texte explique que les passages de la route restent à ouvrir, au lieu d'exiger encore une croissance. Le test de fenêtre exacte A30 reste un essai réfuté ; son Check absent et son résultat générique doivent être traités dans le producteur commun.

**Au niveau 4**, A38/A39 révèlent une imprécision propre : le participant appelé “smaller” est de la même taille que la pièce suivie, 4/4 puis 5/5. A40 explique un choix autrement surprenant : fermer une porte fait passer un tour, tout en préservant l'accès au participant déjà atteignable. La pièce passe ensuite de 9 à 13 pixels. A41 peut ouvrir la dernière barrière.

**Aux niveaux 5 et 6**, A50–54 et A62–70 répondent à la question principale du lot : pourquoi continuer alors que la taille requise est déjà atteinte ? La taille est 21/21, mais la route retenue possède encore des passages fermés. Le prochain geste prépare l'accès vers la référence et garde sa barrière isolée. Le Check compte les passages restants et compare la taille actuelle ; il ne demande plus de croître au-delà de 21.

**A72** doit conserver sa limite de preuve. Le jeu enregistre le sixième niveau terminé. Le recadrage après action montre la disparition de la référence dans la zone observée, mais ne prouve pas le contact exact ni la condition précise de victoire. Le texte hérité le disait ; “SIC completed level 6” ne le remplace pas.

## Verdicts séparés sur cette source

| Champ | Blanc proposé | Orange conservé | Motif principal des refus |
| --- | ---: | ---: | --- |
| Why | 48/72 | 24/72 | Départages implicites, raisons communes abstraites, origine de fenêtre ambiguë, deux “smaller” non stricts |
| Check | 58/72 | 14/72 | 13 attentes absentes ; A28 confond accès et arrivée physique |
| Observed | 14/72 | 58/72 | Perte de porte, réserve, ressources, taille, contact ou limite du constat |

Les quatorze Observed proposés sont **A1–14, alternative 0** : le nouveau texte conserve la cible, le plateau final et les deux commandes inchangés ; il ajoute l'absence de réponse dans l'unique image observée et les entrées restant à tester. Tous les détails utiles du legacy sont retenus.

`resultClauses` fournit des **alternatives** ; Playground en sélectionne une. Les listes du runner ne sont pas un paragraphe affiché concaténé. Les alternatives ont été évaluées individuellement, et aucun doublon technique n'a pénalisé la note. Le JSON conserve un verdict par alternative.

Seules A1–7 et A14 ont trois propositions blanches à cette source. Il s'agit de propositions de revue, pas de huit opérations admises par un registre. L'admission reste à rapprocher avec les cinq lots, les tests communs et les empreintes source.

Le détail complet des textes, faits, preuves, variantes, raisons et verdicts est dans [upst-actions-review.json](upst-actions-review.json). Les 72 lignes natives d'action sont rattachées à l'archive `UPST/native.jsonl.audit.jsonl.gz`, SHA-256 `019281cd0a2c7d6c4c214928845e952cbd61367de19dfb3cef49b66bf9d2cc0c`.

## Exemples avant / après et preuves

### A19 — L1, geste 19 : première rencontre encore inconnue

**Avant, Why** : “The pieces measure 4 and 4 pixels. Test the matching participants through a latch whose opening effect was observed. The outcome of their encounter is unknown.”

**Après, Why** : “The red tracked piece at pixel (46, 7) covers 4 pixels. The purple reference piece at pixel (53, 49) covers 4 pixels. The tracked piece and the reference piece share the same shape. The earlier test showed that the matching passage opens. Open the passage at pixel (53, 32) to test the encounter of 2 pieces. The result of the encounter is unknown.”

Les faits `matchingShape=true`, les deux aires 4, le passage `[52,31]` et `learningEvidence` sont capturés avant le geste. Les observations liées terminent les actions A15 et A18. Why et Check passent en proposition blanche. Observed reste orange : la preuve d'animation montrant les deux pièces dans le même compartiment est perdue dans le seul achèvement officiel.

### A28 — L3, geste 5 : l'accès n'est pas le contact

**Avant, Check** : “Check whether the passage at column 50, row 35 opens and whether the opening makes another group reachable.”

**Candidat 5c refusé** : “Check whether the red tracked piece at pixel (32, 35) reaches the other pieces.”

**Correction préparée** : “Check whether the red tracked piece at pixel (32, 35) can reach the other pieces.”

Le fait `newlyReachable=2` concerne deux participants dans un compartiment devenu accessible. Le retour natif vérifie l'ouverture et le tour dépensé ; il ne constate pas une arrivée physique. Le nouveau test interdit la formulation “reaches” comme résultat attendu déjà déduit d'un simple accès.

### A38/A39 — L4, gestes 4/5 : égalité de taille

**Candidat 5c refusé** : “Open the passage … to reach 1 smaller piece.”

À A38, `tracked.area=4` et `companions[0].area=4` ; à A39 les deux valent 5. Le sélecteur admet `<=`, pas seulement `<`.

**Correction préparée** : “Open the passage … to reach 1 other piece.”

Le qualificatif “smaller” reste utilisé lorsque toutes les aires des compagnons sont strictement inférieures à celle de la pièce suivie. Le test contrefactuel compare 4/4 et 4/1 sans changer la stratégie.

### A40 — L4, geste 6 : fermer pour laisser le temps au mouvement

**Avant, Why** : “Toggling the passage at column 39, row 18 spends one turn and preserves the links already opened along the planned approach.”

**Après, Why** : “The tracked piece can reach 1 other piece. Close the passage at pixel (39, 18) to advance 1 turn. This click preserves the open route between the tracked piece and the reachable pieces.”

`opens=false`, `reachableBefore=1`, `preservesAccess=true` et `preservesApproach=true` relient le geste au plan. La référence reste isolée derrière le passage (50,42). Le Check demande fermeture, croissance au-delà de 9 et réserve 12→11. L'ancien Observed précise que la taille passe à 13 ; le composé “40 pixels changed” perd ce retour utile et reste orange.

### A50 / A62 — taille acquise, accès inachevé

**Avant, A50 Why** : “The tracked piece covers 21 pixels and the reference piece covers 21. The next passage on the approach reaches 2 smaller pieces while keeping the reference isolated.”

**Après, A50 Why** : “The tracked piece matches the size of the reference piece but the planned route has 6 closed passages. The passage at pixel (43, 21) is the next passage on the planned approach. Open the passage at pixel (43, 21) to extend the planned approach toward the reference piece.”

**Avant, Check** : “… whether the tracked piece grows beyond 21 pixels.”

**Après, Check** : “Check whether the planned route has 5 closed passages. Compare the size of the red tracked piece at pixel (32, 35) with 21 pixels.”

A50 a `tracked.area=reference.area=21`, six portes fermées sur la route et la barrière de référence `[14,6]`. À A62 le même raisonnement utilise dix portes fermées et la barrière `[38,52]`. Les couleurs, positions, portes et réserves viennent de ces états précis. Ce sont les faits de la route retenue, pas une optimisation recalculée après le geste.

### A72 — L6, geste 17 : victoire officielle, contact non vérifié

**Avant, Observed** : “The available images leave the predicted contact unverified. … The exact winning condition remains open. The game recorded another completed level.”

**Candidat refusé** : “SIC completed level 6.”

L'image finale et le compteur prouvent des choses différentes. Le texte composé doit conserver cette distinction avant de remplacer l'ancien résultat.

## Intégration commune : cas et tests à rapprocher

| Producteur / canal | Actions UPST | Cas à conserver et test proposé |
| --- | --- | --- |
| `choice-input-rationale.ts`, Why | A8–13,15,16,18 | Deux entrées non testées à égalité : nommer le départage par l'ordre. Changer seulement l'aire du rival doit changer la justification de rang sans attribuer un effet connu au clic. |
| `input-return.ts`, Observed | A15–18 | Conserver le changement local et la région adjacente localisée. Une cible inchangée avec des pixels modifiés ailleurs doit rester distinguée d'une cible modifiée. |
| `choice-recalled-rationales.ts`, Why/Check | A20–24,26,27,42,43,48 | Expliquer l'accès aux ressources ou le tour de croissance avec les pièces et le contrôle identifiés. Fournir un Check distinct. Tester produit concurrent, cas unique, seuil non atteint et égalité. |
| `choice-view-rationales.ts`, Why/Check | A30,37,71 | Distinguer origine de la fenêtre et centre du clic. Demander séparément le progrès du niveau si le match est accepté. |
| Résultat d'essai de fenêtre | A30,37,71 | Distinguer plateau inchangé et absence de progrès officiel ; conserver le refus de l'hypothèse exacte. |
| Résultat physique de compartiment | A25,28,40,50,62 et suite | Alimenter une clause avec ouverture/fermeture, réserve et mesure de ressource/taille/accessibilité. A25 doit laisser l'alimentation non confirmée ; A50/A62 doivent reconnaître l'accès préparé sans exiger une nouvelle croissance. |
| Résultat de complétion | A19,23,34,41,55,72 | Conserver le constat d'animation lorsqu'il existe, son absence lorsqu'il manque, puis le progrès officiel. Retirer la preuve de contact ne doit pas laisser une rencontre affirmée. |

Le raccord commun `projectResolutionReasoning` sait déjà sélectionner des retours structurés pour des critères `compartment.`, mais les choix UPST ici portent `growth_compartment.`. Renommer le préfixe ne suffit pas : les mesures, le schéma du retour et leur vérification doivent être compatibles. La correction commune doit transporter les faits du retour natif et composer leur portée ; elle ne doit pas reconstruire ces faits en analysant les phrases héritées.

## Note du seul périmètre relu

**3,0/5, provisoire**, pour les 72 actions UPST de `5c4e6597`. Les textes hérités ne donnent aucun point à cette note ; les deux correctifs préparés n'en donnent pas non plus.

| Axe | Note /5 | Motif |
| --- | ---: | --- |
| Clarté et vocabulaire | 3,0 | Les 41 nouvelles raisons identifient les objets et le stade du plan. Les raisons recall et les résultats génériques laissent encore des liens à reconstruire. |
| Fidélité | 3,5 | Faits et références chronologiques sont retenus ; taille, accès et test d'encounter sont distingués. A28 Check et A38/A39 Why demandent encore les corrections décrites. |
| Enchaînement | 2,5 | L'approche après taille suffisante et la fermeture qui avance le temps sont expliquées. Les résultats et les interruptions réfutées ne rendent pas toute la chaîne lisible. |
| Utilité des preuves | 2,5 | Les sources sont retrouvables, mais la plupart des Observed n'utilisent pas la preuve physique pour raconter le retour. A72 demeure un cas matériel d'incertitude à conserver. |
| Couverture décisive | 3,6 | 25/35 moments ont un Why, un Check et un Observed composés, des faits source et une preuve préalable liée. Ce n'est pas un taux d'admission. |

Calcul : **(3 + 3,5 + 2,5 + 2,5 + 3,6) / 5 = 3,0** après arrondi.

Le calcul de couverture utilise `selectDecisiveMoments` et `choiceClauseShapeSha256` de la source exacte : 27 moments mécaniques, puis huit moments supplémentaires repérés à la lecture. Les neuf annotations éditoriales sont A15,18,28,39,49,54,61,62,70 ; A28 était déjà sélectionnée mécaniquement. Les 35 moments et leurs motifs sont conservés dans le JSON. Aucun niveau non parcouru ni récupération n'a été exclu : six niveaux sont terminés, aucune récupération n'est enregistrée.

Limite visuelle explicite : les **six paires de recadrages** A19,25,40,50,62,72 ont été inspectées. La totalité des images d'animation des 72 actions n'a pas été visionnée. La revue exhaustive annoncée porte sur les textes, les faits source, les références et le parcours, pas sur chaque image intermédiaire.

## Actions exactes à ouvrir dans Playground

Sélectionner **UPST**, moteur **SIC**, avec la source de la branche revue, et conserver le rejeu depuis **L1**. Les numéros ci-dessous sont ceux de la session complète ; le geste du niveau permet de les retrouver même si l'interface affiche une numérotation locale.

| Action globale | Niveau / geste | Clic affiché, coordonnées à partir de 1 | À ouvrir |
| --- | --- | --- | --- |
| A8 | L1 / 8 | colonne 53, ligne 49 | Why : égalité et ordre du test |
| A19 | L1 / 19 | colonne 53, ligne 32 | Why + Check ; Observed et preuve d'animation |
| A25 | L3 / 2 | colonne 39, ligne 25 | Alimentation attendue mais non confirmée |
| A28 | L3 / 5 | colonne 50, ligne 35 | Check : accès possible versus arrivée physique |
| A38 | L4 / 4 | colonne 39, ligne 18 | Why : participant de même taille |
| A39 | L4 / 5 | colonne 39, ligne 32 | Deuxième cas de taille égale |
| A40 | L4 / 6 | colonne 39, ligne 18 | Fermeture, un tour et accès préservé |
| A50 | L5 / 9 | colonne 43, ligne 21 | Taille21 acquise, six portes encore fermées |
| A62 | L6 / 7 | colonne 43, ligne 28 | Taille21 acquise, dix portes encore fermées |
| A71 | L6 / 16 | colonne 22, ligne 36 | Essai exact réfuté avant la dernière connexion |
| A72 | L6 / 17 | colonne 39, ligne 53 | Contact non vérifié malgré complétion officielle |

Ces ancrages sont des actions effectivement exécutées. Le présent document ne déclare aucune publication du site ni intégration sur main.
