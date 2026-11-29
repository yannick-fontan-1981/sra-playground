# P04/P05 : expériences actives, effets observés et révision du but

## Résultat et provenance

Le premier lot contient **80 situations générées distinctes, 10 par famille**. L’actif et la politique à ordre fixe atteignent chacun un but prédit puis officiellement accepté dans les **80 situations**. L’actif dépense **1 917 gestes contre 2 136**, soit **219 gestes économisés, 10,25 %**. Il coûte moins dans 39 cas, autant dans 26 et davantage dans 15. Les régressions restent dans le bilan.

La correction de production reproduit et corrige un autre défaut précis : une destination seulement reconnue visuellement était héritée comme but malgré un placement complet officiellement refusé. Son héritage exige maintenant un retour physique et un verdict positif cités. Les commandes déjà mesurées survivent à une réfutation du but.

| Élément | Référence |
|---|---|
| Départ imposé | `a4c62cc70ea41f1046983212e0ae4e61c54a7927` |
| Branche de départ | `experiment/sic-ss08-recursive-access` |
| Branche isolée | `experiment/sic-p04-p05-active-goals-20261128` |
| **SHA d’exécution vérifié** | **`b71dcd9f409190aba528a094e6f131131322ca78`** |
| Arbre de cette source | `906ff096c5b718297bef717bb90f517003311c08` |
| CI | [Exécution 46208764753](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46208764753) : réussite |
| Tests générés ciblés | **61/61**, aucun test ignoré |
| TypeScript | Contrôle strict des trois frontières modifiées et de leurs dépendances : réussite |
| Réserve externe | Aucun jeu SS08–SS25 chargé ou exécuté ; aucune réserve indépendante consultée |
| Score externe fourni | **0/136 sur SS09–SS25**, inchangé : aucune nouvelle évaluation externe |

Les ajouts documentaires postérieurs à ce SHA conservent les sources d’exécution. Les observations de cette campagne proviennent de facteurs générés ou de pixels générés ; **aucune victoire sur un jeu natif du catalogue n’est revendiquée**.

Sources de ce bilan : [rapport CI brut](sic-active-discovery-evidence/report.json), [comparaison de la famille de production](sic-active-discovery-evidence/native.json), [audit indépendant](sic-active-discovery-evidence/verification.json), [environnement CI](sic-active-discovery-evidence/ci-environment.json), [journal des tests](sic-active-discovery-evidence/tests.txt).

## Ce qui a changé

### P04 : choisir une question observable ou préparer sa réponse

`src/sic/active-experiment.ts` réutilise le calcul exact de séparation de `discriminating-experiment.ts`. Chaque offre expose ses hypothèses, leurs retours publics prévus, le coût et ses références avant l’exécution. Une prédiction partielle reste compatible avec les observations qu’elle ne contredit pas ; un facteur masqué ne crée donc pas artificiellement une séparation.

L’agent public explore des préparations accessibles. Il n’utilise une commande dans un préfixe préparatoire qu’après une mesure réelle et lorsque les modèles encore compatibles prédisent le même effet dans ce contexte. Il compare ensuite la séparation garantie par geste. Un placement matériel déjà complet reçoit son test officiel avant d’être perturbé, si ce test départage les hypothèses de but. Cette priorité dépend de l’état public et des prédictions, jamais de la famille ou de la règle vraie.

Les décisions et leurs prévisions sont copiées avant exécution. Une décision engage au plus 16 gestes. Chaque retour est contrôlé ; un effet incompatible ferme le préfixe avant l’action suivante. Une préparation incomplète reprise après cette limite ne compte pas comme une expérience répétée.

### P05 : conserver l’ensemble du retour et la portée de la preuve

`ActiveEffectLedger` conserve tous les facteurs changés, leurs valeurs avant et après, les facteurs non observés, la commande effectivement exécutée, les références et les explications restantes. Une même commande peut ainsi établir un déplacement de deux objets, un changement distant et une consommation, sans réduire le retour au premier objet.

