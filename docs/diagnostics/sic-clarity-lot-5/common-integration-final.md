# Lot 5 — dossier final pour l’intégration commune SIC

## Campagne 9 · Intégration de tout le lot 5

La [reprise de campagne 9](REPRISE.md) fait foi pour les références à intégrer et les protections communes. La demande finale de Yannick autorise la fusion du lot complet sur main et sa livraison privée. Les anciennes consignes de report sont conservées ci-dessous pour l’historique.

Le [bilan](campagne-9-relecture.md) distingue 105 nouveaux blancs, 43 reformulations et 99 renouvellements sans changement de texte. La comparaison couvre 22 551 champs sur 32 jeux, dont les 21 du lot. Les 2 803 signatures sont reconstruites. Les 148 changements visibles concordent avec la sélection relue. Les 33 témoins de SS01 et SS05 et les 219 Check de SS07 sont préservés.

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

### Changements partagés à rapprocher des autres lots

| Mécanisme | Fichiers | Fait et limite | Témoins |
|---|---|---|---|
| Essais de commande et retour à une configuration | public-input-exploration.ts, choice-input-rationale.ts, input-return.ts, observed-probe.ts | Le choix cite la visite antérieure, le retour qui a restauré le plateau et le comparateur d’essais. La taille des correspondances et leurs couleurs restent deux propriétés séparées. Les images gagnantes conservent les mouvements sans inférence de causalité. | GLOB A13–79, ONDE A1–9, GMAP A13–16, REGN et DC22 |
| Préparation du tour et observation | observed-service-or-view.ts, panel-matching.ts, framed-search.ts, framed-search-explanation.ts | Le stock, l’attribution des panneaux et la pulsation ont leurs propres moments de mesure. L’égalité de la fenêtre avec le témoin précède la soumission. Le point cliqué appartient à la fenêtre et diffère de son origine. | RSWP A61–68, A109–110, REWI A1–3, A27–31, UPST et CATR |
| Itinéraire et réserve | fog-glyph-route.ts, fog-glyph-explanation.ts, framed-contact.ts, choice-route-rationales.ts | La décision cite les effets appris et la cible. Le rendu sépare le coût du trajet, le pas exécuté et le remplissage projeté. La dernière position doit être effectivement visible. | LS20 A8, A295, A345–347, A392–393, LS19, WA30 et TR87 |
| Sélection, relais et appuis | observed-actor-composition.ts, choice-actor-rationales.ts, choice-actor-expectation.ts, actor-relay-return.ts | Le signe de sélection et le déplacement ont chacun leur commande. Le retour exige le couple d’observations, le bon acteur et une mesure compatible. Une prévision démentie conserve l’héritage. | SS06 A103–105, A405, SS09 A448–450, SS08 A334–336, SS07 |
| Effets partagés et révision | field-repair.ts, field-isolation-clarity.ts, coupled-motion.ts, subset-experiment.ts, preview-placement-clarity.ts, gated-cascade-clarity.ts | Conserver le rôle mesuré, les candidats encore ouverts, la paire de preuves et les limites de réutilisation. Les résultats disponibles seulement à la clôture restent réservés. | DICO, TRIA, GMAP, KATA, GRAV, CASC, TEQU, TR87 et LP85 |
| Placement, voisinage et transfert | population-placement.ts, band-alignment.ts, settle-matching-edges-clarity.ts, arrange-turn-posts-rationale.ts | Ne pas assimiler sélection et mouvement, pose et nouvelle sélection, réception et débit. Une mesure immédiate peut précéder l’inscription du préfixe. | MOTO, VC33, VOIS et VALV |
| Ouverture, pigment et jauge | paired-channels.ts, channel-projection-return.ts, channel-pigment-name.ts, periodic-profile-alignment.ts, resolution-language-en.ts, reasoning-english.ts | Le nom dépend de la teinte publique du pigment, y compris dans le repli. Le lecteur des autres familles conserve sa palette. Si la hauteur dépasse la cible, la mesure et la cible sont séparées. La position suivante reste une prévision. | TRCP A1–54, A72, A76, A131, A143, A211 et ONDE A1–44 |
| Registre et affichage | resolution-summary.ts, resolution-reasoning.ts, exact-field-reviews.json, scripts/sic-lot5-inspect.mjs | Le registre conserve une empreinte distincte pour chaque champ. La vérification modifie le repli, retire les preuves et substitue un mauvais retour. Les Why et Check restent indépendants du retour. Le contrôle du panneau utilise les styles et le code de rendu de Playground. | 21 jeux et 8 témoins |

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

## C04 et C07 · compléments sur F

**[LS20](ls20-f-witnesses.md)** — reprendre les deux références conservées par le modèle, le retour d’A8 pour la rotation et celui d’A295 pour la cible. Elles manquent dans les citations directes des cinq choix contrôlés. L’arrivée projetée de la station mobile est distincte de l’approche. Le geste A346 est confirmé par sa propre image. Les dix-neuf mouvements de la projection suivante deviennent disponibles à A347. L’unique image d’A393 montre la pièce en (30,51) et huit mouvements disponibles. Distinguer l’arrivée mesurée et la clôture officielle.

**[SS06](ss06-f-witnesses.md)** — la sélection A104 est prioritaire dans la rédaction du choix. Réserver l’effet de Space au retour d’A105, première arrivée visible à l’image 3. Le cinquième geste du dernier préfixe d’A405 part de (13,16) et rejoint (14,16). Le résultat correspondant est publié à la clôture du préfixe. Réutiliser les preuves avec SS07, SS08 et SS09. Ces mesures complètent les demandes initiales ci-dessous. Le raccord et le contrôle navigateur restent communs.

## À reprendre après la PR 319 · 05dd2061

