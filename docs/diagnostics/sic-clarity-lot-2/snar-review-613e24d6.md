# SNAR — revue différentielle native au 613e24d6

## Périmètre et reprise

Source **613e24d6e7282022f69b0029a8352297a895907f**, [run 48497681757, job 148983920405](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48497681757/job/148983920405), artefact **16377702153**, SHA-256 **d006461328e56b30f83d86944bc30bf405789e9ac55c073d5940a7d54db3ac58**.

Depuis le niveau 1, les **163 actions des six niveaux** reproduisent les préfixes F **16 / 24 / 23 / 36 / 35 / 29** et la trace **40b06f85374db265048d2038dc306694100f2092255abc2059fea4e09f79169b**. Les fins sont A16, A40, A63, A99, A134 et A163. Le typage et les tests du run réussissent. Aucun Why manquant, choix invalide, lien introuvable, futur ou étranger. Aucune admission commune n’a été modifiée.

Cette exécution vérifie le [correctif de sérialisation](./snar-runtime-json-fix.md) qui remplace les absences par des valeurs JSON explicites. Le run **48496073860** sur **4e97bc54** reste un échec avant le premier retour acquis ; il ne compte pas parmi les relectures réussies.

La [base des verdicts 613e](./snar-field-review-613e24d6.json) contient chaque triplet composé et hérité, les faits, les références connues avant l’action, les hashes des textes et des clauses, et les offsets des lignes exécutées/acquises. Elle est comparée à la [revue a738](./snar-field-review-a7382ae9.json) sans changer la note de cette source antérieure.

**Prochaine action exacte :** publier les correctifs propres du mouvement retenu et du détour, puis rejouer SNAR depuis L1 dans la petite série SK48/SNAR. Vérifier les six préfixes F et la trace. Comparer à cette base les champs réellement modifiés, notamment les Why A8/A10 et A123/A149/A158/A159, ainsi que les références brutes A12/A16. Tant que ce nouveau reçu n’a pas été lu, aucune amélioration supplémentaire n’est créditée.

## Comparaison des trois champs

Les actions sont traitées dans leur ordre natif. Les **152 Why et 81 Check modifiés** ont été relus face à l’hérité de la même action. Les **11 Why, 82 Check et 163 Observed** identiques ont gardé la lecture de la source a738 après comparaison exacte ; les 163 triplets hérités sont identiques. Les alternatives d’Observed sont exclusives : Playground en affiche une, elles ne doivent pas être concaténées.

| Champ | Proposition favorable sur le texte | Maintien orange |
| --- | ---: | ---: |
| Why | 156 | 7 |
| Check | 162 | 1 |
| Observed | 0 | 163 |

Une proposition favorable n’est pas une admission blanche. Les Why réservés sont **A8, A10, A105, A123, A149, A158, A159**. Le Check réservé est **A140**. Les Observed génériques perdent encore la provenance physique du retour ; conserver l’hérité en orange ne certifie pas chaque formulation héritée.

## Le premier lien décisif : attendre, puis traverser

**Niveau 1, A6 → A11.** La pièce blanche arrive en [3,2] pendant A6. L’obstacle passe alors de [4,4] à [4,3]. A7 révèle la carte ; l’obstacle reste en [4,3]. Au moment d’A8, prolonger son dernier mouvement menace la traversée [4,2]. A8 attend donc, puis A9 et A10 observent une traversée réellement occupée. Au retour A10, l’obstacle quitte [4,2] pour [4,3]. A11 entre dans la traversée : même position courante de l’obstacle qu’à A8, direction retenue opposée.

L’hérité d’A11 disait seulement : « The known opening at row 3, column 5 brings the piece closer to the exit. » Le nouveau Why ajoute le fait utile : « The return of action 10 showed that the tracked obstacle moved from row 3, column 5 to row 4, column 5. » Il sépare ensuite l’absence de projection vers la traversée et l’absence d’occupation actuelle. Le garde `obstacleGate` conserve [4,2] → [4,3], les références de révision **10 → 11**, `approaching=false` et `occupied=[]`. Ces faits expliquent le passage maintenant.