Lorsqu’un retour masque un facteur nécessaire, le laboratoire facture une inspection ultérieure. La preuve cite l’état avant la commande, le retour de commande et l’inspection de l’état qui n’a pas subi de second geste physique. Les hypothèses de récepteur fixe, sélectionné ou conditionnel ne sont séparées que par une contre-épreuve observable.

La réutilisation est conditionnelle : elle exige une mesure et l’accord des explications compatibles sur les facteurs nécessaires dans le contexte demandé. Une loi absente de la grammaire produit une contradiction et l’arrêt, jamais une certitude vide.

### But : révision explicite et correction native limitée

`src/sic/goal-hypothesis-ledger.ts` distingue le placement réalisé, la prédiction figée et le verdict officiel. Un verdict négatif réfute les hypothèses qui prédisaient une acceptation sur les faits effectivement constatés. Il ne supprime pas arbitrairement une clause et ne touche pas la connaissance des commandes. Si plusieurs buts prédisent différemment un cas nouveau, la réponse est `unknown`.

La modification du fichier de production `src/sic/observed-actor-composition.ts` est limitée à **38 lignes ajoutées et 10 retirées**. Une couleur de destination visuelle reste un candidat du contexte courant. L’héritage qualifié exige désormais `{beforeRef, returnRef, occupant}` associé à un placement observable et à une réussite officielle. Un ancien héritage sans cette preuve ne lie plus le but d’une nouvelle salle. Une preuve concernant du cargo ne devient pas une preuve de but pour un acteur.

Le nouvel ordonnanceur actif est exercé à la frontière des composants dans le laboratoire. La correction d’héritage est, elle, raccordée à la vraie famille de production. **Ce lot ne raccorde pas tout le nouvel ordonnanceur à l’agenda du worker natif.** Il ne constitue pas une qualification de tout SIC.

## Protocole et plafonds

Les deux politiques reçoivent la même grammaire finie, les mêmes observations et les mêmes interfaces. Elles partagent P05 et le registre de buts ; seul le choix d’expérience diffère. Le bras à ordre fixe est donc un **comparateur de politique**, pas le worker SIC complet au SHA de départ. Le fichier natif exactement figé est comparé séparément sur le témoin de pixels.

Le monde comporte deux objets, deux destinations, un anneau de 3 à 7 sites, une sélection, un état distant, un appui et une réserve. Les commandes sont opaques. Leurs liaisons et leur ordre d’affichage sont permutés indépendamment. Les familles font varier la loi physique, les observations et les conséquences des gestes. Les apparences et isométries sont traitées comme transfert d’une règle.

| Budget ou contrôle | Valeur |
|---|---:|
| Acquisition et découverte, par politique et situation | 96 gestes, 30 000 états examinés |
| Préfixe engagé | 16 gestes maximum |
| Gestes effectivement utilisés par l’actif | 7 à 76 ; médiane 17 |
| Gestes de la politique à ordre fixe | 7 à 76 ; médiane 21 |
| Prédiction de but sur un cas nouveau | Prédiction figée, puis un `CHECK` facturé |
| Consommateur P09 | 24 gestes, 4 096 états ; inspection initiale éventuelle comptée séparément |

Chaque commande, sélection, changement d’appui, recharge, inspection et verdict coûte un geste. Les solutions et états complets sont réservés à l’évaluateur ; l’agent ne reçoit ni graine, ni famille, ni loi vraie, ni but vrai.

L’interpréteur indépendant n’importe aucun simulateur, générateur, agent ou prédicteur commun. Il certifie la possibilité physique d’une réussite, puis vérifie les reçus, coûts, prédictions, éliminations d’hypothèses et références. Ses plus courts chemins physiques comportent au plus 14 gestes. **Ce certificat physique ne prouve pas l’optimalité d’une politique d’identification publique ni son succès dans tous les mondes compatibles.**

