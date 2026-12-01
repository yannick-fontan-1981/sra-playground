# SIC — suivi unique et reprise après interruption

Branche de sauvegarde : `coordination/sic-reprise-20261130`.

**Dernier jalon : une nouvelle carte originale de relais de charge est gagnée en 56 opérations sur `5b71eb3d…`, contre un plafond96 sur la référence publiée. Quatre clés de paire nouvelles sont proposées.** Le panneau propre de 5b71 comporte désormais neuf cartes qualifiées, quatre victoires et onze paires dédupliquées. Le crédit historique reste 22/831 ; dix clés nouvelles attendent F5. La meilleure chaîne stricte atteint 2/4 transitions, sans chaîne complète ni transfert indépendant.

Ce document est mis à jour à chaque jalon, avec le registre et les preuves publiques nécessaires à la reprise. La demande de sauvegarde GitHub autorise les commits et cette branche de suivi. La fusion sur main et la publication du Site restent soumises à une instruction distincte.

## Références et règles persistantes

- Référence moteur publiée et active : `657157bb5349f34ae63247e64c3a6e03c6d838be`.
- Coordination F1 reçue : `ee8eb680949bb024711566c86ade40de8ecd4e34`.
- Remise F4 reçue : `92a2d4d5da77080148a98574a4f33dca875b32a0`.
- Laboratoire F4 corrigé : `c7f003fbd8c63a9b34459590a922ae4c8661368b`.
- Premier candidat commun mesuré : `e6308bba902a7e92f17cad33d83f6de86627a3df`.
- Empreinte du registre statique : `ed8452cee2deb813aa423274ca2935d67dd2315579844c99fcec815d9d612263`.
- Budget commun : **96 opérations et 85 000 ms actives continues**, par carte et par version. Sélections, refus, gestes sans effet, undo et reset comptent. Les anciens reçus conservent leur budget et leur convention d'horloge.
- Les 128 niveaux officiels SS10–SS25 restent scellés. Seuls leurs noyaux de règles autonomes et le registre statique autorisé sont utilisés, sur des cartes synthétiques. Aucun de ces 128 niveaux n'a été lu ou exécuté. Le contrôle historique SS01–SS08, hors de ce périmètre scellé, conserve ses plafonds d'origine.
- SIC reçoit les pixels et observations publics, les commandes disponibles et l'objectif. Les cartes, scénarios d'auteur, signatures et verdicts attendus restent dans l'évaluateur.
- La réserve F5 reste privée. Son verdict indépendant est **non exécuté**. Les preuves publiques ne sont pas renommées en preuves aveugles.

## Nouveau relais : une victoire et quatre propositions de paire

La carte `f4-push-pull-push-relay-v3` ajoute une composition originale : un acteur pousse une charge jusqu'à un angle, un autre la tire, puis la première capacité de poussée doit dégager le passage. Une seconde charge et l'arrangement des deux arrivées complètent le problème. Trois cartes ont été développées avant tout épisode SIC ; **une seule carte et une seule famille déclarée** sont sélectionnées. Les traces d'auteur et de recherche ne sont pas comptées comme des cartes supplémentaires.

La qualification a également éprouvé le vérificateur. Son premier essai d'ablation utilisait les coordonnées des lignes d'auteur alors que le noyau centre la carte ; aucune transition n'était retirée. Cet essai invalide est conservé. Le vérificateur corrigé utilise les positions compilées et exige un retrait effectif. Sur la carte sélectionnée, les trois ablations épuisent respectivement 30, 70 et 106 états sans victoire. Les trois inversions de l'ordre des premières transitions épuisent 30, 30 et 70 états sans victoire. Le témoin d'auteur WIN19 correspond aux quatre transitions de SS10N2 ; le plus court témoin physique WIN17 ne correspond pas à toute cette chaîne. Aucun ordre de signatures n'est donc attribué automatiquement à toute victoire physique.

Le manifeste `2b05bfc3b3106bc6a76ba36c3842dca8db3c53f0aab54c22a848c2c97b00b2d6` a été scellé avant le rejeu. Les sources effectivement chargées sont celles de 657 (778 fichiers) et 5b71 (781 fichiers), vérifiées contre les objets Git. Les deux épisodes ont le même plafond 96/85 000, comptant toutes les opérations.

| Mesure sur la même nouvelle carte | Référence657 | Union5b71 |
|---|---:|---:|
| Résultat natif qualifié | Plafond96 | **WIN56** |
| Temps actif continu |22,50s|12,53s|
| Paires strictes locales sur la trajectoire gagnante |0|9|
| Chaînes complètes de signatures |0|0|
| Transferts indépendants |0|0|

Le premier geste différent est 51, depuis le même état public. La référence sélectionne encore un autre acteur ; le candidat exécute l'expérience de contact annoncée après la sélection 50. Ce retour ne déplace ni acteur ni charge : un simple changement d'image n'est pas présenté comme un déplacement matériel. La traction suivante 52 déplace effectivement la charge, puis l'arrangement terminal 53–56 gagne.

Les quatre nouvelles clés sont **SS10/1/2, SS10/2/3, SS10/4/3 et SS10/8/4**, toujours préfixées par l'empreinte du registre statique. Les cinq autres clés observées sur ce cas sont déjà connues. La déduplication du panneau 5b71, sur ses deux manifestes et neuf reçus uniques, donne **11 paires**, et non 7 + 9. Le total des propositions nouvelles de toutes les versions passe de 6 à 10 ; aucune n'augmente encore le crédit historique 22.

