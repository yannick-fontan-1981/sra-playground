# SIC — lot 5 — reprise

## Reprise après le gel `10c2cfb8`

La [lecture croisée des cinq lots](rapprochement-5-lots.md) conserve les cinq SHA consultés et les cas des autres consommateurs. Les lots 1 et 3 poursuivent leurs séries. Les répartitions des retours de VC33 et de VOIS sont rattachées à leurs reçus effectifs dans le registre commun.

Point précédent `7b51f5fb7c503f041c1b6d765a708e2d685d89f2`. L’audit hors ligne des reçus déjà identifiés confirme 1 443 retours propres, dont 972 immédiats et 471 différés. Les 471 publications différées restent indisponibles juste avant leur première apparition. Le contrôle est limité à l’export du lot.

**Source en validation.** Le premier typage sur `81536ff9` s’est arrêté avant tout geste. La projection des coordonnées en lecture seule a été corrigée sur `d323f0ff0994394f952bd898262b1dfb336c31d5`. Le [run ciblé 48551127381](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48551127381) a franchi le typage et les tests. Les 42 tests ciblés passent localement. VALV A25 regroupe les trois capacités égales sans confondre le seuil avec une libération. VOIS A181 cite la mesure violette d’A180 au lieu de répéter une incertitude levée. A182 change le voisinage et demande une nouvelle lecture. Les notes ci-dessous conservent leur périmètre précédent.

**Prochaine action** — lire le run ciblé de `d323f0ff`, comparer depuis L1 les 57 actions de VALV à `8c8add9f` et les 196 de VOIS à `db100123`, puis vérifier les preuves et statuer champ par champ. Ne pas relancer les douze autres jeux.

**Contrôle de l’archive.** Sur les sources précédentes et leurs lecteurs correspondants, les 1 443 textes, schémas et faits concordent. Les 471 publications différées ne sollicitent jamais le lecteur avant leur première apparition. Deux tests supplémentaires couvrent une altération du texte ou de son empreinte et un lecteur appelé trop tôt. Les 44 tests passent localement. L’export ne modifie ni la stratégie ni le rendu. Utiliser le présent commit pour refaire l’audit après remplacement des deux archives dans le registre.

## État du chantier au 10 décembre 2026

Branche **`codex/sic-clarity-lot-5`**, issue du main contenant la PR #318, base **`966661d1a2537918c5bb9be20f980efafdabd2ef`**. Référence des parcours : F **`4f9d2632957dfafcb9752a870435ca91d6ac4bc4`**, run `48395000648`.

**Les 21 jeux du lot ont leur remise : 14 revues complètes de producteurs propres, puis 7 dossiers pour l'intégration commune.** Les 14 jeux modifiés totalisent **85 niveaux et 1 677 actions**, avec les mêmes parcours publics que F. Les résultats proviennent de plusieurs petits rejeux identifiés ; ils ne constituent pas une nouvelle campagne de 109 jeux ni un rejeu unique des 14 jeux sur le dernier SHA.

Dernière source native exécutée : **`8c8add9f485006b1a4569ab78b6042096802424a`**. Le [run 48494141710](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48494141710), job `148972083739`, passe le typage et **31/31 tests** ; **VC33 termine 7 niveaux / 192 actions, VALV 6 / 57**. Les neuf contrôles F de chaque reçu sont vrais. Le SHA `d135edab06d1ab8dd554ce1e62c2a6bd889f18a5` conserve ces résultats et ajoute une extraction de preuves existantes, sans changement des producteurs. Les commits documentaires ultérieurs ne réattribuent aucun résultat natif à leur propre SHA.

Les **28 fichiers propres livrés** (producteur et module de retour pour chacun des 14 jeux) sont identiques aux fichiers de leur dernier natif respectif. Le [registre de provenance](own-return-module-provenance-d135edab.json) donne les blobs et les SHA complets.

## Suite prévue pour le rapprochement des cinq lots