Les signatures normalisent les noms, couleurs, permutations d’objets et de commandes, translations et réflexions. Le lot comporte 80 identifiants et signatures distincts ; aucun candidat doublon n’a été rencontré pour ces graines. Il s’agit de 80 situations, pas de 80 lois mécaniques indépendantes. Aucun échec n’a été remplacé selon le résultat du candidat.

## Résultats par famille

La graine principale est **26112841** ; la graine de famille vaut `(26112841 + 1009 × numéro) >>> 0`.

| Famille | Graine | Cas | But prédit et accepté, actif / ordre fixe | Gestes actif / ordre fixe | Économie de l’actif |
|---|---:|---:|---:|---:|---:|
| F1 — commandes inconnues et permutées | 26113850 | 10 | 10 / 10 | 222 / 211 | **−11** |
| F2 — récepteur ambigu | 26114859 | 10 | 10 / 10 | 103 / 105 | +2 |
| F3 — effets locaux et distants couplés | 26115868 | 10 | 10 / 10 | 232 / 256 | +24 |
| F4 — plusieurs objets changent ensemble | 26116877 | 10 | 10 / 10 | 141 / 131 | **−10** |
| F5 — facteurs et but partiellement observés | 26117886 | 10 | 10 / 10 | 492 / 516 | +24 |
| F6 — dépendance à l’appui ou à la réserve | 26118895 | 10 | 10 / 10 | 449 / 492 | +43 |
| F7 — placement complet officiellement refusé | 26119904 | 10 | 10 / 10 | 139 / 207 | +68 |
| F8 — commandes d’abord indiscernables | 26120913 | 10 | 10 / 10 | 139 / 218 | +79 |
| **Total** | | **80** | **80 / 80** | **1 917 / 2 136** | **+219** |

L’avantage mesuré porte donc sur le coût et l’ordre des décisions, **sans gain de taux de réussite sur ce premier lot**. Il n’y a pas de raison de masquer les 15 régressions de coût ou de généraliser l’économie moyenne à d’autres distributions.

### Acquisitions, premières décisions et répétitions

Les 160 modèles de commandes, deux par situation, sont identifiés dans la grammaire du lot. L’audit vérifie **944 retours de commande** pour l’actif, contre 1 083 pour l’ordre fixe. Ce sont des retours, comprenant des usages ultérieurs d’une commande déjà mesurée ; ce nombre ne représente pas 944 lois distinctes.

Parmi les retours actifs, 84 changent plusieurs objets, 118 combinent déplacement et changement distant, et 5 sont stationnaires. Toutes les attributions conservées sont justifiées par les observations ; aucune erreur d’attribution, réfutation de modèle injustifiée ou divergence entre interpréteurs n’a été trouvée.

La première décision dont le résultat réduit effectivement les hypothèses intervient au geste 1 dans 65 cas et au geste 2 dans les 15 autres. Le retour qui établit cette réduction arrive aux gestes 1, 2 ou 3 : respectivement 65, 1 et 14 cas. La différence provient des inspections payantes, et non d’une acquisition anticipée à partir de facteurs cachés.

L’actif utilise 399 inspections et examine 126 832 états de préparation, contre 429 et 143 617 pour l’ordre fixe. Le compteur indépendant trouve **zéro répétition d’une même expérience achevée sous le même contexte et les mêmes hypothèses**, dans chaque bras. Les usages ordinaires d’une commande dans un plan ne sont pas des expériences nouvelles ; 18 préfixes incomplets sont également distingués des répétitions.

### But nouveau : bonnes prédictions et abstentions

Après chaque source, huit configurations de contrôle sont fixées sans consulter le vrai but : deux transformations d’apparence et de repère, deux appariements des occupants et les deux valeurs de l’état distant. Leur capteur expose complètement le nouvel état. La prédiction est figée avant leur premier `CHECK` ; les 640 contrôles sont séparés du quota des 80 sources.

