# Lot 2 — COMB : revue native complète sur c410, correctif de provenance à rejouer

## Fichier de reprise

- Branche : `codex/sic-clarity-lot-2` ; source effectivement relue : **`c410d7e48445083be6e8b3c3903ab8e19637667c`**.
- Run **48476486819**, artefact **16368138820**, membre `COMB/native.jsonl.audit.jsonl.gz`.
- **Résultat vérifié : six niveaux, 90 actions depuis L1, frontières 8/7/11/15/23/26 ; les 90 commandes et frontières sont identiques à F.** Le rapport natif donne zéro Why manquant, choix invalide, preuve future, étrangère ou introuvable ; 90 critères restent non admis.
- **Lecture effectuée : A1 → A90 sans saut, soit 270 comparaisons de champs.** Chaque Why, Check et chaque alternative Observed est comparé au texte hérité de la même action. Les candidats Observed sont des **alternatives exclusives**, jamais une phrase concaténée par Playground.
- **Images réellement inspectées : 24 décisions, avec les 22 couples de retour disponibles (A2/A4 n’ont pas de recadrage de retour)**, A1/2/3/4/5/8/9/12/15/19/26/27/30/34/41/42/45/49/57/64/65/67/73/90. Les 66 autres images ne sont pas déclarées inspectées.
- **Note provisoire de ce périmètre : 3,4/5.** Le correctif décrit ci-dessous est testé localement mais ne reçoit aucun crédit dans cette note avant son rejeu natif.
- **Prochaine action exacte :** intégrer les quatre blobs de correction, figer le SHA, exécuter les huit tests COMB puis `node scripts/check-sic-choice-rationale.mjs COMB 6 <artefact>/native.jsonl 1 sic`. Comparer de nouveau 90 commandes/frontières à c410 et F ; relire les Why où `known=true`, les nouvelles références `cycleSupport`, et les recadrages de décision A9/A27/A65/A90. Les autres champs inchangés peuvent réutiliser cette revue, avec leurs empreintes.

La trace de comparaison recalculée par le runner vaut `80c6811d4aa24dc191d81b44e45949e23dea345b57f40eb5d3ff846703cad585` pour c410 **et** F. Elle n'est pas confondue avec le champ `eventTrace` du reçu F archivé (`9d3065eaf80536d3c84a2e83cb22a4fc7b35e7b3152b353f39ac653d46e29454`), issu d'un autre encodage.

Le détail durable est [la revue des 90 actions](comb-field-review-c410d7e4.json), SHA256 `df9ed1651547104cc87661accfd0b80b40d44cbf46d44e3f1cbe25e04b532ed6`. Elle conserve les textes, verdicts indépendants, faits utiles, références, empreintes de faits et de clauses, offsets des reçus et limites visuelles. Gzip natif : `eb20bf43c6299b4d4035e60a4aebc735ba52621e732e45fcd0343015bbccc120` ; flux décompressé : `cf753498964f5a6200497fe09893a09545a23ac205323ee57c0982840a751205`.

## Verdicts séparés

| Champ | Propositions favorables de texte | Hérité à conserver | Motif de conservation |
| --- | ---: | ---: | --- |
| Why | 77 | 13 | A1–4 perdent la question sur les formes déplacées. A9/10/16/17/27/28/42/43/45 attribuent au contrôle actuel une expérience qui peut venir d'une ancienne séquence identique. |
| Check | 86 | 4 | A1–4 omettent les positions et changements d'apparence explicitement demandés par l'hérité. |
| Observed | 5 | 85 | A2/4/5/6/7 bornent bien l'absence de réaction. Les autres perdent le retour physique ou sa relation au compteur, même quand la complétion est vraie. |

« Favorable » signifie `text_pass_pending_visual_and_common_admission` : aucune entrée de registre commun n'est modifiée et aucun champ n'est forcé en blanc. Une preuve plus large ne rend pas un Observed générique suffisamment informatif.

## Lecture du parcours et liens encore devinés

**L1, A1–8.** Up puis Down changent des contrôles et font avancer la carte blanche active. L'hérité garde le déplacement visible de dix puis vingt pixels sans prétendre savoir quel objet est directement contrôlé ; les candidats à 97 pixels modifiés perdent ce lien. Les essais A2/4/5/6/7 sont correctement bornés : un tableau final identique, une image de retour identique et les six commandes disponibles conservées. Ces égalités sont vérifiées dans les tableaux natifs. A8 termine le niveau après un clic sur la zone bleue ; la preuve montre son passage au gris foncé, que la simple phrase de complétion ne restitue pas.

