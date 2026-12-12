# Journal de contrôle

Les sources ci-dessous sont les commits effectivement poussés. Les résultats des commandes et les grandes matrices sont dans les artefacts de chaque exécution. Une tentative arrêtée avant le rejeu ne compte aucune commande.

| Série | Source | Contrôle |
| --- | --- | --- |
| 29 | `19b8f60eece13c8ce3ea5d9358547e2121262ac1` | [SKBN et SK48](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48631332344) · 109 et 348 gestes conformes. Chromium, 30 champs orange et 28 images. Sur SKBN L5 A89/20 puis A90/21, les deux Check donnent l’arrivée du personnage puis celle de la caisse. A90 ne confirme toujours pas le remplissage final. Provisoirement 106/109/102 sur les trois champs, 10 orange. |
| 30 | `1d4ca6e674eff5a48c064d79c346fe0fb5efa753` | [Typage](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48631867630) · preuve de franchissement facultative. Vérifier sa présence. |
| 31 | `429c6e2369a2d43d5192e4b15f1f1abd9191b09c` | [Tests](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48632728780) · 35/36, une majuscule initiale manquait dans une assertion. |
| 31b | `59a57c18af80d2e2f5abcbf2029f437d7ab4aa61` | [Rejeu et visualiseur](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752) · surveiller le départ au centre sur AS66 L7 A127/11, l’essai de LS19 L6 A174/1 et le transfert de SS02 L5 A252/66. |
| 32 | `4767bfb8ca7c868fdead641ec7bf1b780a89f93f` | [Autres familles](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862) · rouvrir CN04 L6 A202/11, CRAF L1 A7/7 et A9/9, HANO L4 A42/12 et MIND L6 A93/24. |

Les trois producteurs en attente au départ ont leurs lecteurs de mesures et leurs contre-épreuves sur la branche du lot. Le témoin de rotation est lié à la première mesure discriminante. Pour le transport, l’état au-delà du préfixe appartient au plan. Pour le contact, l’arrivée du personnage et celle de la pièce restent deux questions séparées.
## Résultats retenus

Le groupe 31b de WA30 s’est arrêté à A607, locale 60 du niveau 9. La mesure de 51 002 ms dépasse la limite de 51 000 ms. Le reçu incomplet n’entre dans aucun total. Les jobs réussis de 31b gardent leurs propres preuves malgré le statut global en échec. Le premier contrôle TypeScript et la première assertion de casse ont été corrigés avant les mesures retenues.

| Série | Source | Verdict |
|---|---|---|
| 31b | `59a57c18af80d2e2f5abcbf2029f437d7ab4aa61` | 9 jeux retenus. Les témoins SK48, LS20 et TR87 ont les mêmes commandes, effets publics, préfixes et budgets que F. SC25 est remplacé par la série 32. |
| 32 | `4767bfb8ca7c868fdead641ec7bf1b780a89f93f` | 10 jeux retenus après remplacement de S5I5 par la série 37. |
| Continuité | `7547af271f0dcc508281d49bc7989208fb01a94f` | [30 tâches réussies](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634426908) sur les producteurs de la série 32. |
| 33 | `097824bf7ff6e2379d95243db7f593fe77a6b5fe` | [WA30](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48636337796) complet depuis L1. Le dernier niveau réussit en 42 396 ms actives, avec le même budget. |
| 34 | `0ad81aac8b1e2f2a87e9aafe97d8aa051481dedd` | [Extraction](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48636572225) des matrices de GARE et GABA conservées en 31b. Aucun nouveau geste. |
| 35 | `6e850fcfc8b83112b8c8bea75365077a3b0941f7` | [Premier rapprochement sur 20 jeux](first-20.md). |
| 36 | `a0020f5d7876f70ec6d77989d5a23da98963f716` | [Vérification de 21 matrices](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48640025217). 303 gestes distincts dans le visualiseur à cette étape. |
| 37 | `e80fcf39bcfdd0e734c670d9c0bf31547b832eef` | [S5I5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48641289155) depuis L1. 62 Why reformulés. Sept repères distincts supplémentaires. |
| 38 | `6b36d4bb86d86144e9d445bab7417cfd5c18aa80` | [Vérification finale](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48642295843) et [nouveau contrôle des reçus protégés](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48642296604). |

### Décompte des séries sans doublons

Les colonnes par champ indiquent le nombre de propositions en blanc puis le nombre en orange, avant et après revue. Pour chaque jeu, la dernière étape valide détermine sa ligne dans le [bilan par jeu](README.md).

