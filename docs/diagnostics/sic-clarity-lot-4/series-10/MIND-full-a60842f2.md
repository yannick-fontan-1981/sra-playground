# MIND • Pourquoi le nombre de réponses dépasse la prévision

**4,2/5 sur 93 actions et 279 champs.** Sept Why précisent comment SIC compte les réponses après les marques. À A13, la borne de cinq concernait une seule règle. Dix règles restent possibles après la soumission. SIC réunit les réponses acceptées par ces règles et compte 16 codes distincts. Les Why A13 et A37 lèvent ainsi la dernière réserve privée de la [série 08](../series-08/MIND-full-16bdfeec.md).

Source `a60842f246499e4317f9eb2f0bb7b9fe8f66c748`, branche `codex/sic-clarity-lot-4`. [Rejeu depuis L1](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48552165913) • [artefact 16408907021](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48552165913/artifacts/16408907021) • ZIP vérifié `b2b8bd67b87de65dae35c65dcc87a121f55888886db3636fc427d432fd356090`.

[Matrice complète des trois champs](MIND-full-a60842f2.json.gz) • SHA-256 `5fa04c0b9229cf7a24f11963b32f28cd61699bf81957ed3328c50ee69b79ec32`. Chaque ligne conserve les textes anglais hérités et composés de la même action, ceux du candidat précédent, les empreintes, les décisions indépendantes, les faits de choix, les références, la plage du journal natif et le retour public.

## Du premier essai au nouveau calcul

À **A9**, le modèle utilise une règle pour prévoir les marques. Sur les cinq essais comparés, l’essai retenu borne à cinq les réponses restantes en cas de rejet. **A12** rend une ligne de trois marques et la zone de saisie se vide. **A13** commence le nouvel essai avec la tuile verte en (10, 54), à placer en (4, 46).

| Champ à A13 | Texte anglais |
| --- | --- |
| Why hérité, début | 16 answers fit the current feedback. |
| Why composé à 16bdfeec, début | 10 possible rules fit the observed marks. 16 answers fit the observed feedback. |
| Why composé à a60842f2, début | 10 possible rules fit the observed marks. The model combines the possible answers from each rule, so 16 distinct answers remain. |
| Check hérité | The tile appears in slot 1, with previously entered tiles preserved. |
| Check composé | Check whether the green tile appears in the next slot at pixel (4, 46). |
| Observed hérité | The tile appeared in slot 1, with earlier entries preserved. |
| Observed composé | 100 pixels changed. The return supported the prediction after Click. |

Why et Check sont candidats au blanc. Observed reste orange. Les pixels masquent l’entrée de la tuile verte dans sa case. La borne suivante de quatre concerne le rejet éventuel de l’essai complet. Le moteur n’a pas encore observé ce rejet au moment de A13.

À **A32**, une seule règle donne une borne de 23 pour le premier essai du niveau 4. Après les quatre marques de **A36**, **A37** explique « 12 possible rules fit the observed marks. The model combines the possible answers from each rule, so 62 distinct answers remain. » Le vert en (10, 54) remplit la première case. Ensuite le magenta et deux clics au même point orange (28, 54) complètent l’essai. La troisième et la quatrième case sont distinctes, en (16, 46) et (22, 46).

## Pourquoi cette phrase est étayée