**Réserve sur A8 et A10.** Les positions sont justes mais les dates du mouvement ne le sont pas. A8 attribue au retour A7 le déplacement acquis à A6 ; A10 attribue au retour A9 le déplacement acquis à A8. Les plateaux observés le contredisent. A8 conserve `revision:6:frame:23df4de1fdb8fddf` → `revision:8:frame:7228eedda2d6d0ea` alors que le déplacement s’achève à `revision:7:frame:7a3504b9e50c1159`. A10 conserve les révisions 8 → 10 alors que le mouvement s’achève à `revision:9:frame:f203f088d1cad7e5`. A12/A16 présentent aussi une paire trop large dans les données, sans la verbaliser. Le [correctif propre proposé](./snar-motion-evidence-fix.md) fige les deux références au moment du mouvement ; la lecture courante reste distincte.

## Enchaînements relus par niveau

- **L1, A1–16.** Les impulsions localisent le tronçon inconnu, la réserve et la destination. À A2, le Check hérité demandait que la suite reste ouverte. Le composé a738 ne conservait que la comparaison à la carte ; le nouveau rétablit « Check whether the following cells of the route remain open. » A15 teste une entrée non mesurée. A16 distingue atteindre la sortie et obtenir l’avancement officiel.
- **L2, A17–40.** A25–29 sépare approche, occupation et libération. Après le refus de gauche à A33, le Why A34 remplace un détour vague par « The return of action 33 showed that the controlled piece did not enter the cell at row 2, column 5 with Left. » La carte du modèle exclut ensuite [4,1] et la route choisit [5,2]. `entryRejection` conserve l’origine [5,1], la cible [4,1], la commande et les révisions 33 → 34. La phrase ne transforme pas cet échec en règle permanente du jeu.
- **L3, A41–63.** A49–51 établit que le passage n’est plus occupé. A58 et A60 rattachent leurs nouvelles entrées aux deux refus effectivement acquis, A57 et A59. Chaque refus est effacé après le retour suivant ; aucune ancienne exclusion n’est attribuée à un nouveau refus.
- **L4, A64–99.** A67/A68 montrent les deux impulsions puis la dernière impulsion disponibles pendant les attentes avec Space. Les preuves confirment 2 → 1 → 0 ; le texte ne promet pas que Space préserve la réserve. A70 puis A72 justifient le passage par les changements de position retenus. A81/A85/A86/A88 reprennent le dernier refus qui a changé la carte. À A85, le motif générique déplacé ne prouve pas le déplacement de la pièce blanche : son entrée a échoué.
- **L5, A100–134.** A104 indique maintenant « The observed obstacle occupies the next crossing at row 7, column 6. » Le fait [5,6] apparaît dans l’occupation courante, pas dans les prévisions. A112–114 et A126 respectent aussi cette distinction ; A121–122 séparent la patrouille présente de la prévision. Le Check A111 retrouve l’alternative « remains … or … continues » au lieu de demander simultanément l’arrêt et la poursuite. À A105, la nouvelle traversée [6,7] est clairement située, mais le changement depuis [5,6] après A104 n’est pas expliqué par un fait de reclassement ; Why reste orange.
- **L6, A135–163.** A135–139 explique pourquoi garder trois impulsions jusqu’au passage fermé [4,7], puis essayer son ouverture. À A140 le Check localise bien l’entrée, mais demande aussi les cellules suivantes d’un segment qui n’a qu’un seul pas ; maintenir orange. À A142 le but n’est plus la cellule occupée [8,7] : « to prepare the entry of the cell at row 8, column 10 » vise [9,7], première étape retenue. Quatre cases inconnues parmi les cinq prochaines se distinguent des huit inconnues sur le suffixe complet. A144–146 décrit un intervalle de trois tours entre déplacements, sans conclure à un cycle spatial complet. Le compteur de pause passe de 3 à 2 puis 1 sans consommer d’étape de marche. A147 vérifie la levée du garde avant d’entrer. A163 distingue l’arrivée de la validation officielle dans Check ; le nouveau résultat générique ne conserve toujours que le niveau complété.

## Option rejetée et prochaine case : ne pas les confondre

