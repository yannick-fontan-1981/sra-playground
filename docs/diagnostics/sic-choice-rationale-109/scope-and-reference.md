# Choice rationale coverage — scope and reference

## Frozen scope

The requested cohort is **109 games / 708 catalogue levels**. It consists of the 100 source games and **SS01–SS09**. The current catalogue contains 125 games / 836 levels; **SS10–SS25 are excluded** from the 109-game denominator. SS10 L1–L5 remains an additional development witness.

This scope is explicit in `docs/architecture/sic-compositional-language-program.md` and the earlier audit manifest at commit `0e63a7c2c3de5a82d279b29784fc4158f58256e0`. The historical 107-game campaign contains source100 plus SS01–SS07. Its results are duration estimates and historical evidence, not results for the present baseline.

| Catalogue group | Games |
| --- | --- |
| Official, 25 | AR25, BP35, CD82, CN04, DC22, FT09, G50T, KA59, LF52, LP85, LS20, M0R0, R11L, RE86, S5I5, SB26, SC25, SK48, SP80, SU15, TN36, TR87, TU93, VC33, WA30 |
| Custom, 25 | SKBN, CLRS, SWCH, STCK, HANO, SEQN, MIND, MEMO, REGN, CONN, DNOI, SYME, GORI, KEYD, LOGI, PORT, FOGW, LIFE, VALV, SIGN, CASC, CRAF, ESCT, LS19, FITE |
| Custom 2, 25 | AS66, GARE, COLM, GABA, FUIT, ETAG, TICT, GLOB, KATA, HOLE, GRAV, VOIS, POLA, ELAS, TRIA, SERI, COMB, ISOS, SELE, REWI, LKEY, TEQU, GMAP, CGWL, WEAV |
| Custom 3, 25 | GRIL, DICO, EVAS, KLOT, UPST, THER, ZIPP, AMZE, PIPE, GIGO, CATL, PRTL, MOTO, ONDE, SNAR, TRCP, SPOR, CWSE, CAVA, SMLP, DAME, HPDL, CATR, RECR, RSWP |
| Custom 4 included, 9 | SS01, SS02, SS03, SS04, SS05, SS06, SS07, SS08, SS09 |

Every game starts at L1 with one SIC worker and retains its chronological learning until its catalogue target or first stop. A stopped game does not supply evidence for later levels. The report lists all 708 level slots, marking won, stopped, not reached or missing receipt independently from explanation coverage.

## Baseline and original limits

The production baseline is `0fd59fb43e7c613a619e1eee74c2c8197c44210c`, the main integration of PR #316 (`de6521351e5e4c2cac71bdfb2055cc1a61939522`). The baseline is replayed with the same read-only collector as its paired candidate; the instrumentation SHA is recorded separately from the production SHA.

The manifest checks byte equality against that baseline for:

- `src/games/catalog.ts`;
- `scripts/sic-replay-budgets.mjs`;
- `docs/architecture/sic-replay-reference-levels-20261126.json`;
- `docs/architecture/sic-v8-level6-campaign-7bb9f152.json`.

Archived references establish ceilings; they do not provide a solved action sequence to SIC. The existing action margin is 20%, bounded between 5 and 30 additional commands. The time margin is 35%, at least 5 seconds, rounded up to whole seconds. Missing individual references retain the original 80-command / 90-second fallback. The reference archive has 489 witnessed entries in the old 692-level cohort, including entries with no isolated measured time. Their provenance and the limits of the reconstruction remain documented in `docs/architecture/sic-replay-reference-provenance-20261126.md`.

FT09's original per-level ceilings are:

| Level | Commands | Active seconds |
| --- | ---: | ---: |
| 1 | 9 | 9 |
| 2 | 12 | 8 |
| 3 | 19 | 10 |
| 4 | 21 | 13 |
| 5 | 26 | 14 |
| 6 | 18 | 9 |

## Actions campaign

`.github/workflows/sic-choice-rationale-109.yml` runs **26 balanced lots**, at most **20 in parallel**, with games sequential inside each lot. Longest-processing-time partitioning uses the historical 107-game durations. SS08 and SS09 have an explicit scheduling estimate of 25 seconds per catalogue level; this estimate never changes their replay limits. Historical cumulative work is approximately 7,116 seconds per side. This is a scheduling estimate, not a new measured duration.

The launch file is `campaign-request.json`. Its initial request runs `phases: ["before"]` only. A later candidate request uses `phases: ["after"]`, the exact `baselineCampaignSha` and `baselineRunId`; the report downloads and verifies those prior receipts. `phases: ["before", "after"]` requests a fresh pair. Ordinary checkpoints do not trigger a campaign: only a change to the launch file on `codex/sic-choice-rationale-109`, or a workflow dispatch, does.

### Instrumentation repair without replaying verified lots

The first baseline campaign (`22bab7af50e113e74ad49e4402d999a7665ef226`, Actions run `48218391927`) completed 22 lots. In lots 04, 06, 12 and 21, the original audit reducer attempted to read a cumulative JSONL journal larger than V8's string limit. Its `ERR_STRING_TOO_LONG` occurred after successful game returns; the reducer and later games in those lots did not finish. Those lots remain UNKNOWN in that report, including any completed games whose final receipt was interrupted.

The repair request declares `replayLots: ["04", "06", "12", "21"]` and freezes `retainedBaseline` with the first campaign SHA, run ID and attempt. The matrix executes only those four lots with the streaming audit reducer and the **same production baseline**. The inventory still describes all 109 games, original caps and all 26 unchanged groups. The report chooses each lot's instrumentation from that declaration before examining its verdict; a missing repaired receipt cannot silently fall back to an old one. Both instrumentation inventories, every file hash and each game's instrumentation SHA are retained in the merged report.

For the later candidate campaign, use the repaired campaign's `baselineCampaignSha` and `baselineRunId`, and keep the same `retainedBaseline` object. The report then downloads both baseline source runs, while the candidate matrix covers all 26 lots. No partial candidate campaign is allowed by this protocol.

The baseline runs in a detached worktree. Only the two audit scripts are copied into it. Their hashes and the production source SHA are separate fields in every lot receipt. Results, detailed Full timeline projections, recoveries, stops and the streaming execution journal are all hashed and preserved, including failures. A late command that reaches the game before a watchdog stop remains in the audit denominator even when final summary projection was interrupted.

The aggregator checks every game exactly once, source identities, file hashes, instrumentation hashes, chronological levels, the original budgets and the public-action denominator. It recounts the detailed audits rather than accepting totals alone. Missing artifacts remain UNKNOWN. A criterion without semantic review remains a gap even if its English sentence is nonempty. Counter categories overlap and must not be added to estimate the number of deficient actions.

Behavior is compared separately: executed commands, public returned frames and official results, recovery operations, prefix hashes and the first differing command or return. Identical victories do not establish identical paths. Missing returns do not establish equivalence.

The report records observed peak overlap, cumulative replay time and the interval from manifest generation to its final check. Workflow checkout and setup before manifest generation are outside that last interval; the complete Actions run timestamps provide the whole workflow duration.

## Current evidence status

This document confirms the scope, limits and campaign protocol. It does **not** claim a 109-game replay, zero missing reasons or final semantic qualification. Those claims require the generated, verified campaign report and inspection of the retained reasons and decision evidence.