Le [calcul fini](https://github.com/yannick-fontan-1981/sra-playground/blob/a60842f246499e4317f9eb2f0bb7b9fe8f66c748/src/logos-engine/v6-feedback-sequences-finite.ts#L75-L113) pose une convention avant la première marque. Ensuite il teste les rôles des marques et les deux ordres d’attribution des occurrences répétées. À chaque code possible, il conserve les règles qui expliquent toutes les lignes et ajoute le code une seule fois si au moins une règle convient. Les faits préalables `feedbackRuleCount`, `candidates` et `feedbackRows` lient la phrase au calcul et aux lignes citées.

La revue a recompté séparément les douze décisions prises en début d’essai après réception de marques. L’énumération utilise la palette publique initiale du niveau, les positions révélées et les lignes déjà visibles. Le contrôle indépendant donne **32 couples → 16 codes distincts à A13** et **124 couples → 62 codes distincts à A37**. Un même code peut convenir à plusieurs règles. Le moteur utilise directement les effectifs de règles et de codes distincts.

| Action | Règles compatibles | Couples règle et code | Codes distincts | Repère |
| --- | ---: | ---: | ---: | --- |
| A5 | 4 | 4 | 2 | Premier retour de trois marques |
| A13 | 10 | 32 | 16 | Chaque règle admet de 1 à 5 réponses |
| A22 | 8 | 40 | 10 | Quatre marques pour la première fois |
| A37 | 12 | 124 | 62 | Chaque règle admet 1, 9 ou 21 réponses |
| A42 | 2 | 6 | 3 | Deux lignes de marques citées |
| A58 | 4 | 20 | 10 | Première soumission à cinq places |
| A76 | 4 | 208 | 104 | La cinquième case orange est révélée |

A27 garde la saisie simple de l’unique réponse, même avec deux règles compatibles. À A47, A64, A82 et A88, la liste des témoins cités ne contient plus toutes les lignes antérieures. Aucun nombre de règles n’y est ajouté. Les contre-épreuves locales retirent une référence, reviennent à une seule règle ou à une seule réponse et vérifient la disparition du regroupement.

## Résultat du rejeu et note

Le contrôle de types, les 68 tests ciblés et le rejeu natif passent. Les six niveaux se terminent aux actions 8, 16, 31, 51, 69 et 93. Trace, effets, préfixes et budgets sont inchangés face à F. Les commandes, faits, références du choix, 186 états publics et retours correspondent au reçu de `16bdfeec`. Les 279 textes hérités sont identiques. Le composé change sur les sept Why du tableau. Les 93 Check et les 93 Observed sont identiques à la série 08.

La vérification visuelle des trames avant, au premier retour et après chaque geste est conservée par identité des observations publiques. Les 75 tuiles sélectionnées et 124 mentions de tuiles déjà placées concordent avec la palette. Le vert `#4FCC30`, le magenta `#E53AA3` et le rose `#FF7BCC` sont distincts. Le contrôle de l’interface Playground et l’activation des couleurs restent séparés.

| Source sur 93/93 | Clarté | Fidélité | Enchaînement | Preuves | Couverture | Note | Blanc proposé Why / Check / Observed |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 16bdfeec | 4 | 4,5 | 3,5 | 3,5 | 5 (36/36) | 4,1 | 91 / 93 / 0 |
| a60842f2 | 4 | 4,5 | 4 | 3,5 | 5 (36/36) | 4,2 | 93 / 93 / 0 |

Le [barème](https://github.com/yannick-fontan-1981/sra-playground/blob/a60842f246499e4317f9eb2f0bb7b9fe8f66c748/docs/diagnostics/sic-choice-rationale-109/explainability-rubric.md) accorde ici le gain à l’enchaînement. Les préfixes restent parfois longs et les résultats communs trop génériques. La couverture décisive reste un contrôle mécanique. Aucune publication n’est induite par ces jugements.

## Parcours à ouvrir dans Playground

| Niveau | Global | Local | Point de lecture |
| --- | --- | --- | --- |
| 1 | A1–5 | 1–5 | Ligne active, trois clics au même point, premier test de Space et deux réponses |
| 2 | A9→12→13→16 | 1→4→5→8 | Borne 5, marques, 16 réponses sous dix règles, validation |
| 3 | A21→22 et A26→27 | 5→6 et 10→11 | Dix réponses, puis une seule malgré deux règles |
| 4 | A32→36→37, A39→40 puis A41→42 | 1→5→6, 8→9 puis 10→11 | Borne 23, 62 réponses, double orange puis trois codes |
| 5 | A57→58, A63→64 et A69 | 6→7, 12→13 et 18 | Première rangée de cinq marques, réponse unique, bon témoin pour Space |
| 6 | A70→72, A75→76 puis A81→82 | 1→3, 6→7 puis 12→13 | Préfixe préservé, cinq marques, 104 puis 12 possibilités |
| 6 | A83–86, A87→88 puis A93 | 14–17, 18→19 puis 24 | Double magenta, double orange, deux réponses, code final accepté [7,8,7,9,12] |

## Reprise

Prochaine action commune — Réunir `COMMON-OBSERVED-MIND` avec les autres lots. Vérifier la case d’arrivée en A39–40, le maintien de la couleur dans la palette en A70, l’intégrité du préfixe en A72, les cinq marques et les cases vidées en A75, puis la séquence réellement envoyée à A93. Retirer le témoin ou altérer chacune de ces conditions doit bloquer l’affirmation correspondante. Les 12 soumissions avec marques ont un contrôle immédiat `null`, complété par la mesure de la rangée et le choix suivant. Garder les 93 Observed hérités en orange en attendant ce travail commun.
