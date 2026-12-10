# Lot 2 — LOGI : revue complète b209, complément de continuité à rejouer

## Reprise

- Branche : `codex/sic-clarity-lot-2` ; source relue **`b2094b937aa7d163b4b596fdf704271511840e4f`**.
- Run **48477801292**, job **148917567623**, artefact **16369423354**, SHA256 du téléchargement `a292aae87e86704cdc8255d491e22c56a3752cb9b407c46fc4428a6c907d27bf`.
- **Résultat vérifié : six niveaux, 30 actions depuis L1, frontières 2/2/3/9/5/9, mêmes commandes que F.** Trace de comparaison b209/F : `b3c796ba0d1d3c7a9659ee41229cdc7ec884885648bbc94d30b63c228f4cda3d`. Le champ historique `eventTrace` F (`8835b83f6a931fe7a5dd01da5d2190cd8e244871cc1a9d23e347bf5411bea9c8`) appartient à un autre encodage et reste distinct.
- **Lecture chronologique A1–30 : 90 champs comparés à leur hérité ; les 30 images de décision et les 30 preuves de retour ont été inspectées.** Aucun saut ni simple extrapolation depuis les échantillons.
- Zéro Why manquant, choix invalide, preuve future, étrangère ou introuvable. Trente choix restent non admis ; aucune admission automatique n'est ajoutée.
- **Note provisoire : 3,6/5 sur les 30 actions b209.** Le complément de continuité ci-dessous est testé localement, encore à rejouer, et n'est pas crédité dans cette note.
- **Prochaine action exacte :** intégrer les trois blobs ci-dessous, figer le SHA, rejouer `node scripts/check-sic-choice-rationale.mjs LOGI 6 <artefact>/native.jsonl 1 sic`, comparer 30 commandes et six frontières à b209/F, puis relire les 23 Why de cascade modifiés (A8–30), surtout A20→21, A27→28 et A29→30. Réutiliser les Check/Observed seulement si leurs textes et preuves sont inchangés.

Le [JSON des 30 actions](logi-field-review-b2094b93.json) conserve chaque texte, verdict indépendant, fait, référence et position de reçu. SHA256 du JSON : `51f0064c457c87f33650d5698aaba5d20296c7f30cfdfcbd15e598b8fe577137`. Membre natif `LOGI/native.jsonl.audit.jsonl.gz`, SHA256 `94674c88fc3c421f015bf7942ec0cf7b199c81d658be4d0cff2a19ec1c79ad81` ; décompressé `aa67531c43022d26672e7e4ca7bea60f1b478b5c102af29760ceaba60567358d`. Les cinq planches d'inspection et leurs empreintes sont énumérées dans ce JSON ; les journaux restent dans les artefacts.

## Verdicts séparés

| Champ | Propositions favorables | Hérité conservé | Motif |
| --- | ---: | ---: | --- |
| Why | 7 | 23 | A1–7 rendent explicites essai géométrique ou motif périodique. A8–30 gagnent contrôle, plan et coût, mais « compatible hypotheses » perd le lien explicite aux observations qui figurait dans l'hérité. Trois changements de plan restent particulièrement difficiles à suivre. |
| Check | 30 | 0 | Contrôle/couleurs, autres contrôles préservés, signaux et indicateurs sont distingués ; la première étape d'une préparation ne promet pas une activation immédiate. |
| Observed | 0 | 30 | Les chiffres de pixels, le soutien générique ou la seule complétion perdent les changements physiques utiles pourtant visibles dans les preuves natives. |

Les verdicts favorables sont des propositions de texte, `text_pass_pending_visual_and_common_admission`. Ils ne changent ni le registre ni les couleurs du viewer. Les alternatives Observed sont examinées **séparément** : Playground en choisit une, il ne les concatène pas.

## Parcours relu et moments décisifs

