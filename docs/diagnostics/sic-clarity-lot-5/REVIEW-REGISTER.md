# Lot 5 — registre final des revues

## Campagne 9 · 11 décembre 2026

**6 488 champs blancs (55,61 %) et 5 179 orange (44,39 %).** Sur les 11 667 champs de 3 889 gestes, aucun ne manque. Les 105 admissions font gagner 0,90 point de couverture. Les 21 notes restent partielles, avec une moyenne de 4,09/5. Le gain de précision local ne suffit pas à rehausser la note d’un parcours.

La relecture de 292 décisions sur 25 niveaux en ajoute 8 dans SS08. Le cumul atteint 1 449 décisions sur 100 niveaux, soit 37,26 % des gestes du lot. Tous les sauts du cumul ont été vérifiés dans Chromium. La comparaison automatique couvre les 134 niveaux des 21 jeux du lot et les onze jeux témoins.

[Bilan](campagne-9-relecture.md) · [Journal](campagne-9-journal.md) · [Champs](reader-field-review.json) · [Signatures](campagne-9-signatures.json) · [Reçus](campagne-9-recus.json) · [Évaluation](campagne-9-evaluation.json) · [Validation](final-validation.json)

Pour les campagnes 5 à 8, consulter les sections correspondantes de [REPRISE.md](REPRISE.md).

## Campagne 4 · 10 décembre 2026

Les 21 jeux totalisent **5 761 champs blancs et 5 906 orange**, sans absence. La moyenne partielle de 3,99/5 porte sur 938 décisions et 90 niveaux. Les 241 remplacements et 53 améliorations visibles expliquent les 294 écarts de rendu. Les 196 renouvellements supplémentaires de SS07 concernent uniquement des contrôles déjà blancs. Les 2 076 signatures sont reconstruites, sans perte historique ni différence hors périmètre.

[État vérifié](REPRISE.md) · [Notes](lecture-21.md) · [Lecture](campagne-4-relecture.md) · [Registre](reader-field-review.json) · [Contrôles](campagne-4-controles.json)

## Campagne 3 · 10 décembre 2026

Le lot compte 5 520 champs blancs et 6 147 orange. Les 21 notes partielles donnent 3,94/5. Les 1 639 signatures sont contrôlées sur le rendu `fcd7d10a`. Les cinq lots conservent les mêmes champs témoins. Aucun déploiement.

[État vérifié](REPRISE.md) · [Lecture](lecture-21.md) · [Registre](reader-field-review.json) · [Contrôles](campagne-3-controles.json)

## Bilan antérieur


## Campagne 2 · Vérification du 10 décembre 2026

**4 596 blancs, 7 071 orange et aucun absent.** Sur 11 667 champs, 175 phrases préécrites sont remplacées. Le détail comprend 44 Why, 78 Check et 53 Observed. Les 12 renouvellements de signatures déjà blanches sont exclus du gain. Le blanc passe de 37,89 % à 39,39 %, soit un gain de 1,50 point.

La moyenne des 21 notes passe de 3,84 à **3,88/5**. L’évaluation reste partielle pour chaque jeu. Elle couvre 354 décisions sur 3 889 et 66 niveaux sur 134, contre 226 décisions et 61 niveaux. Les 128 décisions supplémentaires suivent des difficultés identifiées. Elles ne forment pas un échantillon aléatoire.

**Branche** `codex/sic-clarity-lot-5`. La référence `main` est `1e48ce6c03513fe87ef14be3f751fe5031a7fd01`. Git et GitHub confirment zéro commit de retard. La fusion antérieure contient déjà cette révision. Aucune intégration vers main ni publication du site. Les identifiants ci-dessous désignent les arbres vérifiés avant ce compte rendu.

