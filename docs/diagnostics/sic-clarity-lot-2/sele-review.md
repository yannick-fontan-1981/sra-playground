# Lot 2 — SELE : revue native des 117 actions

## Résultat vérifié et périmètre exact

**Source relue : `98fad8daecf669d72878416491c0d373c90f23a1`. SELE termine les six niveaux en 117 actions depuis L1 ; commandes, préfixes et trace restent conformes à F.** Run [48480804182](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48480804182), job `148927631974`, artefact `16370493982`, SHA-256 `09d97d9a889c6f90d428a34ef34b38fdea4cf91524c3439344d80b491a51e5b3`. Les audits n’ont trouvé aucune raison absente, aucun choix invalide, aucune preuve future ou introuvable. Ces audits ne valent pas admission sémantique.

Les **117 actions ont été lues dans leur ordre, avec les 351 champs Why, Check et Observed comparés séparément à l’hérité de la même action**. Le [dossier par action](sele-field-review-98fad8da.json) conserve les phrases intégrales, faits capturés, choix, références, empreintes, offsets natifs, verdicts et motifs. Le viewer choisit une seule alternative de résultat ; les variantes du journal ne sont pas une répétition affichée.

La branche reste `codex/sic-clarity-lot-2`, base `966661d1a2537918c5bb9be20f980efafdabd2ef` incluant PR #318. Le registre commun, la grammaire et le rendu ne sont pas modifiés. Les verdicts favorables sont des propositions pour l’admission commune ; les champs qui perdent un détail utile restent orange.

| Champ | Candidat favorable à la relecture | Hérité orange conservé | Dont candidat absent |
| --- | ---: | ---: | ---: |
| Why | 42 | 75 | 0 |
| Check | 87 | 30 | 14 |
| Observed | 27 | 90 | 0 |

Sur 36 explorations publiques communes, 7 Why, 12 Check et 27 Observed sont favorables. Sur 81 gestes propres, 35 Why et 75 Check sont favorables ; les 81 Observed génériques perdent un constat physique de l’hérité. L’hérité n’est pas réputé exact lorsqu’il contient lui-même le défaut « exactly one relay » : orange indique que le candidat ne peut pas encore remplacer ce texte.

## Ce que la lecture dans l’ordre a révélé

| Niveau | Actions globales | Lecture décisive |
| --- | --- | --- |
| L1 | 1–36 | Les tests sans réponse doivent rester bornés à cette disposition. A6/A14/A17/A24 produisent des animations temporaires malgré un plateau final identique. A10 révèle la sélection du contrôle et du relais. A20/A23/A31 changent la phase ; le compteur de pixels n’explique pas leur réutilisation. A36 est la première réussite. |
| L2 | 37–47 | Le premier contrôle est identifié, puis une direction reconnue à A39 permet de comparer les sens. A40–43 préparent le premier relais. A44 échange la sélection entre deux relais. A45/A46 conservent une orientation courante inconnue malgré des correspondances de phase présentes mais non admissibles. A47 teste les deux maillons. |
| L3 | 48–70 | Les contrôles sont permutés : le premier essai sélectionne le dernier maillon et le second le maillon intermédiaire. A49/A50 doivent rappeler ces acquis avant le nouvel essai. A58 reconnaît la direction initiale. Les rotations préparent ensuite le premier, le deuxième puis le dernier maillon ; A68 distingue bien son premier tour du dernier tour A69. |
| L4 | 71–82 | Quatre relais sont préparés. A74/A77/A79 échangent encore les deux décorations de sélection. Au lancement A82, l’hérité ne mesure que **deux des quatre maillons prévus**, puis le récepteur changé et la fin officielle : le plan complet n’est pas une observation de quatre maillons. |
| L5 | 83–96 | Les lignes visibles donnent déjà les correspondances. Le quatrième maillon est prêt avant les autres ; A91→A92 saute donc ce maillon. La reconnaissance de phase à A86 autorise le tour calculé suivant. A96 lance les cinq maillons. |
| L6 | 97–117 | L’ordre réel des contrôles est `[1,2,4,3,0]`. Les tours sont calculés par leur distance dans le cycle. A108 passe de la direction 0 à 15 ; A116 termine le dernier relais. A117 teste la chaîne entière et le récepteur devient vert avant la fin officielle. |

