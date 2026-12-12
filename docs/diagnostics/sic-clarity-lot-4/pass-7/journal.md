# Septième campagne · contrôle initial

Départ aa6ff4d08d3fcb1784c064a0b90c5675eb5da325. Main 1e48ce6c03513fe87ef14be3f751fe5031a7fd01 inclus, 103 commits devant. Intégration 68e774ac756073ea03e71441072f0e1adb42fbdd incluse dans main avec cinq commits de retard. Aucune admission nouvelle. Le vérificateur P6 reconstruit les 21 parcours. Les deux exports et la comparaison de signatures retrouvent 9 634 certificats, dont les 1 169 pertes anciennes. Ajouter au suivi les 178 de P6.

## Retours prioritaires

Sur les 873 retours réservés, SS02 en concentre 249, dont 238 qui commencent par « The controlled piece ». WA30 en a 174, AS66 100 dont 36 avec des ouvertures inchangées, FOGW 74, SC25 63, S5I5 47 et LS19 46. Ces sept jeux regroupent 753 réserves. Les phrases de début servent à orienter la lecture. Seul le triplet complet confronté à la scène et à l’hérité décide de la sélection.

### Contrôle avant gel

La première tentative 43881f6640d1aaab3e50b72008418f55e74cbf40 a rencontré une régression de ponctuation avant le rejeu natif. Le [test de position relative](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700108695/job/149697799692) impose de garder la position sur grille et son repère ensemble. La virgule des mesures en pixels a été limitée à cette unité. Le test a été conservé. Les 342 tests de 55 fichiers passent localement sur la correction. Les contrôles de cette première tentative, y compris la continuité 48700108656, sont exclus des résultats. La demande 48 relance tous les contrôles sur une seule source corrigée.

### Demande 48 · diagnostic des reçus sur 69478c025f7807fc963c1c806ea59395c6b9a4bd

[Parcours](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700841641) · 10 archives vérifiées par SHA-256. Le premier champ sans composition intervient sur WA30 L2 A74 (48e geste du niveau, archive 16482361032) et AS66 L4 A30 (1er geste, 16481711978). Les deux décisions comparent deux ouvertures par Up. Leurs vues publiques donnent un plateau final différent, aucune zone temporaire localisable et respectivement quatre et zéro correspondance de forme. Le reçu portait une propriété temporaire indéfinie. Le moteur exige des valeurs JSON explicites. La comparaison ne démontre aucune entrée. Les autres 19 jeux et le témoin terminent le parcours. SKBN et ZIPP partagent le lot interrompu avant Chromium.

[Continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700841635) · 28 tâches réussies sur 30. [oriented-delivery](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48700841635/job/149699738858) remonte exactement la même exception sur WA30 dans 16481769437. La consolidation refuse cette série incomplète. Aucun plafond atteint à ces deux arrêts.

### Demande 49 · contrôles avant gel

Omettre uniquement la propriété temporaire en l’absence de rectangle démontré. Le test échoue avant correction, puis passe sur quatre cas incluant un changement dispersé et une région localisée. GRIL A51 et A55 comportaient aussi un défaut d’accord quand trois cartes d’une seule couleur restaient possibles. Reproduit et corrigé au moment de composer le sujet compté. Le singulier, le pluriel et les listes de plusieurs couleurs sont vérifiés. Aucun changement du choix, du registre ou des budgets. Réutiliser la demande 48 pour confronter les textes et les préfixes. Une source exécutable modifiée impose une nouvelle empreinte commune aux 21 parcours, au témoin et à la continuité.

### Première lecture du gel 388cb6665077293a13a6cbaab48cc4a8b081c6d9

