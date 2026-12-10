# Lot 2 — LOGI : règle compatible, préparation et révision du but

## Résultat vérifié et reprise

**Source relue : `a988df137c8d010bb5db96f8a6dd5ba161234eb3`. Six niveaux et 30 actions depuis L1 ; commandes, préfixes et trace restent conformes à F.** Run [48483478029](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48483478029), job `148936834074`, artefact `16371950911`, SHA-256 `3f45e5a651fa5d065512a0de8b34948c8149b4f8daa525b6bcdae6c77e8206d2`.

Le reçu confirme les comptes 2/2/3/9/5/9 et les fins globales A2/4/7/16/21/30. Trace de comparaison `b3c796ba0d1d3c7a9659ee41229cdc7ec884885648bbc94d30b63c228f4cda3d`, identique à F ; aucun Why manquant, choix invalide, fait futur ou preuve introuvable.

La [revue complète b209](logi-field-review-b2094b93.json) avait couvert les 30 actions / 90 champs et les 30 couples d’images natifs. Le [delta a988 par action](logi-field-review-a988df13.json) conserve les textes, faits, choix, références et offsets actuels. **Les 23 Why modifiés, A8–30, ont été relus dans l’ordre. Les sept Why restants, les trente Check et les trente Observed sont strictement identiques à b209.** Les images avant/après et dimensions de crops sont identiques ; onze couples et l’animation A30 ont été inspectés à nouveau.

| Champ | Favorables | Hérité orange conservé |
| --- | ---: | ---: |
| Why | 30 | 0 |
| Check | 30 | 0 |
| Observed | 0 | 30 |

Ces avis restent des propositions pour l’admission commune. Aucun registre, rendu ou grammaire commun n’a changé. Les 30 Observed perdent un fait physique utile et restent orange.

## Ce qui a été corrigé

Le premier producteur propre situait déjà les contrôles, les indicateurs finaux, les changements visés, le nombre de clics et le coût des étapes supplémentaires. Mais « compatible hypotheses » ne disait pas **compatibles avec quelles mesures**. Les 23 nouveaux Why nomment maintenant les observations conservées auxquelles les hypothèses s’ajustent.

Le deuxième manque était temporel : après un premier pas préparatoire, un nouveau score pouvait changer le but sans que le lecteur sache pourquoi ; un réglage visé pouvait aussi être atteint tout en laissant l’indicateur final gris. La famille conserve désormais le choix précédent et son retour : `goalSetting`, `nextSetting`, `distance`, `hypotheses`, `sampleCount`, `decisionRef`, `returnRef`.

Le récit n’est émis que si le réglage rendu correspond au pas prévu, que le retour est cohérent, que sa référence est l’observation courante, et que la décision précédente figure dans les preuves. La baisse du nombre d’hypothèses n’est attribuée à ce retour que lorsqu’une seule observation a été ajoutée. Le classement des réglages et les commandes restent inchangés.

Sources propres exactes : `src/sic/choice-display-coupling-rationale.ts`, blob `9da82fe1d47564d7934c60601872a608e066872c` ; `src/sic/display-coupling.ts`, blob `1effbe288ac9046b78827d649e943de405c044df`. Le calcul inchangé dans `logic-cascade.ts`, blob `4176c2103610a21783d294ef54088abedbfb46be`, filtre chaque hypothèse par les observations et classe un score d’activation estimé moins `0.12 × (clics − 1)`. Ce score reste **interne** ; le compte des hypothèses terminales n’est pas présenté comme un nombre de circuits complets ni comme une probabilité calibrée.

## Lecture dans l’ordre et comparaisons

### L4 action 1 / globale 8 — d’où vient le score ?

Hérité :

> SIC compared 63 untested settings. This setting ranked first among those SIC could start with an available click. The rules that fit earlier observations gave it an estimated activation score of 28 out of 100 for the final indicator, before subtracting the cost of extra clicks. This click reaches that setting.

Le composé a988 commence par :

> 165 hypotheses fit 1 of 1 recorded observations.

Il conserve ensuite les 63 réglages comparés, le score interne 28/100, le contrôle concret à activer, l’unique clic et l’activation finale encore non confirmée. La formulation « 1 of 1 » reste lourde mais n’élargit pas la preuve. Les faits capturent le réglage initial, les ports/couleurs des signaux, 165 hypothèses retenues et le classement non arrondi.