Le meilleur préfixe strict est désormais celui de ce relais : **2 transitions sur 4**, ancrées au départ. Le premier manque est le troisième checkpoint, qui demande une variation de charge avec le seul premier acteur déplacé. SIC entrelace les mouvements : le premier acteur avance à l’opération 9 avant que l'autre ait fini de dégager l'angle. Les obligations physiques sont satisfaites et la carte est gagnée, mais cet ordre exact de signatures n'est pas attesté. Aucun retour artificiel à l'origine ni signature statique n'est ajouté à la politique de SIC pour fabriquer ce résultat.

Une projection séparée recompte 92 reçus uniques sur trois moteurs :657 possède 42 cartes / 18 victoires / 11 paires ; U possède 41 / 20 / 14 ;5b71 possède 9 / 4 / 11. Ce sont des périmètres distincts. Le corpus sélectionné comprend maintenant 42 cartes, dont un témoin physique négatif ; la prochaine union doit préserver **22 victoires synthétiques obligatoires**, dont ce nouveau relais. Les 18 autres témoins gagnants restent non sélectionnés sur 5b71.

[Comparaison du relais](phase04-relay-summary.json) — [premier maillon manquant](phase04-relay-prefix.json) — [projection dédupliquée par moteur](phase04-qualified-panels.json) — [archive de reprise](SIC-reprise-relay-and-roster-public.tar.xz). La session 79386 est terminée ; ses deux reçus ne doivent pas être relancés automatiquement.

### Correctif F2 sauvegardé, mesure native complète à venir

Le moteur de composant `d21c2c5a2e22628fd3b9909b4390bf60a18ac0ad`, avec le commit de tests et remise `d8e8a89244674ce7b8e6278f58c394cbee90f2d6`, vérifie un corps visible sur un substrat différent. La réunion de deux détecteurs ne fait que proposer une sélection. Le transfert observé du marqueur, la libération de l'ancien marqueur et les positions conservées qualifient ensuite le corps ; sa motricité exige un retour distinct. Un rôle antérieur reste effectivement réutilisé après cet élargissement.

Les quinze mêmes contrats perceptifs passent de 3/15 à 15/15 ; 54 contrats candidats distincts sont couverts au total. Deux anciennes attentes de contrôle ont été examinées et conservées dans les diagnostics : la première commande n'est plus forcément une calibration quand une sélection doit être éprouvée, et un transformateur de témoin dessinait deux marqueurs sur le troisième corps. Les contrats corrigés sont aussi rejoués sur leur référence. Un retour de porte non encore acquise reste explicitement `matched:null` et clôt le préfixe.

Les quatre microscopes (deux cartes, deux versions) conservent le plafond 96/85 et s'arrêtent volontairement après six commandes, conformément à leur déclaration préalable. Leurs 39 imports sont attestés. Ils prouvent le premier choix de sélection et son retour, **aucune victoire native, paire ou chaîne supplémentaire**. Ce correctif doit encore rejoindre les autres modifications de `observed-actor-composition.ts` et passer le rejeu sur un unique SHA.

[Bundle F2 complet](sic-roster-substrate-final.bundle) — [remise F2](phase04-roster-handoff.md). Le bundle demande le commit 19f75, inclus dans le bundle de l'union5b71. Le travail SS06 sur les corps non résolus et le travail F3 sur la consommation d'un échange acquis restent séparés jusqu'à leur qualification commune.

## Union restaurée : huit reçus sur un même moteur

Le SHA exact `5b71eb3d5845ff6b384ec371a04eb786c633611e` réunit la composition de charge, le maintien entre familles, la continuation d'un service vérifié, la conversion matérielle SS06 et la correction de priorité qui avait perdu le témoin ressource. **80 contrats communs et le contrôle TypeScript ciblé passent.** Les 781 fichiers chargés ont été comparés aux objets Git ; aucun remplacement de source n'est employé. Le manifeste `35295543d1708d6b4e433626fb8b94f04e755b97cda3766457d3596f6bbaf2ed` fige huit cartes avant les épisodes natifs, avec le même budget **96 opérations / 85 secondes actives continues**.

| Carte ou sous-ensemble | Résultat de 5b71 | Temps actif |
|---|---:|---:|
| Parcours à trois circuits | **WIN94** | 22,83 s |
| Ressource, maintien et refus public | **WIN63** | 13,23 s |
| Compatibilité du maintien terminal | WIN18 | 4,04 s |
| F2-02-T0-B | Plafond96 | 25,64 s |
| F2-02-T1-B | Plafond96 | 26,99 s |
| F3 cargo-ray 0 | Plafond96 | 23,51 s |
| F3 cargo-ray 1 | Plafond96 | 24,54 s |
| F3 récepteur au même glyphe | Plafond96 | 28,75 s |

Il s'agit de **huit cartes existantes**, six identifiants de conception et six familles déclarées ; aucune carte ni composition physique nouvelle n'est ajoutée. La nouveauté mesurée est la coexistence de ces services dans un seul exécutable. Les comparaisons réutilisent les huit mêmes reçus, sans les compter trois fois :