**L2–L5, A9–64.** Le plan est maintenant lisible : compte visité/restant, prochaine carte, distance minimale, ordre des contrôles qui tranche les ex æquo, échantillon courant → suivant, autres valeurs à conserver. A12, A19, A30, A34 et A49 distinguent une nouvelle séquence non confirmée d'une réutilisation ; « may » rend la nouvelle transition hypothétique. Les fins A15/26/41/64 demandent séparément toutes les cartes visitées et la complétion officielle. Les deux liens encore ouverts sont la provenance de « known » au début des niveaux et la fermeture du retour physique par Observed.

**L6, A65–90.** Les trois séquences de trois couleurs sont nouvelles ; A65/67/73 les testent explicitement. Les retours observés permettent les transitions suivantes, puis les retours du dernier au premier échantillon (A68/76/88/90). Tous les chemins réellement exécutés sur ce reçu ont une longueur d'un clic ; le cas de deux clics et carte intermédiaire déjà visitée est couvert par un test causal, sans être présenté comme une observation native. A90 conserve sans ambiguïté 26 visites parmi 27, une carte restante et la boucle 3 → 1 du premier contrôle.

## Exemple natif A90 : choix et contrôle améliorés, Observed à conserver

**Why hérité :**

> 26 of 27 cards are marked as visited, leaving 1. The nearest unvisited card needs only one click.

**Why composé c410 :**

> 26 of 27 cards have a recorded visit. 1 unvisited card remains. The planned route requires 1 click to reach the unvisited card at pixel (7, 52). This route requires the fewest clicks among the compared routes. The earlier returns supported the cycle of 3 swatches for the first control at pixel (18, 21). The first control at pixel (18, 21) should change from the last swatch at pixel (22, 31) to the first swatch at pixel (14, 31) with a click to reach the unvisited card at pixel (7, 52).

La cible est la carte à **(7,52)**. Le premier contrôle à **(18,21)** doit revenir du dernier échantillon **(22,31)** au premier **(14,31)**. Les faits sont `visited=26`, `total=27`, `distance=1`, `ties=1`, `factor=0`, `cycle=[4,9,10]`, `current=[10,4,14]`, `expected=target=[4,4,14]` ; le retour antérieur du même contrôle existe dans ce niveau. A90 n'est pas l'un des neuf cas de transfert mal attribué.

**Check hérité :**

> Control 1 should change from swatch 3 to 1, leaving the other controls at their current values. The new combination’s card should join the visited set.

**Check composé c410 :**

> Check whether the first control at pixel (18, 21) changes from the last swatch at pixel (22, 31) to the first swatch at pixel (14, 31). The other controls should keep the current values. Check whether the unvisited card at pixel (7, 52) becomes active. All 27 cards should have a recorded visit. Check whether the game completes this level.

La preuve réelle de victoire montre le premier contrôle cyan → gris foncé, les deux autres contrôles gris/vert conservés, la dernière carte active et les 26 autres marques de visite. Le cadrage de retour contient ces objets ; le petit cadrage de décision c410 omet le catalogue.

**Observed hérité :**

> The winning animation shows the final listed combination active and the other 26 cards marked as visited. The game recorded another completed level.

**Seul candidat Observed c410 :**

> SIC completed level 6.

Le candidat perd précisément ce qui ferme la chaîne clic → combinaison → dernière carte → couverture. Il reste refusé malgré le verdict officiel exact.

A90 — `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:90:frame:9ebde83141c37627` ; ligne native `90`, offset `26454015`, 428883 octets ; SHA256 `cd2e23060be3f02edd3ad014f6362e342bf0648c9fd85536fef95ea4c5147b23` ; faits `fa01c75b19419a5208d04328a571f15f8bed0dee6798066f30783aa96ac7fc08`.

## Correctifs propres issus de la relecture

### Provenance de la séquence, sans réécrire l'apprentissage

À A9, le composé dit : « The earlier returns supported the cycle of 2 swatches for the first control at pixel (18, 21). » C'est le premier geste du L2. Le code de choix ne reconnaît pas l'identité d'un contrôle précédemment testé : il compare sa **liste ordonnée de couleurs** aux `FactorEvidence.values` mémorisés, éventuellement sur un ancien niveau et pour une autre commande.

Le correctif conserve l'enregistrement exact trouvé par ce test : `cycleSupport={values,input,ref}`. La même comparaison décide toujours de la même branche ; aucune route, action, règle d'apprentissage ou limite ne change. La phrase construite avec la grammaire existante devient :