1. Reprendre [common-integration-final.json](common-integration-final.json) avec les quatre autres remises, puis figer un seul SHA d'intégration. Ses 14 entrées `ownReturnRegistry` donnent les modules courants, la source native, le producteur et les preuves.
2. Commencer par **T01–T08** : transport réel propose→record, observation immédiate, première publication différée, identité et conflits, séparation prédiction/mesure, preuve visible, qualification indépendante des trois champs et couverture exacte des **1 443 retours propres**. Ces contrats communs sont proposés ; les tests propres déjà exécutés ne les remplacent pas.
3. Raccorder les retours mesurés au rendu commun. Le lecteur se choisit par schéma et famille de preuve ; le code du jeu sert à retrouver le reçu, pas à créer une politique de texte particulière. Conserver la vraie date de publication des retours différés.
4. Traiter les dossiers DICO, LS20, REWI, RSWP, SS06, SS08, SS09 et les autres cas communs C01–C21 ; appliquer **T09–T10**, notamment la concision des mesures VALV, les couleurs et le singulier/pluriel. Les patchs différés DICO/REWI restent des propositions.
5. Rejouer depuis L1 les consommateurs effectivement touchés, y compris hors lot, puis ouvrir les [repères Playground](PLAYGROUND-OPEN.md) et vérifier textes, images et liens. Qualifier chaque Why, Check et Observed sur sa source et sa variante exactes, puis actualiser seulement les notes réellement relues.

L'intégration sur main, la campagne complète et la publication du site restent réservées à ce rapprochement. **Aucune nouvelle admission au blanc n'est activée par le lot 5.** Le registre d'admission commun existant est conservé ; les candidatures éditoriales ci-dessous ne décrivent pas le nombre de champs blancs déjà affichés.

## Notes et périmètres relus

Les notes portent sur les textes **actuellement composés**. Elles ne donnent pas au rendu actif le crédit d'un retour propre encore proposé. Les 14 parcours propres ont été relus dans l'ordre ; les deltas finaux sont liés aux sources et aux preuves. Les sept notes F restent des notes historiques sur échantillons, avec des dossiers supplémentaires sans inflation de leur portée.

| Jeu et revue | Source native | Niveaux / actions du reçu | Note /5 | Portée |
|---|---|---:|---:|---|
| [MOTO](moto-b60b274e-field-review.json) | `b60b274e` | 6 / 57 | **3,9** | Parcours intégral relu ; deltas finaux et preuves rattachés à cette source. |
| [VALV](valv-8c8add9f-field-review.json) | `8c8add9f` | 6 / 57 | **3,7** | Parcours intégral relu ; deltas finaux et preuves rattachés à cette source. |
| [GLOB](glob-7f8293b2-field-review.json) | `7f8293b2` | 6 / 79 | **3,2** | Parcours intégral relu ; deltas finaux et preuves rattachés à cette source. |
| [CASC](casc-2d56-review.json) | `2d56bdb4` | 6 / 95 | **3,7** | Parcours intégral relu ; deltas finaux et preuves rattachés à cette source. |
| [DICO](dico-review.md) | `4f9d2632` | 6 / 71 | **3,5** | 3 échantillons F (3 actions) ; note conservée. |
| [GMAP](gmap-db100123-field-review.json) | `db100123` | 6 / 69 | **2,9** | Parcours intégral relu ; deltas finaux et preuves rattachés à cette source. |
| [GRAV](grav-599f4c67-field-review.json) | `599f4c67` | 6 / 80 | **3,7** | Parcours intégral relu ; deltas finaux et preuves rattachés à cette source. |
| [KATA](kata-2d56bdb4-field-review.json) | `2d56bdb4` | 6 / 144 | **3,8** | Parcours intégral relu ; deltas finaux et preuves rattachés à cette source. |
| [LS20](ls20-common-integration-cases.json) | `4f9d2632` | 7 / 393 | **2,2** | 3 échantillons F (3 actions) ; note conservée. |
| [ONDE](onde-72ce3f1f-field-review.json) | `72ce3f1f` | 6 / 44 | **3,4** | Parcours intégral relu ; deltas finaux et preuves rattachés à cette source. |
| [REWI](series-onde-rewi-rswp-review.json) | `4f9d2632` | 6 / 31 | **2,0** | 2 échantillons F (2 actions) ; note conservée. |
| [RSWP](series-onde-rewi-rswp-review.json) | `4f9d2632` | 6 / 110 | **1,5** | 2 échantillons F (2 actions) ; note conservée. |
| [SS06](ss-common-cases.json) | `4f9d2632` | 8 / 405 | **2,2** | 3 échantillons F (3 actions) ; note conservée. |
| [SS08](ss-common-cases.json) | `4f9d2632` | 8 / 463 | **2,7** | 4 échantillons F (3 actions, 1 reset) ; note conservée. |
| [SS09](ss-common-cases.json) | `4f9d2632` | 8 / 739 | **2,4** | 5 échantillons F (3 actions, 2 resets) ; note conservée. |
| [TEQU](tequ-8c289c99-field-review.json) | `8c289c99` | 6 / 106 | **4,0** | Parcours intégral relu ; deltas finaux et preuves rattachés à cette source. |
| [TR87](tr87-8c289c99-field-review.json) | `8c289c99` | 6 / 199 | **4,0** | Parcours intégral relu ; deltas finaux et preuves rattachés à cette source. |
| [TRCP](trcp-8c289c99-field-review.json) | `8c289c99` | 6 / 240 | **3,8** | Parcours intégral relu ; deltas finaux et preuves rattachés à cette source. |
| [TRIA](tria-72ce3f1f-field-review.json) | `72ce3f1f` | 6 / 119 | **3,0** | Parcours intégral relu ; deltas finaux et preuves rattachés à cette source. |
| [VC33](vc33-8c8add9f-field-review.json) | `8c8add9f` | 7 / 192 | **3,9** | Parcours intégral relu ; deltas finaux et preuves rattachés à cette source. |
| [VOIS](vois-db100123-field-review.json) | `db100123` | 6 / 196 | **3,9** | Parcours intégral relu ; deltas finaux et preuves rattachés à cette source. |