**L1 A1–2 : une géométrie motive un essai.** À A1, l'indicateur gris en haut à droite est la valeur la moins fréquente (1 sur 3). Le contrôle à (50,51) est à cinq pixels horizontaux de lui ; les deux alternatives neuves sont à 27 et 49 pixels. Le Why ne prétend pas qu'un fil ou une influence est prouvé par cette proximité. A1 fait passer ce contrôle du gris au vert et change deux indicateurs ; A2 conserve cette observation de couplage dans Why avant son nouvel essai. La victoire A2 montre les trois indicateurs de même valeur.

**L2–L3 A3–7 : reprendre un motif observé.** Le succès précédent soutient un contrôle actif toutes les deux positions à partir du bord droit. Le texte nomme le premier contrôle du motif, la discordance actuelle et le parcours depuis ce même bord. A3 et A5 demandent un état actif sans inventer sa couleur dans un nouveau niveau ; A4/A6/A7 peuvent nommer le vert déjà mesuré dans le niveau. Les retours intermédiaires changent le contrôle mais zéro des deux indicateurs distants, détail que les comptes de pixels perdent.

**L4 A8–16 : choisir un réglage et préparer ses contrôles.** Le premier modèle compare 63 réglages. A8 est réellement classé au score exact `0.27588049686698113` ; son concurrent a une projection plus élevée avant le coût, mais le coût de préparation ramène son score à `0.27411643981150136`. Le classement ne compare donc pas seulement les valeurs affichées arrondies. A14 expose pour la première fois une préparation de trois clics, A15 en garde deux, A16 atteint le but. Les Check intermédiaires ne confondent jamais le prochain contrôle avec l'activation finale.

**L5 A17–21 : trois voyants terminaux, puis un plan révisé.** Les trois emplacements terminaux sont nommés. A20 choisit le réglage 19 en quatre clics et n'en exécute que le premier, vers 29. Le retour change deux états intermédiaires et les voyants gauche/droit. A21 recalcule avec cinq hypothèses au lieu de dix, choisit le réglage 21 en un clic et termine. Le texte b209 ne relie pas explicitement ce changement de but au nouveau retour ; l'utilisateur doit reconstituer ce raccord.

**L6 A22–30 : nouvelle préparation puis essai non concluant.** À A27, le modèle vise 11 en deux clics et préfère une nouvelle configuration intermédiaire à une connue. Après ce retour, A28 vise 27 en deux clics avec quatre hypothèses au lieu de huit. A29 atteint 27 mais le voyant final à (11,6) reste gris ; A30 essaie 26, avec deux hypothèses et une projection interne à 50/100. C'est une révision après un essai non concluant, et non une certitude de réussite inférée des deux derniers chiffres.

## Exemple A14 : les contrôles et le calendrier de la préparation

**Why hérité :**

> SIC compared 57 untested settings. This setting ranked first among those SIC could start with an available click. The rules that fit earlier observations gave it an estimated activation score of 74 out of 100 for the final indicator, before subtracting the cost of extra clicks. This click visits a new intermediate setting on the 3-click route to it.

**Why composé b209 :**

> SIC compared 57 untested settings. 3 compatible hypotheses project the activation of the final indicator at pixel (11, 6) for the planned setting with an internal score of 74 of 100 points. The cost of 2 additional clicks reduces this internal score by 24 points. The comparison ranks the planned setting first with the higher score of the comparison. The plan returns the control at pixel (6, 51), the control at pixel (32, 51), and the control at pixel (50, 51) to gray. The planned setting requires 3 clicks. The rightward order of the controls ranks the control at pixel (6, 51) first among 3 available clicks. This click can reach a new setting to prepare the planned setting. The activation of the final indicator at pixel (11, 6) remains unconfirmed for the planned setting.

Les faits sont le réglage actuel 63, le but 22, le prochain réglage 62, les contrôles 0/3/5 à désactiver, trois clics requis et le premier contrôle disponible à gauche. La projection exacte vaut `0.7383527454242927`; deux clics supplémentaires coûtent `0.24`, donc le score de comparaison vaut `0.49835274542429275`. Le concurrent 54 requiert deux clics et vaut `0.16196676425366996` après coût. Les points sont une échelle interne de classement, pas des points gagnés ni une probabilité garantie.

