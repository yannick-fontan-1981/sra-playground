# G — continuité en cours, non encore qualifiée

**La continuité locale est en cours, non encore qualifiée.** La source testée est `81e97572a31cb2b1592d21ab0f71e86de0d32066`. Le contrat exige 27 jeux et 175 niveaux, dont SS10 L1–L5. Le lot conservé contient actuellement **18/27 jeux**, **125/125 niveaux gagnés**, **6034 commandes exécutées** et **3 réinitialisations**, comptées séparément.

## Provenance et réutilisation

WA30 reprend le reçu natif du lancement du **09/12/2026 à 22 h 04 min 48 (Recife, UTC−03)**, qui ne conserve aucun résultat final global. Son SHA-256 est `103b78702a706075006e4aba1f493728ef60ff8e16db3976c051467ec96eaf7b`. Les 4 866 fichiers d'exécution du checkout G sont encore propres et identiques à l'empreinte enregistrée avant ce lancement. Le contrôle indépendant `checkRun` valide ses neuf niveaux et leurs tickets.

Le checkpoint de départ et son empreinte avaient été retrouvés localement, hors de l’arbre `6f7c4cda` ; ils sont conservés dans cette archive sans être présentés comme des pièces déjà publiées.

Les 26 autres jeux sont collectés en série à partir du **09/12/2026 à 22 h 21 min 37 (Recife, UTC−03)**, avec un worker, depuis leur niveau 1, aux plafonds inchangés du vérificateur G. **Il s'agit d'un lot repris avec deux lancements, pas d'un run natif unique.** Les dix anciens reçus postérieurs à F, sans SHA enregistré, restent exclus de ce verdict.

## Contrôle final encore attendu

Dernier checkpoint : **09/12/2026 à 22 h 46 min 52 (Recife, UTC−03)**. La source de départ est propre, mais il manque encore le contrôle du roster complet, le code de sortie final et l'empreinte de source après exécution. **Aucun succès global de continuité G n'est annoncé à ce stade.**

| Jeu | Niveaux gagnés / présents | Commandes | Réinitialisations | Provenance |
| --- | ---: | ---: | ---: | --- |
| COLM | 6/6 | 103 | 0 | Complément G |
| ESCT | 6/6 | 118 | 0 | Complément G |
| GABA | 6/6 | 447 | 0 | Complément G |
| GRAV | 6/6 | 80 | 0 | Complément G |
| LKEY | 6/6 | 119 | 0 | Complément G |
| LS20 | 7/7 | 393 | 0 | Complément G |
| PORT | 6/6 | 116 | 0 | Complément G |
| SIGN | 6/6 | 271 | 0 | Complément G |
| SS01 | 8/8 | 444 | 1 | Complément G |
| SS02 | 8/8 | 546 | 0 | Complément G |
| SS03 | 8/8 | 491 | 0 | Complément G |
| SS04 | 8/8 | 443 | 1 | Complément G |
| SS05 | 8/8 | 393 | 0 | Complément G |
| SS06 | 8/8 | 405 | 0 | Complément G |
| SS07 | 8/8 | 549 | 0 | Complément G |
| SS10 | 5/5 | 307 | 1 | Complément G |
| VOIS | 6/6 | 196 | 0 | Complément G |
| WA30 | 9/9 | 613 | 0 | Reçu G réutilisé |

## Preuves et limites

Le [manifeste détaillé](candidate-g-continuity-verification.json) fixe les empreintes, plafonds, niveaux et provenance de chaque reçu. [L’archive](candidate-g-continuity-verification-traces.tar.gz) conserve les reçus contrôlés, les journaux, les empreintes de source et le lanceur de reprise. Le contrôle porte sur les tickets exécutés, leurs clôtures natives et les obligations physiques propres à chaque niveau ; une victoire seule ne le remplace pas.

Ce résultat ne constitue pas la campagne G des 109 jeux et 708 niveaux. **F demeure la dernière campagne complète vérifiée.** Il ne modifie aucune note d’explicabilité ni admission de Why, Check ou Observed. Les reçus éditoriaux FT09, SPOR et ESCT restent distincts.

## Prochaine action

Compléter les reçus manquants liés à G, appliquer le vérificateur d’origine au roster complet et vérifier l’empreinte de source finale avant de qualifier la continuité.