[review-register.json](review-register.json) contient les SHA complets, les reçus, les compteurs indépendants et les ancres. [REVIEW-REGISTER.md](REVIEW-REGISTER.md) présente les verdicts de champs. Les échantillons historiques communs comptent **19 actions et 3 resets**, soit 22 échantillons ; ils ne sont pas assimilés à 22 parcours ou niveaux complets.

## Résultats éditoriaux

Les revues propres portent sur **5 031 champs actifs** et **1 443 retours propres proposés**. Sur les champs actifs, **1 544 Why, 1 589 Check et 86 Observed** sont jugés éditorialement admissibles dans leur périmètre. Parmi les retours proposés, **1 414 / 1 443** passent ce critère. Ces décomptes ne modifient pas l'admission UI.

Les priorités MOTO, VALV et GLOB passent de **116 raisons structurées absentes sur F à 2**, aux actions **GLOB A74/A75**, qui relèvent du producteur commun de règle linéaire. Une raison présente peut rester trop peu claire pour être admissible ; ce compteur ne mesure donc pas le passage au blanc.

**VALV :** les 57 retours propres sont factuellement vérifiés ; **30 / 57** sont éditorialement admissibles. **31 / 57 Why** et **57 / 57 Check** passent la revue ; les Observed actuellement composés restent insuffisants. Les 23 Why de charge et A26/A41/A56 restent trop chargés face à l'hérité. Les 23 retours de charge, A41/A56 et A43/A45 gardent également une réserve de concision. C19/T10 consigne la simplification commune à faire sans perdre les coordonnées, les mesures, les preuves ni la condition de l'essai suivant.

**VC33 :** les **192 Why et Check** et les **192 retours propres proposés** passent la revue. Le texte distingue seuil temporaire, objectif final, préparation d'un retrait et exclusion du seul transfert refusé. Les Observed actifs restent génériques ; un candidat différé ne peut pas être présenté comme déjà connu dans le reçu initial.

## Exemples avant/après et preuves

| Cas | Limite du texte précédent ou actif | Explication corrigée ou proposée et preuve |
|---|---|---|
| **VALV L3 g7 / A25** | Observed actif : “15 pixels changed.” | Le retour propre mesure la source **14→8 pixels**, le stockage **18→9 places vides**, et les trois récepteurs toujours à **81 places vides chacun**. Le seuil de 9 permet d'**essayer** la libération par Click (33,52) ; il ne prouve pas encore un transfert. La formulation actuelle est factuelle mais trop longue : elle reste en réserve de grammaire. |
| **VALV L3 g8 / A26** | La completion seule ne montre pas le transfert physique. | Les frames **6→7** montrent le stockage **0→9 places vides** et les trois récepteurs **81→63**. Le retour conclut le transfert, puis indique la completion sans autoriser une continuation après la fin du niveau. Même contrôle aux A42 (6→7) et A57 (7→8). |
| **VC33 L4 g9 / A46** | Un futur transfert de 3 pixels était annoncé sans expliciter sa contribution. | “The later transfer should change the filled length of the compartment at pixel (36, 32) from 15 pixels to 18 pixels.” Le fait `followingUse` relie le transfert ultérieur à la quantité requise. |
| **VC33 L5 g41/g43 / A99/A101** | “The search excludes the refused arrangement from the route.” | “The search excludes the refused transfer in the earlier arrangement.” La disposition peut être revisitée : c'est le transfert refusé dans cette disposition qui est exclu. Le résultat propre de ces actions n'est publié qu'à A100/A104. |
| **VC33 L7 g35 / A178** | La baisse 28→26 semblait incompatible avec le seuil de passage 30. | Le Why relie **28→26 à la quantité finale 10 à (32,32)** et **8→10 à la quantité finale 18 à (49,19)**, tout en gardant les contraintes temporaires du passage. `finalTargets` vient de la fin du plan déjà choisi ; le retour est publié à A180. |