A123 identifie correctement la patrouille visible en [13,6], absente des prévisions. Mais « the next crossing » décrit la case de l’option refusée, alors que la case réellement retenue est [12,7]. A149 et A158 présentent le même risque. A159 reporte le choix initial d’A158 : le passé sur l’occupation est correct, mais « the earlier landing » et « the initial move … avoids » ne distinguent pas assez l’option écartée d’une arrivée effectivement acquise.

Le candidat propre préparé pour le prochain rejeu distingue la traversée non retenue de la case du détour. À A123 le test oppose explicitement [13,6] et [12,7]. À A159 il exige le passé sur l’occupation et sur l’évitement du mouvement initial. Les **16 tests ciblés du composeur** passent localement ; ce résultat ne vaut ni reçu natif ni admission du candidat.

## Utilité des preuves et intégration commune

Les scripts publiés `scripts/sic-clarity-lot-2-export-evidence.mjs` et `.py` ont lu les reçus 613e sans rejouer le jeu ni recomposer les textes. Les hashes des 163 plateaux avant/après, des 163 paires de crops et des 163 preuves retenues sont identiques à a738. Les **44 paires de plateaux et de crops** inspectées directement sur 613e sont : A6–11, A25, A29, A33–34, A57–58, A67–68, A70–72, A80–81, A84–88, A103–104, A111–113, A115–116, A118, A121, A123, A126–127, A142, A144–147, A149, A158–159.

Les cinq planches de vingt actions et les douze pages d’animation déjà inspectées sur a738 ont été régénérées depuis les retours 613e, puis comparées **octet par octet via SHA-256 : 17/17 identiques**. La réunion comporte **56 actions visuellement couvertes**, huit en commun, et **86 frames** d’A110, A139 et A163. La lecture des autres actions porte sur les textes, faits et métadonnées ; aucune vue intégrale des pixels n’est prétendue.

Pour l’intégration commune, tester séparément la réserve et la zone révélée d’A1, le maintien de la pièce malgré le déplacement d’un autre motif à A85/A103, l’entrée et le glissement sur la flèche à A111, puis l’arrivée physique d’A163 et la complétion officielle. L’animation A163 montre l’arrivée aux frames 2–3, puis la bordure officielle à partir de la frame 4. Le seul score ne prouve pas le mouvement final.

## Note dynamique du seul périmètre 613e : 3,7 / 5

| Axe | Note | Justification |
| --- | ---: | --- |
| Clarté | 3,5 | Repères, détours et alternative de la flèche plus clairs ; chaînes nominales longues et option écartée ambiguë. |
| Fidélité | 3,5 | Occupation, patrouille, prévision et refus distincts ; références mal datées à A8/A10 et suffixe sans case suivante à A140. |
| Enchaînement | 3 | L’attente, le passage et les détours après refus sont mieux reliés. A105 et les Observed génériques laissent encore des liens à deviner. |
| Preuves | 3,5 | Faits et offsets liés à la décision ; cinquante-six paires et quatre-vingt-six frames couvertes, mais certaines dates de preuve sont incorrectes. |
| Couverture décisive | 5 | **84/84** candidats complets : 62 moments mécaniques du sélecteur exact et 22 transitions éditoriales distinctes nommées dans le JSON, dont A6/A10/A12 pour dater les mouvements. |

Calcul du [barème](../sic-choice-rationale-109/explainability-rubric.md) : **(3,5 + 3,5 + 3 + 3,5 + 5) / 5 = 3,7**. La couverture mesure la présence du triplet candidat, de ses faits et d’un lien préalable. Elle ne qualifie aucun texte. La note de 3,3 sur a738 reste historique ; les correctifs de référence et de détour non encore rejoués ne donnent ici aucun point.

**À ouvrir dans Playground :** L1 A6–11, L2 A33–34, L4 A67–72 et A84–88, L5 A103–105, A110–111 et A121–123, L6 A139–142, A144–149 et A158–163. Comparer les champs indépendamment ; ouvrir les preuves acquises pour les transitions, en particulier la différence entre le mouvement A6 et le retour immobile A7.
