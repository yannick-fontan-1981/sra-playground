# G — continuité réussie

**La continuité locale est réussie.** La source testée est `81e97572a31cb2b1592d21ab0f71e86de0d32066`. Le contrat exige 27 jeux et 175 niveaux, dont SS10 L1–L5. Le lot conservé contient actuellement **27/27 jeux**, **175/175 niveaux gagnés**, **8551 commandes exécutées** et **3 réinitialisations**, comptées séparément.

## Provenance et réutilisation

WA30 reprend le reçu natif du lancement du **09/12/2026 à 22 h 04 min 48 (Recife, UTC−03)**, qui ne conserve aucun résultat final global. Son SHA-256 est `103b78702a706075006e4aba1f493728ef60ff8e16db3976c051467ec96eaf7b`. Les 4 866 fichiers d'exécution du checkout G sont encore propres et identiques à l'empreinte enregistrée avant ce lancement. Le contrôle indépendant `checkRun` valide ses neuf niveaux et leurs tickets.

Le checkpoint de départ et son empreinte avaient été retrouvés localement, hors de l’arbre `6f7c4cda` ; ils sont conservés dans cette archive sans être présentés comme des pièces déjà publiées.

Les 26 autres jeux sont collectés en série à partir du **09/12/2026 à 22 h 21 min 37 (Recife, UTC−03)**, avec un worker, depuis leur niveau 1, aux plafonds inchangés du vérificateur G. **Il s'agit d'un lot repris avec deux lancements, pas d'un run natif unique.** Les dix anciens reçus postérieurs à F, sans SHA enregistré, restent exclus de ce verdict.

## Contrôle final

La commande `npm run test:sic-continuity -- <26 fichiers de reçus pour 27 jeux>` s'est terminée avec le code **0**. Elle applique le vérificateur G d'origine à l'ensemble du roster, après les contrôles individuels exécutés dès chaque jeu. La collecte complémentaire et le contrôle final ont duré **2995.9 secondes** de temps mural ; la collecte complémentaire et ses contrôles individuels ont cumulé **2994.1 secondes**. Ce temps ne comprend pas le lancement WA30 antérieur. La durée cumulée compte une seule fois la cohorte commune AR25/HANO, qui produit un fichier pour les deux jeux.

Source propre avant/après et empreinte identique : **oui**. Empreinte des 4 866 fichiers : `a382c92e4bf901e3747545c7ae1dbe49d75e84de0ea07c08345fdbd6e042a107`. Arbre Git source : `7e5c2edee83e659f5e7c26c5361f078ed19718c2`.

| Jeu | Niveaux gagnés / présents | Commandes | Réinitialisations | Provenance |
| --- | ---: | ---: | ---: | --- |
| AR25 | 1/1 | 17 | 0 | Complément G |
| CGWL | 6/6 | 167 | 0 | Complément G |
| COLM | 6/6 | 103 | 0 | Complément G |
| DC22 | 6/6 | 630 | 0 | Complément G |
| ESCT | 6/6 | 118 | 0 | Complément G |
| ETAG | 6/6 | 274 | 0 | Complément G |
| GABA | 6/6 | 447 | 0 | Complément G |
| GRAV | 6/6 | 80 | 0 | Complément G |
| HANO | 1/1 | 6 | 0 | Complément G |
| LF52 | 10/10 | 713 | 0 | Complément G |
| LKEY | 6/6 | 119 | 0 | Complément G |
| LS20 | 7/7 | 393 | 0 | Complément G |
| PORT | 6/6 | 116 | 0 | Complément G |
| SIGN | 6/6 | 271 | 0 | Complément G |
| SK48 | 8/8 | 348 | 0 | Complément G |
| SNAR | 6/6 | 163 | 0 | Complément G |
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
| WEAV | 6/6 | 199 | 0 | Complément G |

## Preuves et limites

Le [manifeste détaillé](candidate-g-continuity-verification.json) fixe les empreintes, plafonds, niveaux et provenance de chaque reçu. [L’archive](candidate-g-continuity-verification-traces.tar.gz) conserve les reçus contrôlés, les journaux, les empreintes de source et le lanceur de reprise. Le contrôle porte sur les tickets réellement exécutés et leurs clôtures natives. Sur les niveaux concernés, il vérifie les poussées successives d’une même caisse et d’un même miroir, ainsi que la préparation continue précédant un transfert réussi. Ces obligations physiques sont contrôlées niveau par niveau ; des séries de marche ailleurs ne compensent pas leur disparition.

Le collecteur G utilise le maximum des plafonds d’actions de chaque jeu ; le vérificateur conserve ensuite le plafond propre à chaque niveau. Ce contrat local ne transmet ni plafond de temps actif par niveau ni timeout mural global. Sa réussite ne qualifie donc pas les budgets chronométriques d’une campagne stricte.

Ce résultat ne constitue pas la campagne G des 109 jeux et 708 niveaux. **F demeure la dernière campagne complète vérifiée.** Il ne modifie aucune note d’explicabilité ni admission de Why, Check ou Observed. Les reçus éditoriaux FT09, SPOR et ESCT restent distincts.

## Prochaine action

Conserver cette preuve exacte avec les reçus d’admission et de viewer ; la campagne G des 109 jeux reste à exécuter.
