# Reprise — SIC explicabilité, lot 3

## Point vérifié du 10 décembre 2026

Branche `codex/sic-clarity-lot-3`. Dernière source exécutée **`b6a4e480fb7bc05af4a810be92c9eb00b77a67b4`**, [run 48551496193](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48551496193), série 04. La revue de la série 03 est conservée au commit `ee1c4f8b02b55107066cf71d14f6e0d6e4d83b6e`. Les commits documentaires ultérieurs ne sont pas des sources rejouées.

### Série 04 depuis L1

[Rapport](evidence-b6a4e4/report.json) et [manifeste](evidence-b6a4e4/manifest.json) de l’artefact `16407748890`, SHA-256 `f92ddb147b43a95559170196648bdf8e14937beb16d32cd9cf4663581f767d0c`. Les trois reçus confirment **20 niveaux, 348 actions**, les mêmes parcours et budgets que F, sans récupération. Les 1 044 champs exportés ont été vérifiés contre les données natives, les images et les résumés par empreinte et les textes par recomposition. Ce contrôle ne les qualifie pas pour le lecteur.

| Jeu | Niveaux | Actions | Candidats Why / Check / Observed | Producteur relu avant le gel |
| --- | ---: | ---: | ---: | --- |
| LKEY | 6 | 119 | 119 / 36 / 119 | [Profils et récepteurs](lkey-source-review.json) |
| LP85 | 8 | 189 | 189 / 189 / 189 | [Permutations de couleurs](lp85-source-review.json) |
| POLA | 6 | 40 | 40 / 4 / 40 | [Orientation et occupation de la cible](pola-source-review.json) |

TypeScript global et 130 tests CI réussis. Les 29 tests locaux ciblés ont également réussi sur le SHA gelé. Le contrôle local de continuité de LKEY passe sur les six niveaux et retrouve 78 commandes en continuation sur 119. [Manifeste local](validation-local-04-manifest.json). Le contrôle complet de continuité, le registre commun, main et la publication restent à l’intégration. Le dossier initial LF52/AMZE/KA59 reste inchangé avec 58 champs proposés et 74 hérités sur les 44 actions contrôlées.

**Prochaine action exacte** — Finir la comparaison champ par champ des 44 paquets LKEY, 33 LP85 et 40 POLA dans `evidence-b6a4e4/`. Vérifier notamment LKEY A115–119, le retour contradictoire de LP85 A182 puis A183 et les occupations transitoires de POLA A23/A38 face à A40. Conserver séparément la revue et l’admission effective.

## Série 03 et rapprochement de 02b

Branche `codex/sic-clarity-lot-3`. La série 03 a été exécutée sur **`ff933315143588f9bc1b4aeaa82186ba5986479e`**, run [48476898139](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48476898139), tentative 1. Les commits de documentation qui suivent ne portent pas les résultats de ce rejeu.

**CAVA 02b est déjà relu.** La [revue](cava-native-review-4ebc92.json) de `4ebc92f7b5eae6224257e79c839f13c9114fb75d` a été recoupée avec les cinq paquets A39, A41, A72, A74 et A76, les 15 paires de textes et les empreintes des images et résumés. Cinq Why et cinq Check sont proposés. Les cinq Observed restent hérités. A72 garde le risque de disparition du support. A74 vérifie la collecte encore incertaine, A76 réemploie le transfert observé. Les sauts ordinaires A73 et A75 restent à traiter dans le producteur commun. Note provisoire sur ces cinq transferts uniquement, **3,9/5**.

### Série 03 depuis L1

[Rapport](evidence-ff9333/report.json) et [manifeste](evidence-ff9333/manifest.json) de l’artefact `16368876387`, SHA-256 `aeb919deaf16de742ee5ddbdec7870aedc4a02c9e94f84cacbd0cfdc86163e70`. Les quatre reçus ont été comparés à F. Même nombre de gestes par niveau, mêmes traces, zéro récupération, budgets identiques et respectés. Sur les **580 actions des 24 niveaux**, les 1 740 champs ont été recomposés et comparés à l’export, les empreintes des résumés et des observations avant/après vérifiées aux offsets natifs. Ce contrôle mécanique reste distinct de la lecture éditoriale. TypeScript global et 130 tests CI réussis. Les journaux restent dans les artefacts.

