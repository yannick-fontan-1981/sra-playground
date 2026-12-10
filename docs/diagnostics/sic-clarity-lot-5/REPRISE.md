# SIC — lot 5 — point de reprise

## État courant au 10 décembre 2026

Branche `codex/sic-clarity-lot-5`, issue de main/PR318 `966661d1a2537918c5bb9be20f980efafdabd2ef`. Référence F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run 48395000648. Intégration main, campagne complète et publication du site différées au rapprochement des cinq lots.

| Série | Source et résultat vérifié | Relecture / prochaine action |
|---|---|---|
| MOTO, VALV, GLOB | **b60b274e7b1fc3c1fc09e63a52a676ab9ffd6e36**, run48471166084 ; 18 niveaux,193 actions exacts F ;32 tests et typage réussis. |579 champs relus avec reprise contrôlée de b458. MOTO3,9/5, VALV3,0/5, GLOB3,2/5. Corriger la portée grammaticale de6 Check GLOB lors d’un prochain gel.|
| CASC, DICO, GMAP | **899b8ac5ebb04846ad000d3fe9f085180d71cbe1**, run48471697282 ; CASC6/95 et GMAP6/69 exacts F ;27 tests et typage réussis. |CASC/GMAP en relecture chronologique. DICO proposé pour intégration commune, sans modification active de subset-experiment.|
| GRAV, KATA, LS20 | **9b27c536429fcab5c009e4978967ba2e03a995c0**, run48473338103 réussi ;12 niveaux/224 actions exactsF,11 tests+typage. Les retours typés étaient absents du reçu (mauvaise clé). Correction transport **efef857a2c3e5262a097c8e59e67a1f1099460f9**, run48474888179 réussi ; artefact à relire. |Relire les retours efef ; la relecture complète9b a détecté des liens causaux propres GRAV/KATA à préciser. LS20 partagé : dossier de cas/tests, sans raccord actif.|
| ONDE, REWI, RSWP |**02450a0b3317f906996c48ea1f7df912b9d814ac**, run48474123801 réussi ; ONDE6/44 exactF,15 tests+typage. |Correction ONDE à faire : comparaison des layouts sensible à l’ordre des propriétés, qui rejette à tort certaines jauges. Aucun crédit Observed pour ces retours. REWI/RSWP restent des propositions communes.|
| SS06, SS08, SS09 |12 paires F conservées dans ss-common-cases ;4 contrats de tests proposés. |Intégration commune avec SS07 ; aucune modification active ni hausse de note.|
| TEQU, TR87, TRCP |Sources propres dans ce gel ; TEQU/TR87 :11 tests et typage ciblé réussis. TRCP :8 tests ciblés réussis après dernière tournure. |Lire le run déclenché par ce gel, puis relire les reçus depuisL1 avant toute note.|
| TRIA, VC33, VOIS |VC33/VOIS sources prêtes ;11 tests et typage réussis. TRIA à préparer. |Rejeu après gel de la série et lecture des cas existants.|

**Prochaine action exacte :** vérifier l’artefact efef857a (run48474888179), puis les reçus TEQU/TR87/TRCP du présent gel. Regrouper les corrections chronologiques CASC/GMAP avec la portée GLOB ; regrouper les corrections GRAV/KATA avec le retour ONDE. Conserver les preuves antérieures liées à leur SHA. Le fichier `validation-runs.json` garde l’historique des validations.

## Prioritaires — derniers résultats et limites

Le rejeu b60 conserve MOTO57 actions `[6,7,9,11,11,13]`, VALV57 `[10,8,8,3,13,15]`, GLOB79 `[4,2,4,2,19,48]`. Les commandes, les retours publics, tous les préfixes de niveau et les budgets correspondent à F. Aucun choix invalide, preuve future, étrangère ou non traçable dans ces reçus. Les Why structurés manquants passent de116 sur F à2 : GLOB A74/A75, producteur commun. Ce compteur ne vaut pas admission.

| Jeu / source b60 | Why / Check acceptables | Observed courant / proposé | Note du composé courant |
|---|---|---|---|
| MOTO |57/57 ;57/57|0/57 ;57/57 proposés pour le raccord commun|3,9/5|
| VALV |43/57 ;41/57|0/57 ;36/57 proposés,21 réserves subsistent|3,0/5|
| GLOB |Verdicts237 champs dans glob-b60b274e-field-review.json|Retours propres séparés ;lacunes communes conservées|3,2/5|

Les notes concernent les textes effectivement composés, avec la portée et les axes dans les revues. Aucun Observed propre au lot n’est encore raccordé au renderer commun ; aucun blanc n’est accordé automatiquement. Les textes hérités gardent leur rôle tant qu’une perte utile ou une question importante subsiste.

### Exemples corrigés, liés aux preuves