Les faits propres proviennent de `chooseRelay` et de son état local réellement consommé : `bindings`, `bindingRefs`, `directions`, `currentDirection`, `chosenTurns`, `otherTurns`, `routeControlSlots`, `alignedLegs`, `nextLegIndex` et `routePoints`. Les coordonnées affichées sont les pixels natifs plus un ; elles ne sont pas des distances en cases.

## Même action : amélioration et limites séparées

### L6 action 1 / globale 97 — sélectionner le premier relais

Le composé F disait seulement : « The visible line connects the selected control to the required piece so the selection can verify the connection of the next piece. » Son Check était absent. Le reçu 98 nomme les trois objets distincts et conserve la question expérimentale :

> The shortest route with the measured orientations requires 5 relays to reach the receiver at pixel (9, 39). The relay at pixel (29, 12) must redirect the signal to the relay at pixel (34, 25). The visible line connects the control at pixel (21, 53) to the relay at pixel (29, 12). Click at pixel (21, 53) can identify the selected relay to prepare the rotation of the relay at pixel (29, 12).

> Check whether the relay at pixel (29, 12) changes its appearance. Identify the selected relay with the changed appearance. Check whether the returned selection matches the relay at pixel (29, 12).

Le contrôle au pixel (21,53) sélectionne le relais (29,12), dont le destinataire est le relais (34,25). Le pointage n’est pas acquis au clic. La preuve native inspectée montre la ligne et les changements de sélection. Why et Check sont favorables ; Observed reste orange car le nombre de pixels n’explique pas la direction reconnue.

A97 : décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:97:frame:a5ad272881f47352` ; faits SHA-256 `c9631b97ba8e94ca8c2d9a29f674d5a0ea5e2c5010dd780db6fcbf48bef65103` ; choix `21550fefc69dacfd44339adc0f263540ca88448e6df6f994b5ddb96750e8ed02`. Ligne `SELE/native.jsonl.audit.jsonl`, offset 28980881, 640655 octets, SHA-256 `84ce17346f14f2c2731bee8e147f16bc956192dfeaaed1ce48de98681a001440`.

### L2 action 8 / globale 44 — ce qui change lors d’une sélection

Check 98 :

> Check whether 1 relay changes its appearance. Identify the selected relay with the changed appearance.

Le plateau et le témoin natifs montrent **deux** relais qui échangent la décoration de sélection : l’ancien la perd, le nouveau la prend. `linkedSelectionRecipient` accepte justement ce cas à partir du relais précédemment choisi et des couleurs réciproques. Le candidat hérite ici d’une imprécision ancienne ; il ne passe pas.

Le correctif propre décrit le déplacement de la sélection depuis le relais précédent vers le nouveau relais, sans exiger qu’un seul corps change. Il conserve le cas de première sélection, où aucun relais précédent n’est connu. Ce correctif n’est pas crédité à la note 98.

A44 : décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:44:frame:60fc584af9e2231c` ; faits SHA-256 `9f0293e15993cf3010f3967877ac9632b4bcc2c532930ba2995af48d79d3f020` ; choix `961b16e843ceabbd9c3a18eb301c22e2b6424427e0ce913d47669726b6df2f3b`. Ligne `SELE/native.jsonl.audit.jsonl`, offset 9658991, 266559 octets, SHA-256 `1b532cf7bef461cb25718e5d5cb03f787867670c4d0e61fe4e95a1b2e5bbf223`.

### L3 actions 2–3 / globales 49–50 — pourquoi essayer encore un contrôle ?

Why 98 A49 :

> The shortest route with the measured orientations requires 3 relays to reach the receiver at pixel (47, 35). The relay at pixel (53, 11) must redirect the signal to the relay at pixel (26, 38). The connection of the control at pixel (33, 53) remains unknown. The control at pixel (33, 53) ranks first among the unmapped controls. Click at pixel (33, 53) can identify the selected relay to prepare the rotation of the relay at pixel (53, 11).