Le Why composé ajoute les contrôles à (6,51), (32,51), (50,51), le coût de 24 points et le départage du prochain clic. Il reste toutefois orange dans cette revue stricte, car « compatible » ne précise plus le lien aux observations antérieures présent dans l'hérité ; le complément ajoute ce lien à partir des échantillons effectivement consommés.

**Check composé :**

> Check whether the control at pixel (6, 51) changes from green to gray. The other controls should keep the current colors. Compare the intermediate signals with their earlier values. Compare the final indicator at pixel (11, 6) with its earlier color.

Le contrôle gauche passe du vert au gris ; les autres gardent leur couleur. Les entrées des signaux à la ligne 33 changent, tandis que le voyant final reste gris. La preuve native contient ensemble les contrôles, les signaux intermédiaires et le voyant final ; sa portée est suffisante pour cette comparaison.

**Observed hérité :**

> Signal inputs changed color at row 33, column 8 and row 33, column 23 and 1 more. The final indicator at row 5, column 9 kept its color.

**Alternatives Observed composées :** « 157 pixels changed. » ou « The return supported the prediction after Click. » Chacune perd les endroits où le signal a changé et le voyant final resté identique. Elles restent refusées séparément.

A14 : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:14:frame:835daf53a5ab1212` ; ligne `14`, offset `2619067`, 239506 octets ; SHA256 `255a225f44b0bb7cedcea9e48f18cbf06257633632022ae072976049ca53edb4` ; faits `6bea2ba114cff4a4470c4851b7cb2f446e65374341788d2ab0080f743eabd48c`.

## Complément propre : ce qui relie le retour au nouveau choix

Le producteur possède déjà la liste `samples` passée à `chooseCascade`. Il peut donc dire combien d'observations enregistrées les hypothèses satisfont, sans ajouter une preuve future. La première nouvelle phrase sera, par exemple :

> 3 hypotheses fit all 7 recorded observations.

Pour relier deux décisions, `display-coupling.ts` conserve uniquement un témoin du **choix réellement pris** : but, prochain réglage, longueur du plan, nombre d'hypothèses, nombre d'échantillons, référence de décision et référence du retour. Ce témoin reste dans l'état de la famille ; il ne modifie ni sélection, coût, règles ajustées, commandes, limites ou analyse du résultat commun.

La narration de continuité n'est produite que si le témoin rejoint l'observation courante et les preuves présentes. Quand un but préparé change après une nouvelle mesure qui réduit effectivement les hypothèses, elle peut dire pour A21 :

> This observation reduced the count of the compatible hypotheses from 10 hypotheses to 5 hypotheses. This comparison selects a different setting.

Le nouveau classement, les contrôles et la distance du nouveau but suivent immédiatement. La réduction est liée à un échantillon effectivement ajouté ; elle n'est pas déduite d'un simple changement de couleur.

Quand le réglage préparé est atteint mais le voyant concerné demeure gris, la narration peut conserver pour A30 :

> The earlier click reached the planned setting. The final indicator at pixel (11, 6) remained gray.

Elle poursuit par le passage de quatre à deux hypothèses, les observations auxquelles elles correspondent et le nouveau choix à 50/100. Le candidat n'annonce toujours aucune victoire ; le Check reste distinct.

A21 : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:21:frame:8be2fa44da256f06` ; ligne `21`, offset `4562218`, 364920 octets ; SHA256 `65f7632e27d4c7b3698949d762dbaa285727fd9c47017a7c80f640e474e37cea` ; faits `40e339e8787b020c559bdf4c931f134d53ab720f7a50b5a14d6dad7f5a16e829`.