A8 : décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:8:frame:77ee50124b224019` ; faits `3100ea68e861980a4cc277ab4a472b5bb13fdb79efd78829d4f10c7926019e32` ; choix `b2f0278d3a7e90e8a83d3593e0a04457d7ecfa24daa0402d34928e00d8a2a24e`. Ligne `LOGI/native.jsonl.audit.jsonl`, offset 1355800, 254556 octets, SHA-256 `b03e5937c0b24d5c3568461ca94ad94960649ed898310b058e7a9cd04a95582c`.

### L4 actions 7–9 / globales 14–16 — préparation en trois clics

A14 part du réglage 63 vers le but 22. Les trois contrôles au pixel (6,51), (32,51) et (50,51) doivent revenir au gris. Le score d’activation interne est 74/100 ; deux clics supplémentaires coûtent 24 points. Le geste courant ne fait que 63→62, puis A15 fait 62→54 et A16 atteint 22. Le Why distingue le but et le pas immédiat ; le Check ne promet pas une activation anticipée.

Le retour A13, cité par A14, avait atteint son propre but sans activer la lampe finale. A14 explique la réduction 9→3 hypothèses qui précède ce nouveau plan. Les étapes A15/A16 continuent le même but à deux puis un clic ; elles ne prétendent pas qu’il a déjà été atteint.

A14 : décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:14:frame:835daf53a5ab1212` ; faits `342276e77d4458ad8b4b07b1905c989e3d3ea2479389d01a892377357b5077ef` ; choix `93122646b3a6ddde8bb3f3993a5e1523850e9fea457abdae166ce5b31363d503`. Ligne `LOGI/native.jsonl.audit.jsonl`, offset 2657102, 246818 octets, SHA-256 `879449942f04c2d8a6075cf6a98f277dad8bf7fc2d74f2d114c9a99519625ee5`.

### L5 actions 4–5 / globales 20–21 — abandonner le but préparé

A20 prépare le but 19 en quatre clics ; le premier pas donne 28→29. Après ce retour, les hypothèses passent de 10 à 5 et le classement sélectionne le but **21**, accessible en un clic.

Why a988 A21 :

> This observation reduced the count of the compatible hypotheses from 10 hypotheses to 5 hypotheses. This comparison selects a different setting. 5 hypotheses fit all 5 recorded observations. SIC compared 27 untested settings. 5 compatible hypotheses project the activation of the final indicator at pixel (11, 6), the final indicator at pixel (33, 6), and the final indicator at pixel (55, 6) for the planned setting with an internal score of all 100 points. The comparison ranks the planned setting first with the higher score of the comparison. The plan returns the control at pixel (39, 51) to gray. The planned setting requires 1 click. This click can reach the planned setting. The activation of the final indicator at pixel (11, 6), the final indicator at pixel (33, 6), and the final indicator at pixel (55, 6) remains unconfirmed for the planned setting.

La phrase ne reconstruit pas ce changement après la victoire : `previousChoice.goalSetting=19`, `distance=4`, `nextSetting=29`, `sampleCount=4`, puis cinq observations sont présentes dans la décision A21. L’ancienne formule sur les règles compatibles et le score est conservée ; le nouveau lien explicite pourquoi SIC change maintenant de réglage.