Les textes complets anglais, les mesures, les références, les offsets, les hashes et les verdicts séparés figurent dans les ledgers [VALV](valv-8c8add9f-field-review.json) et [VC33](vc33-8c8add9f-field-review.json). La [contrelecture indépendante VC33](vc33-8c8add9f-counter-review.md) confirme six actions sans créer une nouvelle note globale.

## Preuves et journaux conservés

- [validation-runs.json](validation-runs.json) conserve les runs, les artefacts, leurs empreintes et les échecs. Les arrêts de typage `4c297f14` et de tests `447ef93c` n'attestent aucun parcours natif ; le premier rejeu réussi des derniers correctifs est `8c8add9f`.
- [final-followup-native-8c8add9f.json](final-followup-native-8c8add9f.json) contient les deux reçus finaux. L'artefact `16377020557` a pour SHA256 `4fedd78cd9066913f5fcf175ce9c64c0f69ddc43fa4cf38782f1e6799f5ee4a7`.
- [proof-recovery-final-followup-8c8add9f.json](proof-recovery-final-followup-8c8add9f.json) compare les 249 actions à leurs précédents natifs, rehashant **498 ancres brutes**. Les 249 crops sont retrouvés dans les pixels publics. VC33 garde toutes ses preuves ; VALV élargit 42 crops pour inclure les contrôleurs dont il affirme la préservation. Les commandes et les frames publiques sont inchangées.
- [valv-relay-proof-supplement-8c8add9f.json](valv-relay-proof-supplement-8c8add9f.json) et sa [planche A44/A46/A48](images/valv-final-incoming-relay.png) rouvrent trois preuves du même reçu, sans nouveau natif. Elles montrent le relais entrant changer pendant que le contrôleur pair reste fermé.
- [proof-recovery-manifest.json](proof-recovery-manifest.json) conserve les comparaisons et les 15 planches précédentes, avec leurs sources. L'identité des pixels permet de réutiliser une inspection documentée ; elle n'est pas décrite comme une nouvelle lecture de toutes les images.
- [PLAYGROUND-OPEN.md](PLAYGROUND-OPEN.md) donne **200 repères exacts sur les 21 jeux**, avec niveau, geste et action globale. Il faut démarrer SIC depuis L1 pour conserver les acquis du parcours.

L'exécuteur local est indisponible ; les vérifications natives ont été exécutées par les jobs GitHub conservés dans les reçus. Aucun résultat local fictif ni contrôle du site publié n'est revendiqué.

## Réserves communes à maintenir

Les notes et compteurs finaux gardent les réserves de phrase. Les faits à acquérir ou rattacher restent explicites dans le dossier commun : témoin physique prêt/refroidissement de **RSWP A110**, retours et références retenues des cas **LS20**, capture typée de correspondance/apparence pour **TR87**, et publication exacte de la comparaison de deux essais pour **TRIA A14**. Les héritages utiles restent orange tant qu'une de ces réserves n'est pas levée pour le champ concerné.

DICO partage son producteur avec LP85 ; REWI avec UPST/CATR ; les acteurs SS06/08/09 avec SS07 ; certains contrôles de LS20 servent aussi LS19/WA30/TR87. RSWP a un dossier commun pour les besoins de grammaire, de rendu et de preuve, même si sa famille observée n'a pas d'autre consommateur dans F.

## Historique

[checkpoint-history-through-ec486ea.md](checkpoint-history-through-ec486ea.md) conserve les anciens points de reprise. Les autres documents sont des traces liées à leur source ; le présent fichier, le registre final et le guide constituent la reprise courante.
