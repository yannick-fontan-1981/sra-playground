# SIC — lot 5 — reprise

## État du chantier au 10 décembre 2026

Branche **`codex/sic-clarity-lot-5`**, issue de main/PR318 `966661d1a2537918c5bb9be20f980efafdabd2ef`. Les résultats restent liés à leur source native. Les documents TRIA, GMAP, VOIS et les suppléments de preuves sont publiés dans `8527c7ccba6a44bf88e1f95e43d1bd5ade94c4e0`.

**Les 14 jeux aux producteurs propres ont terminé leurs 85 niveaux et 1 677 actions avec les mêmes parcours que F.** Douze revues finales sont closes. VALV et VC33 ont encore des compléments propres en préparation ; leurs versions antérieures restent distinctes. Les sept jeux aux producteurs communs ont un dossier de cas et de tests, avec leurs notes historiques sur échantillons.

L'intégration sur main, la campagne complète et la publication du site restent réservées au rapprochement des cinq lots. Aucun Observed proposé n'est présenté comme déjà raccordé au renderer, et aucun champ ne devient blanc automatiquement.

## Prochaine action exacte

Ce gel contient les derniers correctifs propres **VC33 et VALV**, avec contrelecture statique indépendante. Le workflow doit vérifier le typage global, **31 tests ciblés** (11 VC33, 17 VALV, 3 export), puis **VC33 et VALV depuis L1** : 13 niveaux et249actions attendus. Aucun succès local n'est attribué à ce gel.

1. Vérifier les neuf comparaisons F des deux reçus et conserver le SHA réellement exécuté.
2. Lire les deltas dans l'ordre. VC33 : A46, A98–101 etA178, puis les autres Why modifiés. VALV : A6–10, A11–18, les charges et franchissements de seuil, A41→42/A56→57, les entrées/pairs et les trois témoins terminaux.
3. Comparer les images publiques et les crops à VC33db100 et VALVb60 ; ouvrir les cinq planches produites par le workflow.
4. Finaliser les deux ledgers et leurs notes uniquement sur le résultat obtenu ; actualiser [review-register.json](review-register.json) et [PLAYGROUND-OPEN.md](PLAYGROUND-OPEN.md).
5. Remettre [common-integration-final.md](common-integration-final.md) au rapprochement des cinq lots : 14 adaptateurs, 7 remises, 21 groupes de cas, 10 contrats de test proposés. Main, campagne complète et site restent à cette étape commune.

VALV conserve le retour précédent accepté, sa référence de calibration antérieure et les états du relais entrant/des pairs mesurés. Le remplissage du relais ne prouve pas une réception ; une baisse du stockage doit être accompagnée d'un gain mesuré avant d'affirmer le transfert. Les refus n'autorisent aucune continuation. VC33 copie la fin du plan déjà choisi : futur retrait15→18 à A46, progrès vers10/18 à A178, refus limité au transfert dans sa disposition à A99/A101.

L'exécuteur local reste indisponible ; GitHub et CI sont opérationnels. Les résultats précédents restent attachés à leurs SHA dans le tableau ci-dessous.

## Sources, portée des notes et résultats