> The swatch sequence of the first control at pixel (18, 21) matches a recorded sequence of 2 swatches.

Elle décrit la relation réellement calculée. Elle n'affirme pas que le contrôle actuel a déjà été essayé ni que chaque transition de son cycle a été exhaustivement vérifiée. Le témoin doit correspondre aux valeurs courantes et son `ref` doit figurer dans les preuves ; sinon le certificat détaillé n'est pas produit. La même capture est raccordée aux deux émetteurs de cette famille.

A9 — `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:9:frame:83e45baf852970ca` ; ligne native `9`, offset `1010408`, 208137 octets ; SHA256 `e52069e5bbcd08d28b8034cf01bf09fc1c5db533cc4b96961ecdef490aa0e616` ; faits `9ea5fe273390aca645b179b71df9f121e9a30a47bcb8bcd4c4073bcf8ae8cc66`.

### Cadrage du choix

Le produit commun conserve les quatre premiers foyers. Sur c410, les trois ou quatre contrôles précèdent les échantillons et les cartes : A9 ne montre qu'une partie de la légende et A27 aucune légende ni carte dans le cadrage de décision. Les preuves de retour, elles, contiennent correctement l'ensemble.

Le producteur propre fournit désormais **quatre régions** : contrôle sélectionné, ensemble des échantillons de son cycle, carte cible non visitée, contexte des contrôles et du catalogue. Le test vérifie leurs bornes et la présence de la cible parmi les quatre premiers foyers. Le rendu commun n'est pas modifié.

### Tests et blobs à intégrer

Huit tests locaux passent : compte final et boucle 3 → 1 ; changement du facteur sélectionné ; séquence inconnue ; trajet de deux clics sans visite anticipée ; incohérences rejetées ; immutabilité de capture ; **enregistrement venant d'un autre niveau/contrôle/commande sans attribution de test courant**, preuve absente ou palette incompatible rejetée ; raccord natif et **cadrage à quatre régions**. Journal complet conservé dans l'artefact local de travail, pas dans le chat.

| Chemin | Blob GitHub |
| --- | --- |
| `src/sic/choice-visible-configuration-rationale.ts` | `22d9cc9b7b33d28e16ac485307c41db21e0da600` |
| `src/sic/visible-configuration-coverage.ts` | `ac3210cc3bec34e8d3015649c512e763ffe74c27` |
| `tests/sic-visible-configuration-clarity.test.ts` | `d0186c4c060210302369dc74018bd9b0b04035a2` |
| `tests/sic-visible-configuration-coverage.test.ts` | `8d0439a925f235340093f8b1cacab9919e7a028b` |

Ces quatre blobs sont testés localement ; seul le rejeu à venir établira leur fidélité sur le parcours complet.

## Note sur cinq : seulement le reçu c410 relu

| Axe | Note | Justification |
| --- | ---: | --- |
| Clarté | 3,5 | Les 82 choix propres relient carte, clic, échantillon, comptes et départage ; les quatre sondes directionnelles gardent une question implicite. |
| Fidélité | 3 | Neuf transferts surattribuent l'expérience au contrôle courant ; 85 retours composés omettent un détail utile. |
| Continuité | 2,5 | Le choix expose le plan et son prochain pas, mais le retour générique ne ferme pas le lien contrôle/carte/visite. |
| Preuves | 3 | Références et faits natifs traçables, 24 images relues ; cible hors cadrage de décision et provenance précise du cycle absente des faits c410. |
| Couverture décisive | 5 | 44/44 moments nommés ont les trois champs structurés : 34 du sélecteur existant + 10 transitions/retours nommés dans le JSON. Zéro admission sémantique est confondu avec cette présence. |
| **Moyenne** | **3,4/5** | Provisoire, 90 actions c410 ; aucun bénéfice anticipé du correctif. |

La note F 2,5/5 concernait trois échantillons ; elle reste historique et n'est pas remplacée sur un périmètre non relu. Les 44 moments décisifs et leur règle de sélection sont énumérés dans le JSON, sans dénominateur estimé.

## Cas à remettre à l'intégration commune