- Face à U, les huit cas communs passent de deux à trois victoires : gain du parcours, aucune perte, aucun incident. Les 18 autres victoires obligatoires de U restent non sélectionnées.
- Face à 37795, les trois cas F4 communs passent de deux à trois victoires : la ressource est rétablie, le parcours et le compatible sont conservés.
- Face à 9047, les trois cas communs conservent une victoire et deux plafonds. La victoire ressource passe de 69 à 63 opérations ; les deux F2 restent non gagnants.

**Première décision réellement changée.** Sur la ressource, à l'opération 12 face à 37795, la sélection du travail de pression accessible remplace une question facultative de préparation de charge. Les 56 premiers gestes retrouvent ceux du témoin WIN69 ; la nouvelle suite gagne en 63 opérations. Sur F2, le retour de dégagement19 est désormais conservé comme progrès : à20 face à9047, SIC sélectionne le détenteur au lieu de Reset, puis libère sûrement la condition21. Les deux épisodes natifs terminent sans GAME_OVER, Undo ni Reset. La sélection et l'acquisition des effets du troisième corps restent à établir depuis les pixels publics. Les trois F3 gardent les mêmes gestes et retours que U ; leur blocage reste ouvert. Une différence d'identifiant opaque de plan à l'opération1 n'est pas présentée comme un changement de comportement.

**Paires et parcours.** Le panneau propre de 5b71 contient sept paires strictes : SS10/1/6, SS10/1/7, SS10/2/1, SS10/4/2, SS10/5/2, SS10/7/3 et SS10/7/4. Chacune renvoie à son reçu, son manifeste original et sa revalidation physique. Ce sont des réattestations des clés déjà observées, sans clé nouvelle au présent jalon. Les six propositions nouvelles cumulées restent dédupliquées et en attente du reçu F5 ; le crédit historique reste **22/831**. Le panneau de la référence active 657 conserve séparément ses propres 11 paires sur 41 cartes.

Le meilleur candidat fonctionnel reste le parcours à trois circuits WIN94. Son propre rejeu physique sur 5b71 confirme toutefois **zéro des cinq transitions du préfixe strict ancré au départ** : le premier checkpoint demande une pierre déplacée, avec les acteurs revenus à leur position initiale, sans rotation ni changement de pression. Cette obligation n'est pas attestée par la trajectoire gagnante. Les paires locales SS10 N7/3 et /4 ne valent donc pas chaîne complète. Les deux compteurs restent distincts : **0/128 chaînes autonomes complètes et 0/128 transferts indépendants**.

La session51268 est terminée, ses huit empreintes sont conservées dans le fichier de processus. Ne pas la relancer après interruption. Les diagnostics F2, F3 et SS06 se poursuivent sur des checkouts isolés ; leurs tests de composant ne sont pas des victoires natives. Le prochain candidat devra conserver les **21 victoires synthétiques obligatoires** et les cinq victoires SS06, puis passer le gate de continuité selon son budget historique.

[Comparaison avec U](phase04-restored-vs-U-summary.json) — [comparaison avec 37795](phase04-restored-vs-37795-summary.json) — [comparaison avec 9047](phase04-restored-vs-9047-summary.json) — [premier maillon strict manquant](phase04-restored-course-prefix.json) — [bundle exact 5b71](sic-restored-union-5b71eb3d.bundle) — [archive publique](SIC-reprise-restored-union-public.tar.xz).

### Reprise exécutable de ce jalon

Importer `sic-restored-union-5b71eb3d.bundle` après le bundle 37795, puis extraire l'archive publique à côté des archives antérieures. Le bundle contient aussi l'union intermédiaire19f75. La branche GitHub de sauvegarde contient les artefacts ; le moteur local est restitué par les bundles, sans supposer que ses commits sont directement publiés comme têtes de branche GitHub.

Depuis `sic-reprise`, contrôler `CHECKPOINT.json`, le SHA du checkout `phase04/integration` et `phase04/integration/local-evidence/restored-receipts/candidate-campaign-process.json`. Le contrôleur est terminé et aucun épisode natif de ce lot ne reste à lancer. La requalification est reproductible, sans nouvel épisode SIC :

```bash
node compare-frozen-campaigns.mjs phase04/restored-vs-U-config.json phase04/integration/local-evidence/restored-vs-U-rechecked.json
```

Conserver les résumés originaux. La prochaine action de développement est la qualification publique des hypothèses de sélection F2, des effets superposés F3 et du retour SS06 N6. Ensuite seulement, figer leur union et exécuter les contrôles communs. La réserve reste hors de ces échanges et son verdict indépendant reste non exécuté.

## Correction SS06 mesurée depuis le niveau 1

Le SHA `f07bca2db8ec71e80ae6bc9e601ca079b76d5aa8` corrige la qualification d'une conversion matérielle utile. La réserve et les niveaux SS10–SS25 n'interviennent pas. Les 802 fichiers chargés sont attestés contre les objets Git, sans remplacement de source. Les mêmes niveaux 1 à 8 sont demandés avec le plafond historique de 125 commandes par niveau ; les resets restent comptés séparément selon le contrat d'origine. Aucun budget synthétique n'est substitué à ce contrat.

| Niveau SS06 | Référence 657 conservée | Candidat f07 |
|---|---:|---:|
| 1 | WIN42 | WIN42 |
| 2 | Non-gagné125 | **WIN35** |
| 3 | Non exécuté après l'arrêt N2 | WIN84 |
| 4 | Non exécuté après l'arrêt N2 | WIN34 |
| 5 | Non exécuté après l'arrêt N2 | WIN45 |
| 6 | Non exécuté après l'arrêt N2 | Non-gagné125 |
| 7–8 | Non exécutés | Non exécutés après l'arrêt N6 |