| Jeu | Niveaux | Actions | Candidats Why / Check / Observed | Why absents |
| --- | ---: | ---: | ---: | ---: |
| PRTL témoin | 6 | 108 | 50 / 50 / 108 | 58 |
| DAME | 6 | 65 | 65 / 61 / 65 | 0 |
| ELAS | 6 | 268 | 268 / 195 / 268 | 0 |
| LIFE | 6 | 139 | 139 / 89 / 139 | 0 |

Les chronologies complètes et les paquets ciblés sont conservés sous `evidence-ff9333/`. A105 d’ELAS et 30 paquets LIFE absents du choix initial ont été reconstruits à partir des lignes natives, sans nouveau rejeu. Le manifeste les distingue. Les propositions restent séparées du registre global. Le dossier LF52/AMZE/KA59 conserve exactement 58 champs, 74 hérités sur 44 actions sous registre explicite de test.

- [DAME](dame-native-review-ff9333.json) L1 A1–7 et L6 A64–65. A1 ignore encore les offres. A2 teste celle de gauche. A3 peut alors prévoir les trois captures. A5 ne dit pas que le clic précédent a révélé l’arrivée. Aux deux fins, vérifier l’animation avant la transition de plateau.
- [ELAS](elas-native-review-ff9333.json) L5 A92–105 et L6 A268. Le stationnement de l’orange précède la couverture en A105. L’arrivée du bleu au-dessus de l’orange demande un contrôle visuel spécifique.
- [PRTL](prtl-native-review-ff9333.json) L2 A8–25. Les témoins A13 et A20 subsistent. À A25 le lecteur doit encore deviner que le personnage se trouve désormais à droite de la sortie.

- [LIFE](life-native-review-ff9333.json) Les quinze chaînes sélection → combinaison → ouverture ont été relues sur six niveaux. A29–30 et A47–48 exigent encore d’expliquer pourquoi le clic permet de reconnaître davantage de pièces.

### Verdicts éditoriaux de la série 03

[L’index vérifié](series-03-verification.json) lie les quatre rapports à leurs empreintes, aux paquets et aux textes. Les 81 propositions restent hors registre. Aucun nouveau blanc activé.

| Jeu | Actions relues | Why proposés | Check proposés | Observed proposés | Hérités |
| --- | ---: | ---: | ---: | ---: | ---: |
| DAME | 9 | 3 | 9 | 0 | 15 |
| ELAS | 15 | 1 | 14 | 0 | 30 |
| LIFE | 45 | 19 | 15 | 0 | 101 |
| PRTL | 18 | 8 | 12 | 0 | 34 |
| Total | 87 | 31 | 50 | 0 | 180 |

## Historique des paliers précédents

Les indications de suite ci-dessous sont datées de leur palier. Le point en tête prévaut.

## État vérifié et branche