Les producteurs partagés ont évolué uniquement sur la branche du lot. Le [troisième changement de production](https://github.com/yannick-fontan-1981/sra-playground/commit/05dd20616edcbfe01aa7544df89a5c10cb199839) suit les deux changements de C13 cités plus bas. Vérifier les écarts avec la tête commune avant de reprendre les fonctions. Conserver tout raccord de rendu et d’admission déjà réalisé. Le [rejeu des quatre jeux](shared-05dd2061.json) et la [revue des 79 actions](glob-05dd2061-review.md) qualifient cette source uniquement. Reste à contrôler la continuité SIC et le rendu dans Playground sur le SHA commun. N’activer aucun champ d’après la seule couverture de 30/30.

**Avant la commande.** Les positions du marqueur d’A13 proviennent des décalages mesurés hors de la boîte. Les sept essais sur des rectangles reposent sur le retour sans effet d’une touche et de quatre clics sur la même configuration, commandes comprises. Le choix transporte leurs références et la liste des autres rectangles. Les témoins peuvent provenir d’une visite antérieure. La comparaison d’A70 est disponible à la séquence 69. Elle cite A32 et les quatre clics A36–38 et A60. Dire que la dernière touche n’a rien fait serait faux. Les [16 choix vérifiés](verify-glob-05dd2061.py) correspondent à la proposition autorisée avant exécution.

**Après la commande.** Le retour des rectangles utilise les images et les commandes acquises dans `record`. Vérifier le lien de la paire et la première publication de `resolutionObservation` avant le rendu. Les résultats calculés après ce point ne peuvent pas justifier le choix précédent. Conserver les 471 gardes de publication vérifiées sur les autres archives. Les 12 propositions GLOB immédiates sont identiques. Les [28 objets Git propres](own-return-module-provenance-05dd2061.json) restent identiques à leurs sources respectives. Les 14 lecteurs n’ont pas fait l’objet d’une nouvelle campagne.

**À partager avec les cinq lots.** Prévoir le critère explicite « of the same size » lorsque des couleurs différentes appartiennent au groupe. Rendre le lien temporel avec une configuration déjà rencontrée et la question d’une réponse locale ou distante. En A79, conserver le plateau après le dernier clic comme repère. Les 23 champs améliorés et les 14 réserves sur les deux séries sont détaillés dans le [registre](glob-05dd2061-field-review.json). L’unique Why absent de CATR existait déjà sur F.

**RSWP et REWI sur le tronc commun.** À `8ba33093`, [panel-matching.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/8ba33093ab9a5df17b87dfc1e78ff1cf37d76a65/src/sic/panel-matching.ts#L491-L505) choisit le premier témoin puis dit encore « ready stations ». [framed-search.ts](https://github.com/yannick-fontan-1981/sra-playground/blob/8ba33093ab9a5df17b87dfc1e78ff1cf37d76a65/src/sic/framed-search.ts#L100-L129) limite les vues citées aux quatre dernières et omet le point du clic dans les faits du choix. Le compositeur proposé n’y est pas appelé. Les [mesures de F](rswp-rewi-f-witnesses.md) permettent d’écrire les contre-épreuves. Aucun nouveau verdict sur le rendu de main.

## Premier palier après la PR 319 · C13 et C14

La [PR 319](https://github.com/yannick-fontan-1981/sra-playground/pull/319) a intégré le gel du lot 5 à `c1c976ed`. Le point commun vérifié est `8ba33093`. Les deux commits du premier palier sont sur le lot 5 uniquement. Pour les reprendre ensemble, utiliser [9b020c4e](https://github.com/yannick-fontan-1981/sra-playground/commit/9b020c4e17f534996395b24084952826d95f2b0b) puis [ba07891a](https://github.com/yannick-fontan-1981/sra-playground/commit/ba07891a201a5c5b8c0a4275b2506f11b30594fc). Les producteurs concernés avaient les mêmes objets Git que sur main. Conserver la grammaire, le raccord des résultats et le registre du tronc commun. Requalifier chaque nouvelle formulation sur le SHA d’intégration. Les [dix écarts de texte](glob-ba07891a-delta.json) sont mesurés contre cadbd207, qui inclut déjà la correction des départs.

**Chronologie vérifiée.** Le sélecteur transmet l’ordre réel et les compteurs à la proposition. A74 est disponible à la séquence 73, A75 à la séquence 74. Le Why et le Check sont figés avant la commande. Le retour de contrôle se lit dès son propre `actual_outcome`, après réception de la série d’images, sous `resolutionObservation`. Refuser une paire non liée, un retour tronqué ou une dernière image incohérente. [La revue et les contre-épreuves](glob-ba07891a-review.md) remplacent les réserves sur l’absence des deux raisons de C13. L’ancien défaut reste documenté ci-dessous pour les sources antérieures.

Les retours de comparaison n’autorisent pas une lecture anticipée des 471 observations propres différées. Le clic en A75 ne fait partie ni du Check ni de la règle de sélection du pixel d’A74. La première lecture de la deuxième arrivée prévue en A78 vient du retour d’A77, lu avec les rôles inversés. Les 41 clics en A79 sont des continuations après un clic, toutes positions confondues. Garder la réserve sur les deux mouvements à la victoire. Voir les [seize gestes de C14](GLOB-C14.md).

## Décision et périmètre historiques

**Le prochain travail commun doit raccorder les preuves mesurées à la bonne action et à leur vrai moment de publication, puis qualifier Why, Check et Observed séparément.** Un texte composé ou un candidat propre jugé admissible n’est pas encore un champ blanc dans Playground.

Ce dossier rassemble **14 adaptateurs de retour**, **7 remises nécessitant l’intégration commune**, **21 groupes de cas** et **10 contrats de test proposés**. Les 14 adaptateurs couvrent **15 identifiants de famille native** : VOIS en utilise deux. Leur parcours de référence contient **1 443 actions propres** à retrouver exactement après intégration. Ce nombre décrit la couverture du transport ; il ne compte ni des textes admis ni des champs blancs.

L’inspection des modules et des cas part de `72ce3f1fafd481640a036b3a843b289280abccb0`, sur la branche `codex/sic-clarity-lot-5`, issue du main PR #318 `966661d1a2537918c5bb9be20f980efafdabd2ef`. Les exemples natifs gardent leur SHA propre : F `4f9d2632`, GRAV `599f4c67`, TEQU/TR87/TRCP `8c289c99`, KATA/CASC `2d56bdb4`, TRIA `72ce3f1f`. Le dernier contrôle propre VALV/VC33 a été exécuté sur `8c8add9f485006b1a4569ab78b6042096802424a` ; les métadonnées historiques gardent leur source d'inspection.

Le [rejeu 48553580133](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48553580133) de VALV et VOIS sur `a59347e0cfd97cff345e0896a72583728bb5d618` couvre 12 niveaux et 253 gestes. Les deux jeux ont passé les neuf contrôles face à F. Le typage et les 48 tests ciblés ont réussi. À ce palier, les autres sources natives étaient inchangées. Le rejeu de GLOB est documenté ci-dessous. Les changements concernent les producteurs propres, les tests et l’export du lot 5. La grammaire, les producteurs communs et le registre partagé sont inchangés.

Le fichier [common-integration-final.json](./common-integration-final.json) contient les contrats, les faits avant/retour, les comparaisons anglaises, les localisateurs bruts, les empreintes et les références aux dossiers d’origine. Les identifiants C01–C21 et T01–T10 ci-dessous renvoient à ses objets.

## 1. P0 — transport, identité et temps de la preuve

### GLOB et CASC — distinguer la mesure, la première publication et la réutilisation

Le [rejeu GLOB](glob-cadbd207-review.md) sur `cadbd207` remplace la source native des douze retours de `sic_program_origin` dans le dossier de raccord. Le contrôle de GLOB A72–76 reste lié à son archive `7f8293b2`. Le nouveau parcours conserve ces commandes et retours. Les deux Why restaient à produire sur cette source. Voir le palier 05dd2061 en tête.

| Cas à essayer dans les cinq lots | Première lecture autorisée | Ce que le rendu doit préserver |
|---|---|---|
| GLOB A2 → A3 | Le retour d’A2 est dans son propre reçu, après Space. | Les deux bornes et les douze mesures justifient la projection d’A3. Le numéro d’action provient de la séquence capturée. Une révision d’image n’est pas un numéro d’action. |
| GLOB A3 → A4 | Les deux trajectoires prévues existent avant le clic d’A3. Seul le retour d’A3 confirme le départ. | En A4, `comparison.measuredBy` renvoie encore à A2. Si l’une des bornes manque, dire « displayed » et non « measured ». Ne jamais remplacer les deux premiers pas d’A3 par le seul pas vu après Space en A4. |
| GLOB A8 → A9 | A8 produit quatre positions et une interruption, disponibles pour A9. | Ne pas créer de cinquième mesure. Le classement des nœuds orange appartient au choix suivant. |
| GLOB A10 | Après Space seulement, sur deux images de l’ancien plateau. | Le témoin facultatif `viaMark` est strictement antérieur au témoin d’arrivée. Les deux concernent la même instruction. Une arrivée officielle isolée ne prouve aucun passage intermédiaire. |
| CASC A2 → A3 | Le résultat détaillé d’A2 n’est publié qu’en A3, dans `/acquiredState/trace/14/facts`. | Refuser le détail à A2. Garder ses deux références, son Why et son Check. Au retour d’A3, attribuer le détail à A2 en indiquant sa première publication. |
| VOIS A181 et A185 | A182, trace 125, et A196, trace 114. | Les deux sélections ne deviennent lisibles qu’à la fermeture de leurs préfixes. Garder le texte antérieur jusque-là. |
| TRIA A14 | Au retour d’A14, entrées 96 et 97 de la trace acquise. | Comparer les deux Right de trois colonnes, sans attribuer cette observation à l’état d’avant A14. |

Pour T01–T08, distinguer une mesure immédiatement disponible d’un résultat publié plus tard, même si la distance entre les deux gestes est identique. Les [contrôles des dix décisions](glob-cadbd207-starts.json) et le [contrôle de transport sur les quatorze lecteurs](archive-return-audit-cadbd207.json) sont hors ligne. Aucun branchement au viewer commun et aucune admission au blanc. Les [28 fichiers contrôlés](own-return-module-provenance-cadbd207.json) correspondent à leurs sources natives respectives.

### Du vrai producteur au retour visible — C01

Le contrat observé dans le runtime est `record.resolutionObservation`, publié comme `sic_resolution_observation` avec la famille et la référence d’observation retournée. Dans un reçu immédiat, le compositeur lit `receipt.nativeCheck.observationFacts`. Les quatorze nouveaux lecteurs ne sont pas encore raccordés au dispatch de `src/sic/resolution-reasoning.ts::projectResolutionReasoning`.

Le raccord proposé doit choisir le lecteur par **famille native et schéma**, puis vérifier l'identité de l'exécution et le **couple exact beforeRef/afterRef**. Le code du jeu sert à isoler les preuves dans l'audit ; les mécanismes restent choisis à partir des observations et des faits symboliques. Un schéma présent ne suffit pas. Une branche incomplète, une frame absente, un index hors limites ou des données d’un autre jeu doivent empêcher la qualification et conserver l’héritage.

Le précédent GRAV/KATA `9b27c536` explique pourquoi il faut tester le vrai chemin : des composeurs corrects ne recevaient aucun fait, parce que le producteur utilisait la mauvaise propriété. Le test doit passer par **propose → record → trace/reçu → lecteur → composition**, avec une vraie fixture native et le cycle `splitNativeState/hydrateNativeState`. Une invocation directe du composeur ne couvre pas ce défaut.

### Publication différée — C01 et C20

Le dossier de diagnostic sait retrouver un résultat dans `acquiredState.trace`. Son index exige une entrée `sic_resolution_observation`, des références différentes, et `entry.observation_ref === facts.afterRef`. Il garde le premier localisateur de publication. Deux copies identiques conservent ce premier témoin ; deux contenus différents pour la même identité rendent la clé conflictuelle.

Le report fait deux passes sur tout l’audit pour la **relecture rétrospective**. Cela n’autorise pas le rendu d’un reçu ancien, ni une décision antérieure, à utiliser les faits d’une clôture future.

| Jeu | Action mesurée | Première publication retenue | Pointeur |
| --- | --- | --- | --- |
| CASC | A2 | A3 | `/acquiredState/trace/14/facts` |
| GRAV | A66 | A70 | `/acquiredState/trace/122/facts` |
| KATA | A6 | A8 | `/acquiredState/trace/47/facts` |
| TR87 | A14 | A26 | `/acquiredState/trace/114/facts` |

Un résultat tardif peut donc être relié à son action d’origine dans une vue de revue, en indiquant **où et quand il a été publié**. Il ne doit jamais changer rétroactivement les faits du choix, sa question attendue ou ses références disponibles.

Pour TRIA A14 la comparaison apparaît dans la trace acquise, avant le choix A15. Le reçu par action n’en fait toujours pas un Observed typé.

### Qualification séparée — C02

Le rendu commun distingue `composed_qualified`, `prewritten` et `absent`. Le registre exige notamment le texte/la forme de clause exacte, la bonne variante et les preuves déjà connues. Le raccord doit maintenir quatre états distincts :

1. Le lecteur accepte les faits.
2. Le composeur produit une phrase.
3. La revue juge la phrase et sa preuve admissibles.
4. Le champ exact est qualifié pour l’UI.

Il faut vérifier des permutations comme **Why qualifié, Check hérité, Observed hérité**. Retirer un ancien témoin de `knownEvidence` doit retirer la qualification qui en dépend ; aucune citation de remplacement ne doit être inventée.

Les `resultClauses` et `observedCandidates` sont des **alternatives**. Leur concaténation par un report ne prouve pas un doublon dans le viewer. La revue doit porter sur le candidat réellement choisi et garder les autres séparés.

## 2. Les 14 raccords à tester

Tous les fichiers ci-dessous sont sous `src/sic/`. Les schémas et les SHA exacts des modules lus sont dans le JSON. Attention aux schémas VC33 et VOIS : ils emploient `.return.v1` et non `-return.v1`.

| Jeu | Retours propres attendus | Module | Lecteur / composeur |
| --- | ---: | --- | --- |
| MOTO | 57 | `arrange-turn-posts-rationale.ts` | `readTurnPostReturn` / `composeTurnPostReturn` |
| VALV | 57 | `field-isolation-clarity.ts` | `readFieldIsolationReturn` / `composeFieldIsolationReturn` |
| GLOB | 12 | `program-origin-explanation.ts` | `readProgramOriginReturn` / `composeProgramOriginReturn` |
| CASC | 93 | `gated-cascade-clarity.ts` | `readCascadeReturn` / `composeCascadeReturn` |
| GMAP | 60 | `chart-route-explanation.ts` | `readChartRouteReturn` / `composeChartRouteReturn` |
| GRAV | 32 | `settle-matching-edges-clarity.ts` | `readMatchingEdgesReturn` / `composeMatchingEdgesReturn` |
| KATA | 144 | `preview-placement-clarity.ts` | `readPreviewPlacementReturn` / `composePreviewPlacementReturn` |
| ONDE | 21 | `periodic-profile-explanation.ts` | `readPeriodicProfileReturn` / `composePeriodicProfileReturn` |
| TEQU | 102 | `staged-marks-clarity.ts` | `readStagedMarksReturn` / `composeStagedMarksReturn` |
| TR87 | 187 | `glyph-editing-clarity.ts` | `readGlyphReturn` / `composeGlyphReturn` |
| TRCP | 186 | `paired-channels-explanation.ts` | `readPairedChannelsReturn` / `composePairedChannelsReturn` |
| TRIA | 104 | `observed-actuator-explanation.ts` | `readObservedActuatorReturn` / `composeObservedActuatorReturn` |
| VC33 | 192 | `band-alignment-clarity.ts` | `readBandAlignmentReturn` / `composeBandAlignmentReturn` |
| VOIS | 196 | `population-placement-clarity.ts` | `readPopulationPlacementReturn` / `composePopulationPlacementReturn` |

Le [contrôle sur les archives authentifiées](archive-return-audit-cadbd207.json) retrouve 972 publications immédiates et 471 différées. Le lecteur ne reçoit aucun des 471 résultats avant la première publication. Le texte, les faits, le schéma et les références concordent pour les 1 443 résultats. VALV en compte 57 immédiats, VOIS 66 immédiats et 130 différés. Le contrôle du viewer commun reste à réaliser.

Le rapport contrôle les effectifs attendus par famille. Conserver cette exigence et vérifier séparément référence, identité de partie et moment de disponibilité au raccord commun.

### Matrice de tests proposée

Les T01–T08 s’appliquent à **chaque adaptateur**. Quand un jeu n’a pas de vrai retour différé dans le parcours retenu, T03 retarde explicitement la livraison de sa vraie charge utile : cela teste le transport, sans prétendre que son parcours natif publie naturellement en différé.

| Test | Priorité | Contrat | Portée ou première assertion |
| --- | --- | --- | --- |
| T01 | P0 | Real propose→record transport | Every14 adapter /15 native IDs |
| T02 | P0 | Immediate measured result | Every14 reader/composer |
| T03 | P0 | First delayed publication | Every14 adapter; real delayed fixtures where present, explicitly simulated delivery delay for immediate-only family |
| T04 | P0 | Identity, conflicts and malformed data | Identical duplicates keep first locator. |
| T05 | P0 | Prediction never becomes observation | Mutation of prediction alone leaves measured result or explicit contradiction. |
| T06 | P0 | Proof shows the claimed subjects | Crops must be real native old-board frame crops and include each claimed object/site. |
| T07 | P0 | Independent field qualification | Readable payload, composed text, editorial admissibility and composed_qualified/white UI are distinct statuses. |
| T08 | P0 | Exact own coverage and L1 route | Every14 adapter must reach its exact own record count; >=1 accepted result is insufficient. |
| T09 | P1 | Common producer decision meaning | Capture actual selector/guard/model fact; do not parse legacy English. |
| T10 | P1 | Palette and closed grammar | Use actual palette-aware color mapping; permuting indices must not preserve an incorrect name. |

Les mutations utiles sont celles qui peuvent changer la conclusion : déplacer le marqueur actuel sans changer le témoin ancien ; laisser les pixels de stock intacts en modifiant la projection ; supprimer l’unique correspondance d’une paire ; retirer une preuve antérieure ; faire sortir un voisin du crop ; changer la famille ou les refs d’un retour. Des assertions qui répètent seulement le texte du composeur ne suffisent pas.

## 3. Sept remises de producteurs communs

Le périmètre des notes reste celui des dossiers existants. **Aucune lecture de quelques paires ne devient une relecture complète du jeu.** La table conserve les notes historiques sans les relever.

| Jeu | Dossier de remise | Périmètre relu et note conservée | Consommateurs à rapprocher |
| --- | --- | --- | --- |
| DICO | [dico-review.md](https://github.com/yannick-fontan-1981/sra-playground/blob/72ce3f1fafd481640a036b3a843b289280abccb0/docs/diagnostics/sic-clarity-lot-5/dico-review.md) ; entrée DICO de [remaining-inventory.json](https://github.com/yannick-fontan-1981/sra-playground/blob/72ce3f1fafd481640a036b3a843b289280abccb0/docs/diagnostics/sic-clarity-lot-5/remaining-inventory.json) | 3 paires sur 71 actions ; 3.5/5 | `sic_subset_experiment` sert aussi LP85 |
| LS20 | [ls20-common-integration.md](https://github.com/yannick-fontan-1981/sra-playground/blob/72ce3f1fafd481640a036b3a843b289280abccb0/docs/diagnostics/sic-clarity-lot-5/ls20-common-integration.md) et [ls20-common-integration-cases.json](https://github.com/yannick-fontan-1981/sra-playground/blob/72ce3f1fafd481640a036b3a843b289280abccb0/docs/diagnostics/sic-clarity-lot-5/ls20-common-integration-cases.json) | Reçu de 393 actions ; 3 triplets complets + contexte A2/A287 ; 2.2/5 | framed-contact : LS20/TR87 et WA30/LS19 hors lot |
| REWI | [series-onde-rewi-rswp-review.md](https://github.com/yannick-fontan-1981/sra-playground/blob/72ce3f1fafd481640a036b3a843b289280abccb0/docs/diagnostics/sic-clarity-lot-5/series-onde-rewi-rswp-review.md) et JSON associé | 2 paires sur 31 actions ; 2.0/5 | stable-reference : UPST/CATR |
| RSWP | Même dossier de série | 2 paires sur 110 actions ; 1.5/5 | panel-matching partagé entre modes ; ne pas inventer un autre consommateur F |
| SS06 | [ss-common-cases.md](https://github.com/yannick-fontan-1981/sra-playground/blob/72ce3f1fafd481640a036b3a843b289280abccb0/docs/diagnostics/sic-clarity-lot-5/ss-common-cases.md) et [ss-common-cases.json](https://github.com/yannick-fontan-1981/sra-playground/blob/72ce3f1fafd481640a036b3a843b289280abccb0/docs/diagnostics/sic-clarity-lot-5/ss-common-cases.json) | 3 échantillons, 405 actions ; 2.2/5 | observed-actor-composition, dont SS07 hors lot |
| SS08 | Même dossier SS | 4 échantillons, 463 actions + 1 reset ; 2.7/5 | Même producteur |
| SS09 | Même dossier SS | 5 échantillons, 739 actions + 2 resets ; 2.4/5 | Même producteur |

Les diffs `shared-integration/dico-subset-producer.patch` et `shared-integration/rewi-producer.patch` sont des **propositions différées**, jamais une correction active à créditer à un rejeu. DICO dispose d’un helper/test autonome ; RSWP reste un helper de faits avec tests tant que la grammaire de l’état des récepteurs n’est pas fidèle.

### DICO — C03 : le changement de vue répond à une autre question que l’élimination

En A1, la vue passe de **8 à 6 cellules**, mais les **8 réponses possibles restent en considération**. Le résultat composé F « 168 pixels changed. The return supported the prediction after Click. » ne dit pas pourquoi le prochain clic conserve les huit candidats.

Cible proposée, à composer seulement après transport des vrais faits :

> The visible group narrowed from 8 to 6 cells. The click changed the view, so SIC keeps all 8 possible answer cells and can use this control to inspect a different group.

A29 répète la distinction : **128→120 cellules visibles**, **64 candidats conservés**, avec le témoin de navigation L3 A16. A71 teste la cellule **(54,45)**, première dans l’ordre parmi les 28 candidats restants ; elle n’était pas déjà connue comme solution unique. Le début de réponse **frame 2** et la propagation aux **360 cellules frame 8** doivent être séparés.

Tests : changement de vue sans élimination ; réponse locale/globale limitée au groupe testé ; propagation partielle qui ne devient pas globale ; manque d’une frame qui ne permet aucune conclusion finale. Ouvrir **L1 A1–4, L5 A28–30, L6 A71**.

### LS20 — C04 : déplacement actuel, contact futur, réserve et règle retenue

A346 n’est pas un contact : `contact=false`, `step.effect=null`. Le mouvement va de **(9,40) à (9,35)** sur un parcours de 20 pas vers **(54,35)**. La règle de rotation vient réellement de **L1 A8 / révision 9**. Une absence de rotation sur ce déplacement n’efface pas cette connaissance.

La station a été observée successivement en **(54,15), (54,25), (54,30)** ; la carte classe le lieu visé comme sol. La phrase ne doit pas la prétendre actuellement visible à la destination future. La réserve **15→14**, le ravitaillement prévu en **(54,50)** et l’arrivée projetée à réserve 16 expliquent le parcours, mais restent des faits de catégories différentes.

A287 prévoit 21 cellules inconnues : il faut mesurer les révélations réelles avant d’en faire Observed. A393 doit montrer l’acteur quittant **(29,45)** et arrivant en **(29,50)** avec le motif compatible sur le même ancien plateau, puis le progrès officiel. Le numéro précis de sa frame finale n’est pas disponible dans l’échantillon retenu : ne pas l’inventer.

Tests : approche/contact ; ancien apprentissage absent de la projection immédiate ; déplacement de station ; réserve/ravitaillement ; maintien de l’incertitude ; preuves antérieures vraiment transportées. Ouvrir **L1 A1–2, L7 A287, A345–347, A392–393**.

### REWI — C05 : une fenêtre exacte autorise un test de sélection

A2 passe de **0 fenêtre exacte sur 1 749** à **une fenêtre en (30,21)** après changement de vue, tandis que la référence **8×8** est conservée. Le changement sert le plan parce qu’il localise désormais une sélection à tester.

[REWI A31 sur F](rswp-rewi-f-witnesses.md). Le retour A30 établit la fenêtre unique de coin (8,6). Le clic est en (12,10). Inclure le premier des cinq témoins de `facts.checked` dans les références directes avant de citer les quatre recherches négatives. Seul le retour A31 établit le gain. L’égalité du motif et l’acceptation officielle après soumission sont deux preuves distinctes. Ni un motif exact sans acceptation, ni un compteur sans témoin de l’ancien plateau ne doivent remplacer leur combinaison.

Tests : zéro/une/plusieurs correspondances, référence changée, clic au mauvais endroit, témoin manquant, seule image du niveau suivant. Ouvrir **L1 A1→A2→A3 et L6 A31**, puis contrôler UPST/CATR.

### RSWP — C06 : résoudre le vrai état des récepteurs avant la phrase

A67 ne lance pas trois activités interchangeables : le panneau 1 transforme **violet→orange dans la salle cyan**, le 2 **orange→brun dans la salle jaune**, et le 3 utilise le **brun avec le récepteur prêt dans la salle magenta**. Le stock et les états prêt/refroidissement du retour doivent être rattachés à la vraie image.

[Mesure A110 sur F](rswp-rewi-f-witnesses.md). Les stocks sont déjà vides à l’image 2. Les récepteurs clignotent ensemble à l’image 18 choisie par le garde. Ils restent sombres des images 21 à 28. « ready stations » est contredit pour l’image retenue. Le test `hot` détecte une différence avec le motif initial. Le double éclat ne peut être décrit qu’après le second et la stabilité exige les dernières images. Corriger au raccord commun et vérifier les trois salles indépendamment.

Test décisif : mettre le stock projeté à zéro tout en gardant du matériel dans les pixels retournés doit produire une contradiction, jamais un stock réel vide. Les variantes de panneau restent couvertes. Ouvrir **L6 A61–68, puis A109–110**.

### SS06/08/09 — C07 à C09 : sélectionner, restaurer, puis constater ensemble

SS06 A104 sélectionne l’acteur **8** à partir de **12** ; `ACTION5` vient ensuite. SS08 A335 sélectionne **15** avant le futur départ du contrôle **(14,14)**. SS09 A449 sélectionne **12** avant la future action près de **(12,7)**. Le clic doit expliquer le changement de destinataire immédiat ; il n’a pas encore produit le transfert, le départ de support ou la poussée.

Les resets SS08 R379 et SS09 R398/R648 restaurent une pose. Les règles déjà mesurées restent retenues avec leurs preuves et leur domaine. R398 garde précisément **70 mouvements + 8 clics = 78 commandes**, dans un budget de **102** ; R648 garde l’absence de plan trouvé après le changement de deux réflecteurs. Aucun nouveau plan ne doit être ajouté par le texte.

Les finales A405/A463/A739 demandent un témoin simultané : sur SS08, l’orange doit rester en place pendant que le violet arrive ; sur SS09, l’alignement du transfert et la destination orange doivent coexister. Deux frames séparées ne suffisent pas.

Ouvrir **SS06 A103–105 et A404–405 ; SS08 A334–336, R379 et A462–463 ; SS09 A448–450, R398/R648 et A738–739**. Le JSON garde les identifiants de reset séparés des actions.

## 4. TEQU — quatre Why communs à compléter, C10

Les actions **A27/A28/A50/A51** viennent de `sic_test_prepared_effects`. Leurs faits possèdent déjà le témoin antérieur : commande, départ, arrivée, formes et refs. Le composé rappelle seulement une ancienne prédiction et laisse implicite la raison de réutiliser cette commande maintenant.

| Action | Question actuelle | Ancien fait utile / retour courant |
| --- | --- | --- |
| L3 A27 | Down, marqueur en (52,62.5) | Ancien Down mesuré ; arrivée courante au marqueur |
| L3 A28 | Up, départ (52,62.5), marqueur (44,62.5) | Ancien Up allait vers (60,62.5) ; retour courant en (60,62.5), marqueur contredit |
| L4 A50 | Down, marqueur (52,62.5) | Ancien témoin L3 ; retour courant réalisé |
| L4 A51 | Up, marqueur (52,62.5) | Ancien témoin L3 et un pair réellement suivi ; retour réalisé |

Sur **A28**, avant :

> The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (44, 62.5). Up can test the observed rule at the current arrangement.

Cible de correction commune :

> The earlier Up return moved the matching form from pixel (52, 62.5) to pixel (60, 62.5). Here the marker points to pixel (44, 62.5). Reuse Up to test whether that relation applies in this arrangement.

La cible reste **proposée**, pas exécutée ni admise. Le Check et l’Observed existants ne sont pas déclassés par cette réserve de Why. Le retour courant conserve explicitement la contradiction.

Les coordonnées natives sont doublées ; l’affichage suit **raw/2 + 1**. Changer le marqueur actuel doit modifier la question sans réécrire l’ancien mouvement. Les cas GLOB A77/A78 ont au contraire une commande ancienne différente de la commande actuelle : le même correctif doit les traiter sans prétendre que la commande actuelle a produit l’ancien effet. Une forme correspondante dans un autre niveau n’est pas nécessairement le même objet physique.

## 5. TR87 — positions, zéro mouvement et douze Checks absents, C11/C12

A27–A30 suivent deux pièces de même apparence situées en **(8,8)** et **(22,44)**. Les essais antérieurs s’accumulent, sans déplacement de ces deux pièces. A28 dit seulement :

> Down ranks first among 3 unmeasured commands so Down can measure the displacement of 2 pieces to predict the meeting.

L’hérité conserve les lieux, l’apparence et le fait décisif « Up moved 0 of the two pieces ». La correction doit reprendre ces faits au vrai sélecteur de paire et à la vraie correspondance mesurée. Les totaux **16/17/28/29 pixels changés** ailleurs ne prouvent ni un déplacement des pièces suivies ni un plateau entièrement immobile.

Un piège du code doit entrer dans le test : le record peut conserver des vecteurs de secours **[0,0]** quand aucune correspondance unique n’a été trouvée. **Zéro mesuré et correspondance absente doivent rester distincts.** Transporter le succès de la correspondance et les positions retournées avant de qualifier l’immobilité.

Les **12 Checks composés absents** sont précisément :

| Famille commune | Actions globales | À ouvrir |
| --- | --- | --- |
| framed-contact, premiers essais | A1–A4 | L1, gestes 1–4 |
| coupled-route | A27–A30 | L2, gestes 1–4 |
| framed-contact, essais L6 | A161/A163/A165/A166 | L6, gestes 11/13/15/16 |

Les huit essais framed-contact ont encore `current/target/step=null`. La question doit porter sur la réponse des formes réellement repérées, sans annoncer une pièce directement contrôlée ou une règle de translation déjà apprise. Le Check de la paire doit demander **si chacune bouge, de combien et dans quelle relation de direction**.

## 6. Autres raccords communs décisifs

| Cas | Fait à transporter ou préserver | Actions exactes |
| --- | --- | --- |
| C13 GLOB | Deux Why et Checks absents ; comparateurs Space/clics, deux comptes de tests et ordre réel. A75 doit conserver plateau **et commandes** inchangés. | L6 A74/A75, avec A73/A76 |
| C14 GLOB | Lieux/forme des groupes, vraie alternative malgré égalité des comptes, ancien input différent, périmètre des pairs mesurés. Zéro pair n’autorise aucune phrase de préservation. | A13/A69/A77–79 |
| C15 CASC | A67 approche l’acteur 136→152 avant le futur contact. A68 constate l’acteur en151 ; l’objet en150 reste à mesurer. Les prémisses de la poussée future ne décrivent pas l’approche actuelle. | L5 A66→67→68→69 |
| C16 GRAV | A18 est déclenché après les deux clics calmes A16/A17, selon le vrai garde. Les changements locaux et distants A32/A35/A41 ont des lieux distincts. La victoire A43 ne donne pas une cause physique certaine. | L1 A1 ; L2 A12/A16–18/A32/A35/A41/A43 |
| C17 TRCP | Le fallback possède déjà layout/threads/tile et mesure matchesChannelOpening, mais ses54 résultats restent du texte hérité. Capturer la vraie ouverture ou le mélange sans changer la famille native. | L1 A1 ; L2 A37/A54 |
| C18 KATA | Le vecteur d’un sous-motif n’identifie pas l’outline sélectionné ; garder son ancre entière et les inconnues. | L4 A45–46/A68 ; L5 A75/A80 |
| C20 TRIA | La comparaison est publiée à A14. Le raccord doit séparer positions et déplacements. A15 garde la cause de victoire inconnue. | L1 A12→15 |

### KATA A68 : même déplacement, objet différent

Le générique dit :

> A pattern moved from pixel (13, 13) to pixel (8, 13).

Le candidat propre final `2d56bdb4` dit :

> The selected outline moved one cell from pixel (8, 13) to pixel (3, 13). The shape of the outline remained unchanged. The positions of the placed pieces remain unconfirmed. The return supported the measured control of Left.

Le premier énonce un vrai déplacement de sous-motif ; il ne répond pas à la question posée sur l’outline entier. Le raccord commun doit choisir le résultat propre fidèle à cet objet et garder `otherPiecesPreserved=null`. A45/A46/A75 gardent aussi `learnedEffect=null` quand plusieurs transformations expliquent le retour.

### Trois contrôles hors ligne avant le raccord commun

- [CASC A1–4](casc-timeline-2d56bdb4.json) — lancer `node scripts/sic-clarity-lot-5-casc-timeline.mjs artifact-16371312545.zip`. Le passage en (17,14) concorde avec l’avancée prévue à A2. Le geste suivant du préfixe peut partir. Le détail du retour n’est publié qu’à A3 dans `/acquiredState/trace/14/facts`. À A4, « 71 pixels changed » ne situe ni les quatre cases de la branche ni la cible (49,18) encore à vérifier.
- [GLOB A72–76](GLOB-RECHECKS.md) — A74 et A76 modifient 312 pixels dans des sens opposés. En A75 le clic en (3,45) laisse l’image et les trois commandes intactes. Il faut encore capturer l’ordre du comparateur au choix. Un clignotement antérieur ne prouve pas pourquoi le clic a été choisi.

**Point de capture de C13.** Dans [recheck-directional-controls.ts](../../../src/sic/recheck-directional-controls.ts), `propose` obtient déjà `choice` dans le rappel de `observedCommandFrontier`, avant `explainInputChoice`. Conserver sur la décision le périmètre du graphe, la profondeur, `probe`, `alternative`, `witnessedReturns`, `alternativeReturns`, `criterion`, `otherInputs` et les références des retours considérés. Le [comparateur](../../../src/sic/observed-command-frontier.ts) compte les arêtes enregistrées pour chaque entrée dans le graphe utilisé. À profondeur égale, il tient compte du report éventuel, puis du nombre d’arêtes, puis de l’ordre de rencontre. Une entrée déjà testée dans l’état courant est écartée avant ce départage. Le premier élément du catalogue brut peut donc différer du choix. Tester une permutation de deux candidats à égalité et un cas où le premier est déjà connu. Conserver les réserves d’A74 et A75 tant que le certificat natif manque.
- [TRIA A12–15](tria-a14.json) — [voir les trois positions](images/tria-a14.png). Exécuter `python3 verify-tria-a14.py artifact-16372366772.zip` dans ce dossier. Le premier témoin commun des essais 13 et 14 est le retour acquis d’A14, ligne 162 des événements, entrées 96 et 97 de la trace. A15 peut le lire. A14 n’en dispose pas au choix. Pour le résultat « 36 pixels changed. », tester « On row 24, Right moved the blue mark from column 26 to 29 after Left, and from 29 to 32 on its own. Both moves covered three columns. » Deux points d’arrivée différents ne démontrent ni une règle de déplacement différente ni la cause du gain. Refuser la comparaison si une référence ou une mesure manque. Garder l’orange tant que le raccord des deux essais manque.

## 7. Palette et grammaire — C19

| Jeu | Encre | Palette native | Problème à tester |
| --- | ---: | --- | --- |
| TRCP | 9 | #68ACEB | Bleu appelé cyan |
| TRCP | 10 | #76DBD8 | Cyan confondu avec l’encre9 |
| TRCP | 14 | #88CEA3 | Vert appelé light gray |
| ONDE | 9 | #6BAAFF | Bleu clair appelé cyan |
| ONDE | 10 | #6EDDD3 | Témoin de la distinction avec9 |
| ONDE | 14 | #83D6A6 | Témoin de palette propre au jeu |

Ouvrir **TRCP A7/A25/A72/A76/A143** et **ONDE A24/A43**. Les coordonnées et l’absence d’autre motif concurrent ont permis d’identifier les cas ONDE relus ; cet inventaire ne change pas automatiquement leurs verdicts. Il propose un test visuel et une permutation des indices : une même couleur visible ne doit pas recevoir un autre nom simplement parce que son index a changé.

VC33 A46 fournit un petit cas grammatical :

> 1 of 1 marks stayed in the same positions.

La cible est « The mark stayed in the same position. » ; **2/2** doit conserver une formulation plurielle comme « Both marks… ». Cette maladresse seule ne contredit pas le fait mesuré. Tester également **a unique position**, **appears/stays**, les états **ready/cooling**, et le périmètre des objets réellement suivis. Une silhouette préservée n’implique pas des surlignages ou tous les pixels inchangés.

## 8. Cadrage commun et corrections propres — C21

Le contrat commun exige que la preuve montre ce que la phrase nomme. VALV A26/A42 utilisent les frames **6→7**, A57 **7→8** : le stockage se vide pendant que les récepteurs gagnent du contenu. La source déjà vide ne peut pas remplacer le témoin du stockage rempli.

Les anciens crops VC33 9b centrés sur le bouton, ou VOIS coupant des voisins décrits, sont de bons **tests négatifs historiques**. Les nouvelles preuves et les corrections propres sont examinées dans leurs derniers reçus et ledgers. Le dossier commun ne reconduit pas leurs anciens comptes de défauts comme état final et n’ajoute pas leurs lacunes de contenu à un producteur partagé.

Le gate `db100123` a retrouvé les crops natifs et mesuré les changements de cadrage. Pour KATA, il a établi l’identité de **144 paires**, rehashé **288 lignes brutes** et retrouvé les **144 crops** : matrices before/after, frames publiques, palettes, commandes et métadonnées sont identiques à efef. Les douze inspections déjà documentées sont donc réutilisées explicitement ; cela n’est pas une nouvelle inspection visuelle de144 actions. Note KATA **3.8/5 conservée**. Voir le [supplément KATA](./kata-2d56bdb4-proof-identity-supplement.md).

## 9. Localisateurs de contrôle immédiat

Toutes les lignes ci-dessous sont des audits natifs ; le JSON donne aussi les refs avant/après, les textes et les faits associés. Les empreintes permettent de vérifier la ligne exacte avant un test ou une relecture.

| Jeu / action | Audit | Offset / octets | SHA256 |
| --- | --- | --- | --- |
| TEQU A28 | series-6-final.jsonl.audit.jsonl | 5 753 599 / 277 085 | `f04aca75003fb99003bb703d3eb784677852dd2b9a2aa2ce7d3619107048370c` |
| TR87 A28 | series-6-final.jsonl.audit.jsonl | 34 981 280 / 274 126 | `2da46880b9aa3fe0530e64a55a2d2843b832ca087eb9ff1d1c3880fd493e2b94` |
| CASC A67 | series-235-final.jsonl.audit.jsonl | 91 724 208 / 650 358 | `d66b5a0ba828c085a036a2105256fbf997dcdf4a14b9a8aa6a3c428cf702fcaa` |
| KATA A68 | series-235-final.jsonl.audit.jsonl | 20 444 289 / 355 688 | `320440cc9bd0e4ed8bc3c05b40fea51445b937a662efa45f64232ef728aded5c` |
| TRIA A14 | series-47-final.jsonl.audit.jsonl | 14 722 685 / 157 992 | `591f1f34bf336338d8cf2c4c1dc7a33c963cff0ef0f8e12228a76bcfc49d3a88` |

Le dossier [f-family-ownership.json](https://github.com/yannick-fontan-1981/sra-playground/blob/72ce3f1fafd481640a036b3a843b289280abccb0/docs/diagnostics/sic-clarity-lot-5/f-family-ownership.json) donne les consommateurs constatés sur les 109 reçus F. Il sert à choisir les régressions hors lot : LP85 pour DICO, UPST/CATR pour REWI, WA30/LS19 pour framed-contact, SS07 pour observed-actor-composition, ainsi que les consommateurs des producteurs préparés, couplés et d’exploration publique. L’inventaire d’usage F n’est pas une preuve que les modes non rencontrés sont sans risque.

## 10. Ordre exact proposé pour l’intégration commune

1. Rapprocher les cinq lots et figer un SHA commun.
2. Implémenter **T01–T08** sur les14 adaptateurs et vérifier les nombres exacts de retours. Contrôler immédiatement les quatre exemples de publication différée.
3. Raccorder le résultat propre avec identité et preuve complètes ; maintenir les trois décisions éditoriales séparées.
4. Corriger les producteurs communs à la source du fait : commencer par les patches différés **DICO/REWI**, puis les fixtures **TEQU A27/28/50/51** et **TR87 A1–4/A27–30/A161/163/165/166**.
5. Vérifier la correction du retour de RSWP A110 sur les mesures conservées. Pour TRIA A14, raccorder les deux essais publiés ensemble, puis vérifier LS20 sur les lignes brutes indiquées.
6. Rejouer depuis L1 les consommateurs touchés, vérifier parcours/budgets/trace et relire les actions modifiées dans l’ordre.
7. Qualifier les textes exacts par champ seulement après cette revue. Actualiser la note uniquement pour le périmètre effectivement relu, puis sauvegarder SHA, résultat, preuves et prochaine action.
8. Réserver l’intégration main, la campagne complète et la publication du site au rapprochement collectif.

Les contrats proposés ne constituent pas des résultats de test. Ce dossier est la remise concrète pour exécuter ce prochain travail, avec les lacunes encore ouvertes et leur preuve manquante explicitement nommées.


## Historique de VALV et VC33 sur 8c8add9f

Le [reçu final 8c8add9f](final-followup-native-8c8add9f.json) conserve le résultat natif et les neuf contrôles par jeu. [VALV](valv-8c8add9f-field-review.json) et [VC33](vc33-8c8add9f-field-review.json) séparent les champs actifs, les propositions propres et leur disponibilité immédiate ou différée. La [contrelecture VC33](vc33-8c8add9f-counter-review.md) porte sur six actions et ne crée aucune note globale supplémentaire. La [planche VALV A44/A46/A48](images/valv-final-incoming-relay.png) rouvre trois preuves du même artefact, sans nouveau rejeu.

## Cas actualisés pour l’intégration

**C19 / T10**. Sur VALV A25, le producteur regroupe les trois valeurs identiques sans effacer les coordonnées. Tester une capacité différente et un récepteur fermé. Seuls les comptes compatibles peuvent être regroupés. Le passage de 18 à 9 autorise le test. La réception doit avoir ses propres témoins en A26. Les cas de palette et de singulier des autres familles restent ouverts.

**T03 / T04**. Reprendre CASC A2 avant et après publication à A3. Altérer séparément le texte, le schéma, la paire, le contenu ou son empreinte, puis vérifier le refus. Refaire ce test dans le rendu commun. Sur VOIS A181, la mesure de couleur d’A180 est déjà acquise, mais la confirmation de la sélection n’est publiée qu’à A182. À A185 le texte de retour propre doit attendre A196. Une action prévisible ne vaut jamais preuve de son résultat.

**T05 / T06 / T07**. VALV A4 ne possède pas de contrôle aligné avant la réponse. Tester la disparition du témoin de retour. VOIS A182 peut citer le violet obtenu à A180, mais le Check porte sur une autre configuration. Supprimer l’étape suivante du plan doit enlever la mention de la pièce bénéficiaire. Prévoir un lien vers la vue complète quand le témoin du geste suivant est hors du détail recadré. Garder les champs indépendants. Les phrases mesurées restent à raccorder.

Les [28 fichiers des producteurs et lecteurs](own-return-module-provenance-cadbd207.json) correspondent aux sources natives déclarées. Les tests T01–T10 restent des contrats pour l’intégration commune. Le [guide](PLAYGROUND-OPEN.md) et la [reprise](REPRISE.md) précisent les actions à vérifier.