La seule victoire gagnée dans les niveaux réellement appariés est N2 ; aucune victoire n'y est perdue. N3–N5 sont des observations supplémentaires du candidat, sans résultat de référence inventé. La campagne totalise 365 commandes et 7 resets. Son arrêt N6 est un plafond, pas une preuve d'impossibilité.

La première qualification divergente est celle du retour global 75, après les mêmes commandes et pixels : `sic_observed_unplanned_material_loss` devient `linked_obstruction_conversion_verified`. Le corps contacté auparavant et le support appris au niveau 1 sont conservés dans la preuve ; le contour projeté est distingué du corps matériel. Le candidat évite le reset et son planneur choisit la suite gagnante. Les contrôles de perte d'un autre corps, de miroir perdu, d'ambiguïté et de support distant restent protecteurs.

La prochaine rupture est la répétition au niveau 6. Les cinq victoires historiques deviennent des contrôles à préserver. Le gate complet demeure incomplet. La prochaine union devra aussi conserver les 20 victoires publiques de U et la victoire du cours à trois circuits, soit **21 contrôles synthétiques obligatoires**.

[Comparaison SS06 qualifiée](phase04-ss06-comparison.json) — [bundle de correction](sic-productive-release-complete.bundle) — [archive publique de reprise](SIC-reprise-ss06-progress-public.tar.xz). La session24924 est terminée. Cette campagne n'ajoute aucune paire au registre SS10–SS25 ni aucun transfert indépendant.

## Jalon antérieur : nouveau parcours gagné et régression conservée dans les preuves

Le SHA exact `37795cf9a02c94d664245ebab62110201bc8dab9` réunit le service9047 et le prototype de charge05033. Quatre conflits ont été résolus en gardant les deux gardes, les deux observateurs publics et les services de continuation. **59contrats communs et le contrôle TypeScript ciblé passent**. Les781fichiers effectivement chargés ont été vérifiés contre les objets Git ; la référenceU en charge779. Le manifeste `4063c308088583579032aea7223726a70c3a2794219d133502f4e54489fe16e0` a figé les trois cartes avant leur exécution. Les trois reçus sont terminés et qualifiés, avec96opérations et85000ms continues dans chaque bras.

| Carte déjà présente dans le corpus | U0698339c | Union37795cf9 | Verdict à budget égal |
|---|---:|---:|---|
| Parcours à trois circuits | Non-gagné96 | **WIN94 /23,47s** | Un gain |
| Ressource, maintien et refus public | WIN69 | Non-gagné96 /26,58s | **Une perte obligatoire** |
| Compatibilité du maintien terminal | WIN18 | WIN18 /4,11s | Victoire conservée |

Le gain provient d'une composition d'effets de charge acquis par acteur, d'une libération interrogée alors que les acteurs ont quitté le passage, puis d'une révision du plan après deux prévisions de pair réfutées. Le premier geste différent du parcours est61 ; les soixante premiers gestes sont ceux deU. La charge est préparée72, le passage franchi73, le pair dégagé75 et la libération77 produit le déplacement vers le contrôle d'arrivée. Les prévisions82/83 restent réfutées dans les preuves ; leur présence ne valide aucun modèle général de traction des pairs.

La perte du témoin ressource commence plus tôt : à12, une nouvelle préparation de charge remplace la sélection pour la composition de pression. C'est le prochain défaut à isoler. La victoire synthétique du parcours ne l'annule pas. Les18autres contrôles gagnants deU restent non sélectionnés sur ceSHA ; la coexistence de ces changements n'est pas créditée.

Le panneau propre de ce sous-ensemble contient **7paires strictes**, dont quatre absentes du panneauU : `SS10/2/1`, `SS10/4/2`, `SS10/7/3`, `SS10/7/4`. Deux sont déjà historiques ; seules `SS10/2/1` et `SS10/7/4` s'ajoutent aux propositions nouvelles, qui passent de4à6clés dédupliquées en attenteF5. **Le crédit historique reste22/831.** Le parcours gagnant atteste les paires3et4 deSS10N7, mais pas sa chaîne complète : le premier maillon strict de préparation ancrée au départ manque encore. Cela reste distinct du succès fonctionnel de la carte synthétique. Le compteur de chaînes autonomes complètes et celui des transferts indépendants restent chacun0/128.

