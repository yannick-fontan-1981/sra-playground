# GLOB — reprise vérifiée au SHA 7f8293b2

Source **7f8293b2ffd15077414e98a827f1f7c50bc97ba4**, run **48476838310** : six niveaux, 79 actions, parcours F exact, 35/35 tests et typage complet. [Revue source liée](glob-7f8293b2-review.md) et [ledger des 237 champs](glob-7f8293b2-field-review.json).

Les six Check et six retours proposés de placement passent après séparation des formes d'instructions et des autres nœuds. Les 79 rasters, faits et preuves sont identiques au reçu b60 ; seuls ces 12 textes changent. Candidats acceptables : Why57/79, Check68/79, Observed actuel53/79 ; 12/12 retours propres proposés, sans crédit au renderer. Note actuelle3,2/5 sur les79 actions seulement. Aucune admission automatique.

**Prochaine action exacte :** conserver cette revue sur la branche ; lors du rapprochement commun, intégrer les retours typés avec leurs références puis traiter les cas communs consignés ci-dessous, en gardant A74/A75 comme Why absents. Aucun nouveau rejeu propre GLOB n'est nécessaire pour ce delta déjà vérifié. Ouvrir les six placements A1/3/5/7/9/11, puis leur action Space suivante pour lire la continuité.

Les notes précédentes ci-dessous restent l'historique de préparation et de revue ; leur ancien statut « à rejouer » est remplacé par le résultat ci-dessus.

---

# GLOB — lot 5 producer review

## Historical evidence read before replay

Base: main `966661d1a2537918c5bb9be20f980efafdabd2ef`, PR318. F source: `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run48395000648.
F receipt: 6 levels, 79 actions, 2 missing structured Why. F sample review: actions1,12,79. No historical score is changed by this patch.

A1 dynamic Observed is “312 pixels changed. The return supported the prediction after Click.” The inherited account identifies the placed piece and unchanged instructions. A12's completion-only result loses the final highlighted instruction and destination. A79's result loses two movements and the inherited uncertainty about the winning cause; this last action belongs to a common composition producer and remains an integration request.

Exact A1 reference: `candidate-f-sampled-quality-corpus.json.gz`, sample `GLOB:L1:action:1`, artifact `choice-rationale-lot-04-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, archive SHA256 `9e12e308c2f9d53567b91f4c26524c335fb6cbaf694f0e0469429b6b40d4377c`, detail member `candidate.jsonl.audit.jsonl`, offset318517911, bytes92357, SHA256 `189a9c02da40c4f9f89ff26d1131b4f7d3dd3f6b7a30baa9581f05dd81bbf011`.

## Changes and limits

Only `program-origin.ts` and its new family explanation module change. The original planner, graph priorities, commands, guards and learning updates remain intact. The producer captures node and instruction locations and the actual available launch control at selection. Why keeps hypotheses conditional; Check separately tests placement with preserved instructions/other nodes or a run with highlighted-instruction/position comparison.

Typed Observed records the placed piece, unchanged context, matching instruction/position measurements, old-board destination witness, and settled final position. It distinguishes official completion from observed arrival. Every accepted animation raster must preserve the old layout and instruction word; malformed rasters and non-winning board transitions yield unconfirmed outcomes.

Static peer review caught and corrected: distinct visited nodes vs move counts; modeled vs already executed origins; missing first highlight vs later destination witness; omission of settled position; invalid/malformed return trace; and reading new-board or undersized rasters.

The new result composer is intentionally separate from the common renderer. Its sentences are candidates until independently read on the replay. No global grammar, renderer, admission registry or historical rating is changed.

## Shared integration request

In `resolution-reasoning.ts`, after an `origin.*` choice, read `receipt.nativeCheck.observationFacts` with `readProgramOriginReturn`, bound to the captured beforeRef and actual afterRef. Compose with `composeProgramOriginReturn` and set `findingCoversObservation` only when this complete return is accepted. Add integration tests that missing/wrong-board frames preserve official completion while denying physical arrival; test before/after ref mismatch.

The common `origin.*` variants in the former shared rationale module are left intact for other callers. GLOB public exploration / recheck / composition actions outside this family remain orange until separately corrected and reviewed. The two missing Why on F are not claimed repaired by changing the first twelve actions.

## Validation and exact next review

Run the seven new family tests, TypeScript, then the three serial priority replays on a frozen SHA. Read GLOB actions1–4,5–6,7–10,11–12 in chronological order, then13–31 and32–79 to locate the first shared-producer gap. Compare each Why, Check and Observed separately with its inherited sentence and proof. Native receipts and source comparisons determine whether F action anchors remain valid.

Useful Playground anchors after confirmation: L1#1 placement/#2 measurement/#3 chosen start/#4 run; L3#9–10 repeat-effect hypothesis; L4#11–12 neighboring-mark hypothesis; L6#79 completion with unresolved exact cause. Do not label these viewer-verified before opening them.

## Chronological review of all 79 actions on aaba4cd8

Native receipt: 6 levels / 79 actions, exact F public effects and all level prefixes. L1–L4 use the local origin producer at actions1–12. L5 actions13–31 and L6 actions32–79 use common exploration, prepared effects, recheck and composition producers. Their inherited and composed Why/Check/Observed were compared in action order.

The review found two further local corrections: A2/A8 must retain the unknown settled position; A8 must not call previously retained instruction effects unmeasured. These corrections require a later source SHA and replay. The probe Why loses a redundant rank sentence; the novel-instruction Why identifies the still unknown program step and makes predicted arrival conditional on the retained hypotheses.

Common integration cases, retained orange:

- A13: selection Why loses the two identified pieces, Check is absent; Observed loses why a movement test is still useful. Captured cursor source/target boxes and mark offsets are present.
- A19,37–39,60–61,70: repeated-shape probes lose their group comparison and the earlier unsuccessful controls. Observed also loses clicked-vs-matching-shape distinctions. A19/39/61 reduce a located change plus 33 unchanged peers to a pixel count.
- A31/79: completion drops two observed moving shapes and uncertainty about the exact winning condition; A79 also lacks Check and its Why leaves numeric return counts unbound to their commands.
- A59: the selected-color change is useful, but the separate connected patch location is lost; no white admission for this incomplete result.
- A69: “1 test equals 1 test” does not name the alternative click. A72/73 name alternatives later but still leave count ownership implicit.
- A74/75: both recheck Why and Check are absent. A75 result also omits preserved commands. These are the two remaining missing structured Why.
- A77/78: Check/Observed distinguish measured arrivals correctly; A78 has zero tracked peers, so omitting the inherited generic claim about matching pieces is faithful. Why must still bind the earlier command and witness to the current hypothesis; their literal commands differ in the retained witness, so no inferred claim that the current command produced the earlier arrival.

A63's result clearly reports the second site turning black while the target became magenta, answering why the expected two-site combination failed. A71/76 retain the intermediate combination without claiming the final combination is ready. Routine input tests A14–18,20–30,32–36,40–58,62,64–68 preserve selected/alternative comparisons, local-vs-remote Check and bounded no-response results. They do not cure the decisive gaps above.

Export correction: aaba4cd8's pairs report concatenated resultClauses, which are alternatives in panel.ts. Apparent duplicated sentences are a report defect, not an observed viewer defect. The next exporter preserves these candidates separately. Native receipts and original raw evidence remain unchanged.

Shared grammar case: noun(position,{article:a,modifier:unique}) renders “an unique position”; proposed regression requires “a unique position”. This lot uses the grammatical definite form and leaves the common grammar correction for joint integration.