**Rejeu** — Sur `8767f6ab`, le [run 48653806737](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48653806737) réussit. La lecture de SS09 A465 révèle que le pas complet du relais écarte la nouvelle formulation. Sur `acbce26b7dcfad396433fdc2c0a75d3d3e466837`, le [run 48655639809](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48655639809) contrôle à nouveau les 21 jeux et 11 témoins à partir du niveau 1. Les 213 niveaux et 7 517 actions sont identiques aux références pour les commandes, les grilles et animations publiques, les effets et les préfixes. Les plafonds sont conservés. Les 15 groupes utilisent un seul worker par jeu. Le rejeu cumule 2560 s. Du démarrage du premier groupe à la fin du dernier contrôle de groupe, 688 s se sont écoulées, avec un pic de 14 groupes en cours.

**Vérifications** — [run 48655640129](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48655640129) pour les consommateurs partagés et 149 tests ciblés. Le [run 48658245285](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48658245285) sur `b4c06e03457ad2f24ccd7484181753aba12ed765` utilise les reçus du gel. Les fichiers de production sont identiques au gel, à l’exception du registre de signatures. Le typage, les 801 tests et le contrôle de continuité sur les 26 archives protégées sont vérifiés. La continuité réutilise les 175 entrées conservées, sans prétendre à un nouveau rejeu de tout le catalogue. Chromium a contrôlé texte et couleur des 11 667 champs du lot, comparé 1055 images pixel par pixel et suivi 354 liens de l’échantillon. Le panneau de production charge les chronologies natives. Il ne s’agit pas d’une session manuelle du site hébergé.

**Registre** — Le [run 48658344610](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48658344610) sur `fb8df2269b0e86e157e622f110891691822b08e8` reconstruit les 501 signatures sans écart et compare les 32 parcours à l’affichage antérieur. Sur les 187 signatures ajustées, 177 changements sont visibles, dont deux réécritures de champs déjà blancs. Les dix autres gardent le même texte. Les 33 champs de SS01 et SS05 restent aux couleurs attendues, dont le Why orange et les deux autres champs blancs de SS01 A37. Les 23 Check de SS07 sont conservés. Les reçus de référence restent accessibles dans les runs 48645959230, 48648455906 et 48648829205.

[Notes et périmètre](lecture-21.md) · [Champs comparés](reader-field-review.json) · [Admissions](reader-admissions.json) · [Signatures modifiées](campagne-2-signatures.json) · [Contrôles](campagne-2-controles.json)

**Prochaine action** — TRIA L1 A13–15. Comparer le retour de Right seul au test préparé par Left. Conserver le nombre d’ouvertures modifiées et les deux groupes de huit pixels avant d’admettre un Observed. Reprendre ensuite GMAP A16–20 et SS08 A337–338.

## Archives de la campagne précédente

## Bilan final du lot 5 · main intégré, site inchangé

**4 421 blancs, 7 246 orange, aucun absent** sur 11 667 champs. La campagne remplace 258 phrases préécrites, soit 63 Why, 66 Check et 129 Observed. Le blanc passe de 35,68 % à 37,89 %. Le registre confirme aussi 45 reconductions dans le lot et 23 Check de SS07. Les notes portent sur 226 décisions de 61 niveaux. Sur ces 678 champs, 580 sont blancs. La revue de l’ensemble des 3 889 gestes reste à poursuivre.

**Synchronisation** — La branche `codex/sic-clarity-lot-5` contient `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` (PR 320) sans retard. La fusion `7baa1590` puis la restauration `79486372` conservent les travaux des deux parents. Le registre qualifié et le panneau sont vérifiés sur `d368b727`. Le générateur commun a été contrôlé sur `da9e5805`. Les commits suivants ne portent que sur les documents. Aucune fusion du lot vers main. Aucune publication du site. La version v382 citée au départ ne représente pas cette branche.

**Vérifications** — Les [parcours natifs](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) reprennent depuis L1 sur `79486372`, un worker par groupe. Les 21 jeux couvrent 134 niveaux et 3 889 actions. Les 11 témoins ajoutent 79 niveaux et 3 628 gestes. Les reçus concordent avec F pour les actions, les effets et les préfixes, dans les budgets. La comparaison publique supplémentaire avec les archives de départ porte sur les 21 jeux et les sept témoins communs à ces archives. Le [contrôle final du panneau](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48648455906) réutilise ces mêmes reçus après la mise à jour de deux signatures, avec 758 tests, le typage et la continuité des 175 entrées archivées. Les [147 tests ciblés](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959206) et le rejeu de GLOB, CATR, REGN et DC22 passent également.