Le premier clic a déjà identifié le contrôle du **dernier** maillon, alors que SIC doit encore préparer le **premier**. Ce lien est dans `bindings[selected]`, `bindingRefs` et la position de ce corps dans `route.legs`. Sans sa phrase, le lecteur peut croire que le premier essai a été ignoré. Le correctif propre rappelle l’acquis précédent uniquement quand sa référence figure parmi les preuves et que le corps identifié appartient à un maillon plus tardif. A50 présente le même problème avec le maillon intermédiaire.

A49 : décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:49:frame:e865a29459e9edc1` ; faits SHA-256 `bb0fc15c015010ad56bd9475f6c0b874b76746f1f2e2f64a044f48fe8c16a84c` ; choix `015768ad3737ee4d6136d34f908e71dca35b89c51cb7e7a40ba4228fa467ee41`. Ligne `SELE/native.jsonl.audit.jsonl`, offset 11428670, 282554 octets, SHA-256 `b26c41315a20faba7df269648ab4deeb4d58d49254181931ef1ad2f853bfe3ec`.

### L3 action 21 / globale 68 — un tour maintenant, encore un ensuite

Hérité Why :

> This direction aligns with the receiver below and to the right (row 35, column 47) in 2 turns. The other direction takes 14.

Composé 98 Why :

> The shortest route with the measured orientations requires 3 relays to reach the receiver at pixel (47, 35). The orientations of the earlier relays match the planned route. The relay at pixel (26, 14) must redirect the signal to the receiver at pixel (47, 35). Left requires 2 turns to align the relay at pixel (26, 14) with the receiver at pixel (47, 35). Right requires 14 turns to align the relay at pixel (26, 14) with the receiver at pixel (47, 35). 2 turns are less than 14 turns. This press should advance the orientation of the relay at pixel (26, 14) over 1 turn.

Composé Check :

> Check whether the returned orientation of the relay at pixel (26, 14) matches the projected orientation. 1 additional turn should remain to align the relay at pixel (26, 14) with the receiver at pixel (47, 35).

Le nouveau Check est meilleur : il exige le prochain état et conserve le tour supplémentaire avant l’alignement. Le Why explique le choix de Left, mais perd « below and to the right », un repère utile que deux coordonnées ne remplacent pas. Les **42 Why d’alignement** restent donc orange sur 98. Le correctif propre restaure cette relation qualitative à partir des points réellement capturés, avec le même seuil de proximité que l’hérité et sans distance numérique inventée.

A68 : décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:68:frame:785b2e109aab0fa8` ; faits SHA-256 `86dd7718bc3e27c0d6e445d5ad9f731a5c526f008c71f20c81c4089d87fe58d7` ; choix `395e39fc6367dbaed0e9a7744304b5744ed7accdcbfefbaf2e25a4d2448a14e5`. Ligne `SELE/native.jsonl.audit.jsonl`, offset 17529985, 343241 octets, SHA-256 `ef3395df64ddc6e7b4cc2fa3d503a464486bdcbafb862756f1ce65ddd71a8ef2`.

### L6 action 21 / globale 117 — plan prêt, parcours puis résultat

Composé 98 Why :

> All 5 recorded orientations match the shortest route with the measured orientations. The planned route follows the sequence of the relay at pixel (29, 12), the relay at pixel (34, 25), the relay at pixel (56, 34), the relay at pixel (46, 9), the relay at pixel (16, 21), and the receiver at pixel (9, 39) from the source at pixel (4, 12). Space can test the planned route.

Composé Check :

> Follow the signal from the source at pixel (4, 12) along the planned route. Check whether the signal reaches the receiver at pixel (9, 39). Check whether the receiver at pixel (9, 39) changes its appearance. Check whether the game completes this level.

Le Why distingue orientations enregistrées et trajet encore à tester ; le Check sépare suivi du signal, arrivée au récepteur, changement du récepteur et fin officielle. Les deux sont favorables.

Observed hérité :

> The animation shows the receiver change appearance on the same board after launch. The signal can be followed along all 5 relay legs. The game recorded another completed level.

Chaque alternative composée dit seulement :

> SIC completed level 6.

Le trajet physique et le récepteur qui devient vert sont perdus. L’animation inspectée montre leur ordre, notamment le récepteur encore jaune aux trames 32–36, devenu vert à la trame 37, puis la bordure officielle verte. Observed reste orange. À A82, le futur producteur commun doit de plus conserver la limite de deux maillons observés sur quatre prévus.