- **MOTO** : «Move it» devient la pièce sélectionnée et sa couleur. Pour de grandes dispositions, «the other pieces of the planned layout» évite une liste répétée tout en conservant chaque position dans les faits. Le test exige la préservation mesurée des autres plots ; le véhicule n’appartient pas à ce groupe.
- **VALV A2–4** : les variations sont reliées à la première direction mesurée puis aux apparences de référence retrouvées. Le lecteur voit pourquoi SIC tente l’inversion, puis le contrôle aligné.
- **VALV A26/A42/A57** : une comparaison début/fin voyait le stockage vide deux fois et parlait à tort de la source. Les frames6→7,6→7 et7→8 montrent le stockage0→9 pixels vides et les récepteurs81→63. Phrase et image utilisent cette même paire. Sans stockage plein suivi d’un gain récepteur, aucun transfert stockage→récepteurs n’est affirmé.
- **GLOB placements** : «instructions unchanged» devient «instruction shapes unchanged», car le surlignage change. La coordination avec «and the other nodes» doit encore être séparée en deux phrases pour supprimer une ambiguïté de portée ; les6 Check restent orange.

Les fichiers `moto-b60b274e-*`, `valv-b60-review.*` et `glob-b60b274e-*` conservent les textes exacts, verdicts séparés, offsets, empreintes et nouvelles ancres. Les revues aaba/b458 restent distinctes ; aucun résultat ultérieur ne leur est attribué.

## Artefacts et méthode

- b60 : artefact16364979992,11267788 octets, SHA256`978239c9d87ad20e0a730df00e902a9d9007302f9e37a5bd41a4c3747f5355f6` ; empreinte source`595b222c76c95c33298825532375f0f2ecb2f739975dc2264464cee26487c4d5`.
- Série2/899 : artefact16365923723,12001916 octets, SHA256`11169b8f37da7c1638ebdee25ae3b8e82dd6731245839dff238e3f76c9a49446` ; empreinte source`c0d5f1c8a436474ab663fdc89f7a88ebd143894901bc8867c00375ee9ec58fef`.
- Reçus condensés : `priority-b60b274e-receipts.json`, `series-2-899b8ac5-receipts.json`. Journaux complets dans les artefacts, pas dans le chat.
- Couverture structurelle prioritaire : MOTO45/45, VALV23/23, GLOB24/27. Calcul reproductible par `scripts/sic-clarity-lot-5-quality.mjs <dossier> [stem]`, données decisive-coverage sauvegardées. La présence structurelle ne qualifie pas la clarté.
- Des preuves visuelles ont été inspectées directement ; aucune vérification complète d’un viewer livré n’est revendiquée. Site non publié, par instruction explicite.

## Propriété des producteurs et remises communes

L’inventaire initial des18 autres jeux et55 actions F a été lu avant tout nouveau rejeu (`remaining-inventory.*`). `f-family-ownership.json` recense les consommateurs des109 reçus F : DICO/subset-experiment sert aussi LP85 ; framed-contact LS20 sert LS19/WA30/TR87 ; stable-reference REWI sert UPST/CATR ; observed-actor-composition SS06/08/09 sert SS07. Ces producteurs restent inchangés. Les corrections de grammaire et du renderer sont remises en cas/tests ou patches pour le rapprochement commun.

## Contrôles historiques à ne pas réinterpréter

Premier gel de1ed37a : typage échoué avant le natif. Gel aaba4cd8 :18 niveaux/193 actions natifs exacts, mais19/20 tests ; tee masquait un échec d’assertion grammaticale. Le workflow a été corrigé avec bash/pipefail, puis b458 a passé27/27 et b60 a passé32/32. L’ancien report concaténait des candidats Observed alternatifs ; ce doublon n’était pas un défaut UI démontré. Le report actuel les garde séparés.

## Actions exactes à ouvrir dans Playground

Démarrer en mode SIC depuis L1. A désigne le compteur global de la session ; g désigne le geste du niveau.

- **MOTO** : L1 g3/A3 ; L2 g1/A7 et g3/A9 ; L3 g1/A14 ; L4 g2/A24 ; L6 g12/A56 et g13/A57.
- **VALV** : L1 g1–4/A1–4 puis g10/A10 ; L3 g8/A26 ; L5 g13/A42 ; L6 g15/A57.
- **GLOB** : L1 g1–4/A1–4 ; L4 g1–2/A11–12 ; L6 g43–44/A74–75 puis g48/A79.
- **CASC/GMAP** : fournir les repères définitifs après la revue899 ; parcours natifs déjà vérifiés, notes inchangées à ce stade.

Après chaque série, sauvegarder le SHA réellement rejoué, le résultat, les exemples avant/après avec preuves et la prochaine action exacte. Seule une relecture explicite peut faire progresser la note.