**Échec initial du contrôle de couleur** — Le premier rendu de SS01 A37 avait deux signatures invalidées. Le fait `gesture` figure désormais dans le choix de contrôle de la position indiquée. Retirer ce seul fait pour la comparaison restitue exactement les trois empreintes précédentes. L’activation utilise le choix complet. Le Why reste orange. Les Check et Observed retrouvent le blanc. Les 33 champs des onze témoins de SS01 et SS05 respectent la PR 320. Les deux signatures renouvelées sont hors lot et hors gain net.

**Comparaison avant et après** — La [régénération du registre](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48648829205) contrôle les 326 décisions et les 31 champs blancs de la PR 320. Les 29 parcours comparables conservent leurs couleurs. Les phrases affichées n’ont pas changé pendant la synchronisation. Chromium a vérifié les textes et les styles des 11 667 champs du lot, les 672 images de l’échantillon pixel par pixel et 226 liens effectivement suivis. Le contrôle ouvre le panneau de production en chargeant les reçus conservés. Il ne constitue pas une publication du site ni une campagne neuve des 109 jeux.

**Prochaine action** — SS08 L6 A336. Comparer l’image 3 et le retour complet à la prévision des deux supports. Identifier le premier choix qui la révise. Puis LS20 A295 et A347, RSWP A62, A64, A66 et A109. [Comparaison des textes](reader-field-review.json) · [Décisions signées](reader-admissions.json) · [Contrôle de fusion](synchronisation-finale.json).

[Tableau des 21 jeux](lecture-21.md) · [Registre chiffré](lecture-21.json)

## Rapprochement avec la PR 320 · correction de l’arbre fusionné