A21 : décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:21:frame:8be2fa44da256f06` ; faits `cbb1950e24771696690890890a10b596b8b1112270e69eea301ebe1f4ac5c728` ; choix `09584a1b71dda8b7aa26706b80ee6bea69752a765f16d52ccde8ce5fc0d8e9f4`. Ligne `LOGI/native.jsonl.audit.jsonl`, offset 4638646, 370789 octets, SHA-256 `12ffaab9d905c28bace9c10626227bebab2b20dd88fb846a1c837245fbb3ef40`.

### L6 actions 6–9 / globales 27–30 — préparer, réviser, atteindre sans activer

A27 prépare le but 11 en deux clics, en passant 35→43. A28 réduit 8→4 hypothèses et choisit le but **27**, toujours en deux clics ; le pas courant donne 43→59. A29 atteint enfin 27 en revenant au gris sur le contrôle (50,51). Pourtant la lampe finale (11,6) reste grise.

A30 ne traite plus cette arrivée comme un succès implicite :

> The earlier click reached the planned setting. The final indicator at pixel (11, 6) remained gray. This observation reduced the count of the compatible hypotheses from 4 hypotheses to 2 hypotheses. 2 hypotheses fit all 9 recorded observations. SIC compared 55 untested settings. 2 compatible hypotheses project the activation of the final indicator at pixel (11, 6) for the planned setting with an internal score of 50 of 100 points. The comparison ranks the planned setting first with the higher score of the comparison. The plan returns the control at pixel (6, 51) to gray. The planned setting requires 1 click. This click can reach the planned setting. The activation of the final indicator at pixel (11, 6) remains unconfirmed for the planned setting.

Le témoin précédent contient but 27, pas 27, distance 1, quatre hypothèses et huit observations. L’état courant est bien 27 ; l’indicateur final est gris. Une neuvième observation réduit le modèle à deux hypothèses, puis le réglage 26 est choisi avec un score interne de 50/100. L’activation reste encore non confirmée avant le clic, même si son retour finit ensuite le jeu.

Hérité Observed A29 :

> An intermediate component changed state at row 31, column 33. The final indicator at row 5, column 9 kept its color.

Composé Observed A29 :

> 66 pixels changed.

L’écart demeure : le nombre de pixels ne dit pas que le dernier contrôle est revenu au gris et que la lampe finale n’a pas été activée. Le Why suivant répare une partie du lien causal, mais ne dispense pas de corriger le producteur de résultat commun.

A29 : décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:29:frame:a5e88acafedd44d4` ; faits `cee41c6158c4d562bf29695aa7aa9138e05e7a20b6710cf28139f299b930c506` ; choix `aad09c60a68c674d1757ceeb7eb3f769929b5218408e1d99b7eca2b962952695`. Ligne `LOGI/native.jsonl.audit.jsonl`, offset 7153312, 301192 octets, SHA-256 `31c7fb562767edcca8a28ea1773c15ab2ae7d14b4678cc5b5997c778e282071c`.

