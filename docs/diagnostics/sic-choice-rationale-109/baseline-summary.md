# Complete baseline audit of the 109 games

Production engine: `0fd59fb43e7c613a619e1eee74c2c8197c44210c`. All games started at level 1 in SIC mode, retained learning and used one worker. All 708 catalogue levels were reached and officially completed.

The selected reference uses 22 complete lots from run [48218391927](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48218391927), instrumentation `22bab7af50e113e74ad49e4402d999a7665ef226`, and repaired lots 04, 06, 12 and 21 from run [48222169718](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48222169718), instrumentation `47ce366164c7403af5b11d258c1974cd810c4d8f`. The repair changes only audit capture: the old reader exceeded the V8 string limit on cumulative event journals. The engine, partition, catalogue and original caps are identical.

**Before totals:** 19,768 audited public actions; 19,509 `Structured choice rationale unavailable`; 19,509 absent structured Why fields; 19,768 actions without a source choice certificate; 19,768 unreviewed/gap actions; 0 qualified actions. Five recovery events also lack a qualified rationale.

The lexical restatement detector found zero exact plan restatements. This does **not** establish zero shallow explanations: all baseline explanations remain semantically unqualified. Missing observations and unreviewed reasons are not converted into successes.

The compressed report retains the complete 109-game/708-level table, budgets, trajectory fingerprints, family counts and artifact references. The provenance file retains the selected and interrupted receipts with file hashes. The CSV is the same per-game table in machine-readable form.

## Actual reference routes