Branche `codex/sic-clarity-lot-3`, base main `966661d1a2537918c5bb9be20f980efafdabd2ef` (PR #318). Dernière source publiée : **`86c99cef217e1076358c89f5e5a08c2ba1d5256f`**. Ce document est un point de reprise documentaire après les deux rejeux ci-dessous ; son propre commit n’est pas une nouvelle source rejouée.

Main, campagne complète et publication sont réservés au rapprochement des cinq lots. Aucun nouveau champ blanc activé. Les propositions d’admission ci-dessous restent distinctes de la présence d’un texte composé.

## Reçus natifs vérifiés

| Source | Run | Jeux | Résultat |
| --- | --- | --- | --- |
| `51b3e647199084b91c6d11f389c343887aaac0ab` | [48466033980](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48466033980) | PRTL, KA59, LF52 | 23 niveaux, 1 132 actions, mêmes parcours F, budgets respectés |
| `150118b7dbe828c7945341929228fd9991abbf41` | [48469925609](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48469925609) | PRTL, KA59, LF52 | 23 niveaux, 1 132 actions, mêmes parcours F, budgets respectés |
| `86c99cef217e1076358c89f5e5a08c2ba1d5256f` | [48471243479](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48471243479) | PRTL témoin, AMZE, CAVA, CLRS | 24 niveaux, 309 actions, mêmes parcours F, budgets respectés |

Les reçus ont été relus, pas seulement le statut du job. Ils vérifient niveaux, comptes, traces, récupérations, budgets et chronologie. TypeScript global et tests ciblés ont réussi dans chacun de ces CI. Référence F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648` ; aucune note F n’est réattribuée à une nouvelle source.

| Jeu | Source du résultat ci-dessous | Niveaux / actions | Why / Check / Observed candidats | Why absents |
| --- | --- | --- | --- | --- |
| PRTL | 86c99 | 6 / 108 | 32 / 32 / 108 | 76 (100 sur F) |
| KA59 | 150118 | 7 / 311 | 311 / 11 / 311 | 0 (11 sur F) |
| LF52 | 150118 | 10 / 713 | 713 / 12 / 713 | 0 (8 sur F) |
| AMZE | 86c99 | 6 / 34 | 34 / 34 / 34 | 0 |
| CAVA | 86c99 | 6 / 83 | 83 / 7 / 83 | 0 |
| CLRS | 86c99 | 6 / 84 | 84 / 84 / 84 | 0 |

Ces six jeux distincts représentent 41 niveaux et 1 333 actions. Les sources diffèrent explicitement. Les raisons manquantes des trois priorités passent de 119 à 76 ; les 43 nouvelles raisons doivent encore réussir leur revue de champ. Les réexécutions de PRTL ne sont pas comptées comme de nouveaux niveaux.

Les dossiers `evidence-51b3/`, `evidence-150118/`, `evidence-86c99/` contiennent rapports, reçus, chronologies, paquets ciblés et manifestes d’empreintes. Les journaux bruts restent dans les artefacts.

| Artefact | ID | SHA-256 |
| --- | --- | --- |
| priorité-02, 150118 | 16365199723 | `17040f495a603713019bfc61813a2a8bd284e8deb1a4ef4f83a800ad322f208a` |
| série-02, 86c99 | 16366930710 | `0313f24a8013101e98dd13bbdc24765f0306b5cc5d2bceb71124fd8fb1d3a6e5` |

## Revues et corrections

- **PRTL** : L1 a désormais six Why/Check, avec une traversée réellement observée A5 qui motive A6. L6 gagne 13 raisons liées aux ouvertures et au transport. Les 15 lacunes restantes L6 sont des prises, chutes, alignements et dépôts qui précèdent la construction de `linkPlan`. Le rapport 86c99 est en préparation. Une tranche locale pour les 18 décisions de relais L2 reste à tester et geler.
- **KA59** : onze raisons L7 ont été produites et rejouées. La revue native propose seulement Why A288/A289 à l’admission. Les neuf approches ne disent pas encore le rôle du déplacement intermédiaire de l’autre pièce ; leurs Check perdent l’avancement des fronts demandé par l’hérité. Garder les champs concernés en orange. Dossiers `ka59-native-review-150118.json`, `ka59-admission-candidates-150118.json`.
- **LF52** : L1 A1–8, 24 champs relus sur 150118. Seize candidats exacts Why/Check ; huit Observed restent hérités. La modalité “modeled jump may move/remove” distingue ce qui est prédit de ce qui a déjà été observé. Dossier `lf52-native-review-150118.json`.
- **AMZE** : les 34 actions, leurs 102 champs et toutes les images avant/après ont été relus dans l’ordre. 34 Why et six Check terminaux proposés ; 28 Check ne gagnent pas assez en clarté, et les 34 Observed perdent le changement physique. Dossier `amze-native-review-86c99.json` et `amze-review-images/`.
- **CAVA** : cinq transferts natifs relus ; le nouveau texte situe entrée, arrivée et sortie. Une mention de support pouvant disparaître est trop générale à A74/A76 ; correction propre au producteur à faire avant admission. Rapport en préparation.
- **CLRS** : les 84 actions ont été lues. A84 distingue coût initial neuf commandes et dernière transformation. Deux réserves propres : pièce dite sélectionnée avant sa sélection, et contrôle de pixels occultés trop tôt. Rapport et correction ciblée en préparation.

### Exemples avant / après avec preuves

**AMZE L1 A1.** L’hérité dit “this marked landing”, donne le virage suivant et trois sauts. Le composé situe le départ (20,20), l’arrivée (20,32), le virage à droite vers (44,32), la sortie (44,44), puis compare trois sauts à quatre par l’autre arrivée (20,44). Preuve et textes exacts : `evidence-86c99/AMZE/action-1.json.gz`. Observed demeure hérité : “343 pixels changed” ne raconte pas l’arrivée et sa conséquence.

**LF52 L1 A2.** L’hérité décrit une arrivée libre et une route vers une pièce restante. Le composé précise départ, pièce traversée, arrivée libre, réduction cinq vers quatre, puis conserve “may” pour le premier saut encore modélisé. Preuve et textes exacts : `evidence-150118/LF52/action-2.json.gz`. Le compte de pixels composé ne remplace pas encore le retrait réellement vu.

**KA59 L7 A288/A289.** Le détour est lié à la coupure du trajet direct, au passage libre et à l’ouverture finale. Les preuves futures consommées restent des prévisions vérifiées du plan ; le retour de l’action actuelle n’est pas utilisé pour réécrire son motif. Textes, faits et contre-épreuves dans la revue native et les paquets `evidence-150118/KA59/`.

## Notes bornées au périmètre relu

| Jeu | Source | Périmètre réellement relu | Note proposée |
| --- | --- | --- | --- |
| LF52 | 150118 | L1, huit actions, images et animation finale | 3,7/5 |
| KA59 | 150118 | L7, 107 actions dans l’ordre ; 11 champs manquants approfondis | 2,2/5 |
| AMZE | 86c99 | Six niveaux, 34 actions, 102 champs et images | 4,1/5 |

Les axes et dénominateurs sont dans les rapports. Ces notes ne modifient pas les notes historiques F ni les périmètres non relus. PRTL/CAVA/CLRS attendent leur rapport final 86c99.

## Reste du lot

Les reçus et échantillons existants des 18 autres jeux ont été relus avant tout rejeu : `series-02-prereview.json` à `series-07-prereview.json`. Ils ne sont pas déclarés intégralement relus.

Prochaine série de nouveaux jeux : **DAME / ELAS / LIFE**. ELAS a un helper local qui distingue la prochaine case de la destination ultérieure de stationnement, le retour antérieur de la commande et les deux routes de même coût (cinq tests et TypeScript ciblé réussis, aucun nouveau reçu). DAME et LIFE sont en préparation. Puis **LKEY / LP85 / POLA**, **SIGN / SMLP / SS01**, **SS05 / STCK / SU15**, **SYME / TN36 / WEAV**.

`COMMON-INTEGRATION.md` rassemble les cas de grammaire, rendu et producteurs communs, avec actions et tests proposés. Les modifications restent propres aux producteurs du lot ; aucun changement commun implicite.

## Prochaine action exacte

1. Finir les rapports natifs PRTL, CAVA et CLRS sur 86c99, puis leurs verdicts distincts Why/Check/Observed.
2. Corriger CAVA A74/A76 et les deux défauts CLRS ; terminer les tests PRTL relais A8–25. Geler une petite série CAVA/CLRS avec PRTL témoin et rejouer depuis L1.
3. Geler DAME/ELAS/LIFE, rejouer depuis L1 ; relire notamment ELAS A92 jusqu’au stationnement et à la couverture, puis A268 dans l’animation gagnante.
4. Continuer les séries restantes à partir de leurs reçus conservés. Préparer les admissions exactes pour l’intégration commune, sans confondre texte candidat et champ blanc.

## Actions exactes à ouvrir dans Playground

Lancer SIC depuis L1 pour conserver les apprentissages ; ouvrir ensuite la ligne correspondante de Resolution Summary. A désigne le numéro global, le numéro entre parenthèses est local au niveau. Aucun lien d’action directe n’existe pour ces jeux dans le viewer courant.

- **PRTL** L1 A1–6 ; L6 A85 (11), A103–108 (29–34).
- **KA59** L5 A145 (12) ; L7 A220–223 (16–19), A225–229 (21–25), A288–289 (84–85).
- **LF52** L1 A1–8 ; L8 A521 (35) ; L10 A713 (47).
- **AMZE** L1 A1–3 ; L6 A26–34 (1–9).
- **CAVA** L6 A74 (11), A76 (13), A83 (20).
- **CLRS** L5 A60 (14), L6 A84 (24).

Les images des reçus ont été inspectées. Cela ne vaut pas inspection du viewer publié ; le site n’a pas été publié pendant ce lot.

## Gel correctif série 02b

Point documentaire publié `330611deb84301d30d5edafd01c2a712d417a3cd`. Les rapports natifs 86c99 sont maintenant terminés : PRTL 40 actions relues, 2,8/5 sur ce périmètre ; CLRS 84 actions, 3,4/5 ; CAVA cinq transferts, 3,6/5. Les notes historiques restent intactes.

La requête 02b rejoue CAVA/CLRS avec PRTL témoin depuis L1. Corrections : CAVA ne mentionne un support fragile que s’il est utilisé par le trajet et distingue départ immédiat et départ ultérieur ; CLRS ne dit plus qu’une pièce est déjà sélectionnée avant le clic et réserve le contrôle d’accord complet au dernier ajustement ; PRTL décrit le besoin de charge durable sans appeler vide une plaque occupée momentanément par le personnage. Tests ciblés et TypeScript ciblé réussis. Le CI doit confirmer la source gelée.

Le relais PRTL L2 reste une tranche séparée ; il sera rejoué avec DAME/ELAS/LIFE après ses contre-épreuves. Prochaine action exacte après 02b : relire CAVA A39/A41/A72/A74/A76, CLRS A48/A49/A62/A63/A70/A73/A74/A75/A81, PRTL A90–103 ; conserver les autres champs hérités.

## Résultat 02b et gel de la série 03

Source 02b **`4ebc92f7b5eae6224257e79c839f13c9114fb75d`**, run **48474328721** réussi : PRTL/CAVA/CLRS, 18 niveaux, 275 actions, mêmes traces F, budgets respectés. `evidence-4ebc92/` conserve les preuves et les journaux de validation. Les 25 actions modifiées PRTL/CLRS ont leurs 75 champs relus dans `native-02b-prtl-clrs-review.json` : 12 Why et neuf Check CLRS proposés, deux Check PRTL proposés ; les autres champs gardent l’hérité. La revue CAVA de ce SHA suit.

Le gel03 rejoue DAME/ELAS/LIFE et PRTL témoin depuis L1. PRTL L2 conserve son vrai témoin de traversée pour expliquer les 18 actions de relais. DAME distingue sélection encore inconnue, offres réellement révélées et saut choisi. ELAS distingue prochaine case et stationnement futur. LIFE conserve les identités, comptages de bord et marques de la combinaison. Les 46 tests ciblés de cette série réussissent localement ; CI global restant. Les notes attendent le reçu exact.

**Dossier d’intégration préparé : 58 champs exacts LF52/AMZE/KA59.** `editorial-comparisons.json`, `review-lot3.json` et `admission-validation.json` ne sont pas inscrits au registre global. Le validateur utilise l’API de présentation existante avec un registre proposé explicite : 58 champs seraient blancs, 74 restent hérités sur les 44 actions contrôlées ; retirer une preuve, altérer un fait ou changer le texte retire l’admission. Les comparaisons sont éditoriales, leur liaison est contrôlée mécaniquement. Commande reproductible : `node scripts/validate-sic-clarity-lot-3-admissions.mjs`. L’intégrateur devra rapprocher le catalogue et ses empreintes avec les quatre autres lots ; aucune modification du rendu commun.

Prochaine action exacte : collecter le reçu03, lire DAME A1–7/A64–65, ELAS A92 jusqu’à la couverture et A268, LIFE les chaînes sélection→combinaison, PRTL A8–25. Puis LKEY/LP85/POLA. Les dernières séries sont relues par leurs producteurs avant de décider les changements propres et les cas communs.

Les chemins de journaux locaux cités dans les revues source sont conservés comme membres de `validation-local-03.zip` (manifeste associé). Les journaux natifs et les contrôles CI restent dans les artefacts du SHA exécuté.
