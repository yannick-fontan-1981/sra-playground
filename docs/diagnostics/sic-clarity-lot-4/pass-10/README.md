# SIC · lot 4 · campagne 10

**10 065 propositions certifiées sur 11 646 champs.** Les 9 942 positions de P8 et les 84 ajouts de P9 sont conservés. 39 ajouts en P10. AS66 et SS02 progressent après relecture. HANO et PORT conservent 4,7/5.

[Notes et réserves des 21 jeux](review.md) · [Comparaisons](examples.md) · [Affichage réel](playground.md) · [Longueurs](length.md) · [Reproduction](evidence.md) · [Suivi](../progress.md)

| Champ | P9 | Textes modifiés | Ajouts | P10 | Réservés | Blancs | Orange |
|---|---:|---:|---:|---:|---:|---:|---:|
| Why | 3 028 | 57 | 33 | 3 061 | 821 | 754 | 3 128 |
| Check | 3 775 | 41 | 5 | 3 780 | 102 | 982 | 2 900 |
| Observed | 3 223 | 12 | 1 | 3 224 | 658 | 3 | 3 879 |
| Total | 10 026 | 110 | 39 | 10 065 | 1 581 | 1 739 | 9 907 |

Chaque geste reçoit trois verdicts indépendants. La colonne « Textes modifiés » compte les textes qui diffèrent de P9, y compris les candidats déjà certifiés. Les chiffres d’affichage concernent les textes effectivement lus dans Chromium. Le registre commun reste intact. Les 1 581 champs réservés et les 8 326 propositions en attente d’admission commune s’affichent en orange. Les 1 739 champs blancs et les 9 907 champs orange gardent leur texte et leur statut. Les améliorations de cette branche portent donc sur les propositions, sans changement visible sur le site.

## Ce qui a changé pour la lecture

- **AS66 et WA30.** Le contrôle des deux ouvertures passe de 188 à 162 caractères. À AS66 A126, le suivi de deux pistes montre le passage au bord opposé aux images 8 et 9, puis l’arrêt de la pièce mobile. Les trois images de A127 la montrent immobile. Sur WA30 la trace de L6 commence au plateau de A327, montre le retrait à A328 et s’arrête à A338. À A381, en L7, le porteur observé ne peut être identifié à celui de L6.
- **GARE et SS02.** Le Check de GARE A51 garde la direction, les sept transferts et les deux emplacements déterminants en 213 caractères contre 434. Les 18 Why de SS02 distinguent la transformation de l’eau et l’entrée sur l’appui. La vérification mesure les neuf pixels de la case, puis les cinq pixels de la pièce et les quatre coins encore visibles.
- **LS19.** Les onze Why de A189–199 relient le sens du quart de tour aux deux échéances. Quinze autres Why raccourcis restent en réserve. L’hérité y conserve l’avantage de la concision et le rappel de la couleur. Neuf retours mesurent le sens horaire sur 81 pixels.
- **MIND, PIPE et FOGW.** Les lectures concurrentes des marques donnent 16 puis 62 réponses possibles, au-delà des bornes de cinq et 23 calculées avec la règle initiale. Six essais de PIPE comparent les désaccords successifs. FOGW A60 rattache deux échecs au couple exact de lieu et de tour.
- **Autres jeux.** Les contrôles d’images précisent les limites des retours. Dans SKBN l’image finale manque. Dans HPDL les dernières unités sont marquées ensemble. Dans CRAF le dernier point disparaît à la sélection et le logement se remplit plus tard. Les treize jeux de cette revue complémentaire conservent leurs notes.

Les axes sont clarté, fidélité, enchaînement, preuves et couverture décisive. La moyenne est arrondie au dixième. Seule la couverture est calculée automatiquement. Les autres appréciations sont éditoriales, sans essai auprès de joueurs. Un nombre plus élevé de certificats ne déclenche aucune augmentation.

## Validation sur la [source commune](https://github.com/yannick-fontan-1981/sra-playground/commit/624869f487da6920fee4a550ab6c0ce8a742c078)

Les [dix groupes](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48798461780) conservent les 143 plafonds, les commandes, les préfixes et les effets physiques. Les 21 jeux commencent à L1 et terminent 136 niveaux en 3 882 gestes avec un worker par parcours. LS20 conserve sept niveaux, 393 gestes et 1 179 comparaisons identiques. Le typage complet et les 489 tests ciblés passent dans chaque groupe. Les tests ne sont comptés qu’une fois. Sur la source locale, le contrôle TypeScript complet avait épuisé la mémoire. Les treize fichiers de production modifiés avaient passé le typage ciblé.

Le [premier passage](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48798461780/job/150029861155) a atteint A609 en 51 001 ms. Les 609 commandes et leurs images initiales et finales concordent avec P9. Seul le groupe WA30 a été relancé. Le [second passage](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48798461780/job/150038460687) termine L9 en **41 203 ms sur 51 000**, soit 9 797 ms de marge. Le plafond ne change pas. Les [essais incomplets](attempts.json) restent exclus de la qualification. La marge varie selon l’exécuteur.

Chromium a vérifié les textes et couleurs des 11 646 champs. Le contrôle ciblé porte sur 620 décisions et 9 renvois, soit 1 887 champs et 1 872 images. Les [comparaisons](examples.md) couvrent 643 gestes, dont chaque texte modifié.

La [continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48798461668) réussit ses 30 tâches, dont 872 tests de contrat. Les 27 parcours totalisent 175 niveaux contrôlés, 8 551 commandes et 4 945 poursuites. SS08 et SS09 ont en outre chacun un parcours complet de huit niveaux.

La [qualification](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48802809930) donne 10 065 certificats, zéro refus. L’[archive 16532145784](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48802809930/artifacts/16532145784) fournit les 21 paquets et les pièces complètes. Sur les 10 026 antérieurs, 9 798 signatures restent identiques et 228 sont renouvelées. [Deux cohortes](orange-audit.json) restent séparées, 118 pertes de P8 et 1 817 antérieures. Aucune perte nouvelle ni en P9 ni en P10.

Deux fichiers de tests de formulation extérieurs à la sélection, `sic-choice-radial-rationale.test.ts` et `sic-radial-opening-finding.test.ts`, comportent six cas en échec dès la tête 9206fa1f. Ils attendent une énumération plus longue des ouvertures. Leurs assertions historiques sont intactes. Les six tests ciblés de PIPE passent.

## Temps et synchronisation

[Durées](timings.json) du début des tâches jusqu’à la qualification et à la continuité incluses, 25 min 21 s au mur, pic de 13 tâches. Les dix groupes retenus totalisent 58 min 52 s avec un pic de 9. Avec les essais interrompus, 66 min 12 s. Temps actif des parcours retenus, 19 min 38 s. Le workflow d’intégrité ajoute le temps jusqu’au contrôle final.

[Contrôle après validation](sync.json) sur main `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`, déjà inclus, aucun retard. Les quatre registres de la branche restent identiques à main. Les 12 285 signatures hors lot sont conservées. Aucun changement de production depuis le gel. Aucune fusion vers main ni publication du site.