A28 : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:28:frame:38d27b4ae94f1550` ; ligne `28`, offset `6725665`, 301433 octets ; SHA256 `de511d90dd04b181e536f4962288828d11bed8e945db46442cd7be718e3c52a9` ; faits `3c4a107f636343ba4deff6d6bf1edaeeb1d9d3b1f0cbca85bc31cbd299040b46`.

A30 : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:30:frame:ffb61267d8faf8f0` ; ligne `30`, offset `7325499`, 371855 octets ; SHA256 `ebefab0a02fd46a18bb9366d7933c1879ff35e8d515e91e44f0f925bc5397cf5` ; faits `f9486411915f7ccb9efa594cd72c355d0d59749417663ce3815da613aca6007c`.

### Tests et blobs

Neuf tests locaux passent. Les sept précédents couvrent la préparation A14, le clic direct, le classement exact proche, la nouveauté d'une étape intermédiaire, la valeur rare, le motif depuis le bord et l'immuabilité. Deux ajouts couvrent un changement de but après une nouvelle observation et un réglage atteint sans activation. Les contre-exemples détachent la référence de retour ou rendent le voyant actif : aucune fausse continuité, réduction ou absence d'activation n'est alors racontée.

| Chemin | Blob GitHub |
| --- | --- |
| `src/sic/choice-display-coupling-rationale.ts` | `9da82fe1d47564d7934c60601872a608e066872c` |
| `src/sic/display-coupling.ts` | `1effbe288ac9046b78827d649e943de405c044df` |
| `tests/sic-display-coupling-clarity.test.ts` | `5daae5c95b1aedf585be626ac4d15de3ad9cedca` |

Le rejeu natif de ce complément reste requis. Cette revue et sa note ne le présentent pas comme validé.

## Note provisoire sur b209 uniquement

| Axe | Note | Justification |
| --- | ---: | --- |
| Clarté | 3,5 | Le prochain contrôle, sa couleur, la destination et le nombre de clics sont concrets ; « compatible » et les replans gardent un lien implicite. |
| Fidélité | 3 | Le classement, les coûts et les états sont exacts ; 23 Why perdent la qualification par les observations et 30 Observed perdent les faits physiques. |
| Continuité | 2,5 | Préparation et activation immédiate sont distinguées ; changements de but A21/A28 et échec préparé A29→30 restent à raccorder. |
| Preuves | 4 | Trente cadrages de décision et trente retours natifs relus, signaux et voyants visibles ; scores exacts et références vérifiables. |
| Couverture décisive | 5 | 20/20 moments ont un triplet dynamique : 17 du sélecteur et A18/A19/A29 nommés pour leurs retours contrastés ; 0 admission sémantique. |
| **Moyenne** | **3,6/5** | Périmètre A1–30 b209, aucun crédit anticipé au complément. |

La note F 2/5 portait sur A1/A14/A30. Elle reste historique, sans prétendre couvrir les actions F jamais relues dans cette note.

## Transmission à l'intégration commune

**Observed :** A14 doit garder les entrées modifiées et le voyant final inchangé ; A21 le réglage choisi et les trois voyants actifs ; A30 le réglage et le voyant final actif. Le contre-exemple A29 atteint le réglage choisi tout en laissant le voyant final inactif : le résultat « supported » ne doit pas être interprété comme une activation réussie. Conserver chaque détail du texte hérité tant que le candidat ne le restitue pas.

**Grammaire du score maximal :** « internal score of all 100 points » à A15/A16/A21 est compréhensible mais moins direct que 100 sur 100. Cas et test sont consignés pour le travail commun ; ils doivent préserver la différence entre score interne, points du jeu et réussite. Aucune grammaire ni garde commune n'est modifiée ici.

## Actions exactes dans Playground

Sélectionner **LOGI**, lancer **SIC depuis L1**, ouvrir **Resolution Summary**, puis :

