# VALV — revue finale des champs sur 8c8add9f

## Périmètre et résultat

Source native **`8c8add9f485006b1a4569ab78b6042096802424a`**, branche `codex/sic-clarity-lot-5`. La revue couvre **6 niveaux, 57 actions, 171 champs actifs et 57 candidats Observed typés**. Elle reprend la lecture chronologique complète de b60b274e et relit les 44 Why, 18 Check et 42 candidats modifiés. Les 109 autres champs actifs sont reconduits uniquement après identité exacte du texte. L’hérité et le composé sont conservés ensemble pour chaque action dans [le ledger](valv-8c8add9f-field-review.json).

Les lacunes de faits sont corrigées : isolement déjà éprouvé, relais en cours de remplissage, destinataires réellement ouverts, gain individuel, stockage qui se charge lorsque ses pixels vides diminuent, seuil permettant un essai de libération, premier essai non concluant, entrée et branche paire remesurées. **La fidélité factuelle ne suffit pas à blanchir une phrase.** Une partie des nouveaux Why et retours reste moins directe que l’hérité à cause des inventaires répétés.

| Champ | Admissible après revue | Orange | Portée du verdict |
| --- | ---: | ---: | --- |
| Why composé | 31 / 57 | 26 / 57 | Motif du geste courant, sans résultat futur |
| Check composé | 57 / 57 | 0 / 57 | Question séparée ; alternatives inclusives préservées |
| Observed effectivement rendu | 0 / 57 | 57 / 57 | Compteur de pixels ou seule completion encore insuffisant |
| Candidat Observed familial | 30 / 57 | 27 / 57 | 57 / 57 factuellement vérifiés ; aucun n’est admis dans le viewer |

Les **26 Why réservés** sont A21–26, A33–41 et A46–56. Ils répètent l’état ouvert et le nombre de pixels vides de chaque récepteur avant d’exposer le seuil déjà exprimé plus directement par l’hérité.

Les **27 candidats réservés** sont A21–25, A33–41, A43, A45 et A46–56. Les 23 retours de charge, puis les essais non conclusifs A41/A56, répètent les mêmes récepteurs dans l’inventaire et dans la conclusion. A43/A45 ajoutent une longue liste de régions inchangées à une question d’ouverture ou de fermeture déjà résolue. Les faits sont conservés ; la phrase complète attend un regroupement contrôlé.

## Validation native et preuves