| Game | Route | Official levels | Actions by level | Actions | Unavailable | Missing Why | Unreviewed/gaps | Recovery gaps | Instrumentation |
| --- | --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | --- |
| AMZE | L1-L6 | 6 | 3,4,5,6,7,9 | 34 | 34 | 34 | 34 | 0 | `22bab7af` |
| AR25 | L1-L8 | 8 | 17,11,40,22,28,53,37,47 | 255 | 255 | 255 | 255 | 0 | `22bab7af` |
| AS66 | L1-L9 | 9 | 4,9,16,31,19,37,13,17,15 | 161 | 161 | 161 | 161 | 0 | `22bab7af` |
| BP35 | L1-L9 | 9 | 16,47,34,19,32,42,46,51,110 | 397 | 397 | 397 | 397 | 0 | `22bab7af` |
| CASC | L1-L6 | 6 | 6,14,22,20,11,22 | 95 | 95 | 95 | 95 | 0 | `22bab7af` |
| CATL | L1-L6 | 6 | 8,8,8,8,8,8 | 48 | 48 | 48 | 48 | 0 | `22bab7af` |
| CATR | L1-L6 | 6 | 32,4,5,6,66,8 | 121 | 121 | 121 | 121 | 0 | `22bab7af` |
| CAVA | L1-L6 | 6 | 7,12,17,12,15,20 | 83 | 83 | 83 | 83 | 0 | `47ce3661` |
| CD82 | L1-L6 | 6 | 9,12,22,27,19,22 | 111 | 111 | 111 | 111 | 0 | `22bab7af` |
| CGWL | L1-L6 | 6 | 15,16,15,18,61,42 | 167 | 167 | 167 | 167 | 0 | `22bab7af` |
| CLRS | L1-L6 | 6 | 8,10,13,15,14,24 | 84 | 84 | 84 | 84 | 0 | `22bab7af` |
| CN04 | L1-L6 | 6 | 18,43,32,43,55,49 | 240 | 240 | 240 | 240 | 0 | `22bab7af` |
| COLM | L1-L6 | 6 | 17,17,20,23,10,16 | 103 | 103 | 103 | 103 | 0 | `22bab7af` |
| COMB | L1-L6 | 6 | 8,7,11,15,23,26 | 90 | 90 | 90 | 90 | 0 | `22bab7af` |
| CONN | L1-L6 | 6 | 29,5,10,4,9,9 | 66 | 66 | 66 | 66 | 0 | `22bab7af` |
| CRAF | L1-L6 | 6 | 9,11,16,19,24,27 | 106 | 106 | 106 | 106 | 0 | `47ce3661` |
| CWSE | L1-L6 | 6 | 4,5,40,31,36,79 | 195 | 195 | 195 | 195 | 0 | `22bab7af` |
| DAME | L1-L6 | 6 | 7,11,12,10,11,14 | 65 | 65 | 65 | 65 | 0 | `22bab7af` |
| DC22 | L1-L6 | 6 | 22,44,45,76,185,258 | 630 | 630 | 630 | 630 | 0 | `22bab7af` |
| DICO | L1-L6 | 6 | 5,6,8,8,7,37 | 71 | 71 | 71 | 71 | 0 | `22bab7af` |
| DNOI | L1-L6 | 6 | 3,6,8,12,18,12 | 59 | 59 | 59 | 59 | 0 | `22bab7af` |
| ELAS | L1-L6 | 6 | 2,9,22,46,82,107 | 268 | 268 | 268 | 268 | 0 | `22bab7af` |
| ESCT | L1-L6 | 6 | 16,17,21,22,17,25 | 118 | 118 | 118 | 118 | 0 | `22bab7af` |
| ETAG | L1-L6 | 6 | 7,35,40,46,66,80 | 274 | 274 | 274 | 274 | 0 | `22bab7af` |
| EVAS | L1-L6 | 6 | 3,4,13,16,27,23 | 86 | 86 | 86 | 86 | 0 | `22bab7af` |
| FITE | L1-L6 | 6 | 12,20,6,9,10,7 | 64 | 64 | 64 | 64 | 0 | `22bab7af` |
| FOGW | L1-L6 | 6 | 18,7,18,29,38,63 | 173 | 173 | 173 | 173 | 0 | `22bab7af` |
| FT09 | L1-L6 | 6 | 4,7,14,16,21,13 | 75 | 75 | 75 | 75 | 0 | `22bab7af` |
| FUIT | L1-L6 | 6 | 48,18,25,47,26,26 | 190 | 190 | 190 | 190 | 0 | `22bab7af` |
| G50T | L1-L7 | 7 | 27,32,65,32,51,50,44 | 301 | 301 | 301 | 301 | 0 | `22bab7af` |
| GABA | L1-L6 | 6 | 47,37,67,88,106,102 | 447 | 447 | 447 | 447 | 0 | `22bab7af` |
| GARE | L1-L6 | 6 | 7,9,2,16,16,6 | 56 | 56 | 56 | 56 | 0 | `47ce3661` |
| GIGO | L1-L6 | 6 | 6,9,9,13,19,14 | 70 | 70 | 70 | 70 | 0 | `22bab7af` |
| GLOB | L1-L6 | 6 | 4,2,4,2,19,48 | 79 | 79 | 79 | 79 | 0 | `47ce3661` |
| GMAP | L1-L6 | 6 | 5,7,17,9,14,17 | 69 | 69 | 69 | 69 | 0 | `22bab7af` |
| GORI | L1-L6 | 6 | 2,6,7,3,25,3 | 46 | 46 | 46 | 46 | 0 | `22bab7af` |
| GRAV | L1-L6 | 6 | 11,32,6,8,13,10 | 80 | 80 | 80 | 80 | 0 | `22bab7af` |
| GRIL | L1-L6 | 6 | 5,5,8,8,13,35 | 74 | 74 | 74 | 74 | 0 | `22bab7af` |
| HANO | L1-L4 | 4 | 6,10,14,30 | 60 | 60 | 60 | 60 | 0 | `22bab7af` |
| HOLE | L1-L6 | 6 | 5,6,10,9,21,27 | 78 | 78 | 78 | 78 | 0 | `22bab7af` |
| HPDL | L1-L6 | 6 | 3,6,7,7,11,20 | 54 | 54 | 54 | 54 | 0 | `22bab7af` |
| ISOS | L1-L6 | 6 | 3,4,5,5,7,9 | 33 | 33 | 33 | 33 | 0 | `22bab7af` |
| KA59 | L1-L7 | 7 | 15,43,37,38,20,51,107 | 311 | 311 | 311 | 311 | 0 | `22bab7af` |
| KATA | L1-L6 | 6 | 8,11,17,33,34,41 | 144 | 144 | 144 | 144 | 0 | `47ce3661` |
| KEYD | L1-L6 | 6 | 34,6,30,26,26,31 | 153 | 153 | 153 | 153 | 0 | `22bab7af` |
| KLOT | L1-L6 | 6 | 14,16,17,16,18,19 | 100 | 100 | 100 | 100 | 0 | `22bab7af` |
| LF52 | L1-L10 | 10 | 8,40,46,54,99,91,148,68,112,47 | 713 | 713 | 713 | 713 | 0 | `47ce3661` |
| LIFE | L1-L6 | 6 | 14,14,18,27,33,33 | 139 | 139 | 139 | 139 | 0 | `22bab7af` |
| LKEY | L1-L6 | 6 | 8,8,20,29,24,30 | 119 | 119 | 119 | 119 | 0 | `22bab7af` |
| LOGI | L1-L6 | 6 | 2,2,3,9,5,9 | 30 | 30 | 30 | 30 | 0 | `47ce3661` |
| LP85 | L1-L8 | 8 | 5,20,18,13,18,20,13,82 | 189 | 189 | 189 | 189 | 0 | `22bab7af` |
| LS19 | L1-L8 | 8 | 5,31,42,65,30,47,58,54 | 332 | 332 | 332 | 332 | 0 | `22bab7af` |
| LS20 | L1-L7 | 7 | 15,45,41,43,48,94,107 | 393 | 393 | 393 | 393 | 0 | `22bab7af` |
| M0R0 | L1-L6 | 6 | 19,27,57,11,49,47 | 210 | 210 | 210 | 210 | 0 | `22bab7af` |
| MEMO | L1-L6 | 6 | 10,10,10,10,10,10 | 60 | 60 | 60 | 60 | 0 | `22bab7af` |
| MIND | L1-L6 | 6 | 8,8,15,20,18,24 | 93 | 93 | 93 | 93 | 0 | `22bab7af` |
| MOTO | L1-L6 | 6 | 6,7,9,11,11,13 | 57 | 57 | 57 | 57 | 0 | `22bab7af` |
| ONDE | L1-L6 | 6 | 7,16,3,6,6,6 | 44 | 44 | 44 | 44 | 0 | `22bab7af` |
| PIPE | L1-L6 | 6 | 4,8,15,14,19,24 | 84 | 84 | 84 | 84 | 0 | `22bab7af` |
| POLA | L1-L6 | 6 | 2,3,4,7,9,15 | 40 | 40 | 40 | 40 | 0 | `22bab7af` |
| PORT | L1-L6 | 6 | 16,18,26,19,19,18 | 116 | 116 | 116 | 116 | 0 | `22bab7af` |
| PRTL | L1-L6 | 6 | 6,19,13,15,21,34 | 108 | 108 | 108 | 108 | 0 | `22bab7af` |
| R11L | L1-L6 | 6 | 3,12,20,17,19,26 | 97 | 97 | 97 | 97 | 0 | `47ce3661` |
| RE86 | L1-L8 | 8 | 26,47,61,52,76,46,98,155 | 561 | 561 | 561 | 561 | 0 | `22bab7af` |
| RECR | L1-L6 | 6 | 3,29,31,11,15,45 | 134 | 134 | 134 | 134 | 0 | `22bab7af` |
| REGN | L1-L6 | 6 | 2,7,10,59,26,28 | 132 | 132 | 132 | 132 | 0 | `47ce3661` |
| REWI | L1-L6 | 6 | 3,5,3,8,7,5 | 31 | 31 | 31 | 31 | 0 | `22bab7af` |
| RSWP | L1-L6 | 6 | 3,8,8,11,30,50 | 110 | 110 | 110 | 110 | 0 | `22bab7af` |
| S5I5 | L1-L8 | 8 | 13,38,37,30,28,25,45,36 | 252 | 252 | 252 | 252 | 0 | `22bab7af` |
| SB26 | L1-L8 | 8 | 9,15,15,15,17,19,17,17 | 124 | 124 | 124 | 124 | 0 | `22bab7af` |
| SC25 | L1-L6 | 6 | 17,5,12,27,45,47 | 153 | 153 | 153 | 153 | 0 | `22bab7af` |
| SELE | L1-L6 | 6 | 36,11,23,12,14,21 | 117 | 117 | 117 | 117 | 0 | `22bab7af` |
| SEQN | L1-L6 | 6 | 4,7,7,9,10,9 | 46 | 46 | 46 | 46 | 0 | `22bab7af` |
| SERI | L1-L6 | 6 | 4,4,4,4,4,34 | 54 | 54 | 54 | 54 | 0 | `22bab7af` |
| SIGN | L1-L6 | 6 | 15,44,56,22,53,81 | 271 | 271 | 271 | 271 | 0 | `22bab7af` |
| SK48 | L1-L8 | 8 | 19,39,33,33,33,69,80,42 | 348 | 348 | 348 | 348 | 0 | `22bab7af` |
| SKBN | L1-L6 | 6 | 22,10,19,18,21,19 | 109 | 109 | 109 | 109 | 0 | `47ce3661` |
| SMLP | L1-L6 | 6 | 3,28,6,7,6,9 | 59 | 59 | 59 | 59 | 0 | `22bab7af` |
| SNAR | L1-L6 | 6 | 16,24,23,36,35,29 | 163 | 163 | 163 | 163 | 0 | `22bab7af` |
| SP80 | L1-L6 | 6 | 8,11,10,25,21,35 | 110 | 110 | 110 | 110 | 0 | `22bab7af` |
| SPOR | L1-L6 | 6 | 14,14,17,17,29,30 | 121 | 121 | 121 | 121 | 0 | `22bab7af` |
| SS01 | L1-L8 | 8 | 36,32,42,79,61,116,37,41 | 444 | 444 | 444 | 444 | 1 | `22bab7af` |
| SS02 | L1-L8 | 8 | 40,27,39,80,126,96,54,84 | 546 | 546 | 546 | 546 | 0 | `47ce3661` |
| SS03 | L1-L8 | 8 | 47,27,63,40,38,56,60,160 | 491 | 491 | 491 | 491 | 0 | `22bab7af` |
| SS04 | L1-L8 | 8 | 51,54,14,47,79,35,82,81 | 443 | 443 | 443 | 443 | 1 | `47ce3661` |
| SS05 | L1-L8 | 8 | 36,65,51,87,31,26,59,38 | 393 | 393 | 393 | 393 | 0 | `47ce3661` |
| SS06 | L1-L8 | 8 | 36,41,89,37,45,33,63,61 | 405 | 363 | 363 | 405 | 0 | `22bab7af` |
| SS07 | L1-L8 | 8 | 54,59,28,73,69,45,87,134 | 549 | 514 | 514 | 549 | 0 | `22bab7af` |
| SS08 | L1-L8 | 8 | 42,51,59,66,95,46,66,38 | 463 | 422 | 422 | 463 | 1 | `22bab7af` |
| SS09 | L1-L8 | 8 | 133,35,49,117,22,120,128,135 | 739 | 598 | 598 | 739 | 2 | `47ce3661` |
| STCK | L1-L6 | 6 | 3,7,18,5,6,13 | 52 | 52 | 52 | 52 | 0 | `22bab7af` |
| SU15 | L1-L9 | 9 | 7,15,19,16,20,11,6,15,13 | 122 | 122 | 122 | 122 | 0 | `22bab7af` |
| SWCH | L1-L6 | 6 | 25,20,30,28,48,47 | 198 | 198 | 198 | 198 | 0 | `22bab7af` |
| SYME | L1-L6 | 6 | 9,12,15,8,14,20 | 78 | 78 | 78 | 78 | 0 | `22bab7af` |
| TEQU | L1-L6 | 6 | 8,18,23,22,15,20 | 106 | 106 | 106 | 106 | 0 | `22bab7af` |
| THER | L1-L6 | 6 | 25,3,4,4,5,6 | 47 | 47 | 47 | 47 | 0 | `22bab7af` |
| TICT | L1-L6 | 6 | 3,12,7,10,12,14 | 58 | 58 | 58 | 58 | 0 | `22bab7af` |
| TN36 | L1-L7 | 7 | 8,11,14,16,22,26,41 | 138 | 138 | 138 | 138 | 0 | `22bab7af` |
| TR87 | L1-L6 | 6 | 26,37,28,30,29,49 | 199 | 199 | 199 | 199 | 0 | `22bab7af` |
| TRCP | L1-L6 | 6 | 24,30,37,46,54,49 | 240 | 240 | 240 | 240 | 0 | `22bab7af` |
| TRIA | L1-L6 | 6 | 15,14,4,31,23,32 | 119 | 119 | 119 | 119 | 0 | `22bab7af` |
| TU93 | L1-L9 | 9 | 30,15,19,20,29,28,14,21,29 | 205 | 205 | 205 | 205 | 0 | `22bab7af` |
| UPST | L1-L6 | 6 | 19,4,11,7,14,17 | 72 | 72 | 72 | 72 | 0 | `47ce3661` |
| VALV | L1-L6 | 6 | 10,8,8,3,13,15 | 57 | 57 | 57 | 57 | 0 | `22bab7af` |
| VC33 | L1-L7 | 7 | 5,9,23,21,65,20,49 | 192 | 192 | 192 | 192 | 0 | `22bab7af` |
| VOIS | L1-L6 | 6 | 14,18,34,23,36,71 | 196 | 196 | 196 | 196 | 0 | `22bab7af` |
| WA30 | L1-L9 | 9 | 26,59,76,48,113,48,42,135,66 | 613 | 613 | 613 | 613 | 0 | `22bab7af` |
| WEAV | L1-L6 | 6 | 27,28,24,40,40,40 | 199 | 199 | 199 | 199 | 0 | `22bab7af` |
| ZIPP | L1-L6 | 6 | 8,15,15,15,24,24 | 101 | 101 | 101 | 101 | 0 | `22bab7af` |

## Replay cost and timing

The first run executed 7385.030 cumulative seconds, including the four interrupted audit lots. The four repaired lots executed 1403.302 seconds. Total work actually executed across both runs was 8788.332 seconds; the selected successful reference comprises 7626.268 seconds.

The first campaign reached 20 simultaneous lots. The repair used four simultaneous lots. The generated report computes a peak of 17 among the selected receipts; that excludes the discarded original lots and is not the actual peak of the full work.

The repair took 880.429 seconds from its manifest to the final aggregation check. This excludes the earlier run and the time spent diagnosing the reader limit. These intervals must not be presented as one uninterrupted full-campaign wall time.

## Candidate launch

Copy `candidate-request.template.json` to `campaign-request.json` only on the frozen candidate commit. Its after-only request replays all 26 lots and compares them to the complete repaired baseline, while downloading the 22 retained original lots. Do not retain `replayLots` from the repair request. A missing candidate lot or unqualified criterion remains a report gap.
