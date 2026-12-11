# SIC · lot 4 · campagne 10 terminée

[Bilan](pass-10/README.md) · [Notes et réserves des 21 jeux](pass-10/review.md) · [643 comparaisons](pass-10/examples.md) · [Preuves](pass-10/evidence.md) · [Journal](pass-10/journal.md) · [Suivi P9](history-pass-10.md)

## État vérifié

Branche `codex/sic-clarity-lot-4`. Départ 9206fa1f20cc7691bc005baadd1a8ef8cc2f5ae8. Source de production commune **624869f487da6920fee4a550ab6c0ce8a742c078**. Tête poussée et vérifiée avant le bilan **73a817b2b64dc4aa743a9e2897028524c8c0f1bd**. [Synchronisation](pass-10/sync.json) après validation avec main 1e48ce6c03513fe87ef14be3f751fe5031a7fd01 déjà inclus. Aucun changement de production après le gel. Les quatre registres sont identiques à main. Les 12 285 signatures hors lot sont intactes. Aucune fusion vers main ni publication du site.

- [Parcours et Chromium 48798461780](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48798461780). 21 jeux depuis L1, 136 niveaux, 3 882 gestes. LS20 sept niveaux et 393 gestes. Les 143 plafonds originaux, les préfixes et les effets physiques concordent. TypeScript et 489 tests réussis. 620 décisions, neuf renvois, 11 646 champs. Seul le groupe 0 a été relancé. WA30 L9 s’est arrêté à A609 puis a terminé en 41 203 ms sur 51 000.
- [Continuité 48798461668](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48798461668). 30 tâches réussies, 28 archives vérifiées, 872 tests de contrat, 175 niveaux et 4 945 poursuites sur 27 parcours.
- [Qualification 48802809930](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48802809930). Archive 16532145784. Les 10 026 positions de P9 et 39 ajouts donnent 10 065 certificats sans refus. 33 Why, cinq Check et un Observed de plus. [Manifeste](pass-10/artifacts.json).
- [Intégrité de la remise](https://github.com/yannick-fontan-1981/sra-playground/actions/workflows/sic-lot4-verify-pass10.yml?query=branch%3Acodex%2Fsic-clarity-lot-4). Vérifier la dernière exécution et sa tête avant modification.

## Campagne 11

Reprendre les dix ZIP du run 48798461780, dont le groupe 0 de la tentative 2. Préserver tous les certificats et les admissions communes. 1 739 blancs et 9 907 orange en affichage réel. 1 581 réserves éditoriales. Aucune nouvelle perte de blanc en P9 ou P10. Revoir séparément les 118 pertes de P8 et les 1 817 antérieures, dont les six Why modifiés de PIPE.

Commencer par la marge WA30 L9 et les témoins A327–328, A338 et A381. Pour AS66 suivre le bord à A19 et la divergence de prévision à A127. Pour SS02 distinguer le premier appui des suivants à A85 et A131. Pour LS19 vérifier les quinze Why réservés et alléger A190–194. Continuer sur GARE A33–34 et A51, PIPE A14 et les autres priorités de [review.md](pass-10/review.md). Deux anciens fichiers de tests de formulation de PIPE présentent six échecs déjà reproduits sur la tête P9.

Pousser par petites séries, mettre à jour ce suivi et apprécier Why, Check et Observed séparément. Garder l’hérité meilleur. Viser 4,7 sans rehausse automatique. Terminer sur une source commune avec les 21 parcours depuis L1, LS20, les budgets originaux, la continuité et Chromium. Relancer uniquement les groupes en échec sur la même source. Synchroniser ensuite depuis main, vérifier la source combinée si elle change et préserver les autres lots. Ne pas fusionner vers main.