- **A1–4, Why/Check directionnels :** conserver la question sur les formes déplacées, positions et apparences, sans inventer un acteur contrôlé. Test proposé : changer la direction disponible et les essais antérieurs tout en conservant l'incertitude et le départage réellement consommé.
- **A1/3/8 et A9–90, Observed :** conserver la transformation physique observée, l'état des autres objets, l'activation de la carte et le compteur avant/après. Test A90 : ne pas perdre la dernière carte active et les 26 marques ; contre-exemple où un autre contrôle change, où aucune carte n'est activée ou où seul le score officiel est reçu. Une victoire officielle ne suffit pas à inventer la combinaison.
- **Quatre foyers du cadrage commun :** cas documenté, correction locale préparée. Le test commun proposé doit vérifier qu'une région décisive située après quatre contrôles n'est pas silencieusement perdue ; aucun changement commun n'est effectué ici.

## Actions exactes à ouvrir dans Playground

Sélectionner **COMB**, lancer **SIC depuis L1** sur le SHA livré, ouvrir **Resolution Summary** puis les gestes suivants. Le numéro global et celui du niveau sont tous deux donnés pour éviter un décalage.

| Niveau | Geste du niveau | Action globale | Vérification |
| --- | ---: | ---: | --- |
| L1 | 1, 3, 8 | A1, A3, A8 | Objet déplacé, réaction bleue → grise et pertes du retour composé. |
| L2 | 1, 2, 4, 7 | A9, A10, A12, A15 | Séquence transférée, cycle inconnu et clôture des huit cartes. |
| L4 | 1, 8, 15 | A27, A34, A41 | Quatre contrôles : cible et légende visibles ; nouveau quatrième cycle. |
| L5 | 8, 16, 23 | A49, A57, A64 | Nouveau cycle de trois, passage 2 → 3 puis fin du catalogue. |
| L6 | 1, 3, 4, 9, 26 | A65, A67, A68, A73, A90 | Trois nouvelles séquences ; première boucle 3 → 1 ; dernière visite. |

Après la correction de provenance et cadrage : relire en premier **A9 (L2/geste1), A27 (L4/geste1), A65 (L6/geste1), A90 (L6/geste26)**, puis vérifier tous les Why modifiés dans l'ordre. Les journaux restent dans les artefacts. Aucun main, publication du site ou registre commun ne fait partie de ce checkpoint.

---

## Archive : préparation avant le premier rejeu c410

Le texte ci-dessous décrit l'état avant ce rejeu. Ses mentions « à rejouer » et sept tests sont historiques ; le fichier de reprise ci-dessus fait foi.

# Lot 2 — COMB : relier le prochain contrôle à la carte non visitée

## Reprise et portée

- Branche : `codex/sic-clarity-lot-2`.
- Source du producteur relue avant modification : main `966661d1a2537918c5bb9be20f980efafdabd2ef`, fichier `visible-configuration-coverage.ts`, blob `5fae9ce77d9bb9c731f6aae00787afe44bae83f4`.
- Référence F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648` ; [reçu COMB F](../sic-choice-rationale-109/candidate-f-native-receipts/COMB.json).
- Parcours F : **90 actions, six niveaux, frontières 8/7/11/15/23/26**.
- Notes préexistantes relues : [revue échantillonnée F](../sic-choice-rationale-109/candidate-f-sampled-quality-review.md), COMB A1/A5/A90 ; corpus conservé A65 pour la nouvelle palette du dernier niveau.
- **État vérifié de ce checkpoint : sept tests locaux réussis**, dont le test natif de la famille et six variations causales. Le nouveau commit n'a pas encore été rejoué nativement depuis L1.
- **Prochaine action exacte :** exécuter les deux tests COMB, puis `node scripts/check-sic-choice-rationale.mjs COMB 6 <artefact>/native.jsonl 1 sic` sur le SHA figé de la série. Comparer les 90 commandes et les six frontières à F ; relire ensuite les 90 Why/Check/Observed dans l'ordre, en priorité A9, A12, A14, A30, A65, A90.

Aucune admission n'est proposée avant ce rejeu et cette revue. La note historique F **2,5/5**, provisoire sur A1/A5/A90, reste attachée à F ; elle n'est pas réécrite à partir d'aperçus de tests.

## Lacune retrouvée et fait effectivement consommé

La première lacune de lecture apparaît dans l'exploration A1 : le Why générique ne conserve pas explicitement la question « quelle forme cette direction déplace-t-elle ? », et Observed réduit un déplacement blanc de dix pixels à 97 pixels modifiés. Ce producteur est commun ; le cas est conservé pour l'intégration commune.

Le producteur propre intervient au L2, après le témoin acquis au niveau précédent. `chooseConfiguration` parcourt les combinaisons par largeur : un clic change un seul facteur vers la valeur suivante de sa légende ordonnée. Il choisit la première carte non visitée à distance minimale ; l'ordre des facteurs de gauche à droite tranche les routes également courtes. `explainCatalogueChoice` dispose de la carte cible, du premier facteur, de l'état attendu et de la connaissance de son cycle.

À **A90**, le certificat F retient exactement :

```json
{"visited":26,"total":27,"distance":1,"ties":1,"factor":0,"from":10,"to":4,"cycle":[4,9,10],"known":true,"current":[10,4,14],"expected":[4,4,14],"target":[4,4,14]}
```

La décision s'appuie sur `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:90:frame:9ebde83141c37627`. Le choix source a l'empreinte `734f5e75e38785fcc4ea552d11c07f6da8d26a0e37c0e37e84591ce84d75e28f`. Le détail natif F se trouve dans l'artefact `choice-rationale-lot-17-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, membre `candidate.jsonl.audit.jsonl`, offset `256101296`, 339148 octets, SHA256 `e10a35e7547f1e544be0859061b1a7b2cfd1d79d4abf14be382e1e27f76c7537`.

