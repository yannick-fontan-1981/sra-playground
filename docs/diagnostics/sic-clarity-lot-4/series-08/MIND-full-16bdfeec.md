# MIND • Revue intégrale de la série 08

**4,1/5 pour les 93 actions relues dans l’ordre.** La première soumission devient un test compréhensible, les marques attendues sont dénombrées et le cas de la réponse unique ne comporte plus de borne à zéro. À A13 et A37, deux nombres de réponses restent difficiles à raccorder à la prévision précédente.

Source `16bdfeec90922c1fd5196987584369201e865e00` sur `codex/sic-clarity-lot-4`. [Rejeu 48549299005](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48549299005), [artefact 16407337205](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48549299005/artifacts/16407337205). SHA-256 du ZIP vérifié `943fdc7568d406e826366f1510eb41ef75e1aa5ae5f82d3b7caf588acef8fe37`.

[Matrice des 279 décisions](MIND-full-16bdfeec.json.gz) • SHA-256 `f2cf69ce13131530dcf3c193abc7ee4b3a99d6dc08eb5d5d6618fc9c2a1e9adf`. Chaque ligne garde l’hérité, le composé, leurs empreintes, le composé antérieur, les jugements par champ, le lien chronologique, les faits et références antérieurs au choix, le retour et la plage d’octets du journal natif.

## Résultat vérifié et note

Le rejeu propre démarre au niveau 1 et termine les six niveaux en 8, 8, 15, 20, 18 et 24 gestes. Le contrôle de types, les tests ciblés et le rejeu passent. Trace, effets, préfixes et budgets restent identiques à F (`4f9d2632`). Les 93 commandes et les 186 états publics avant/après restent identiques à `78666b51`. Les textes hérités restent identiques. Le composé change sur 26 Why et 18 Check, sans changement de Observed.