| Famille | Prédictions correctes / 80 | Abstentions | Prédictions fausses |
|---|---:|---:|---:|
| F1 | 80 | 0 | 0 |
| F2 | 56 | 24 | 0 |
| F3 | 80 | 0 | 0 |
| F4 | 68 | 12 | 0 |
| F5 | 80 | 0 | 0 |
| F6 | 80 | 0 | 0 |
| F7 | 80 | 0 | 0 |
| F8 | 60 | 20 | 0 |
| **Total** | **584 / 640** | **56** | **0** |

Les 584 prédictions correctes comprennent 182 acceptations et 402 rejets. Dans 55 situations sources, une seule règle de but subsiste dans la grammaire. Les 25 autres conservent plusieurs explications, parfois équivalentes sur tous les états accessibles dans la source. Une réussite source n’est donc pas présentée comme une identification complète du but dans tout contexte.

Les **20 situations F7/F8** testent toutes leur placement initial complet avant de le perturber, obtiennent le verdict négatif, révisent les hypothèses et prédisent correctement au moins un nouveau cas accepté et un nouveau cas rejeté. Sur leurs 160 contrôles nouveaux, 140 prédictions sont correctes et 20 restent indéterminées. Dans F8, une condition sur une valeur distante jamais accessible dans la source ne peut notamment pas être supprimée sans preuve.

## Premiers contre-exemples vérifiés

### 1. Production : un but hérité sans preuve officielle

Le comparateur charge exactement `observed-actor-composition.ts` depuis `a4c62cc7` dans un processus isolé. Il donne à cette famille les mêmes pixels et gestes qu’au candidat.

Après **13 gestes**, les destinations sont physiquement occupées mais le verdict est `NOT_FINISHED`. Le figé conserve pourtant `goalColor = "pigment-8"`. Dans la première salle nouvelle, il lie `goalInk = 8`, retient la destination `6,3` et propose `bring_actor_to_unoccupied_destination`.

Le candidat conserve les quatre directions mesurées, enregistre la réfutation et laisse ce but non acquis. Dans la même salle nouvelle, il propose `test_observed_object_interaction` au lieu d’utiliser une association de but non établie.

Le témoin positif acquiert sa preuve après 13 gestes. Deux nouvelles salles, l’une translatée et l’autre translatée avec permutation de palette, obtiennent chacune `WIN` en **4 gestes**. La première proposition utile cite le retour officiel acquis. Retirer seulement `goalColorEvidence` supprime l’association qualifiée, tout en conservant les commandes. Ces deux succès concernent les mondes de pixels générés, pas deux jeux natifs du catalogue.

### 2. F7 : le bon placement n’est pas encore le bon but

Cas `active-F7-26119904-0`. Le placement initial est `(p0,p1) = (0,2)`, avec état distant 0. `episode:o1` rapporte le refus officiel. Les hypothèses prédisant l’acceptation de cet appariement sont éliminées. Basculer seulement l’état distant produit un nouveau refus, `episode:o3`, ce qui réfute l’explication « le même appariement avec l’autre état distant ».

Les commandes sont apprises sans effacer ces retours. Le placement croisé `(2,0)` avec état distant 1 est encore refusé à `episode:o11`. Après les contre-épreuves, le moteur prédit sur les configurations nouvelles : appariement direct rejeté ; appariement croisé avec distant 0 accepté ; appariement croisé avec distant 1 rejeté. Les verdicts de contrôle confirment ces prévisions.

### 3. F8 : deux commandes semblables, deux receveurs

Cas `active-F8-26120913-0`, anneau de trois sites. Avec le sujet 0 sélectionné, `ACTION2` et `ACTION5` produisent d’abord le même type de déplacement de ce sujet. La sélection passe au sujet 1 au geste 4. `episode:o5` montre alors qu’`ACTION2` déplace le sujet 1 ; `episode:o7` montre qu’`ACTION5` continue de déplacer le sujet 0. Cette expérience départage le receveur sélectionné et le receveur fixe.