Ce sont bien **26 cartes visitées parmi 27 au total, une restante**. Le premier contrôle passe de la troisième valeur à la première dans son cycle de trois ; les deux autres valeurs restent 4 et 14. L'ancien composé ne permet pas de retrouver ce contrôle ou les échantillons, et il n'a pas de Check.

## Comparaison sur A90, avant rejeu de la correction

**Why hérité :**

> 26 of 27 cards are marked as visited, leaving 1. The nearest unvisited card needs only one click.

**Why composé F :**

> 1 of 27 unvisited cards lacks the recorded visit. The route of 1 click minimizes the count of the clicks among the unvisited cards. The earlier returns supported the cycle of 3 values.

Le dénominateur est ambigu et le lien entre chemin, contrôle et valeurs reste à deviner.

**Début du Why construit par le nouveau producteur pour les mêmes comptes :**

> 26 of 27 cards have a recorded visit. 1 unvisited card remains.

La suite nomme le contrôle par son ordre et son pixel, la carte cible et sa distance, les échantillons d'origine et de destination, et le caractère confirmé ou non du cycle. Les régions et positions seront capturées depuis la scène native au rejeu ; les coordonnées de légende issues d'une géométrie synthétique de test ne sont pas présentées comme celles du reçu F.

**Check hérité :**

> Control 1 should change from swatch 3 to 1, leaving the other controls at their current values. The new combination’s card should join the visited set.

**Check composé F :** absent.

Le nouveau Check demande le changement du premier contrôle de son dernier échantillon vers son premier, en les localisant sur le plateau. Il conserve les autres contrôles, vérifie l'activation de la carte attendue et le compte de visites. Lors de la dernière carte en un clic, il demande aussi le verdict officiel. Dans la capture A90 équivalente du test, `fromSwatch=3`, `toSwatch=1` et `expected=[4,4,14]` ; aucun résultat futur n'est utilisé dans Why.

**Observed hérité :**

> The winning animation shows the final listed combination active and the other 26 cards marked as visited. The game recorded another completed level.

**Observed composé F :**

> SIC completed level 6.

Observed reste orange tant que la carte active finale et les 26 autres visites ne sont pas exprimées par le composeur commun. Une preuve large ou la présence d'un verdict officiel ne remplace pas ces détails utiles.

## Correction propre

`choice-visible-configuration-rationale.ts` remplace l'appel générique seulement pour cette famille quand ses témoins sont cohérents. Les faits sont ceux de la branche qui vient de choisir : comptes, distance, égalités, premier facteur, cycle, états courant/attendu/cible, cartes et marques déjà reconnues. Les positions des échantillons sont désormais conservées au moment même où leur ordre est mesuré dans `readFactors`.

Le changement décrit séparément :

1. combien de cartes ont déjà une visite et combien restent ;
2. pourquoi la route retenue est la plus courte et comment une égalité est tranchée ;
3. quel contrôle doit passer d'un échantillon à l'autre et où les retrouver ;
4. ce qui reste inchangé et quelle carte doit devenir active maintenant ;
5. si la carte atteinte par ce premier clic ajoute une visite ou sert d'étape déjà visitée.

Pour un trajet de plusieurs clics, le premier clic ne reçoit pas le crédit de la carte finale : le texte indique la carte intermédiaire déjà visitée et garde le compte de visites courant dans Check. Une nouvelle palette laisse le cycle « unconfirmed » et utilise « may » ; le produit ne prétend pas que le retour a déjà confirmé cette extrapolation.