Le [contrôle oriented-delivery](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722507/job/149712881719) réussit. Les 393 commandes de LS20 retrouvent les mêmes images avant et après, ainsi que les mêmes formulations que dans la demande 48. Les groupes validés du [suivi](../progress.md) ont passé les 343 tests, le contrôle TypeScript et le rejeu. Les comparaisons compactes sont reconstruites à partir de chaque archive après vérification de son SHA-256. Les textes, la couleur et les légendes du panneau sont contrôlés à part. Ces résultats ne valent pas encore qualification.

### Fin des dix groupes sur 388cb6665077293a13a6cbaab48cc4a8b081c6d9

Les [dix archives](artifacts.json) correspondent à un seul code exécuté. Les [reçus](receipts.json) retrouvent les 21 parcours et LS20, les budgets, les effets physiques et les préfixes de chaque niveau. Le [contrôle entre gels](compare-runs.mjs) confronte les 3 605 gestes disponibles sur les [dix archives initiales](request-48-artifacts.json) à la demande 49. Les commandes et les deux images de chaque geste coïncident. Deux reçus sont réparés, deux accords sont corrigés sur GRIL. La durée des groupes va de la première à la dernière ligne de leurs journaux. Dix groupes simultanés au pic, 560 secondes au mur et 3 512 secondes cumulées, avec installation et contrôles.

Les [comparaisons](examples.md) distinguent l’hérité, P6 et P7. Elles couvrent les 447 gestes ciblés et chaque nouvelle proposition. Le contrôle a visité 455 lignes avec les huit destinations des liens. Les 11 646 textes et leur couleur sont reconstruits et comparés aux empreintes de Chromium. La qualification et la continuité doivent encore être vérifiées avant la remise.

### Qualification sur 471a1db7d4b74a9f7c481edb04a47c7444f9aed5

La [première qualification](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48706269156/job/149718153556) s’arrête avec un seul retour sans clause unique. AS66 A21 mesure 210 pixels modifiés, dont une région de 128 pixels. Le verdict « The return contradicted the prediction after Down. » provient d’une autre clause. Le panneau conserve l’hérité. On retire uniquement cette nouvelle proposition Observed. Ni la preuve, ni la règle de qualification, ni le code du jeu ne changent. La demande corrigée réemploie le gel 388cb666 et exclut toute reprise de certificat de la tentative rejetée.

### Qualification sur 5e3534843e4054b284eb31a31ec59d196cd1b598

La [qualification](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48706639467) rattache les 9 762 propositions aux reçus de la demande 49. Aucune clause en attente. L’[archive 16484265579](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48706639467/artifacts/16484265579) a été vérifiée, puis l’intégralité des champs avant compactage. Les 9 634 positions de la sixième campagne gardent les empreintes des observations publiques correspondantes. Les 6 961 signatures stables et les 2 673 renouvelées sont distinguées dans les [contrôles](admissions.md). Les paquets P6 restent intacts.

Les 470 retours à l’orange concernent 235 gestes. Contrôle par [recalcul des signatures](audit-orange.mjs) avec les groupes 3, 6 et 7 des deux campagnes. Le Why change de construction pour chacun de ces gestes. Sur 212 d’entre eux le texte change aussi. Les 23 autres Why sont identiques à la lecture, malgré la structure différente. Pour chacun des 235 Check, la question et sa propre clause sont identiques. Dans le calcul hors production, remplacer seulement la clause de justification dans le choix capturé par celle de P6 retrouve exactement les 235 signatures antérieures. Aucune signature de remplacement n’est installée.

### Contrôle après qualification sur 2b2eca5ebac33b916c6d16c8ebcc682958beeebe

La [consolidation](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722507/job/149721800741) valide les 175 lignes de référence. Les 30 tâches sont réussies. Les [143 budgets](limits.json) des 21 jeux et du témoin ont été contrôlés séparément. La [synchronisation](sync.json) trouve main 1e48ce6c03513fe87ef14be3f751fe5031a7fd01 déjà inclus. La modification finale ne touche que le dossier documentaire. Prochain contrôle, l’intégrité de la remise, puis CN04 A39 et A52 dans la campagne 8.
