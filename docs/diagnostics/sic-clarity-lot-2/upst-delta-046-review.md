# UPST — delta éditorial des trois champs, source 046ec049

## Périmètre et résultat

Source native : `046ec049d8e29055889336e6fa86f8b0a376edd1`. Rejeu depuis L1 : run `48470168870`, artefact `16365213889`. Les 6 niveaux / 72 actions conservent exactement la trace F `eb53670dec4cedd4802ed4e627590c9d9c71e197d82179fa03bfc0a6acd5f091`. Zéro raison manquante, choix invalide, preuve non acquise, future ou étrangère.

Cette revue est le complément des 72 actions / 216 champs relus chronologiquement sur `5c4e65977e91c78c68fa8b3ecca7304e4fb63659` dans [upst-review.md](upst-review.md) et [upst-actions-review.json](upst-actions-review.json). Elle porte seulement sur A28 Check, A38 Why et A39 Why. Les 213 autres champs composés, les 72 commandes, les 72 jeux de faits ainsi que les 72 cadres complets avant et après sont identiques. Aucun changement caché n'est transféré par défaut.

Les trois champs corrigés passent en **proposition blanche**. Les Observed de ces trois actions restent **orange** : leurs alternatives génériques ne restituent toujours pas toutes les conséquences utiles de l'hérité. Le registre commun n'est pas modifié. Après report uniquement des verdicts dont les textes et les preuves sont identiques, les propositions totalisent Why 50/72, Check 59/72, Observed 14/72 ; 8 actions ont les trois champs proposés blancs. Cette comptabilité est un report d'identité, pas une seconde revue complète sur 046.

## Comparaison des mêmes actions

### A28 — niveau 3, étape 5, Click (49, 34) : accès ou rencontre

- Hérité Check : “Check whether the passage at column 50, row 35 opens and whether the opening makes another group reachable.”
- Composé 5c : “Check whether the red tracked piece at pixel (32, 35) **reaches** the other pieces.”
- Composé 046 : “Check whether the red tracked piece at pixel (32, 35) **can reach** the other pieces.”

Le nouveau Check conserve l'ouverture du passage à pixel (50, 35), le repère de la pièce rouge et la réserve 9 → 8. `newlyReachable=2`, `reachableBefore=0`, les deux compagnons d'un pixel et l'accès à un compartiment supplémentaire justifient l'accessibilité nouvellement créée. Ils ne garantissent pas un contact physique immédiat. Le verbe modal rétablit exactement la distinction utile de l'hérité. Verdict **blanc proposé** pour Check ; Why inchangé, Observed orange inchangé.

### A38 — niveau 4, étape 4, Click (38, 17) : comparaison de tailles

- Hérité : “The next passage on the approach reaches 1 **smaller** piece while keeping the reference isolated.”
- Composé 5c : “Open the passage at pixel (39, 18) to reach 1 **smaller** piece.”
- Composé 046 : “Open the passage at pixel (39, 18) to reach 1 **other** piece.”

La pièce suivie et son compagnon comptent chacune 4 pixels, vérifiés dans les faits et par comptage de leur couleur dans leurs boîtes sur le cadre acquis avant l'action. `smaller` affirmait une inégalité stricte fausse, y compris dans l'hérité ; la conserver aurait nui à la fidélité. Les trois passages encore fermés, le prochain passage à (39, 18), la référence violette de 13 pixels, sa frontière encore fermée à (50, 42) et les 14 tours restants sont conservés. Verdict **blanc proposé** pour Why ; Check inchangé, Observed orange inchangé.

### A39 — niveau 4, étape 5, Click (38, 31) : même égalité après croissance

- Hérité : “The next passage on the approach reaches 1 **smaller** piece while keeping the reference isolated.”
- Composé 5c : “Open the passage at pixel (39, 32) to reach 1 **smaller** piece.”
- Composé 046 : “Open the passage at pixel (39, 32) to reach 1 **other** piece.”

La pièce suivie et le compagnon font cette fois 5 pixels chacun, de nouveau confirmés directement sur le cadre avant. Les deux passages fermés, le prochain passage à (39, 32), l'isolement de la référence de 13 pixels à (50, 42) et les 13 tours restent dans la phrase. Verdict **blanc proposé** pour Why ; Check inchangé, Observed orange inchangé.

## Preuves conservées

[upst-delta-046-review.json](upst-delta-046-review.json) contient les trois textes complets avant/après et hérités, les anciennes décisions séparées, les faits consommés, les références acquises et leurs empreintes. Le fichier natif `UPST/native.jsonl.audit.jsonl.gz` de l'artefact a pour SHA-256 `f9b20e2f8dab35ab4cb4906cf9e45f2db24394cc9a6b454ebd683a17e821aa51`.

| Action/champ | Référence avant : epoch / revision / frame | SHA-256 des faits |
|---|---|---|
| A28 check | `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:28:frame:235a74c64496857b` | `bfea6b8af43d806a727438b2212689fe558a271eb7f196cd0a39b2fbb712c9b4` |
| A38 why | `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:38:frame:78098997fdb77101` | `33bdf09d20cdd281ef30a912435a8d33792807d5c1e598408940c433ab6bae04` |
| A39 why | `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:39:frame:6c9fcbe29374e866` | `f91a8548cdd87e702c97acfbf3b009df1c1f33172f0dfbd362df0983a12a207f` |

Le delta vérifie les empreintes de tous les cadres et compte les pixels utiles dans les trois cadres avant. Il ne revendique pas une nouvelle inspection visuelle des 72 animations.

## Note et reprise

La note provisoire **3,0/5** demeure rattachée à la revue complète sur **5c4e6597** : clarté 3,0 ; fidélité 3,5 ; continuité 2,5 ; preuves 2,5 ; couverture décisive 3,6. Ce delta de trois champs ne recalcule pas une note globale pour 046. La note historique F, sur son propre échantillon, reste inchangée.

À ouvrir dans Playground, dans une exécution SIC depuis L1 : UPST A28 (L3, étape 5, Click x49 y34) puis A38 et A39 (L4, étapes 4 et 5, Click x38 y17 puis x38 y31). Comparer Check A28 et Why A38–39 avec l'hérité ; les Observed restent orange en attente du rapprochement commun.

Prochaine action exacte : joindre ces trois propositions au rapprochement des cinq lots, puis commencer la lecture des notes et reçus F de M0R0 avant de modifier son producteur. Aucun nouveau rejeu UPST n'est nécessaire pour ce delta déjà natif.