[Run 48494141710](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48494141710), job `148972083739` : typage global et **31/31 tests**, dont **17 tests VALV**, puis rejeu depuis L1. Le reçu donne les préfixes **10, 8, 8, 3, 13, 15 actions**, les neuf contrôles F vrais, zéro raison absente et zéro preuve future, étrangère ou non traçable. Référence F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`.

- Artefact final : `16377020557`, `16119776` octets ; SHA256 `4fedd78cd9066913f5fcf175ce9c64c0f69ddc43fa4cf38782f1e6799f5ee4a7`.
- Empreinte source : `03ee7785433e1cba570f64c8e05a2eeb2caeeaefc4549c870a590a82eea1900d`.
- Trace VALV : `3679e26e7b98a7acd4abd3f322750cad1dc5acec61550673ee1fc829ae1da50a`.
- Comparaison b60 → 8c8 : **114 ancres brutes vérifiées**, aucune différence de commande, de matrices publiques ou de palette. **42 cadrages et leurs métadonnées** sont élargis. Les 57 crops ont été retrouvés dans les matrices publiques ; aucun manquant.
- Les 3 planches VALV du reçu ont été vues. La planche supplémentaire A44/A46/A48 vient d’une **extraction seule du même artefact**, sans nouveau natif : [run 48495290447](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48495290447), job `148975946218`. Image `valv-final-incoming-relay.png`, 31030 octets, SHA256 `6c849e7893601a3f7f6581d6df0841fd0fe4d53e9e8467a479e096dac5144e76`. Artefact `16377345176`, SHA256 `5d817351b6ed9679f9a28247462c8a7df85584f23f8a570a373c50a189ab517a`.

Aucune exécution locale n’est revendiquée. Les échecs de typage/tests des gels précédents sont archivés par le registre ; aucun natif ne leur est attribué.

## Lecture chronologique et exemples

Les extraits ci-dessous sont des extraits des phrases reçues. Ils ne remplacent pas le jugement porté sur la phrase complète.

### A6 → A7 → A8 : servir après un isolement réellement éprouvé

A7 nomme maintenant l’acquis antérieur : **“Action 6 preserved the field at pixel (51, 24).”** Puis il indique les champs actifs observés. A8 ne demande plus que les deux champs actifs changent ensemble :

> Check whether the field at pixel (15, 25) changes or the field at pixel (51, 61) changes. Check that the field at pixel (51, 24) keeps its earlier appearance.

Le retour A8 conserve le champ isolé et le champ (15,25), tandis que la réserve (51,61) passe de 13 à 8 pixels de portée remplie. Le seul changement de la réserve suffit à soutenir cet essai. A5, simple rotation de commande, ne prouve pas encore l’isolement. Les tests négatifs couvrent tous les champs inchangés et le champ isolé qui change.

Preuves : `choiceFacts.previousServe`, `observationFacts.fields`, avant/après de A8. `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:8:frame:08c797be765ceb92` → `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:9:frame:5113e2c4dd08d801`. Audit `lot5-artifacts/series-final-followup.jsonl.audit.jsonl`, offset `84764935`, `361384` octets, SHA256 `b8c9f4e96f69af2eadbb5415c7a976e37f2c481fe5c8a2cd393b0c9709129601`.

### A11–A18 : amorcer le relais, puis recevoir, puis protéger

À A11, le nouveau Why relie le rôle du relais à une correspondance de taille avec le relais mesuré. Le `calibrationRef` est l’ancien retour `epoch:1:revision:10:frame:e5b5caee3d2078be`, conservé **avant** l’ajout de la frontière du niveau suivant. Il ne prétend pas que ce contrôle précis du nouveau plateau avait déjà transféré de la matière.

L’ancien Observed A14 donne seulement : **“Material visible at the source went from 36 to 30 pixels. The transfer chamber went from 21 to 0 empty pixels.”** Le candidat relie les 21 → 0 pixels vides au remplissage du relais, constate séparément que les deux récepteurs restent à 81 pixels vides et prépare alors un essai de livraison. A13 et A14 ne déclarent aucune réception.

A16 mesure le récepteur gauche devenu plein et autorise sa seule fermeture protectrice. A18 vise uniquement le récepteur (48,7), encore ouvert : 27 → 0 pixels vides ; le récepteur gauche protégé reste plein. La baisse de stock et le gain sont mesurés dans la même paire. La fin officielle supprime la continuation.

Preuves : `choiceFacts.relayBasis`, `choiceFacts.receivers`, `observationFacts.contents`, `receiverGates`, `controlsReady`. `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:14:frame:d0f2077ca6fbc0a4` → `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:15:frame:8a715b0c82422bfc`. Audit `lot5-artifacts/series-final-followup.jsonl.audit.jsonl`, offset `86992984`, `353370` octets, SHA256 `e497a78c4ce1004aebe29fd325a403c8cc692f59c457f2ef019222788401e0d5`.

### A25 → A26 : le seuil est prouvé, la rédaction reste réservée

Hérité A25 :

> Material visible at the source went from 14 to 8 pixels. Storage went from 18 to 9 empty pixels.

Le candidat dit explicitement que le remplissage du stockage a augmenté, que les récepteurs n’ont pas reçu de matière et que **9 pixels vides satisfont la limite de 9** permettant un essai de libération. Il ne confond pas 6 pixels perdus à la source avec 9 pixels vides en moins dans le stockage : aucune conservation d’unités de matière n’est déduite de ces surfaces.

Cependant, la phrase complète répète les comptes, les coordonnées et les récepteurs. **Why A25 et son candidat restent orange.** Le fait utile est mieux relié, mais l’ensemble n’est pas encore plus facile à lire que l’hérité.

Preuves : `observationFacts.contents[0]` (source 14 → 8), `contents[1]` (stockage 18 → 9), `releaseLimit=9`, `controlsReady=true`. `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:25:frame:59f979da6aab009d` → `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:26:frame:1954fbabf6558a69`. Audit `lot5-artifacts/series-final-followup.jsonl.audit.jsonl`, offset `91417061`, `416341` octets, SHA256 `6069cf4f71c8e71278ee0a5248a11b090abf3f13544d2cccd1057aec2fc128fa`.

### A41 → A42, A56 → A57 : retenter sans annoncer une libération acquise

A41 et A56 montrent la source baisser de 8 à 4, le stockage garder 9 pixels vides et les récepteurs garder 81 pixels vides. La destination reste non confirmée. Le Why suivant cite cet échec de confirmation au lieu de décrire un transfert déjà réussi :

> Action 41 did not confirm the release of material. The compartment at pixel (13, 37) kept 9 empty pixels.

Le nouveau lien vient du `previousReturn.afterRef` réellement retenu et du seuil encore satisfait. Les retours A41/A56 restent réservés éditorialement en raison de leur répétition, sans nouvelle réserve de fidélité.

Preuves A42 : `choiceFacts.previousReturn`, `choiceFacts.storage`, `observationFacts.completion`. `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:42:frame:6bd5ed42b573fc74` → `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:43:frame:091028bc21445269`. Audit `lot5-artifacts/series-final-followup.jsonl.audit.jsonl`, offset `99052984`, `585609` octets, SHA256 `db191497d7c7cef661f0eb630fc73f5191b7151d3dbe0137fe8c446fd1e6b88b`.

### A44 → A46 → A48 : entrée remesurée et branche paire maintenue fermée

La planche supplémentaire montre A44 ouvrir la commande du relais entrant (51,41), avec la commande paire (11,41) toujours fermée. A46 et A48 montrent le relais entrant (51,36) changer, tandis que le stockage et les récepteurs gardent leurs contenus. Les pixels du relais et l’orientation des pairs sont remesurés avant/après ; ils ne sont pas recopiés des faits de choix.

Le texte dit que **l’apparence du relais entrant** change. Il ne transforme pas ce seul changement de pixels en une mesure de quantité reçue. La phase suivante reste un essai de remplissage du stockage, sous le seuil actuel. Les retours A46/A48 restent orange pour leur inventaire trop long, même si leurs faits et leurs cadrages sont vérifiés.

Preuves : `observationFacts.inlet.before/after`, `inlet.changed`, `peerBranches[].before/after`, `contents`. `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:46:frame:fb6fb0bb4db37f2b` → `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:47:frame:d3894d4004650116`. Audit `lot5-artifacts/series-final-followup.jsonl.audit.jsonl`, offset `100923651`, `413656` octets, SHA256 `b4ef0dc264ccc8fccff6d8faaa03df606a389722a50178628d623fb92d93404b`.

### Témoins terminaux A26 / A42 / A57

| Action | Paire réellement utilisée | Stockage | Récepteurs | Continuation après completion |
| --- | --- | --- | --- | --- |
| A26 | frames 6 → 7 | 0 → 9 pixels vides | 3 × 81 → 63 pixels vides | Aucune |
| A42 | frames 6 → 7 | 0 → 9 pixels vides | 4 × 81 → 63 pixels vides | Aucune |
| A57 | frames 7 → 8 | 0 → 9 pixels vides | 3 × 81 → 63 pixels vides | Aucune |

Comparer seulement le début et la fin de la commande masquerait ce témoin : le stockage peut avoir 9 pixels vides aux deux extrémités. Le reçu conserve le stockage plein juste avant la sortie, les ordinaux d’origine et le gain simultané des récepteurs. Les candidats A10/A18/A26/A29/A42/A57 n’émettent aucun **“SIC can use/close/repeat”** après la completion, même si les récepteurs ne sont pas pleins dans la paire choisie.

Preuves A57 : `observationFacts.completion.beforeAnimationFrame=7`, `animationFrame=8`, `contents`. `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:57:frame:2ad706d6201cb928` → `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:58:frame:e2d90738c6da648a`. Audit `lot5-artifacts/series-final-followup.jsonl.audit.jsonl`, offset `105913043`, `600222` octets, SHA256 `0745753af32e54416d2d1196dcd71a6f9752a575d3d555e29c2e70960d7b60df`.

## Notes sur 5, limitées au périmètre relu

| Axe de la rubrique | Texte actif | Hypothèse avec les candidats typés |
| --- | ---: | ---: |
| Clarté du vocabulaire et de la grammaire | 3 | 3 |
| Fidélité aux faits du choix et à l’incertitude | 4 | 4,5 |
| Logique des enchaînements | 3 | 4 |
| Utilité des preuves | 3,5 | 4,5 |
| Présence dynamique aux moments décisifs | 5 | 5 |
| **Moyenne arrondie** | **3,7 / 5** | **4,2 / 5** |

La présence vient de l’algorithme existant `selectDecisiveMoments` : **28/28**, **23 variantes**. Elle ne mesure pas une admission éditoriale. Le score hypothétique juge le corpus typé relu, avec ses réserves ; il n’est ni un feu vert pour les 27 candidats orange ni un gain attribué au viewer.

## Reprise exacte et intégration commune

Les 17 tests familiaux exécutés couvrent les retours manquants/réfutés, l’alternative entre champs actifs, le relais amorcé sans réception, le seuil 18→9 contre 18→10, le gain d’un seul récepteur, les témoins terminaux, le retry lié à son vrai retour, l’entrée et les pairs remesurés, la protection, et le transport réel `propose → split/hydrate → record → split/hydrate`. Le `calibrationRef` doit être antérieur et présent dans les preuves.

Prochaine action : appliquer **C19/T10** lors de l’intégration commune. Grouper les mesures répétées tout en gardant coordonnées, unités, valeurs, références, destinataires individuels et incertitudes. Tester les récepteurs homogènes puis hétérogènes, le seul récepteur gagnant, l’entrée seule qui change, l’échec sans continuation, 18→9 contre 18→10, puis les témoins intra-animation et la fin officielle. **Aucune simplification commune n’est implémentée ou admise dans ce lot.** Relire ensuite les 26 Why et 27 candidats réservés ; raccorder seulement les candidats effectivement admis.

## Actions exactes à ouvrir dans Playground

Choisir le reçu **VALV / source 8c8add9f**, afficher l’hérité et le composé sur la même action, puis ouvrir la preuve avant/après.

| Niveau | Actions globales | Gestes du niveau | Point à examiner |
| --- | --- | --- | --- |
| L1 | A5–A10 | 5–10 | Rotation, isolement testé, OR des champs actifs, arrêt officiel |
| L2 | A11–A18 | 1–8 | Provenance du relais, amorçage, réception, protection |
| L3 | A21–A26 | 3–8 | Remplissage, seuil 9, témoin frames 6→7 |
| L4 | A28–A29 | 2–3 | Deux stocks distingués, gain d’au moins un récepteur |
| L5 | A30 puis A40–A42 | 1 puis 11–13 | Exutoire à motif ; seuil, essai non concluant, retry et témoin 6→7 |
| L6 | A43–A48 | 1–6 | Exutoire, entrée et pair fermé ; amorçage remesuré |
| L6 | A55–A57 | 13–15 | Seuil, essai non concluant puis témoin frames 7→8 |