| Niveau | Geste du niveau | Action globale | Question à vérifier |
| --- | ---: | ---: | --- |
| L1 | 1, 2 | A1, A2 | Valeur rare et distance comme raison d'essai ; couplage observé ensuite. |
| L2 | 1, 2 | A3, A4 | Motif toutes les deux positions depuis le bord droit ; couleur active non inventée puis mesurée. |
| L4 | 1, 7, 8, 9 | A8, A14, A15, A16 | Score après coût, contrôle maintenant, but en trois/deux/un clics. |
| L5 | 4, 5 | A20, A21 | Pourquoi abandonner le but 19 en quatre clics pour le but 21 en un clic après le retour. |
| L6 | 6, 7, 8, 9 | A27, A28, A29, A30 | Nouvelle cible après le retour ; réglage atteint sans activation ; nouvel essai motivé. |

Après le complément, commencer par **L5 gestes4–5 (A20–21)** et **L6 gestes6–9 (A27–30)**, puis relire les autres Why modifiés dans l'ordre. Les trente Observed restent hérités jusqu'à l'intégration commune.

---

## Archive : préparation avant le premier rejeu b209

Les mentions ci-dessous de rejeu futur et sept tests appartiennent au checkpoint initial. La reprise ci-dessus décrit l'état présent.

# LOGI — lot 2 : motif de commande et objectif du circuit

## Statut et source