| Série | Jeux retenus | Niveaux | Commandes | Why B/O | Check B/O | Observed B/O |
|---|---|---:|---:|---|---|---|
| 31b | GRIL, GARE, PIPE, AS66, GABA, LS19, SERI, SKBN, SS02 | 61 | 1863 | 370/1493 → 847/1016 | 785/1078 → 1673/190 | 624/1239 → 1314/549 |
| 32 | CN04, CRAF, FOGW, HANO, HPDL, MIND, PORT, SC25, TICT, ZIPP | 58 | 1154 | 1098/56 → 1118/36 | 1123/31 → 1125/29 | 927/227 → 951/203 |
| 33 | WA30 | 9 | 613 | 516/97 → 519/94 | 592/21 → 592/21 | 288/325 → 419/194 |
| 37 | S5I5 | 8 | 252 | 252/0 → 252/0 | 252/0 → 252/0 | 205/47 → 205/47 |

### Tests et continuité

Les groupes retenus ont validé TypeScript, les tests ciblés et le rejeu natif. Les [sources, tests et témoins](runs.json) sont indexés par job. Les 21 parcours respectent le niveau initial 1, un seul worker, les commandes, les effets physiques, les préfixes et les budgets. Les listes de preuves de GARE et PIPE diffèrent respectivement sur 25 et 43 commandes. Cette différence de cardinalité explique la différence de l’empreinte d’effet enrichie. Les images avant et après, comparées une à une, restent les mêmes. Aucun choix manquant ni référence future, étrangère ou introuvable dans les compteurs natifs des 21 parcours. La preuve ne garantit pas à elle seule la justesse de l’interprétation.

Les trois témoins apportent 21 niveaux et 940 commandes séparés. SK48 L2 A52/33 vérifie la révision de l’approche. LS20 contrôle le transfert aux réserves et TR87 les effets sur une autre famille. La campagne de continuité compte **27 jeux, 175 niveaux, 8 551 commandes et 4 945 poursuites**. Le [résultat par niveau](continuity.json) est identique à celui de la [passe précédente](../continuity-pass-2.json). Les deux campagnes complètes SS08 et SS09 ont leurs tâches distinctes dans les 30 contrôles. Le rapprochement des 26 cohortes exclut leurs commandes du total de 8 551.

La seule différence dans les sources du moteur entre le contrôle de continuité et le dernier rendu est `src/sic/choice-gauge-rationale.ts`. S5I5 est hors des 26 cohortes protégées. Son rejeu natif indépendant couvre 252 gestes. Le contrôle 38 a vérifié le SHA d’origine et les empreintes des 26 artefacts, puis réexécuté `npm run test:sic-continuity` sur ces reçus. Les 175 triplets (niveau, commandes, poursuites) concordent. Le second contrôle n’est pas un nouveau rejeu natif des 27 jeux.

### Durées et parallélisme

- Sur les onze groupes éditoriaux qui alimentent les comparaisons, les reçus s’étendent sur 39 min 01,666 s, avec un pic de 6 groupes et 32 min 31,312 s cumulées entre début et fin des séries. Ces fenêtres comprennent les tests et les gestes répétés. Les 21 parcours uniques totalisent 1 088,061 s actives. Ils proviennent de quatre sources, contrôlées et comptées séparément.
- Pour la continuité, les horodatages de la première à la dernière ligne des 30 tâches donnent 37 min 02,312 s de temps mural, avec un pic de 7. Les 28 tâches de rejeu, y compris les deux tâches d’acteurs, représentent ensemble 1 h 31 min 11,289 s de jobs, préparation et archivage inclus. Le cumul des 30 tâches est de 1 h 38 min 07,251 s. Les fenêtres ne comprennent pas l’attente précédant la première ligne.
- Le contrôle complémentaire du rendu se termine le 10 décembre à 20 h 40 min 05 s UTC. Les temps du visualiseur, des reprises et de la continuité ne sont pas imputés au budget actif d’un niveau.

## Reprise après la PR #320

La référence finale est la [campagne sur la fusion](merged/README.md). Les neuf groupes et la continuité ont été relancés sur `fd9dba0f098b5098c097f22a7dc8438ed3ffcbc2`. Les nombres ci-dessus restent ceux des étapes antérieures. Ils ne sont pas additionnés aux résultats après synchronisation.