| Jeu | Source native retenue | Niveaux / actions | Note /5 | Portée et état |
|---|---|---:|---:|---|
| MOTO | `b60b274e` | 6 / 57 | 3,9 | Revue complète et delta final qualifiés. |
| VALV | `b60b274e` | 6 / 57 | 3,0 | Revue b60 complète ; compléments propres en préparation. |
| GLOB | `7f8293b2` | 6 / 79 | 3,2 | Revue complète et delta final qualifiés. |
| CASC | `2d56bdb4` | 6 / 95 | 3,7 | Revue complète et delta final qualifiés. |
| DICO | F `4f9d2632` | 6 / 71 (reçu historique) | 3,5 | Dossier commun ; 3 échantillons historiques, note conservée. |
| GMAP | `db100123` | 6 / 69 | 2,9 | Revue complète et delta final qualifiés. |
| GRAV | `599f4c67` | 6 / 80 | 3,7 | Revue complète et delta final qualifiés. |
| KATA | `2d56bdb4` | 6 / 144 | 3,8 | Revue complète et delta final qualifiés. |
| LS20 | F `4f9d2632` | 7 / 393 (reçu historique) | 2,2 | Dossier commun ; 3 échantillons historiques, note conservée. |
| ONDE | `72ce3f1f` | 6 / 44 | 3,4 | Revue complète et delta final qualifiés. |
| REWI | F `4f9d2632` | 6 / 31 (reçu historique) | 2,0 | Dossier commun ; 2 échantillons historiques, note conservée. |
| RSWP | F `4f9d2632` | 6 / 110 (reçu historique) | 1,5 | Dossier commun ; 2 échantillons historiques, note conservée. |
| SS06 | F `4f9d2632` | 8 / 405 (reçu historique) | 2,2 | Dossier commun ; 3 échantillons historiques, note conservée. |
| SS08 | F `4f9d2632` | 8 / 463 (reçu historique) | 2,7 | Dossier commun ; 4 échantillons historiques, note conservée. |
| SS09 | F `4f9d2632` | 8 / 739 (reçu historique) | 2,4 | Dossier commun ; 5 échantillons historiques, note conservée. |
| TEQU | `8c289c99` | 6 / 106 | 4,0 | Revue complète et delta final qualifiés. |
| TR87 | `8c289c99` | 6 / 199 | 4,0 | Revue complète et delta final qualifiés. |
| TRCP | `8c289c99` | 6 / 240 | 3,8 | Revue complète et delta final qualifiés. |
| TRIA | `72ce3f1f` | 6 / 119 | 3,0 | Revue complète et delta final qualifiés. |
| VC33 | `db100123` | 7 / 192 | 2,7 sur9b | Revue9b complète ; natifdb100 vérifié ; ultime correction propre en préparation. |
| VOIS | `db100123` | 6 / 196 | 3,9 | Revue complète et delta final qualifiés. |

Pour SS08 et SS09, les463 et739 actions s'accompagnent respectivement d'un et deux resets ; les dossiers historiques comptent464 et741 opérations. Les notes de ces sept jeux n'attestent aucune relecture complète nouvelle.

## Derniers reçus

- **8c289c99** — run[48481924547](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48481924547) : TEQU/TR87/TRCP,18 niveaux/545 actions,30/30tests et typage. Revues finales complètes ; notes4,0/4,0/3,8.
- **2d56bdb4** — run[48482008654](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48482008654) : KATA/CASC/GMAP,18 niveaux/308 actions,51/51tests et typage. KATA etCASC restent à cette source.
- **72ce3f1f** — run[48485082391](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48485082391) : ONDE/TRIA,12 niveaux/163 actions,29/29tests et typage. Revues finales closes.
- **db100123** — run[48486866050](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48486866050) : VC33/VOIS/GMAP,19 niveaux/457 actions,41/41tests et typage. VOIS etGMAP restent à cette source ; VC33 reçoit un dernier complément propre.

Les neuf contrôles par jeu portent sur la source, sa propreté, le démarrage depuisL1, la fin, les commandes, les retours publics, les préfixes de niveau, les budgets et la complétude de l'audit. Les échecs antérieurs restent conservés dans [validation-runs.json](validation-runs.json), notamment KATA599 arrêté après deux actions.

## Exemples liés à leurs preuves

- **MOTO** : les placements nomment la pièce sélectionnée et sa couleur ; les autres plots du plan restent un groupe vérifié distinct du véhicule. Revue complète b60.
- **VALV A26/A42/A57** : les paires d'animation6→7,6→7 et7→8 évitent de comparer deux plateaux où le stockage est vide. La baisse du stockage doit coïncider avec un gain mesuré des récepteurs avant d'affirmer un transfert.
- **GLOB** : «instructions unchanged» devient «instruction shapes unchanged», car le surlignage change ; six Check et six retours proposés relus sur7f.
- **GMAP A66** : «6 additional rooms and10 additional connections» devient «6 additional rooms and1 additional connection.9 possible connections remain unconfirmed.» Le geste suivant utilise cette carte qualifiée. Source et ancres dans [gmap-db100123-field-review.md](gmap-db100123-field-review.md).
- **ONDE A43** : les trois valeurs attendues sont conditionnelles à l'inversion du bouton ; A26/A32/A38/A44 nomment leur Frame1. [Revue](onde-72ce3f1f-review.md).
- **TEQU A4** : l'alignement de la référence autorise le test de combinaison ; A8 conserve l'effet final visuel comme non confirmé. **TR87 A10** : un symbole déjà correct est modifié pour apprendre la transition utilisable sur les autres. [Revue finale](tequ-tr87-8c289c99-review.md).
- **TRIA A110→111** : la nouvelle disposition issue du retour modifie le premier départage réel ; aucune intention antérieure n'est inventée. [Revue](tria-72ce3f1f-field-review.md).

Les raisons structurées manquantes sur les trois prioritaires passent de116 sur F à2, GLOB A74/A75, de producteurs communs. Ce compteur n'accorde aucune admission.