La [PR 320](https://github.com/yannick-fontan-1981/sra-playground/pull/320) apporte les mesures de position et de contact de SS01 et SS05. Les deux parents du merge `7baa1590` sont `9de51c1d` puis `1e48ce6c`. Le premier assemblage a repris le différentiel depuis `f5880a64` au lieu du différentiel complet depuis `8ba33093`. Le typage a détecté l’absence de `recheck-response.ts`. Écarter les runs 48645027465, 48645027883 et 48645577655.

L’inventaire complet compte 119 chemins du lot et 117 de main. Sur les 54 chemins antérieurs à la campagne omis de la première liste, 53 ont été restaurés dans `79486372`. Le dernier, `test-prepared-effects.ts`, était identique sur les deux parents. Les deux comparaisons distantes ne montrent aucun chemin perdu. Dans `choice-prepared-rationale.ts`, la marque ponctuelle et le trait mesuré conservent leurs propres conditions. Dans `resolution-reasoning.ts`, les observations de contact et de portage coexistent avec les lectures directes du lot 5. La grammaire commune conserve les deux contributions. Les 29 changements de signature de main et les 326 du lot ne se chevauchent pas.

Le générateur du catalogue demande maintenant la signature relue en plus des contrôles de texte, de décision et de preuve. Le [rejeu complet sur la source restaurée](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) et la [régénération des champs](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48646033981) remplacent les premiers essais de fusion. Les mesures de départ restent disponibles ci-dessous.

[Tableau des 21 jeux](lecture-21.md) · [Registre chiffré](lecture-21.json)

## Avant la PR 320 · 4421 blancs, 7246 orange

Les 21 parcours du lot donnent **258 remplacements nets**, soit 37,89 % de blanc contre 35,68 % au départ. Les 303 validations de champs comprennent huit Why de TR87 et 37 champs de jauge déjà blancs au départ. Les 23 Check maintenus sur SS07 sont comptés à part. Aucun des 11 667 champs ne manque. Les notes courantes concernent 226 gestes répartis sur 61 niveaux. Les 134 niveaux et 3 889 gestes sont contrôlés automatiquement. La revue éditoriale se poursuit.

Le [contrôle sur 9de51c1d](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48643419924) vérifie les 326 signatures sans confondre les nouvelles admissions et les reconductions. Chromium a rendu le panneau de production, ses styles et chaque page à partir des reçus natifs. Les textes, statuts et couleurs concordent sur tout le parcours. Sur les actions relues, 672 images ont été vérifiées pixel par pixel et 226 liens suivis. Le nombre total de canevas et de liens ne correspond pas au nombre de destinations ouvertes.

Le [rejeu initial](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48635255005) est la source retenue pour onze jeux du lot. Le [dernier rejeu natif](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48641814209) porte sur les dix autres jeux après correction des pigments et des jauges. Les deux sources passent par le même registre final. GLOB et les témoins REGN, CATR et DC22 ont aussi un [contrôle ciblé](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48641814235) avec 147 tests. Le typage, les 718 tests et la continuité sur 175 entrées archivées de main passent. La campagne de 109 jeux associée à la PR 319 reste une référence historique.

**Nouvel état de main** — La [PR 320](https://github.com/yannick-fontan-1981/sra-playground/pull/320) est arrivée pendant le dernier contrôle. Les quatre commits jusqu’à `1e48ce6c` ont été fusionnés dans le lot 5 par `7baa1590`. Le bilan chiffré de cette section concerne le panneau vérifié avant cette fusion. [Rejeu sur la fusion](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645027465) et [comparaison du catalogue commun](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645577655) en cours.

**Prochaine action** — SS08 niveau 6 A336. Comparer les sept images au contrôle de la pièce violette et des deux supports. Identifier la prédiction démentie puis le premier geste de révision avant de reprendre LS20 A295 et A347 et les réglages RSWP A62, A64, A66 et A109.

Le [détail des preuves](lecture-21.md#lire-les-enchaînements), les [textes avant et après](reader-field-review.json) et les [admissions](reader-admissions.json) priment sur les états antérieurs reproduits ci-dessous.

[Tableau des 21 jeux](lecture-21.md) · [Registre chiffré](lecture-21.json)

## Première activation · 4 345 blancs

Le [contrôle Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48639459037) sur `92c56118` vérifie les 190 décisions du lot 5 et les 23 Check conservés pour SS07. Les 716 tests, le typage et la continuité sur archives passent. Les 11 667 champs du lot concordent avec le panneau. Les 142 actions relues donnent 420 images comparées pixel par pixel et 142 liens suivis. Le gain net est de 182 blancs, de 4 163 à 4 345, après renouvellement de huit Why de TR87.

Sur LS20, A345 à A347 et A392–393 citent directement A8 et A295. Sur REWI, A31 cite A27 et A30. SS09 A450 montre la pièce orange à l’image 3. La trace du préfixe n’enregistre ce retour qu’à A465. La preuve de l’Observed affiché vient du reçu immédiat. VOIS A181 et A185 sont inscrits dans la trace à A182 et A196.

La lecture des couleurs du panneau confirme une erreur de désignation des pigments à TRCP A54 et une ambiguïté de cible à ONDE A8–9. Recontrôler ces deux parcours et les consommateurs du rendu partagé.

[Tableau des 21 jeux](lecture-21.md) · [Registre chiffré](lecture-21.json)

## Deuxième série · décisions et contrôles natifs

Le [rejeu natif](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48635255005) de `2f0d331c` retrouve les commandes, les images publiques et les préfixes des 21 jeux. Il produit 2 665 Check, soit 219 de plus. Les 142 actions relues couvrent les 21 jeux. Le détail des 57 Why, 61 Check et 72 Observed retenus figure dans [les décisions par champ](reader-admissions.json). Huit Why de TR87 conservent leur texte après ajout de la prédiction.

Deux incidents expliquent le statut rouge de ce run. Le test de KATA présentait un seul repère comme preuve d’un changement. Le [test corrigé](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48636621596) rejette ce cas et vérifie le couple avant/après. Les 147 tests ciblés passent sur `ef8a8916`. WA30 a atteint son plafond mural à 600 gestes. [Même source et mêmes plafonds](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48638018950) depuis L1, 613 gestes et neuf niveaux validés, 1 109 champs blancs conservés. Conserver les deux reçus. Sur SS07, les 23 prédictions de relais gardent le texte, l’arbre de prédiction, les références et la date de capture. Le changement de critère requiert une nouvelle signature. Aucun autre champ de ce témoin n’est proposé.

Les douze groupes natifs retenus, témoins inclus, ont pris environ 2 498 secondes cumulées et 902 secondes du premier démarrage de groupe au dernier contrôle avec un pic de sept rejeux simultanés. La durée de chaque rejeu est encadrée par la fin de la préparation Python et le début de l’étape suivante. Les estimations excluent l’essai WA30 interrompu, les tests indépendants et la file initiale.

[Validation du registre](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48639459037) sur `92c56118`. Comparer les couleurs et les preuves de chaque admission avant de les décompter. Aucun changement de stratégie ou de plafond.

[Tableau des 21 jeux](lecture-21.md) · [Registre chiffré](lecture-21.json)

## Première série · comparaison et contrôles

Le [contrôle des pages](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633976353) ouvre dans Chromium chaque plage du panneau de production avec les reçus de `7674863d`. Il confirme les 4 163 blancs et 7 504 orange sans champ absent. Les 11 786 canevas et 35 911 liens sont dénombrés. Ce contrôle ne teste pas encore chaque destination. L’essai sans bloc jobs puis le sélecteur trop large sont consignés dans le registre.

Sur `dfc77e8b`, le typage et les 698 tests passent, ainsi que la continuité sur les 26 archives de main. Les [119 tests ciblés et le rejeu GLOB](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48632506544) passent également. Les contrôles par groupe comparent les 28 parcours, commandes et observations publiques complètes aux archives de départ. Le rendu du premier essai sur cette révision échoue sur le sélecteur des pages.

- GLOB A70 sépare « Space restored the earlier layout » de « Space left this layout unchanged on an earlier visit ». A14 et A32 ont maintenant une image. A31 montre les deux mouvements à l’image 32. Sur A79, l’image 55 précède l’arrivée et doit être remplacée par l’image 56.
- LS20 A346 distingue le contact projeté à vingt pas de « The piece reached pixel (10, 36). The red motif stayed unchanged. The reserve changed from 15 moves to 14 moves. » La cible et la rotation antérieure restent à vérifier aux gestes d’acquisition.
- RSWP A110 ne dit plus « ready stations » après le geste. Les images 18 et 20 ont la même signature lumineuse sur les trois récepteurs. La première version du lecteur ne la restitue pas. SS06 A104 reste sur « 2 pixels changed » dans le composé. Le mouvement prévu pour A105 ne doit pas apparaître comme acquis en A104.
- Le changement de l’héritage des entrées immobiles et des faits de relais invalide des signatures, notamment les 342 champs blancs de SS07. La deuxième série limite les nouveaux faits aux choix concernés et partage le texte de repli avec le panneau. Recontrôler les huit motifs de TR87 après ajout des Check.

[Deuxième série](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48635255005) sur `2f0d331c`. Vérifier les dix gestes des trois parcours SS, les stocks et les palettes, la distinction entre la position et le coin, les consommateurs communs et les retours effectivement publiés. Relire les signatures avant activation.

[Tableau des 21 jeux](lecture-21.md) · [Registre chiffré](lecture-21.json)

## Nouvelle campagne · référence synchronisée et première série

Les 21 parcours sur `7674863d` retrouvent 3 889 commandes sur 134 niveaux dans les budgets F. Le registre donne 4 163 blancs et 7 504 orange. Le premier contrôle Chromium s’arrêtait à 40 gestes par niveau. Réutiliser ces ZIP pour vérifier les pages suivantes. GLOB a 157 blancs contre 190 dans la PR 319. Une preuve ou un texte modifié suffit à invalider une signature.

Première série sur `dfc77e8b`, [rejeu et typage](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48632506603). GLOB distingue les visites et les couleurs des rectangles de même taille. A13 laisse la sélection ouverte. Les mouvements avant clôture ont leur propre mesure. RSWP remplace le constat erroné « ready stations » par la chronologie des stocks et des récepteurs. REWI conserve les vues antérieures et les coordonnées du clic. LS20, SS06, SS08, SS09 et TEQU séparent la prévision de l’observation. Aucune activation ni hausse de note à ce stade. Vérifier les sorties anglaises et les contre-épreuves avant admission.

[Tableau des 21 jeux](lecture-21.md) · [Registre chiffré](lecture-21.json)

## Compléments postérieurs au gel commun

Les suppléments [LS20](ls20-f-witnesses.md) et [SS06](ss06-f-witnesses.md) contrôlent onze lignes de F. Les neuf gestes comparés conservent 26 réserves et un Check à relire sur A103 de SS06. La preuve du transfert en A105 ne peut pas compléter le choix d’A104. Les deux notes historiques sur échantillons restent à 2,2/5.

La [revue 05dd2061](glob-05dd2061-review.md) remplace le palier ba07891a pour GLOB. Sur 237 champs, 207 sont admissibles et 30 gardent l’héritage. Les 12 propositions propres ne comptent pas dans la note. [Trois parcours témoins](shared-05dd2061.json) accompagnent le rejeu de GLOB, sans renotation. Les 14 jeux propres totalisent 1 587 Why, 1 595 Check et 92 Observed actifs admissibles. Aucun nouveau champ activé.

Le [delta ba07891a](glob-ba07891a-review.md) s’appliquait à la revue intégrale cadbd207. 68 Why, 70 Check et 55 Observed actifs admissibles, 12 retours propres proposés, 3,7/5. Les deux raisons manquantes des jeux prioritaires sont disponibles. Le [supplément RSWP et REWI](rswp-rewi-f-witnesses.md) qualifie les preuves de 18 gestes F. Les scores restent ceux des échantillons. Ces vérifications ne modifient aucune admission de la PR 319.

## Portée

**21 jeux documentés : 14 revues complètes de producteurs propres et 7 dossiers pour l'intégration commune.** Les 14 parcours propres totalisent **85 niveaux, 1 677 actions et 5 031 champs actifs examinés**, sur leurs sources natives distinctes. Les **1 443 retours propres proposés** ont un verdict séparé. Il ne s'agit pas d'une nouvelle campagne complète des 109 jeux.

Les notes ci-dessous portent sur les textes actuellement composés, à la source indiquée. Elles n'attribuent pas au rendu actif la qualité d'un retour seulement proposé. Pour les sept dossiers communs, les notes historiques F sont conservées sur leur périmètre d'échantillons ; la revue des cas supplémentaires ne les transforme pas en notes intégrales.

## Notes liées à leur source

| Jeu et revue | Source native | Niveaux / actions du reçu | Note /5 | Portée |
|---|---|---:|---:|---|
| [MOTO](moto-b60b274e-field-review.json) | `b60b274e` | 6 / 57 | **3,9** | Parcours intégral relu ; deltas finaux et preuves rattachés à cette source. |
| [VALV](valv-a59347e0-field-review.json) | `a59347e0` | 6 / 57 | **4,1** | Parcours relu dans l’ordre et comparé aux deux points intermédiaires. |
| [GLOB](glob-05dd2061-field-review.json) | `05dd2061` | 6 / 79 | **3,9** | 16 décisions relues sur deux séries, 37 champs modifiés et 200 textes conservés. |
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
| [VOIS](vois-a59347e0-field-review.json) | `a59347e0` | 6 / 196 | **4,1** | Parcours relu dans l’ordre et comparé aux deux points intermédiaires. |

## Verdicts distincts

Les chiffres de candidature éditoriale ne modifient pas le registre partagé d'admission. **Aucune nouvelle admission au blanc n'est activée par ce lot.** Cette phrase ne décrit pas le nombre total de champs blancs déjà présents dans le site.

| Jeu propre | Why admissibles | Check admissibles | Observed actifs admissibles | Retours propres proposés admissibles / relus |
|---|---:|---:|---:|---:|
| MOTO | 57 / 57 | 57 / 57 | 0 / 57 | 57 / 57 |
| VALV | 57 / 57 | 57 / 57 | 0 / 57 | 57 / 57 |
| GLOB | 74 / 79 | 74 / 79 | 59 / 79 | 12 / 12 |
| CASC | 93 / 95 | 93 / 95 | 0 / 95 | 93 / 93 |
| GMAP | 60 / 69 | 60 / 69 | 0 / 69 | 60 / 60 |
| GRAV | 58 / 80 | 58 / 80 | 21 / 80 | 32 / 32 |
| KATA | 144 / 144 | 144 / 144 | 0 / 144 | 144 / 144 |
| ONDE | 32 / 44 | 32 / 44 | 8 / 44 | 21 / 21 |
| TEQU | 102 / 106 | 106 / 106 | 4 / 106 | 102 / 102 |
| TR87 | 195 / 199 | 187 / 199 | 0 / 199 | 187 / 187 |
| TRCP | 223 / 240 | 235 / 240 | 0 / 240 | 184 / 186 |
| TRIA | 104 / 119 | 104 / 119 | 0 / 119 | 104 / 104 |
| VC33 | 192 / 192 | 192 / 192 | 0 / 192 | 192 / 192 |
| VOIS | 196 / 196 | 196 / 196 | 0 / 196 | 196 / 196 |

Le dénominateur des retours proposés est le nombre d'actions de la famille propre, et non toutes les actions du jeu. Les lectures de producteurs communs gardent leurs dossiers et leurs réserves séparés. Un résultat différé reste attaché à son action originale et à sa première publication réelle.

**VALV** regroupe désormais les mesures identiques. Le Why d’A4 décrit le but de préserver un champ. Seul le retour mesuré peut nommer le contrôle aligné. Le seuil atteint à A25 autorise l’essai d’A26. Les 57 Observed actifs gardent l’héritage.

**VOIS** rattache douze choix à la case qu’il faut libérer pour la pièce suivante. A180 est la première mesure violette de cette configuration. Les 196 Observed actifs gardent l’héritage, y compris les 130 propositions publiées plus tard.

**VC33 :** les 192 Why et Check sont admissibles, ainsi que les 192 retours propres proposés. Les 192 Observed actifs restent insuffisants face à ces propositions. Les retours différés ne peuvent pas apparaître avant leur publication. La contrelecture indépendante de six actions complète le ledger intégral sans ajouter une deuxième note.

## Sources et vérification

Le [rejeu 48553580133](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48553580133) de VALV et VOIS sur `a59347e0cfd97cff345e0896a72583728bb5d618` couvre 12 niveaux et 253 gestes. Les deux jeux ont passé les neuf contrôles face à F. Le typage et les 48 tests ciblés ont réussi. Le [rejeu de GLOB](glob-05dd2061-review.md) actualise ensuite ce seul jeu. Voir le [registre des runs](validation-runs.json) et les [preuves contrôlées](proof-recovery-concise-a59347e0.json).

[own-return-module-provenance-05dd2061.json](own-return-module-provenance-05dd2061.json) vérifie l'identité des 28 fichiers propres livrés avec leur dernier natif respectif. Les SHA du registre JSON sont complets.

Le [guide Playground](PLAYGROUND-OPEN.md) fournit 237 repères exacts. La prochaine étape commune est décrite dans [REPRISE.md](REPRISE.md) et [common-integration-final.md](common-integration-final.md).

L’[audit des archives](archive-return-audit-cadbd207.json) relie les 1 443 retours au texte et aux faits exacts. Les 471 différés restent indisponibles avant publication. Deux propositions TRCP restent réservées. Voir [la reprise](REPRISE.md) pour le périmètre des 14 jeux.