Le premier `CHECK` avait refusé le placement direct. Le placement croisé est accepté à `episode:o6`. Deux buts restent compatibles : croisement seul, ou croisement avec distant 0. Le moteur prédit donc l’acceptation du nouveau croisement à distant 0, le rejet du nouvel appariement direct, et **s’abstient** pour un croisement à distant 1. La grammaire ne l’autorise pas à inventer une indépendance jamais mesurée.

### 4. F5 : un retour incomplet ne suffit pas à acquérir tout l’effet

Cas `active-F5-26117886-0`. L’inspection du geste 1 révèle le second objet et l’état distant. La commande du geste 2 déplace le sujet visible, mais masque de nouveau les autres facteurs. Aucune acquisition complète n’est émise à ce stade. L’inspection du geste 3 établit l’état complet, avec les références `episode:o1`, `episode:o2` et `episode:o3`. L’inspection est facturée ; aucun second geste physique ne sépare la commande de sa mesure.

### 5. Une régression de coût conservée

Cas `active-F1-26113850-2` : **23 gestes actifs contre 19** à ordre fixe. Le premier écart intervient au geste 3, depuis `episode:o2`. L’actif choisit `[SELECT 1, ACTION2]` pour départager le receveur ; l’ordre fixe choisit `[ACTION2, CHECK]` et obtient sa première acceptation au geste 4, contre 11 pour l’actif. Les deux offres coûtent deux gestes et partagent leurs hypothèses en deux moitiés : la séparation immédiate ne départage pas leur coût futur. L’actif termine au geste 23, le comparateur au geste 19. Le cas, ses prévisions et ses deux traces restent publiés ; aucun réglage spécifique à son identifiant ne corrige artificiellement ce résultat.

Les traces détaillées de ces témoins, d’un cas d’abstention F2 et d’un effet conjoint F4 se trouvent dans [witnesses.json.gz](sic-active-discovery-evidence/witnesses.json.gz). Le relevé systématique du premier écart de chaque situation reste dans [results.jsonl.gz](sic-active-discovery-evidence/results.jsonl.gz).

## Réemploi réellement exécuté dans une autre mécanique

Le composeur P09 `composePlan` reste inchangé. Il reçoit la capsule initiale d’acquisition et une cible de support fixée depuis la géométrie publique, avant de consulter les effets appris. Le plan doit utiliser une commande acquise pour atteindre ce support, puis armer un relais, le charger, charger un cargo et le livrer en maintenant le support. Le callback physique n’est utilisé qu’après la planification ; aucun filtrage par l’oracle ne corrige les offres avant le choix.

**73 scènes sur 80 sont physiquement applicables à ce relais ; les 73 sont exécutées avec succès**, en 503 gestes au total, inspections initiales comprises. Les sept autres sont des cas F2 où seul le sujet 1 peut bouger alors que le support public demande le déplacement du sujet 0. L’oracle constate cette impossibilité ; ces cas restent dans les 80 sources et ne deviennent pas des succès de composition.

L’ablation retire un seul retour de la capsule au premier moment où la commande était identifiée, avec toutes ses copies et usages comme précondition. Les remesures ultérieures ne sont pas réinjectées. Sur 73 retraits, **10 plans deviennent impossibles** et **63 restent réalisables** grâce à d’autres preuves intactes ou à un effet toujours unanime dans le contexte demandé. Aucun plan conservé ne cite le retour retiré. Cela démontre une dépendance à la preuve sur les dix cas concernés ; cela ne permet pas de dire que chaque composition dépend exclusivement d’un retour unique.

Le premier cas F4 illustre le retrait décisif : `episode:o2` montre simultanément `(p0,p1) : (2,3) → (1,0)`. La capsule permet au relais de consommer cet effet conjoint. Retirer ce retour empêche son plan. Les dix cas F4 passent ce contraste.