[Comparaison qualifiée](phase04-load-first-summary.json) — [bundle de l'union37795](sic-load-condition-37795cf9.bundle) — [archive publique](SIC-reprise-first-course-native-public.tar.xz). Les reçus et les compteurs de ceSHA sont conservés même si la prochaine correction change la trajectoire. Session23145 terminée ; aucune relance nécessaire.

## Jalon précédent : cinq reçus natifs, service acquis et continuation manquante

Le candidat isolé `9047d1f3f9267660bee2f0f99c7ca236d3e75685` ajoute un service public de maintien entre familles. Le manifeste figé `84720136abf613227d9384ad9e5d030d10c1aa68cee47a3faa50021b94f2c3de` sélectionne cinq cartes déjà présentes dans U : F2-02-T0-B, F2-02-T1-B, F2-02-T0-A, F2-03-T0-B et le contrôle F4 ressource. Les cinq nouveaux reçus sont qualifiés, confrontés aux reçus U sous leur sceau d'origine, avec les mêmes 96 opérations / 85 secondes actives. Ce lot n'ajoute aucune carte ni composition physique au corpus.

| Mesure sur ces mêmes cinq cartes | U 0698339c | Service 9047d1f3 |
|---|---:|---:|
| Victoires autonomes | 1 | 1 |
| Victoires gagnées / perdues | — | 0 / 0 |
| Incidents de qualification | 0 | 0 |
| Paires locales sur les trajectoires gagnantes | 2 | 2 |
| Chaînes complètes / transferts indépendants | 0 / 0 | 0 / 0 |

Le contrôle F4 ressource reste **WIN69**. Les deux paires `SS10/1/7` et `SS10/5/2` ont leurs propres reçus sur 9047 ; ce sont des réattestations, aucune clé nouvelle. Les dix-neuf autres contrôles gagnants de U ne sont pas sélectionnés sur ce SHA : cette mesure partielle ne permet aucune promotion ni conclusion globale d'absence de régression.

Sur les deux présentations de F2-02-B, la première commande divergente est **18**. U fait quitter le détenteur et écrase l'occupant du passage avant Undo19. Le candidat sélectionne l'occupant18 et le déplace sur un sol sûr19 en conservant la condition. Le propriétaire reconnaît `occupied_passage_exit_verified`, mais l'arrêt natif `sic_observed_motion_cycle` provoque Reset20. Un service ultérieur réussi37 est annulé par la batterie d'expériences38, qui remet l'acteur dans le passage. Après le troisième dégagement41, la libération43 est sûre ; la fin stagne et le troisième acteur n'est jamais sélectionné. Le témoin d'auteur WIN15 ne déplace aucune pierre : il ne faut pas attribuer ce manque F2 à une relève par charge obligatoire.

Le prochain correctif F2 porte donc sur la prise en compte du progrès vérifié et sa continuation entre familles. Les vrais cycles et les continuations devenues invalides doivent rester rejetés. Le code de condition, ses contrats et ses reçus sont conservés séparément du prototype de charge F4 et du correctif de perception SS06.

Le diagnostic SS06 retrouve au niveau2 la transformation utile à la commande33 (commande globale75 après le niveau1). Le garde de perte matérielle la rejette puis Reset efface cet état. Un témoin physique gagne en deux commandes depuis cet état ; il ne constitue pas une victoire SIC. La reconstruction de la mémoire depuis le niveau1 révèle une seconde « charge » perçue, qui est un contour de projection : son effacement fait échouer le comptage conservateur. La correction doit qualifier ce rôle depuis les retours publics et conserver les protections contre les pertes réelles.

Le prototype F4 `c5b2c74f…`, puis le composant porte→charge, restent **des composants sans crédit natif**. Le second provoque un déplacement utile de la charge après la libération77, avec les acteurs hors du passage. La fin du parcours et l'union avec les autres corrections restent à mesurer.

[Comparaison des cinq cartes](phase04-condition-summary.json) — [diagnostic F2](f2-condition-continuation-diagnostic.json) — [bundle exact de condition](sic-condition-service-complete.bundle) — [archive publique de reprise](SIC-reprise-condition-five-case-public.tar.xz).

Les processus natifs de ce jalon sont **terminés** (session71619). Ne pas relancer les cinq épisodes après un crash sans vérifier leurs reçus. Le registre historique reste22/831 ; le panneau local du meilleur candidat complet reste14paires/41cartes ; aucune chaîne autonome complète et aucun transfert indépendant ne sont acquis.

## Union vérifiée et récupération mesurée

Le candidat exact est `0698339ca2dcdfc4f56393d96ed48c52a04379ca`. Il réunit la correction JSON, la continuation des expériences admissibles et Undo après un retour terminal réversible. **37 contrats ciblés et 19 contrôles de récupération passent**. Les octets importés ont été confrontés aux objets Git : 779 fichiers chargés pour le candidat, 778 pour la référence.

Le manifeste `66df308393a7a51ed14919f2d447415bfd853dc9aafd703df350a1a576bf5acf` a sélectionné les mêmes 41 cartes, avec 20 contrôles obligatoires : les 18 victoires 657 et les 2 gains F4. Les 41 épisodes candidats sont terminés et qualifiés. Les 41 reçus 657 antérieurs ont été vérifiés sous leur propre sceau : **82 reçus uniques, 41 comparaisons qualifiées, deux gains, zéro perte, zéro incident et aucun contrôle obligatoire non vérifié**. Budget et horloge sont identiques. Le comparateur ne relance pas les références et ne rebaptise pas leurs reçus.

| Mesure sur les mêmes 41 cartes | Référence 657157bb | Union 0698339c |
|---|---:|---:|
| Reçus qualifiés | 41 | 41 |
| Victoires autonomes | 18 | 20 |
| Paires strictes locales, dédupliquées sur ce SHA | 11 | 14 |
| Chaînes autonomes complètes | 0 | 0 |
| Preuves indépendantes de transfert entier | 0 | 0 |

Les deux gains restent les arènes F4 compatible et ressource, en 18 et 69 opérations. Le parcours à trois circuits ne gagne pas dans les 96 opérations : la première commande différente de l’union à 84 avance un contact de cinq opérations, sans atteindre un état public nouveau. Le premier manque reste une composition de relève de charge, passage et libération.

Le budget commun reste 96 opérations / 85 secondes actives. Le contrôle historique complet utilise ensuite ses plafonds propres ; son échec sur SS06 niveau2 est détaillé ci-dessous. La garde bloquant les niveaux SS10–SS25 et l’exclusion de la réserve F5 restent actives.

[Comparaison vérifiée des 41 cartes](phase03-union-summary.json) — [projection du registre](phase03-union-registry-projection.json) — [archive publique du jalon](SIC-reprise-jalon-03-union-public.tar.xz) — [objets Git exacts de l’union](sic-union-0698339c.bundle). Les bundles doivent être importés dans l’ordre e630 → bac9 → 0698.

Dans la comparaison isolée Undo, `e6308bba…` termine après40opérations avec Reset21 ; `4c74f2e2…` choisit Undo21 et restaure exactement l’observation précédant le geste fatal. Il s’arrête ensuite avec `no_admissible_prefix`. **Une récupération effective est attestée, zéro victoire nouvelle.** Le contrat natif prouve la conservation de la réfutation ; le reçu compact prouve la restauration et l’absence de répétition fatale, sans exposer le motif interne précis du dernier refus.

Le rejeu physique commun de l’arène F4 ressource confirme le maintien14–39, la libération40 après traversée, le contact pull+piston56, puis la relève par la même pierre jusqu’à WIN69. C’est un exercice conjoint sur une carte, sans nouveau comptage de victoire.

## Contrôle historique : échec conservé, promotion bloquée

Le gate complet a été lancé sur U avec les dépendances autorisées et la garde des niveaux scellés. **WA30 et SS01–SS05 passent : 49 niveaux validés dans ces six cohortes.** SS06 gagne son niveau1 en42commandes puis ne gagne pas son niveau2 dans le plafond historique de125commandes. Le gate s’arrête avec `SS06 incomplete campaign` ; les cohortes suivantes ne sont pas exécutées. Les sept fichiers de reçus et le journal sont conservés.

Le lanceur a vérifié le SHA et les sources avant le gate, mais ce collecteur ancien ne joint pas de reçu des octets chargés. Le comparatif ciblé 657/U a donc été refait avec une attestation externe des chargements, en conservant le premier reçu : 801 fichiers chargés vérifiés pour 657, 802 pour U, zéro erreur. Les octets et chemins sont reliés aux objets Git.

Ce résultat bloque la promotion. Le comparatif exact sur 657 et U est terminé : **mêmes 167 commandes, mêmes retours, mêmes stratégies et trois resets dans les deux bras**. La référence échoue elle aussi au niveau 2 à 125 commandes. Aucune régression introduite par U n’est mesurée sur ce contrôle ; la lacune du gate est antérieure. Un plafond ne prouve pas l’impossibilité du niveau.

La reconstruction F2 de U confirme19/19 retours publics, une mémoire de polarité encore vide et aucune offre après Undo19. Le service à éprouver doit déplacer l’occupant du passage vers un sol reconnu tout en gardant le détenteur ; il ne peut pas supposer une destination ou une loi depuis la carte de l’évaluateur.

Le diagnostic physique du trois-circuits distingue également deux manques. Le préfixe strict SS10/N7 ne franchit pas sa première signature : pierre déplacée avec les deux acteurs revenus à leurs départs. Cela ne signifie pas absence de préparation : le pont est activé à13, l’arrivée à34, puis le chargement à77. L’arrivée est abandonnée à62 sans relève, la deuxième pierre reste immobile. Le prochain travail fonctionnel porte sur cette relève et son effet matériel, sans imposer un retour d’auteur uniquement pour augmenter le compteur de signatures.

[Journal du contrôle](continuity-gate.log) — [état du processus terminé](continuity-process.json) — [diagnostic du parcours](union-three-circuit-prefix-diagnostic.json). La phase04 travaille dans des copies isolées ; aucune proposition de composant ne reçoit de crédit d’arène.

[Comparaison SS06 attestée](ss06-attested-comparison.json) — [preuves du premier gate](SIC-reprise-continuity-failure-public.tar.xz). Les niveaux SS06 3–8 restent non exécutés dans ce comparatif.

Un premier prototype de charge, `91a993c0…`, est sauvegardé séparément. Ses dix contrats de primitive passent et il reproduit le préfixe U sur 95/95 commandes. Dans un essai de composant depuis le départ, il crée des déplacements matériels aux opérations 74 et 91 mais ne gagne pas en 96 opérations. Il ne remplace pas le candidat U mesuré et ne reçoit aucun crédit autonome natif. [Bundle de ce prototype](sic-load-prototype-91a993c0.bundle).

## Jalon antérieur : correction JSON isolée

Le moteur `bac9ee9a68ba0f753b0948b81c59af0e5c065a1f` a été comparé à `e6308bba902a7e92f17cad33d83f6de86627a3df` sur les dix victoires interrompues par la sérialisation et les deux gains F4. Le manifeste porte l’empreinte `4d4bc64bbd424af7ff83c48fe945d359c7b818e532688204d51e77bb608de38a`.

**Résultat : 12/12 victoires, 12/12 reçus qualifiés, zéro incident.** Les dix incidents antérieurs ont été reproduits puis leurs dix victoires rétablies. Les deux gains F4 restent WIN18 et WIN69. Le budget est identique dans les deux bras. Ce lot mesure la correction de persistance ; il n’additionne pas les preuves de SHA différents. Le panneau local de ce sous-ensemble contient trois paires et zéro chaîne complète.

[Résumé des 24 épisodes](phase03-json-summary.json) — [archive de reprise de ce jalon](SIC-reprise-jalon-03-json-public.tar.xz) — [empreintes et objet Git exact](delivery-phase03-json.json). Le SHA e6308bba du bundle précédent est le prérequis du nouveau bundle.

La mesure isolée Undo est terminée. L’union figée est mesurée ; le contrôle de continuité protégé a échoué sur SS06 niveau2 et la référence exacte reproduit le même échec, sans divergence.

## Résultat vérifié du corpus figé

Le manifeste `phase02/integration/local-evidence/phase02-manifest.json` porte l'empreinte `b772dfa94826c59bca5cfb6da25e3966728cd558d4e660408c8cca91e0785da6`. Il sélectionne 41 cartes physiques distinctes : 4 F4, 20 F2, 10 F3 et 7 témoins historiques. Ses 17 identifiants de conception et 13 familles déclarées sont des unités de classement, pas autant de compositions nouvellement attestées.

| Mesure | Référence 657157bb | Candidat e6308bba |
|---|---:|---:|
| Épisodes exécutés | 41 | 41 |
| Épisodes qualifiés | 41 | 23 |
| Incidents de sérialisation | 0 | 18 |
| Victoires autonomes | 18 | 10 |
| Paires strictes rejouées localement sur ce SHA | 11 | 14 |
| Chaînes complètes de signatures autonomes | 0 | 0 |
| Preuves indépendantes de transfert d'un parcours entier | 0 | 0 |

Les 10 clés de l'ancien panneau `0210bdb34ff6f7273a72f8c110a31f47752c2bea` ont désormais leurs propres reçus sur **657157bb**. Elles ont également été retrouvées dans les trajectoires gagnantes du candidat. L'ancien panneau reste archivé avec sa provenance d'origine.

Le crédit historique de coordination reste **22 paires sur 831**. À ce jalon antérieur, quatre clés nouvelles étaient observées localement et attendaient le reçu indépendant exigé par le protocole : `SS10/1/6`, `SS10/1/7`, `SS10/5/2`, `SS23/4/2`. Cette dernière apparaît déjà sur la référence publiée ; les trois premières apparaissent grâce aux nouvelles victoires F4 du candidat. La déduplication inclut toujours l'empreinte du registre statique, le jeu, le niveau et le numéro de paire.

### F4 : deux gains, parcours à trois circuits encore ouvert

Le contournement physique initial en 16 opérations a été reproduit, puis éliminé. Un second contournement en 30 opérations a été éliminé aussi. L'arène corrigée conserve un témoin gagnant d'auteur ; ses ablations de préparation, franchissement et transmission ont été épuisées sans victoire.

Sur le candidat commun, le contrôle compatible passe de non-gagné à **WIN18 / 4,30 s** ; l'arène ressource passe de non-gagnée à **WIN69 / 14,67 s**. Les deux références atteignent 96 opérations. La première décision de maintien changée intervient à l'opération 10 sur compatible et à l'opération 15 sur ressource. Le moteur recalcule désormais la pression pendant la recherche d'arrangement et vérifie l'effet distant de chaque déplacement.

La nouvelle carte à trois circuits possède un témoin d'auteur WIN45 correspondant à toute la signature statique SS10 N7, aux indices `[0,2,6,28,30,45]`. Les trois activations sont nécessaires : les ablations indépendantes épuisent 50, 1 340 et 15 504 états. Cependant, un autre témoin WIN49 active temporairement l'arrivée avant le chargement : un ordre universel des premières activations est donc réfuté. Les deux traces sont jouées sur **une seule carte**, sans victoire autonome supplémentaire.

Le rejeu autonome de cette carte reste non gagnant à 96 opérations sur les deux moteurs. L'audit de 91 commandes du candidat reproduit chaque empreinte publique : après les sélections 82, 84 et 90, l'action causale suivante est refusée par le garde de maintien. La continuation seule ne suffit pas ; la prochaine correction doit éviter les sélections dont la suite est déjà inadmissible, sans contourner ce garde.

### F2 : les vingt cas ont maintenant été exécutés

La remise interrompue a été récupérée, ses cinq épisodes terminés analysés, et le cas interrompu repris depuis un départ reproductible. La campagne complète a ensuite exécuté les vingt cartes sur chaque version, y compris les quatorze auparavant non lancées.

La référence gagne quatre cartes : F2-04-B et F2-05-B dans les deux transformations. Le candidat e6308bba n'en gagne aucune et subit douze incidents JSON sur cette famille. Ces quatre victoires deviennent des contrôles obligatoires pour la suite.

Sur F2-02-B, le garde local évite le départ dangereux à l'opération 10, mais une autre famille autorise le geste fatal 20. Le retour est GAME_OVER, puis Reset21 ; aucun Undo n'est choisi. Les dix-neuf gestes rejoués après le reset reproduisent exactement le préfixe antérieur. Le contrat de maintien entre familles et la récupération effective restent à éprouver.

### F3 : physique qualifiée, mémoire distincte des victoires

Les deux générateurs ont été récupérés ; les deux cartes invalides par effectif ont été réparées avant sélection. Trente cartes physiques dans trois présentations ont été qualifiées par 108 trajectoires d'auteur. Dix cartes de base ont été retenues pour le comparatif autonome.

Le correctif `cursor-role-memory.ts` a été reproduit sur les neuf mêmes contrats : 5 réussites / 4 échecs avant, 9 / 0 après. Il conserve des effets distincts selon le substrat et réfute seulement le contexte contredit. Ces tests de composant ne créditent aucune victoire d'arène.

Les réceptions aux pixels identiques, destinations également commandes et réfutations préservant les autres acquis ont maintenant des reçus autonomes. Les incidents e630 ont ensuite été corrigés et les contrôles gagnants ont été conservés dans le rejeu complet U.

## Régression de sérialisation corrigée et contrôles restants

Le candidat échoue sur une valeur `undefined` persistée dans une attente de porte occultée : le sérialiseur natif exige des valeurs JSON explicites. **Dix cartes gagnées par la référence** rencontrent cet incident, dont le témoin obligatoire `cargo-on-exit`. L'absence de pertes dans le seul sous-ensemble des comparaisons qualifiées ne constitue donc pas une absence de régression.

Le correctif isolé `714ea005a47231a4262260adb3c734dc4cf2eeb2` normalise cet inconnu en `null`, sans le transformer en confirmation. Douze contrats passent avec le véritable sérialiseur. La reconstruction du préfixe cargo retrouve l'erreur ancienne après huit commandes puis obtient WIN9 dans le composant corrigé. **Le rejeu natif à budget égal a rétabli les dix victoires affectées et conservé les deux gains F4, comme détaillé dans la dernière mesure.**

Le correctif de récupération `4c74f2e2ca104f0daf261c52f9a452266af609d8` ouvre Undo après un GAME_OVER public réversible, vérifie le retour à l'état précédent et conserve la preuve du geste fatal. Six contrats passent, contre deux auparavant. Aucun effet sur une victoire d'arène n'est encore crédité.

Les prérequis autorisés du gate `test:sic-continuity` ont été récupérés et vérifiés : noyaux et niveaux SS01–SS08, anciens assets Python et runtime épinglé. Le gate complet sera exécuté sur le prochain candidat figé, avec la garde empêchant l'accès aux niveaux SS10–SS25.

## Fichiers de reprise

- [Registre unique — miroir du point de reprise](registre.json).
- [Checkpoint courant](CHECKPOINT.json).
- [Résumé vérifié des 82 épisodes](phase02-summary.json).
- [Projection dédupliquée par SHA](phase02-registry-projection.json).
- [Archive publique du jalon 02](SIC-reprise-jalon-02-public.tar.xz) et [inventaire des empreintes](delivery-phase02.json).
- [Objets Git exacts du moteur testé et du laboratoire F4](sic-tested-engine-e6308bba.bundle). Ce bundle a pour prérequis le commit publié `92a2d4d5da77080148a98574a4f33dca875b32a0` et restaure les SHA locaux sans les remplacer par des commits reconstruits.

L'archive contient les reçus complets, les manifestes figés, les scripts publics, les résultats de composants, les points de reprise et les correctifs publics. La réserve privée en est exclue. Les anciens reçus y conservent leurs identités et leurs budgets.

## Reprendre après crash ou arrêt

1. Lire ce document, puis `CHECKPOINT.json` et `registre.json`. Ne pas exécuter l'ancien `update-registry.py`, qui décrit le jalon 01.
2. Récupérer cette branche avec un checkout sparse. Conserver la liste d'accès public fournie dans l'archive. Ne pas matérialiser les fichiers de niveaux SS10–SS25 ; les cinq fichiers `core.ts` autorisés sont suffisants pour les arènes publiques.
3. Extraire l'archive dans un répertoire de travail. Importer le bundle Git après avoir récupéré son prérequis publié : il contient le moteur exact e6308bba et le harnais. Les dépendances suivent `package-lock.json`.
4. La campagne phase02 est **terminée** : ses processus indiquent `completed` ou `receipt_saved`. Vérifier les reçus existants avant toute relance. Un journal interrompu ne vaut pas reçu de victoire ; aucun reçu terminé ne doit être écrasé.
5. La campagne SS06 f07 est terminée : conserver ses six épisodes, dont cinq gagnés, et diagnostiquer N6. Les trois épisodes37795 sont terminés : conserver WIN94 et la perte du témoin ressource ; corriger cette régression avant promotion. Les cinq épisodes condition9047 sont terminés, comme les campagnes ci-dessous ; vérifier les processus et les reçus, puis travailler les composants phase04 avant de figer une nouvelle union. La correction JSON est déjà mesurée sur `bac9ee9a…` : conserver ses 24 reçus. La mesure isolée Undo est terminée ; la campagne union0698339c est terminée et vérifiée. Contrôler le processus de continuité avant toute relance. Tout nouveau contrôle gagnant est à préserver.
6. Recalculer les panneaux à partir des reçus du SHA effectivement exécuté. Un témoin d'auteur, une victoire autonome, une paire locale, une chaîne complète et un transfert indépendant restent cinq mesures séparées.
7. Mettre à jour ce document, le registre et l'archive après chaque jalon, committer et pousser sur cette branche de sauvegarde.

Première commande de vérification des preuves phase02, depuis le checkout correspondant :

```sh
node scripts/sic-public-replay/cli.mjs summarize \
  local-evidence/phase02-manifest.json \
  local-evidence/phase02-receipts \
  local-evidence/phase02-summary-verified-again.json
```

Elle reconstruit les transitions et vérifie les reçus ; elle ne relance pas SIC. Le manifeste et les reçus originaux doivent rester intacts.
