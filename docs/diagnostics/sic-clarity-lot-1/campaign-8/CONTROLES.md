# Contrôles du lot 1 · C8

Le [run 48711166137](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48711166137) porte sur [0b42d552](https://github.com/yannick-fontan-1981/sra-playground/commit/0b42d55215b144f0ff29d485df2f6f305367c5a8). Les huit jobs ont réussi, dont [l’audit des 21 jeux](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48711166137/job/149734554287) avec 468 tests réussis, zéro échec et zéro test ignoré. Le [vérificateur des archives](verifier-archives.py) contrôle aussi les empreintes, les fichiers de comparaison et les deux projections complètes. Les [reçus, horaires et empreintes](controles.json) comprennent les 12 exécutions natives antérieures, les sept contrôles de navigateur et l’audit.

## Périmètre et temps

| Ensemble | Temps mural en s | Temps cumulé en s | Pic |
|---|---:|---:|---:|
| 12 lots natifs historiques, 26 exécutions pour 21 jeux | 3 082,893 | 2 422,627 | 4 |
| Rejeu de REGN depuis L1 en C6 | 55,737 | 33,072 | 1 |
| Validation C8 sur huit runners | 921,128 | 2907,588 | 7 |

Les horaires vont du premier message horodaté du premier job au dernier message du dernier job, de 2026-12-11T04:10:59.9504351Z à 2026-12-11T04:26:21.0785595Z. Le cumul de validation comprend installation, recalcul des textes et navigateur. La durée de rejeu supplémentaire du solveur en C8 est de **0 s**. La révision concerne le lecteur. Les producteurs n’interviennent ni dans les décisions natives ni dans la physique. Aucun changement des plafonds, des commandes, du solveur ou de l’arbitrage.

Le contrôle lit les douze manifestes natifs, vérifie les archives, le départ au niveau 1, un seul worker et l’exécution en série dans chaque lot. Le rejeu complémentaire [REGN](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48697500425/artifacts/16479318014), SHA [c6df899c](https://github.com/yannick-fontan-1981/sra-playground/commit/c6df899ce9bd9deaae1aee851dd2b9644029526e), conserve ses deux captures A83–84. L’empreinte du ZIP et celle du fichier source natif concordent. L’audit de C7 [16483650960](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48705036947/artifacts/16483650960) a été contrôlé séparément.

## Revue

- Le [raccord](../../../../scripts/sic-lot1-eighth-readers.mjs) utilise les producteurs [prise, mouvement et attente](../../../../src/sic/impact-reading.ts), [poursuite du plan](../../../../src/sic/plan-evidence-reading.ts) et [comparaison de choix](../../../../src/sic/choice-evidence-reading.ts). Les faits antérieurs et le chemin projeté scellé sont séparés du retour. Les trois suites synthétiques et le contrôle de projection ajoutent 20 tests.
- Les 21 fichiers de comparaison C7 de l’archive historique, de la reconstruction locale et du nouveau job concordent octet par octet. Les 21 fichiers C8 construits, reconstruits et validés par Actions concordent aussi. Les dix registres de l’audit C8 ont été comparés aux fichiers locaux. Le [contrôle des décisions](verifier-decisions.mjs) recoupe chaque admission, ses deux empreintes, son critère et le champ effectivement affiché. Les [81 témoins](temoins.json) sont inchangés, y compris leurs notes.
- Le pas 11 de G50T A280, les deux sources de REGN, les repères distincts de SS03 A167 et A169 et le reset autonome de SS04 restent séparés. Les 21 jeux et leurs 1 306 moments décisifs conservent leur couverture intégrale.
- La [lecture du panneau](resume-ordinaire.json) retrouve 1 146 champs composés et 10 515 préécrits. Les [concordances](concordances.json) et leurs empreintes sont identiques à C7. Les 13 correspondances anciennes et les 29 nouvelles restent expérimentales. Les contrôles ont refusé 91 et 2 979 altérations respectivement. Aucune migration.

## Continuité

La [preuve protégée](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634467558/artifacts/16454595897) conserve 26 fichiers pour le contrat de 27 jeux. `npm run test:sic-continuity` réussit sur les tickets originaux en local et dans Actions. Les 175 niveaux comptent 8 551 commandes et 4 945 prolongements. Le maximum est de 16 commandes. Les séries physiques de SS01 restent à 10 pour les caisses, 8 pour les miroirs et 15 pour le positionnement. La comparaison complémentaire recoupe SS03, SS04, DC22 et ETAG. SS04 compte 443 commandes et 374 prolongements en 32 séries. Le reset suit A130 et précède A131.

## Chromium

Chacun des deux modes parcourt 3 886 commandes, 3 887 opérations, 136 niveaux et 7 774 images. Les 11 661 champs sont approuvés et les 3 751 raccords internes et 115 changements de niveau sont contrôlés dans chaque mode. Les contrôles de couleur, d’images et de liens portent sur les ancrages ci-dessous. Chacun des sept groupes rejette le correctif volontairement altéré. Le vrai résumé ordinaire a été ouvert sur l’échantillon, qui contient 129 compositions et 1281 textes préécrits, sans champ absent.

| Groupe | Job | Artefact | Ancrages | Champs | Images | Liens |
|---|---|---|---:|---:|---:|---:|
| 1 | [149734554859](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48711166137/job/149734554859) | [16486782731](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48711166137/artifacts/16486782731) | 115 | 345 | 230 | 11 |
| 2 | [149734554890](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48711166137/job/149734554890) | [16487071647](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48711166137/artifacts/16487071647) | 134 | 405 | 270 | 15 |
| 3 | [149734554865](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48711166137/job/149734554865) | [16486179341](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48711166137/artifacts/16486179341) | 35 | 105 | 70 | 15 |
| 4 | [149734554686](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48711166137/job/149734554686) | [16486487790](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48711166137/artifacts/16486487790) | 35 | 105 | 70 | 15 |
| 5 | [149734554797](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48711166137/job/149734554797) | [16486523711](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48711166137/artifacts/16486523711) | 59 | 177 | 118 | 15 |
| 6 | [149734554789](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48711166137/job/149734554789) | [16486254306](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48711166137/artifacts/16486254306) | 41 | 123 | 82 | 15 |
| 7 | [149734554849](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48711166137/job/149734554849) | [16486771657](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48711166137/artifacts/16486771657) | 50 | 150 | 100 | 20 |
| Total | | | 469 | 1410 | 940 | 106 |

[Artefact d’audit 16485954246](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48711166137/artifacts/16485954246). Les comparaisons individuelles et les preuves du navigateur restent dans les archives.

## Vérification des branches après la campagne

La comparaison directe de [main avec le lot 1](https://github.com/yannick-fontan-1981/sra-playground/compare/main...codex/sic-clarity-lot-1) donne 0 commit de retard. Main [1e48ce6c](https://github.com/yannick-fontan-1981/sra-playground/commit/1e48ce6c03513fe87ef14be3f751fe5031a7fd01) est l’ancêtre commun. La synchronisation vers le lot ne demande aucune fusion. Aucun changement de production depuis le gel. Le dernier recalcul des signatures du lot 2 donne 21 470 jetons, soit 4 458 ajouts et 953 renouvellements par rapport au lot 1 de C7. La branche d’intégration des 109 jeux reste distincte.

| Branche | Tête vérifiée | Commits depuis la reprise | Dernier sujet |
|---|---|---:|---|
| codex/sic-clarity-integration-109 | [68e774ac](https://github.com/yannick-fontan-1981/sra-playground/commit/68e774ac756073ea03e71441072f0e1adb42fbdd) | 0 | Inchangée |
| codex/sic-clarity-lot-2 | [1b5d2483](https://github.com/yannick-fontan-1981/sra-playground/commit/1b5d2483501020c5833b563d328f3e8e869ed50f) | 8 | Lot 2 C9 · record individual ratings, retained evidence and cross-branch conflicts |
| codex/sic-clarity-lot-3 | [7c40a2e6](https://github.com/yannick-fontan-1981/sra-playground/commit/7c40a2e60f13f2a1c5f8e627f2dbda7307c0984f) | 11 | SIC S22 — consigner 749 comparaisons du panel et 78 nouveaux Check retenus |
| codex/sic-clarity-lot-4 | [ebdf07b1](https://github.com/yannick-fontan-1981/sra-playground/commit/ebdf07b1e470a980d89874aa98ca681e390500ac) | 11 | SIC 4.8 · Conserver les choix éditoriaux séparés pendant les parcours du gel |
| codex/sic-clarity-lot-5 | [51c48277](https://github.com/yannick-fontan-1981/sra-playground/commit/51c48277a5a7cdf289d3c30e002aa2ad1678ae58) | 5 | Validate the complete frozen receipts and four independent reviews, repairing the editorial export |

Le [relevé des signatures et références](synchronisation.json) compare les positions par jeu, champ et séquence. Aucune variation des branches voisines ne touche un emplacement du lot 1. Les révisions des lots 2 et 5 se recoupent sur 219 positions de SS07 avec 219 empreintes divergentes. Elles restent à arbitrer au moment de l’intégration commune. La grammaire ordinaire, les registres communs et les 217 revalidations du lot restent inchangés. Aucune fusion dans main et aucune publication.