Le mot « last » décrit la dernière position de la légende, donc la troisième quand le cycle a trois valeurs. Le premier/deuxième/dernier échantillon est localisé ; une position intérieure d'un cycle plus long utilise sa couleur et son pixel. Les indices 1-based et les valeurs exactes restent dans les faits. Aucune extension de grammaire ou copie de prose héritée dans un AST n'est ajoutée.

`visible-configuration-coverage.ts` conserve aussi un focus de décision et de retour comprenant les contrôles, la légende sélectionnée et les cartes. Le Check peut ainsi comparer le changement choisi, les contrôles préservés et la marque de carte. Le retour d'animation est choisi parmi les images réelles correspondant aux régions stabilisées, ou au plateau final si aucune image animée ne les atteste. Les preuves de victoire déjà vérifiées restent utilisées pour la fin du niveau.

La sélection, la file de recherche, l'apprentissage, les limites de parcours et les commandes ne changent pas. Le helper commun `choice-recalled-rationales.ts` et le registre d'admission restent intacts.

## Tests causaux vérifiés

Les commandes locales suivantes réussissent avec **sept tests** :

```bash
node --test tests/sic-visible-configuration-clarity.test.ts tests/sic-visible-configuration-coverage.test.ts
```

- 26/27 visités et un seul restant, cycle de trois avec retour 3→1 : le total n'est plus présenté comme 27 cartes non visitées.
- Changement du facteur réellement choisi : contrôle et coordonnées changent, les autres valeurs sont conservées.
- Cycle encore non vérifié : trois routes également courtes, nouvel essai incertain, visite attendue 2/27 et aucun succès annoncé.
- Route de deux clics : première carte déjà visitée, compteur toujours 26/27 ; pas de crédit anticipé de la dernière carte.
- Cycle incohérent, déplacement d'un autre contrôle, cible déjà visitée ou légende absente : aucun certificat détaillé inventé ; l'explication héritée reste disponible.
- Mutation ultérieure de la légende ou du tuple attendu : la capture conserve les valeurs de décision.
- Test natif existant de la famille, actualisé : même recalibrage après changement de palette, nouveau certificat réellement raccordé, échantillons mesurés et preuve couvrant contrôles et cartes.

## Raccords communs à conserver pour l'intégration

**Exploration A1/A5.** Conserver la question de déplacement d'une forme ou de réponse locale/à distance. Le test doit changer la question mesurée sans modifier l'ordre public des commandes, puis vérifier que Why garde le lien avec cette question. Observed A1 doit conserver le déplacement de dix pixels et l'incertitude sur un contrôle direct.

**Observed de catalogue.** Un retour structuré doit porter le facteur, le nouvel échantillon, les autres valeurs conservées, la carte courante et le compte de visites. Test positif : dernière combinaison active avec les 26 autres marques. Tests négatifs : clic sans changement ; changement d'un autre facteur ; carte cible non marquée ; verdict officiel sans image attestant la combinaison. Un seul nombre de pixels ne doit pas produire ces affirmations.

Ces cas ne sont pas corrigés en modifiant les producteurs, la grammaire, le rendu ou les gardes communs dans ce lot.

## Actions exactes à ouvrir après le rejeu

Dans Playground de la branche, sélectionner **COMB**, lancer **SIC depuis L1**, puis ouvrir **Resolution Summary** :

| Niveau | Geste du niveau | Action globale | Point à examiner |
| --- | ---: | ---: | --- |
| L1 | 1, 5, 8 | 1, 5, 8 | Exploration et acquisition du cycle ; comparer les détails physiques hérités. |
| L2 | 1, 4, 6, 7 | 9, 12, 14, 15 | Première réutilisation, cycle d'un nouveau facteur, route et fin de catalogue. |
| L4 | 4 | 30 | Nouvel essai de facteur : incertitude explicite, échantillons et carte visée. |
| L6 | 1 | 65 | Nouvelle palette : trois valeurs encore à vérifier, ordre de sélection conservé. |
| L6 | 26 | 90 | 26 visités/27 au total, une restante, premier contrôle 3→1, autres valeurs conservées et verdict officiel. |

La nouvelle note ne sera attribuée qu'aux textes et preuves du SHA effectivement rejoué. Les journaux complets restent dans les artefacts ; l'intégration sur main et la publication du site sont différées au rapprochement des cinq lots.