Cette préparation porte sur les producteurs propres `sic_display_coupling`, à partir du source exact `966661d1a2537918c5bb9be20f980efafdabd2ef` (PR #318), fichier `src/sic/display-coupling.ts`, blob `ada599b84a58b25ca1bc30c9a0fa7a435f7a971f`. Elle ajoute `src/sic/choice-display-coupling-rationale.ts` et son test ciblé. Le SHA intégrant ces blobs et le résultat du rejeu seront inscrits dans REPRISE par le coordinateur.

**Résultat vérifié localement : 7 tests ciblés passent ; le module de famille s’importe avec Node 24.22.3. Rejeu natif depuis le niveau 1 et typecheck CI encore requis.** Aucune admission blanche ni nouvelle note n’est déduite de tests synthétiques. Les décisions, leur ordre, les budgets, les gardes d’exécution et la stratégie ne changent pas. Les producteurs communs, la grammaire, le rendu, les alternatives de résultat et le registre d’admission restent à rapprocher lors de l’intégration commune.

## Reçus et notes F relus avant modification

Source F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`. Le reçu `candidate-f-native-receipts/LOGI.json` indique 30 actions et 6 niveaux, répartis en 2 / 2 / 3 / 9 / 5 / 9 actions. Tous les gestes relèvent de `sic_display_coupling` : une exploration géométrique, une comparaison après couplage, cinq reprises de motif mesuré, puis 23 choix du circuit. Trace F : `8835b83f6a931fe7a5dd01da5d2190cd8e244871cc1a9d23e347bf5411bea9c8`.

La note historique reste **2,0/5 sur trois actions F seulement** : clarté 2,5 ; fidélité 3 ; continuité 1,5 ; preuves 3 ; couverture décisive 0 (0/14). Empreinte de cet échantillon : `4c97060b112ddde0a422d4d3d3a0ba938834cf5314f6b7c9cefe87c74c5a6fbe`. Les textes effectivement relus sont A1, A14 et A30, avec contrôle de faits des entrées A8 et A22. Les 30 anciens Check composés sont absents. Le prochain relevé des 30 actions devra être chronologique ; le reçu complet n’est pas assimilé à une revue éditoriale complète.

## Premier lien à reconstruire

À A1 le composé appelle « unmatched » un indicateur dont SIC a seulement mesuré une couleur peu fréquente. L’alignement horizontal est une raison d’essayer le contrôle, pas une preuve de sa connexion. Le producteur conserve maintenant les deux rangées, les couleurs, les fréquences réellement comptées, le contrôle retenu, l’indicateur le plus proche parmi les couleurs de fréquence minimale et la distance entre centres. L’éventuel départage suit l’ordre réel des contrôles. Un résultat antérieur couplé est cité seulement lorsque l’état le conserve.

À A14 la cible et l’étape immédiate portaient toutes deux le nom de « selected setting ». SIC part de la configuration 63, vise 22, puis choisit le premier clic donnant 62. Trois interrupteurs diffèrent entre 63 et 22 ; le clic courant ne peut régler que l’un d’eux. La cible a une estimation d’activation de 0,7383527454242927 ; le coût de deux clics supplémentaires vaut 0,24 ; le score utilisé pour classer cette cible est donc 0,49835274542429275. L’alternative enregistrée vaut 0,16196676425366996 après coût. Le choix immédiat est départagé entre les contrôles 0, 3 et 5, par leur ordre observé. Ces données viennent du résultat de `chooseCascade`, avant la commande.

Le producteur conserve les nombres exacts dans les faits et précise que l’affichage arrondi utilise une échelle **interne de 100 points**. Il ne traduit pas le modèle en probabilité de victoire. Le classement utilise les scores non arrondis. Le modèle estime des marges pondérées à partir des entrées et sorties compatibles ; l’activation du terminal dans une configuration inédite demeure non confirmée.

## Avant / après et preuves

Les extraits « après » ci-dessous proviennent des tests du nouveau producteur sur les mêmes arguments numériques que F. Les coordonnées et encres supplémentaires des fixtures sont explicitement synthétiques ; elles ne valent pas lecture visuelle de la capture F. Le rejeu natif doit fournir ces nouveaux témoins avant toute admission.

### A1, L1, clic natif (49,50)

Hérité : « Among the controls that project a new setting, this one is closest to an indicator with a less common value, at 5 pixels horizontally. A click can test whether that alignment corresponds to an interaction. »

Composé F : « The search ranks the new setting before the repeated setting and the selected control minimizes the distance of the unmatched indicator among 3 new settings over 5 pixels. »

Après : le clic concret projette une configuration nouvelle ; la couleur de fréquence minimale et son indicateur sont désignés ; « This horizontal distance is 5 pixels. This click tests a possible interaction… ». Le Check compare la couleur du contrôle au retour et les valeurs de la rangée séparée. Il ne promet pas son alignement ni une victoire.

Preuve de sélection F : `spacing=null`, `repeated=false`, `distance=5`, options ordonnées `(2,false,5)`, `(1,false,27)`, `(0,false,49)`, `coupled=false`. Ref `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:93695febfcefd196`. SHA du certificat F `bb7290e68f8f97e4d7c736c53166ac010fa36efb0e722638dd6de2804a4eeda0`.

### A14, L4, clic natif (5,50)

Hérité : « This click visits a new intermediate setting on the 3-click route to it. »

Composé F : « The selected setting requires 3 clicks so the selected click can reach the intermediate setting. The selected click ranks first with the order of the control. »

Après : « The cost of 2 additional clicks reduces this internal score by 24 points. » La phrase suivante attribue sans ambiguïté le meilleur score à la configuration prévue. Les contrôles que le plan doit activer ou ramener à la couleur initiale sont nommés. « The planned setting requires 3 clicks. … This click can reach a new setting to prepare the planned setting. » Le Check nomme le contrôle de ce clic, demande de conserver les autres couleurs et de comparer les signaux intermédiaires puis l’indicateur final à leurs valeurs antérieures. Il ne demande pas encore l’activation du terminal comme résultat de l’étape intermédiaire.

Preuve : `distance=3`, `goalSetting=22`, `setting=62`, `index=0`, `nextClicks=[{index:0,setting:62,seen:false},{index:3,setting:55,seen:false},{index:5,setting:31,seen:false}]`, `hypotheses=3`, `settingsCompared=57` et scores ci-dessus. Ref `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:14:frame:835daf53a5ab1212`. SHA du certificat F `c47df3baea2f08aa60822b3eaff0da5c84a80392a650f3fa556774b49892f1c2`.

### A30, L6, clic natif (5,50)

Hérité : « This click reaches that setting. » Le Check hérité demande de comparer les signaux et terminaux. Le résultat hérité montre la configuration choisie et l’indicateur final actif avant la progression officielle.

Après : le cas à un clic dit « This click can reach the planned setting. » Le Check demande alors si cette configuration active le terminal. L’estimation 0,5, les deux hypothèses et les 55 configurations comparées restent des faits de décision, sans transformer l’activation en résultat acquis. Ref F `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:30:frame:ffb61267d8faf8f0` ; SHA du certificat F `56cf249fa972bc5c2632c1430d9fb88229bda84fbe593af39e6e5eeee315f64c`.

## Why / Check / Observed, indépendamment

**Why : proposition à relire au prochain reçu.** Les contrôles de l’objectif, le contrôle immédiat, le nombre de clics, les chiffres réellement utilisés, les alternatives et le motif temporel deviennent explicites. Le candidat conserve l’anglais hérité si sa formulation ou son échelle interne demeure moins claire. Les nouvelles phrases de motif périodique nomment le début de la séquence, la période, le bord de départ et le premier écart disponible ; elles ne confondent pas ce choix avec le contrôle géométriquement le plus proche.

**Check : nouveau candidat à vérifier sur chaque action.** Les expériences géométriques confrontent contrôle et rangée distante. Les circuits confrontent le contrôle choisi, les autres couleurs conservées, les signaux intermédiaires et les lampes finales. Le cas à plusieurs clics n’affirme aucune activation immédiate. Les sources des couleurs actives proviennent exclusivement des échantillons antérieurs ; une couleur encore inconnue n’est pas inventée.

**Observed : orange à conserver.** Les alternatives communes « 210 pixels changed », « 157 pixels changed », « The return supported the prediction after Click » et la complétion seule perdent encore des faits utiles : A1 gris→vert et deux indicateurs changés ; A14 entrées modifiées et terminal inchangé ; A30 configuration et terminal dans la preuve de victoire. Les alternatives sont exclusives dans Playground, pas cumulées. Ce correctif ne modifie pas leur producteur commun.

## Preuves visuelles et tests communs proposés

Le cadre natif du circuit inclut désormais tous les contrôles, les portes et leurs entrées/sorties, ainsi que les lampes finales. Le retour non terminal conserve une animation cadrée sur ces régions, ou un couple avant/après stabilisé lorsqu’aucune image intermédiaire ne convient. Le témoin de victoire déjà existant reste inchangé. Une commande réussie seule n’autorise pas à écrire que le terminal s’est allumé.

Intégration commune proposée : (1) une quantité scalaire ou un score normalisé dont le texte expose clairement l’unité et l’arrondi, avec test d’écarts inférieurs à un point ; (2) un résultat physique distinguant couleurs locales, signaux intermédiaires, terminal inchangé et témoin de victoire ; (3) test d’admission séparée Why/Check/Observed sur A14 et A30, vérifiant qu’un bon Check ne blanchit pas un Observed générique. Aucun fichier commun n’a été modifié.

Tests ciblés : A14 cible/étape ; sonde à un clic ; classement exact malgré arrondi identique ; priorité au nouvel intermédiaire ; couleur rare et distance entre centres ; motif périodique prioritaire sur la proximité ; immutabilité des échantillons et de l’objectif. Les journaux restent dans les artefacts.

## Prochaine action exacte

Rejouer **LOGI depuis L1 jusqu’à six niveaux** sur le SHA intégrant ces blobs, avec les trois autres jeux de sa petite série. Vérifier les 30 commandes et la trace F, puis relire A1→A30 dans l’ordre : comparer chaque Why/Check/Observed à son héritage, examiner les images des entrées de niveaux et des gestes A14–16, A20–21, A27–30, calculer les moments décisifs sur ce reçu exact et seulement ensuite attribuer une note locale. Ouvrir d’abord Playground **LOGI L1 A1**, puis **L4 A14/A15/A16** et **L6 A27/A28/A29/A30**. Conserver les reçus et hashes dans le fichier de reprise.