A30 : décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:30:frame:ffb61267d8faf8f0` ; faits `61b6ee1c790a75a840d5759b464c6339b2e6a1a5b0acb0524f0994c71283fcb5` ; choix `9c99007edf1d3e2fdaae6d7644c3e090768c284a1078ca2c1b85232f591b1c42`. Ligne `LOGI/native.jsonl.audit.jsonl`, offset 7454504, 379167 octets, SHA-256 `96caedd4fd5b177cc470e146ca500cf2cf7807dd99cfb1c346d4b53340027486`.

## Validation séparée des trois champs

**Why.** Les 23 nouveaux textes conservent le qualificatif hérité sur les observations utilisées. A9–14 et A23–27 rappellent les essais précédents arrivés à leur but sans activation. A18–20 nomment seulement les indicateurs terminaux encore gris, sans attribuer cette couleur aux autres. A21/A28 rendent explicite le changement d’un but préparé ; A30 expose l’arrivée au réglage visé resté insuffisant. Les scores restent internes et le classement emploie les valeurs non arrondies.

**Check.** Les trente textes sont strictement inchangés. Ils demandent le changement du contrôle choisi, la comparaison des signaux intermédiaires et des indicateurs finaux ; les préparations de plusieurs clics ne sont pas traitées comme une arrivée immédiate au but. Le verdict favorable b209 est réutilisé après comparaison exacte.

**Observed.** Les trente textes sont strictement inchangés et restent orange : ils omettent les couleurs du contrôle, les signaux/indicateurs changés ou préservés, ou remplacent ces faits par la seule fin officielle. Les nouvelles clauses de Why ne valent pas une admission d’Observed.

## Preuves effectives

Export sans nouveau replay : run [48486786372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48486786372), job `148947548834`.

Inspection nouvelle des plateaux publics avant/après et des preuves de retour pour **A1,2,7,16,20,21,26,27,28,29,30**. Les dix trames de l’animation A30 ont été vues. Le retour de A29 montre le contrôle de droite redevenu gris et le terminal de gauche toujours gris ; A30 montre son activation, indépendamment des signaux intermédiaires en haut.

| Image inspectée | SHA-256 PNG |
| --- | --- |
| `LOGI-A1-16.png` | `e69d0f80b8745f99c775ec03c105a85d6b74f501b2ba63849f673a50493c7858` |
| `LOGI-A20-27.png` | `4de03f2eb262e86f0feb4be235e6f99d9542236b4697428577b590be438f5566` |
| `LOGI-A28-30.png` | `88ffc5f22e54692d51c3b13f86c91ebeaaf0b852c90febe70cf89722171a3bbf` |
| `LOGI-A30-animation-0.png` | `76badc55be80ee42f3fb5c11c031203ccdb7de044fb84879a68f73a8b357d42a` |
| `LOGI-A30-animation-8.png` | `55cf1af0899c3007c216d689b131cee9bb20fb8db9d22546cbf457ccb18285c4` |

Les trente hashes de plateau et dimensions de preuve restent égaux à b209, dont les trente images avaient été inspectées. La relecture différentielle n’invente pas trente nouvelles inspections. Chaque ligne du JSON conserve les références aux acquisitions et les offsets actuels ; la provenance du choix précédent est ajoutée aux faits sans ajouter de référence étrangère.

## Note sur a988

**4,0/5** ; note historique b209 **3,6/5** conservée.

| Axe | Note | Motif |
| --- | ---: | --- |
| Clarté | 3,5 | Contrôles, but et clic courant identifiables. Les longues répétitions de modèle/score et « all 100 points » restent lourdes. |
| Fidélité | 4 | Ajustement aux observations restauré ; liaison précédente gardée par le réglage et les références acquis. Score interne, hypothèses et activation encore non confirmée restent distincts. |
| Enchaînement | 3,5 | Les révisions A21/A28 et l’arrivée sans activation A30 sont expliquées. Observed conserve encore un trou sur les faits physiques. |
| Preuves | 4 | Trente paires antérieures vérifiées identiques, onze nouvelles paires inspectées, animation A30 complète, références du choix précédent et du retour courant capturées. |
| Couverture décisive | 5 | **22/22** moments avec candidats, faits source et preuves liées ; aucune admission sémantique. |

Le sélecteur mécanique exact produit maintenant **20 moments**, sur quinze variantes. A18, ancien ajout éditorial, est désormais mécanique ; A9/A24 apparaissent aussi avec les nouvelles formes de clauses. On conserve en plus **A19** (changement de deux terminaux avant la préparation de quatre clics) et **A29** (but atteint mais lampe finale grise). Le dénominateur actuel est donc **22**, et non l’ancien 20. Le JSON contient la liste intégrale.

## Tests et prochaine action exacte

Les neuf tests ciblés propres couvrent les géométries et comparaisons d’origine, la fidélité du score et du coût, le but distinct du pas, l’ajustement aux observations, le but atteint sans activation, le changement de but après un pas et les contre-exemples de liaison incohérente/absente. Le typecheck et le rejeu CI confirment la compatibilité et le parcours ; les journaux restent dans l’artefact.

Aucun autre correctif de producteur propre n’est requis par cette revue. Le prochain travail commun porte sur le constat physique de retour. Test : mêmes pixels modifiés, mais indicateur final tantôt gris tantôt actif ; Observed doit nommer la valeur acquise. Un but atteint sans activation ne doit pas devenir une réussite. Un retour d’un autre réglage ou une référence non liée ne doit pas justifier le rappel du choix précédent.

Dans Playground, lancer **LOGI / SIC depuis L1**, puis ouvrir :

| Niveau / action du niveau | Action globale | Question |
| --- | ---: | --- |
| L1 / 1–2 | 1–2 | Contrôle gris→vert, indicateurs distants et acquisition de la relation. |
| L4 / 1 | 8 | Les hypothèses sont-elles reliées aux observations effectivement retenues ? |
| L4 / 7–9 | 14–16 | Trois clics prévus, un seul maintenant, puis deux et un. |
| L5 / 4–5 | 20–21 | Pourquoi le but de quatre clics est-il remplacé par un autre d’un clic ? |
| L6 / 6–7 | 27–28 | Après le premier pas, pourquoi un autre but est-il classé premier ? |
| L6 / 8–9 | 29–30 | But atteint mais terminal gris ; nouvelle observation, hypothèses réduites, nouveau geste. |

Le point de reprise de LOGI est a988 avec ce résultat vérifié et ces limites communes. L’intégration sur main et la publication attendent le rapprochement des cinq lots.
