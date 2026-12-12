# SIC · lot 4 · huitième campagne d’explicabilité

**180 formulations supplémentaires sont qualifiées. Les 9 762 positions de la campagne 7 sont conservées.** Les 21 jeux terminent les mêmes 136 niveaux et 3 882 gestes depuis L1. Les notes de AS66 et LS19 progressent de 0,1. Les dix-neuf autres notes sont maintenues.

[21 notes et réserves](review.md) · [619 comparaisons](examples.md) · [Couleurs dans Chromium](playground.md) · [Certificats](admissions.md) · [Journal](journal.md) · [Suivi](../progress.md)

## Résultats de lecture

| Champ | P7 qualifié | P8 qualifié | Réservé | Texte modifié |
|---|---:|---:|---:|---:|
| Why | 2 928 | 2 991 | 891 | 90 |
| Check | 3 734 | 3 773 | 109 | 88 |
| Observed | 3 100 | 3 178 | 704 | 268 |
| Total | 9 762 | 9 942 | 1 704 | 446 |

La sélection porte sur 85,37 % des 11 646 champs. Les [notes](review.md) reprennent cinq axes. Les quatre premiers résultent d’une relecture comparative, sans étude auprès de joueurs. La couverture décisive est mesurée sur les journaux. Les améliorations ne justifient aucune augmentation automatique.

- **AS66 A21.** La mesure conserve 210 pixels modifiés et localise le groupe principal de 128 pixels. Elle réfute précisément l’arrêt attendu en (22,52) après Down. Les Why de A35–60 et A65–75 distinguent les commandes non testées dans la disposition actuelle et les essais réalisés sur les dispositions antérieures. Les Check montrent les ouvertures à observer. Les Observed gardent séparés contrôle direct et entrée. A19 et A83 restent réservés, l’hérité conserve le rectangle suivi.
- **WA30 A612–613.** A612 distingue neuf réceptions occupées de huit pièces au repos. L’image 1 de A613 montre la bordure passant du noir au gris foncé en ligne 6, colonne 8. Elle prouve neuf repos sur treize réceptions visibles, sans établir tout le plateau final. Les retours hérités de A74–80 restent plus courts. À A381, l’hérité garde le retrait antérieur d’une pièce de réception.
- **SS02 A542.** Le déplacement et le décalage rouge précèdent les trois appuis maintenus et le passage ouvert. Le contrôle direct reste incertain. Les 42 nouveaux Observed retenus conservent les preuves de déplacement et les appuis mesurés.
- **LS19 A175.** Les renvois A41–42 établissent le passage du blanc au cyan, à forme inchangée, en (37,45). Le prochain contact en (9,45) reste non vérifié.
- **GABA A357.** Left et Right prennent neuf gestes pour rejoindre la même position. Le choix de Left reste un départage, distinct du coût complet.
- **CN04, SC25, CRAF et MIND.** Les retours CN04 localisent les marqueurs et les pièces encore à mesurer. SC25 compte les marques retenues avant le clic. CRAF attribue deux copies à deux usages. MIND garde la borne du dernier essai jusqu’à la soumission quand la ligne et les indices correspondent toujours. À A75, 7 776 réponses restent possibles avant la réponse, avec au plus 155 prévues après un rejet.

La [revue des 21 jeux](review.md) décrit les autres décisions. Les [619 comparaisons](examples.md) incluent les 554 décisions Chromium et les ajouts qui en dépassent l’échantillon. Les 1 704 réserves gardent l’hérité en orange.

## Affichage et admissions

Chromium lit **1 739 champs blancs et 9 907 orange**. Parmi les orange, 8 203 sont des propositions certifiées et 1 704 des réserves éditoriales. Les quatre registres communs restent inchangés.

L’audit conserve séparément les 1 347 pertes anciennes et les 470 de P7. Il vérifie aussi 118 pertes nouvelles, WA30 108, SC25 huit et MIND deux. Parmi elles, 71 phrases sont identiques. Leur contexte signé ou la structure de leur clause a changé. Les [1 935 positions cumulées](orange-audit.json) attendent le rapprochement commun. Aucun rétablissement automatique de blanc.

## Preuves sur la source commune

Le gel est [e0c97021](https://github.com/yannick-fontan-1981/sra-playground/commit/e0c97021dd0fabcbca847458fc90c253f2dbac7d). La tête documentaire peut avancer sans modifier les fichiers exécutés.

| Contrôle | Résultat et preuve |
|---|---|
| Parcours depuis L1 | [48712242669](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48712242669), 21 jeux, 136 niveaux, 3 882 commandes et LS20, sept niveaux, 393 commandes |
| Budgets | [143 plafonds originaux](limits.json), [empreintes et références natives](budgets.json), tous respectés |
| TypeScript et tests ciblés | 356 tests réussis, répétés dans les groupes sans addition des répétitions |
| Chromium | 554 décisions, huit renvois, 562 visites, 1 686 champs ciblés et 1 672 images, avec contrôle complet du texte et des couleurs des 11 646 champs |
| Qualification | [48713889079](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48713889079), 9 942 propositions liées, aucun refus |
| Conservation P7 | [9 762 positions](preservation.json), 9 402 signatures identiques et 360 renouvelées, images publiques conservées |
| Continuité | [48712242631](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48712242631), 30 tâches, 872 contrats, [175 lignes](continuity.json), 8 551 commandes et 4 945 poursuites, effets physiques conservés |
| Archives | [Dix groupes et qualification](artifacts.json), [28 archives de continuité](continuity-artifacts.json), empreintes SHA-256 enregistrées |
| Intégrité de la remise | [Workflow dédié](https://github.com/yannick-fontan-1981/sra-playground/actions/workflows/sic-lot4-verify-pass8.yml?query=branch%3Acodex%2Fsic-clarity-lot-4), vérification du SHA documentaire et horodatage final |

Les [temps](timings.json) donnent 23 min 40 s entre la première tâche du gel et le dernier contrôle de continuité, avec un pic de 13 tâches. Les dix groupes occupent 58 min 21 s cumulées de runners, dont 19 min 3 s d’activité mesurée des jeux. L’archive du contrôle d’intégrité prolonge le temps mural jusqu’à son propre achèvement.

Le [premier essai](first-attempt.json) s’arrête sur WA30 après A609 au plafond de 51 s du niveau 9. Le second gel termine ce niveau en 40 199 ms. Aucun budget n’a été augmenté. Les reçus de la première source restent séparés de la qualification finale. Le [journal](journal.md) explique aussi l’interruption de l’environnement local et la correction du motif de réfutation.

## Synchronisation après validation

La [vérification distante](sync.json) confirme main 1e48ce6c03513fe87ef14be3f751fe5031a7fd01 déjà inclus et zéro commit de retard. Aucun nouvel apport de main à intégrer. Les quatre fichiers d’admission correspondent à main. Les 12 285 signatures des autres lots sont intactes. Après le gel, les changements hors diagnostic concernent uniquement les workflows de qualification et d’intégrité. Aucune fusion vers main et aucune publication du site.

## Campagne suivante

Examiner les 1 935 pertes dans l’intégration commune sans changer les admissions du lot. Prioriser AS66 A19 et A83, les jonctions temporaires, WA30 A381 et la brièveté des retours A74–80, puis les répétitions de SS02. Reprendre les autres jeux selon [review.md](review.md). Réutiliser les reçus de 48712242669 avant tout nouveau rejeu.