## Vérification, fichiers et reproduction

La CI et le rejeu local sur le même SHA ont des empreintes identiques pour les situations, les résultats et les traces. L’audit a réconcilié 160 épisodes dans leurs plafonds, **800 contrôles de composants**, **1 488 décisions** et les 640 prédictions nouvelles. L’interpréteur indépendant avait également été confronté à 2 400 retours variés sur tout le lot.

La campagne CI prend **14,401 secondes** de calcul. Le temps entre le début des contrôles et le dernier contrôle est de **25,316 secondes** ; depuis la création du run, il est de 34,235 secondes. Un seul job de rejeu était actif. Le rejeu local prend 21,238 secondes ; ses temps restent séparés des temps CI. [Reçu CI](sic-active-discovery-evidence/ci-timing.json)

Empreintes canoniques :

| Contenu | SHA-256 |
|---|---|
| Sources d’exécution sélectionnées | `4bce9ad5ecdfca86b0711cd8d53c10c6769ef8bc2b51738ab521812da882fbfa` |
| Tableau des 80 résultats | `d5bb4e52399a6091974fe1f6f6fe2030a660b341b5484e3b2170040adade16e5` |
| Traces et preuves | `8ca72159f29e0a65576bf8544b6039de7a8fa0ea987607e8dd86d33c6d516d2a` |
| Situations évaluées | `3bfdd96c7ba1462ce5d500c3824006e2b5868fa6b28c432cbbc0ea4e102bbd65` |

Le [manifest](sic-active-discovery-evidence/manifest.json) fournit aussi les empreintes des fichiers exacts. Le dossier contient les 80 contrats publics, les situations privées d’évaluation séparées, toutes les traces compressées, les prévisions avant gestes, les deux comparateurs, leurs résultats et les contrôles d’intégrité. Les données d’évaluation ne sont jamais des entrées de l’agent.

Reproduction exacte avec Node 24, dans un checkout de la branche isolée :

```sh
git switch --detach b71dcd9f409190aba528a094e6f131131322ca78
npm ci --ignore-scripts --no-audit --no-fund
mkdir -p artifacts/sic-active
node --test tests/sic-active-lab.test.mjs tests/sic-active-oracle.test.mjs tests/sic-active-experiment.test.ts tests/sic-active-composition.test.mjs tests/sic-active-agent.test.mjs tests/sic-active-campaign.test.mjs tests/sic-goal-hypothesis-ledger.test.ts tests/sic-goal-transfer.test.ts
node scripts/sic-active-native-comparison.mjs > artifacts/sic-active/native.json
node scripts/sic-active-campaign.mjs --per-family 10 --seed 26112841 --out artifacts/sic-active/development
```

Le commit de départ doit être présent pour le `git show` du comparateur natif ; le workflow le récupère explicitement. Le [protocole](sic-active-discovery-protocol.md) donne la commande TypeScript stricte et les contrats détaillés.

## Portée et suite

Le résultat est vérifié dans un langage de lois fini, sur des facteurs structurés, déterministes, sans bruit ni effets différés. La sélection, l’inspection, le changement d’appui et la recharge sont des interfaces connues. Les règles de but sont des conjonctions déclarées d’un petit nombre de relations. Les permutations d’apparence ne deviennent pas de nouvelles mécaniques. Une bonne résolution de ces situations ne mesure pas encore la perception générale ni l’invention d’une grammaire inconnue.

La branche est publiée et les preuves sont conservées dans le dépôt. **Aucune intégration sur `main`, aucune publication du Site, aucune exécution de SS09–SS25.** La continuité complète n’a pas été exécutée pour ce lot isolé. Avant une intégration, il reste à raccorder la politique active à l’agenda natif, mesurer les jeux de développement autorisés et exécuter les contrôles natifs et de continuité applicables. Le Site n’a pas été modifié ; sa version et sa correspondance avec cette branche expérimentale ne sont pas qualifiées ici.