A117 : décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:117:frame:30410dfcaedc29a9` ; faits SHA-256 `32805911c3579345fb2dca6c792bbcce8962d7f1b45896be8aaf0ab68a5235c4` ; choix `d387cab863ac16d529cad3474197e59c5044ff9ef0c4c51d4f5a4ae8c8a46df2`. Ligne `SELE/native.jsonl.audit.jsonl`, offset 36484443, 737441 octets, SHA-256 `bd2a4a6aa73a8c9481629dc2b760cc80728ca1f86f0d9cc2e528496f4a4769d7`.

## Inspection réelle des preuves

Les exports du run [48486786372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48486786372), job `148947548516`, extraient les images du reçu 98 sans nouveau replay. Inspection effective des plateaux avant/après et des crops pour **A10,14,36,37,38,40,44,47,48,68,70,82,96,97,117**. Les 102 autres actions ont une relecture textuelle/factuelle et leurs métadonnées contrôlées ; leur inspection visuelle n’est pas revendiquée.

| Planche native inspectée | Actions | SHA-256 PNG |
| --- | --- | --- |
| `SELE-A10-37.png` | 10, 14, 36, 37 | `c144a401288c6c821e8330ec9c087746142bbb964f74e1dcc66608d31ac62b6e` |
| `SELE-A38-47.png` | 38, 40, 44, 47 | `f474a1a0b3fc634b487520799f89b6aa52f52f5610881aab929da17a7d699473` |
| `SELE-A48-82.png` | 48, 68, 70, 82 | `289ee13339b769dc26a605bb595f3b4ef520484808daa44a634cbf509d9ce1de` |
| `SELE-A96-117.png` | 96, 97, 117 | `693a4049ff40771bfac19a8f36f1e6634ffdf1fd4b2bf1784f6e2242327e5c76` |

Les pages d’animation effectivement inspectées couvrent A14 trames 0–15, A47 trames 16–24 et A117 trames 32–43. Le JSON conserve leurs empreintes et indices exacts. A14 montre un trajet temporaire, un récepteur manqué, un flash rouge puis le plateau initial ; un plateau final identique ne permet donc pas de conclure à une absence d’animation.

Le crop A10 de 7×7 ne montre que le contrôle alors que le retour modifie aussi le relais. Le crop A36 couvre le dernier segment vertical et le récepteur, sans montrer tout le trajet horizontal antérieur. Les crops propres L2–L6 couvrent le circuit, les contrôles et le récepteur ; la dernière image de victoire précède le changement de plateau. Une image finale ne suffit pas à compter toutes les étapes de l’animation.

## Note sur le seul reçu 98

**3,5/5** selon les cinq axes à poids égal du [barème](../sic-choice-rationale-109/explainability-rubric.md).

| Axe | Note | Motif sur le texte natif relu |
| --- | ---: | --- |
| Clarté | 3,5 | Les contrôles, relais, destinataires et nombres de tours deviennent identifiables. Les repères directionnels utiles manquent encore sur 42 Why et certaines comparaisons communes restent opaques. |
| Fidélité | 3,5 | Les directions courantes et distances choisies sont capturées. A45/A46 nient trop largement une correspondance de phase, et six Check de sélection comptent un seul relais modifié malgré le garde réciproque. |
| Enchaînement | 2,5 | Le prochain maillon et les tours restants sont expliqués. Le lien A48→49→50 manque, et Observed perd les acquisitions qui justifient les étapes suivantes. |
| Preuves | 3,5 | Faits/références/offsets intègres et crops propres larges ; 15 actions inspectées visuellement. Quelques crops communs sont trop locaux, et la phrase de résultat ne nomme pas les faits physiques visibles. |
| Couverture décisive | 4,6 | **49/53** moments disposent des trois candidats, des faits retenus et des preuves liées. Cela ne vaut pas qualification sémantique. |

Le sélecteur exact `selectDecisiveMoments` de `scripts/sic-explainability-rating.mjs` (blob `3208b27e799d251f6eb20da5e69240bce658df8f`) a produit **34 moments / 32 triplets complets**, sur 29 variantes. La lecture chronologique ajoute **19** transitions distinctes : A6,10,14,23,24,39,43,46,49,50,58,64,69,79,86,91,95,108,116. Le total est 53, avec Check absent à A1/A2/A6/A10 ; 49/53 donne 4,6/5. Le JSON conserve chaque raison d’ajout et chaque test de présence. Il n’y a aucune admission commune.

La note F **2,5/5 sur A12 et A117 seulement** reste historique : axes 2,5 / 3 / 2,5 / 2,5 / 2 (10/25), empreinte d’échantillons `a6fed7e4bb7f5958dd6df3ca445d784a7d4845f5263022e55b146d784afd6eec`. L’empreinte F `941cbea74f1ad8c0abaddba4eb08eaf8bb84fbae41c54ecad9e5eb910868ed1f` désigne son **eventTrace** ; elle ne remplace pas le digest de comparaison des commandes.

## Correctifs propres prêts et intégration commune

Les blobs du producteur `100061046522f93d9287a768d78a4797bf624c09` et des tests `dc3b5df25bb251c4007f939cdcf5191b3d241583` corrigent les quatre défauts propres : échange de sélection, rappel du contrôle déjà relié à un maillon ultérieur, portée de l’orientation inconnue, repères directionnels qualitatifs. Ils contiennent onze tests ciblés (sept existants et quatre nouveaux). Ils sont intégrés dans le complément `eac52f90` ; leur typecheck/tests CI ont réussi selon le coordinateur, et leur natif est en cours au moment de cette note. Aucun bénéfice de ces changements n’est inclus dans la note 98.

Les nouveaux contre-exemples couvrent deux relais réciproquement modifiés, le refus d’une référence absente/future pour le rappel précédent, une phase connue mais non admissible dans la branche et les points natifs (55,33)→(45,8) exprimés qualitativement sans inventer 10 ou 25 cases.

À rapprocher lors de l’intégration commune :

- **Exploration publique** : rendre les quatorze Check absents et expliciter les termes des comparaisons/ties ; permuter les identités avec des comptes égaux doit conserver le vrai critère.
- **Observed intermédiaire** : distinguer sélection identifiée, direction encore ouverte, direction reconnue et orientation seulement projetée ; un même compteur de pixels ne peut pas donner le même constat dans ces quatre situations.
- **Observed animé** : distinguer l’apparition temporaire du signal, la dernière image stabilisée, les maillons effectivement suivis, le récepteur et le résultat officiel. Le test A82 doit accepter seulement deux maillons observés sur quatre prévus.
- **Preuve commune** : un crop de contrôle seul ne prouve pas l’identité du relais qu’il sélectionne. Conserver la région réciproque lorsque le retour l’utilise.

Aucun routage par code de jeu n’a été ajouté au commun.

## Prochaine action exacte / Playground

Terminer le complément SELE depuis **L1**, run `48487463707`, puis relire uniquement les champs/proofs modifiés face à ce reçu 98 en réutilisant les verdicts des autres champs après comparaison exacte.

Ouvrir les actions suivantes dans la session native SELE, avec la numérotation globale du reçu :

| Niveau / action du niveau | Action globale | Question à vérifier |
| --- | ---: | --- |
| L1 / 10 puis 14 | 10, 14 | La sélection et l’animation temporaire sont-elles nommées avec leurs bons témoins ? |
| L2 / 8–10 | 44–46 | Échange de sélection, orientation courante encore inconnue, puis reconnaissance. |
| L3 / 1–3 | 48–50 | Pourquoi les contrôles précédemment identifiés ne préparent-ils pas encore le premier maillon ? |
| L3 / 21–22 | 68–69 | Un tour maintenant, un dernier tour ensuite ; destinataire en bas à droite. |
| L4 / 12 | 82 | Deux maillons réellement suivis malgré quatre maillons prévus et un niveau réussi. |
| L6 / 1 | 97 | Contrôle (21,53), relais (29,12), destinataire (34,25) bien distincts. |
| L6 / 12 | 108 | Retour cyclique 0→15 et destinataire en haut à gauche. |
| L6 / 20–21 | 116–117 | Dernier alignement, lancement, trajet, récepteur puis fin officielle. |

La calibration du premier niveau fait partie de la preuve : ne pas repartir directement d’un niveau tardif. L’intégration sur main, la campagne complète et la publication attendent le rapprochement des cinq lots.