## Preuves récupérées après la coupure

[proof-recovery-manifest.json](proof-recovery-manifest.json) conserve les sources, les1750ancres brutes vérifiées, les comparaisons et les15planches. KATA144, CASC95, GMAP69, ONDE44 etTRIA119 ont exactement les mêmes preuves et images publiques entre les sources comparées. VC33/VOIS ont185/47crops modifiés, tous retrouvés dans les images publiques inchangées. Les clauses, les faits et les images ont des contrôles distincts.

Les réserves d'identité KATA/CASC ouvertes lors de la coupure sont closes par ces vérifications CI. Les suppléments ne changent pas leurs notes. Les images TRIA/GMAP/VOIS ont été inspectées à la source finale. Le contrôle du viewer commun reste une étape d'intégration.

## Producteurs communs et repères de lecture

DICO partage subset-experiment avec LP85 ; le contrôle framed-contact de LS20 sert aussi LS19/WA30/TR87 ; REWI partage stable-reference avec UPST/CATR ; SS06/08/09 partagent la composition d'acteurs avec SS07. Les sources communes n'ont pas été modifiées. Les dossiers et les patches inactifs conservent les faits et les contrats de test.

Ouvertures prioritaires actuelles, en démarrant SIC depuisL1 :
- **MOTO** : L1g3/A3 ; L2g1/A7 etg3/A9 ; L3g1/A14 ; L4g2/A24 ; L6g12–13/A56–57.
- **VALV** : L1g1–4/A1–4, puisg7–10/A7–10 ; L2g3–4/A13–14 etg8/A18 ; L3g8/A26 ; L5g13/A42 ; L6g15/A57.
- **GLOB** : L1g1–4/A1–4 ; L4g1–2/A11–12 ; L6g43–44/A74–75 puisg48/A79.

## Historique

[checkpoint-history-through-ec486ea.md](checkpoint-history-through-ec486ea.md) conserve les anciens points de reprise, leurs sources et leurs prochaines actions telles qu'elles étaient alors. Le présent fichier est le point de reprise courant ; les anciens états ne lui sont pas substitués.


## Arrêt de typage du gel 4c297f14 et reprise ciblée

Le run48493219026, job148969005016, s'est arrêté avant les tests et les jeux : sept diagnostics TS18048 sur deux retours facultatifs du composeur VALV. L'artefact16375856739 conserve ce contrôle, SHA256 `afc21e4cd2fc5dedbcbb76d753086b0c49a8bf487b8b37aaea26e219cc1b2d8c`.

Le correctif du présent commit ajoute deux alias locaux et leurs gardes d'existence, sans changer les phrases ni les décisions. Prochaine action exacte : vérifier le nouveau CI lié à ce gel, avec les mêmes31tests et le même parcours VC33/VALV depuisL1 (13niveaux/249actions attendus), puis relire les textes et les preuves. Aucun résultat natif n'est attribué au SHA4c297f14.


## Contrôle 447ef93c — tests corrigés avant le premier rejeu

Le run48493607838, job148970313031, passe le typage mais s'arrête à29/31tests, avant tout natif. La fixture du test de reprise plaçait sa preuve de calibration dans le futur ; son rejet était correct. Une regex du test du relais entrant traversait la phrase suivante sur la source. Seul le fichier de test est corrigé dans ce commit, avec des références chronologiques et une assertion limitée à la bonne phrase.

Prochaine action exacte : vérifier les31tests puis le premier rejeu VC33/VALV de ce correctif. La source de production reste celle447ef ; le résultat natif devra garder le SHA du nouveau run qui l'exécute effectivement. Les deux arrêts antérieurs n'attestent aucun parcours.


## Rejeu final 8c8add9f — réussite vérifiée

Le run48494141710, job148972083739, réussit : typage et31/31tests ; VC33 7niveaux/192actions, VALV6niveaux/57actions. Les neuf comparaisons par jeu avec F sont vraies. Les249commandes et frames publiques sont inchangées. Les498ancres brutes ont été rehashées ; les249crops retrouvent leurs pixels publics. Le détail est dans [final-followup-native-8c8add9f.json](final-followup-native-8c8add9f.json).

Prochaine action exacte : terminer les verdicts éditoriaux sur8c8add9f, extraire A44/A46/A48 de VALV depuis cet artefact pour vérifier le relais entrant et ses contrôleurs protégés, puis figer le registre et le guide. L'extraction rouvre des preuves existantes ; aucun nouveau jeu n'est lancé.
