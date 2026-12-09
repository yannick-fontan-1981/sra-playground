# Native quality history — explicit candidates and sources

This workflow changes the reporting tools. It does not change any C/E corpus, editorial judgment, score, source fingerprint or admission. A pending F report has no F score. For each game the interface shows the most recent recorded native review, otherwise the historical C review, with the candidate, SHA and actual number of operations read.

`reviewHistory` retains prior report metadata, native receipts, corpus/review fingerprints and the exact reviewed game rows. Each archive has its own SHA-256. `historicalC` and existing `candidateE` game rows remain exact when F is added. A later source of the same candidate also archives its earlier review: the previous score does not silently acquire the new SHA.

## 1. Preserve the explicit previous report

Before publishing a new report, keep the input report as an immutable artifact. For the first F report this is the existing E progress JSON. The compiler requires `--previous`; old four-argument invocations fail before writing anything. Both the update and final report retain the digest of that exact previous input.

```sh
cp public/sic-explainability-progress.json docs/diagnostics/sic-choice-rationale-109/candidate-e-explainability-progress.json
```

The `none` value is supported only for the original E bootstrap. A later candidate requires a previous progress report.

## 2. Name the real native sources

After the combined producer is frozen, replay each reviewed game and prepare its source proof. Archive the exact raw receipt bytes. A native manifest names the candidate and the actual proof/receipt files; paths are relative to the manifest file. A manifest may contain any reviewed subset of the fixed cohort. It never assumes FT09/SPOR, a remote run ID, or a score for an untouched game.

Every local replay must explicitly use the campaign's additional reference file. Omitting it silently selects fallback limits for levels not covered by the older historical file; that replay does not establish compliance with the frozen campaign budgets. Verify the reference SHA-256 `6e5332322bd7d46e8f25babc72eafd086059f65984931e6b3c3277303f482f56` and compare the resulting per-level budgets with the campaign manifest.

```sh
SIC_REPLAY_REFERENCES=docs/architecture/sic-replay-reference-levels-20261126.json node scripts/check-sic-choice-rationale.mjs FT09 auto /absolute/path/ft09-f.jsonl 1 sic
```

```json
{
  "candidate": "F",
  "sourceScope": "Clean local native replays at the frozen F source; editorial review scope is stated separately.",
  "games": [
    {
      "code": "FT09",
      "proof": "ft09-f-editorial-source-proof.json.gz",
      "receipt": "candidate-f-ft09-native-quality-receipt.json"
    }
  ]
}
```

Add other games only when their own native proof and receipt are ready. The corpus tool checks that every proof and receipt is clean and has the same source SHA, that retained source fingerprints match both Git and the frozen interpreter, and that all recorded actions are represented. The current source-proof format covers action-only replays before editorial admission; it refuses to silently omit recoveries or infer already-qualified display counts.

```sh
node scripts/sic-explainability-native-corpus.mjs FROZEN_ROOT NATIVE_MANIFEST.json candidate-f-explainability-corpus.json.gz
```

A local native receipt is not renamed as a remote campaign result. An optional `associatedCampaignRunId` is taken only from an explicit manifest; it is never inferred from E.

## 3. Read and score the exact corpus

Use the existing `sic.explainability-quality-review.v1` format. Give each game's actual reviewed sample IDs, sample hash, explicit judgments and reasons, limitations, and separate Why/Check/Observed findings. The existing rubric remains unchanged: the four editorial axes are supplied by the review; decisive-moment coverage is reconstructed from the actual source corpus and published with its numerator and denominator. No new score is created from an older score, an AST match, a victory or a migration percentage.

```sh
node scripts/sic-explainability-native-update.mjs candidate-f-explainability-corpus.json.gz candidate-f-explainability-review.json candidate-f-explainability-update.json --candidate F --previous docs/diagnostics/sic-choice-rationale-109/candidate-e-explainability-progress.json
```

New corpora retain their exact receipt paths. For a legacy corpus without them, supply `--receipts MANIFEST.json`, where the manifest is `{ "receipts": [{ "code": "FT09", "path": "exact-receipt.json" }] }`. The bytes must match the receipt digest already retained by the corpus. A candidate's old SHA cannot be relabelled as another candidate.

## 4. Build the current report without moving old conclusions

```sh
node scripts/sic-explainability-progress.mjs public/sic-explainability-ratings-summary.json candidate-f-explainability-update.json public/sic-explainability-progress.json docs/diagnostics/sic-choice-rationale-109/candidate-f-explainability.md --previous docs/diagnostics/sic-choice-rationale-109/candidate-e-explainability-progress.json
```

The table publishes all five components of the latest actual review for every game, its source and review scope, and a separate current-candidate column. An empty F cell remains empty even when the displayed historical E score is high. Current means cover only the games actually reviewed in that update. The interface links earlier reviews and labels an older native score as historical; the score panel does not modify the white/orange/absent counts below it.

## Verification

```sh
node --test tests/sic-explainability-progress.test.mjs tests/sic-explanation-quality.test.ts tests/sic-explainability-native-update.test.mjs tests/sic-explainability-rating.test.mjs
npx tsc --noEmit
```

The tests retain the exact E scores and native receipt digests, preserve all 109 C rows, select E for FT09/SPOR and C for the other 107 games when F is pending, require an explicit prior report, reject an E-to-F source substitution, reject modified receipt bytes and incomplete channel findings, and keep prior F-source scores attached to their original SHA. No historical report is rewritten by these tests.