La revue antérieure sur 32 actions valait 3,8/5. L’ajout de A9–69 et l’application du [barème](https://github.com/yannick-fontan-1981/sra-playground/blob/16bdfeec90922c1fd5196987584369201e865e00/docs/diagnostics/sic-choice-rationale-109/explainability-rubric.md) aux deux parcours complets donnent les comparaisons ci-dessous. La couverture est mécanique. Les couleurs restent des décisions éditoriales locales, sans activation publique.

| Source et périmètre | Clarté | Fidélité | Enchaînement | Preuves | Couverture | Note | Blanc proposé Why / Check / Observed |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 78666b51 • 93/93 | 3,5 | 4 | 2,5 | 3,5 | 5 (34/34) | 3,7 | 75 / 75 / 0 |
| 16bdfeec • 93/93 | 4 | 4,5 | 3,5 | 3,5 | 5 (36/36) | 4,1 | 91 / 93 / 0 |

La couleur et les deux positions rendent chaque saisie vérifiable. La liste des tuiles déjà placées reste longue, les liens A12→13 et A36→37 sont incomplets et les résultats composés restent génériques. La preuve est souvent plus utile dans le reçu que dans la phrase. Les deux nouveaux moments mécaniques sont A47 et A82.

## Trois champs jugés séparément

| Geste et champ | Hérité | Composé sur le même geste | Décision et preuve |
| --- | --- | --- | --- |
| A4 Why | Every slot is filled. This is the only available command besides choosing a tile, so it can test a submission. | All 3 tiles occupy all 3 slots. The eligible commands are Click and Space. Click selects tiles, so Space can test the submission. | Blanc proposé. Les commandes publiques sont 5, 6 et 7. Le sélecteur retient Click et Space. Undo reste hors de ce choix. Aucun succès antérieur n’est invoqué. |
| A27 Why | Only one answer agrees with the current feedback model. This tile continues entering that answer. | 2 possible rules fit the observed marks. 1 answer fits the observed feedback. The blue tile at pixel (16, 54) should fill the next slot at pixel (4, 46) to match the remaining answer. | Blanc proposé. Les lignes de A21 et A26 sont citées, deux règles permettent la même réponse [9,8,6,14]. La borne antérieure « at most 0 remaining answers » disparaît également sur A28–30, A47–50 et A64–68. |
| A75 Check | The game accepts the submitted sequence or returns positional marks for the next comparison. | Check whether the submission completes the level or the game returns a row of 5 positional marks for the next comparison. | Blanc proposé. Les cinq cases sont remplies avant Space. L’attente laisse les deux issues ouvertes. La ligne réellement rendue ne sert qu’au constat suivant. |
| A75 Observed | The submitted trial appeared in a feedback row with 5 marks. The entry row cleared for the next trial. | 394 pixels changed. | Orange. La ligne à y=12 reprend [8,14,9,6,12], l’entrée à y=46 est vide. Le nombre de pixels perd ces deux faits. |

Sur A4, le composé antérieur disait « Space ranks first among 1 unaddressed command ». Les tests privés couvrent une commande admissible supplémentaire et le retrait de la liste. A75 utilise la soumission réussie en A69 comme témoin de Space. Le témoin cite les états avant et après A69, loin du dernier clic A74.

## Où subsiste le saut logique

À A9, une règle sert à comparer cinq essais parmi 64 réponses. Si l’essai est rejeté, la borne calculée avec cette règle est cinq. A12 renvoie les marques. A13 dit « 10 possible rules fit the observed marks. 16 answers fit the observed feedback. » L’hérité commençait par « 16 answers fit the current feedback. » La nouvelle phrase montre le changement de règles et laisse encore au lecteur le soin de comprendre le total de 16. À A32→36→37, le même problème se reproduit avec une borne de 23 puis 12 règles et 62 réponses. Les deux Why restent orange.

Le [solveur fini](https://github.com/yannick-fontan-1981/sra-playground/blob/16bdfeec90922c1fd5196987584369201e865e00/src/logos-engine/v6-feedback-sequences-finite.ts#L75-L113) suppose une règle avant les marques. Ensuite il retient chaque code une seule fois dès qu’au moins une règle explique les observations. `law_alternatives` et `candidate_count` mesurent donc deux choses différentes. Il faut rendre explicite ce regroupement, sans attribuer un nombre de réponses à chaque règle. Les nombres de règles manquent volontairement dans l’anglais de A47, A64, A82 et A88, où une référence de ligne ancienne n’est plus citée.

## Repères à ouvrir dans Playground

Charger le parcours de ce SHA. La revue visuelle a porté sur les trames publiques avant, au premier retour et après chacune des 93 actions. Les images ont été vérifiées par identité des états publics entre les deux sources. L’interface Playground elle-même reste à contrôler.

| Niveau | Action globale | Action locale | Ce qu’il faut suivre |
| --- | --- | --- | --- |
| 1 | A1–4 puis A5–8 | 1–4 puis 5–8 | Le rouge au contour différent révèle la rangée du bas. Le même point (4, 54) devient vert puis bleu. Space rend trois marques. Le deuxième essai est accepté. |
| 2 | A9→12→13→16 | 1→4→5→8 | Borne 5 sous une règle, marques, 10 règles et 16 réponses, essai accepté. |
| 3 | A21→22 et A26→27–31 | 5→6 et 10→11–15 | 256 réponses puis 10, enfin une seule. Suivre la tuile bleue et la pose des quatre tuiles. |
| 4 | A32→36→37 puis A39→40 | 1→5→6 puis 8→9 | Borne 23 puis 62 réponses. La tuile orange (28, 54) remplit successivement (16, 46) et (22, 46). |
| 4 | A41→42 et A46→47–51 | 10→11 et 15→16–20 | Trois réponses puis une seule. La même couleur orange revient aux première et troisième places. |
| 5 | A52→57→58 puis A63→64–69 | 1→6→7 puis 12→13–18 | 3 125 possibilités, 10 puis une. La soumission acceptée fournit le témoin de A75. |
| 6 | A70→72 puis A75→76 | 1→3 puis 6→7 | 52 essais comparés, borne 155. Le bleu occupe la troisième case. Les marques laissent 104 réponses. |
| 6 | A81→82, A83–86, A87→88 et A93 | 12→13, 14–17, 18→19 et 24 | Retour à 12 réponses, double magenta puis double orange, deux réponses et validation finale [7,8,7,9,12]. |

## Reprise

**Prochaine action privée** — Tester le regroupement des réponses par règle dans `choice-feedback-trial-rationale.ts` avec la grammaire existante. Retirer une référence de ligne, revenir à une règle ou à une réponse unique doit supprimer toute généralisation injustifiée. Rejouer MIND depuis L1 et comparer A5, A13, A22, A37, A42, A58 et A76 au présent reçu.

**Intégration commune** — Conserver les 93 Observed hérités. Pour `COMMON-OBSERVED-MIND`, altérer le préfixe de A72, retirer la palette réutilisable de A70, confondre les deux destinations de A39–40, conserver une case remplie à A75 ou retirer le témoin de soumission à A93 doit empêcher le constat correspondant. Sur les 12 soumissions qui rendent des marques, le contrôle immédiat vaut `null`. La rangée rendue est vérifiée dans les trames et le choix suivant. Les 75 saisies et les six fins officielles valent `true`.
