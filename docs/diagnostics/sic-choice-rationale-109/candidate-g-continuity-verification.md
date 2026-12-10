# G — continuité en cours, non encore qualifiée

**La continuité locale est en cours, non encore qualifiée.** La source testée est `81e97572a31cb2b1592d21ab0f71e86de0d32066`. Le contrat exige 27 jeux et 175 niveaux, dont SS10 L1–L5. Le lot conservé contient actuellement **1/27 jeux**, **9/9 niveaux gagnés**, **613 commandes exécutées** et **0 réinitialisations**, comptées séparément.

## Provenance et réutilisation

WA30 reprend le reçu natif du lancement du `2026-12-10T01:04:48.179070+00:00`, qui s'était arrêté sans résultat final global. Son SHA-256 est `103b78702a706075006e4aba1f493728ef60ff8e16db3976c051467ec96eaf7b`. Les 4 866 fichiers d'exécution du checkout G sont encore propres et identiques à l'empreinte enregistrée avant ce lancement. Le contrôle indépendant `checkRun` valide ses neuf niveaux et leurs tickets.

Les 26 autres jeux sont collectés en série à partir du `2026-12-10T01:21:37.616250+00:00`, avec un worker, depuis leur niveau 1, aux plafonds inchangés du vérificateur G. **Il s'agit d'un lot repris avec deux lancements, pas d'un run natif unique.** Les dix anciens reçus postérieurs à F, sans SHA enregistré, restent exclus de ce verdict.

## Contrôle final encore attendu

Dernier checkpoint : `2026-12-10T01:21:38.018904+00:00`. La source de départ est propre, mais il manque encore le contrôle du roster complet, le code de sortie final et l'empreinte de source après exécution. **Aucun succès global de continuité G n'est annoncé à ce stade.**

| Jeu | Niveaux gagnés / présents | Commandes | Réinitialisations | Provenance |
| --- | ---: | ---: | ---: | --- |
| WA30 | 9/9 | 613 | 0 | Reçu G réutilisé |

## Preuves et limites

Le [manifeste détaillé](candidate-g-continuity-verification.json) fixe les empreintes, plafonds, niveaux et provenance de chaque reçu. [L’archive](candidate-g-continuity-verification-traces.tar.gz) conserve les reçus contrôlés, les journaux, les empreintes de source et le lanceur de reprise. Le contrôle porte sur les tickets exécutés, leurs clôtures natives et les obligations physiques propres à chaque niveau ; une victoire seule ne le remplace pas.

Ce résultat ne constitue pas la campagne G des 109 jeux et 708 niveaux. **F demeure la dernière campagne complète vérifiée.** Il ne modifie aucune note d’explicabilité ni admission de Why, Check ou Observed. Les reçus éditoriaux FT09, SPOR et ESCT restent distincts.

## Prochaine action

Continue the remaining source-bound receipts, run the complete original verifier, and check the final source fingerprint before qualifying continuity.
