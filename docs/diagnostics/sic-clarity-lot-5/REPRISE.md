# SIC clarity — lot 5 — point de reprise

## Point courant au 10 décembre 2026

- Branche : `codex/sic-clarity-lot-5`. Base main/PR318 : `966661d1a2537918c5bb9be20f980efafdabd2ef`.
- Dernière source native entièrement vérifiée : **`b458cf9af5346b6952867536f338bfaabe653128`**, [run48468839997](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48468839997). Typage et27/27tests passent ;18niveaux/193actions identiques à F.
- Nouvelle source corrective sauvegardée : **`b60b274e7b1fc3c1fc09e63a52a676ab9ffd6e36`**, [run48471166084](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48471166084).32/32tests et typage local réussis ; rejeu natif des trois jeux depuis L1 en cours. Ne pas attribuer à cette source les résultats b458 avant lecture de son artefact.
- Intégration main, campagne complète et publication du site différées au rapprochement des cinq lots. Aucun nouvel Observed propre au lot n’est encore raccordé au renderer commun ; aucune admission blanche automatique.

**Prochaine action exacte :** lire le résultat et télécharger l’artefact du run48471166084, vérifier son SHA256 puis `priority.jsonl.comparison.json`. Comparer Why/Check/Observed modifiés au reçu b458 et à l’hérité de la même action, notamment MOTO placements, VALV2–4/10/26/42/57 et GLOB placements1/3/5/7/9/11. Vérifier les preuves de libération VALV6→7 et7→8. Ensuite geler/rejouer **CASC puis GMAP** en série ; DICO est une proposition commune à cause du consommateur LP85.

## Résultats vérifiés sur b458cf9

| Jeu | Niveaux / actions | Actions par niveau | Why structurés manquants | Note actuelle / portée relue |
|---|---|---|---|---|
| MOTO |6/6,57|6,7,9,11,11,13|0, contre57 sur F|3,7/5 ;57actions/171champs, preuves ciblées12actions|
| VALV |6/6,57|10,8,8,3,13,15|0, contre57 sur F|3,0/5 ;57actions/171champs, comparaisons d’animation ciblées|
| GLOB |6/6,79|4,2,4,2,19,48|2, comme F|3,2/5 ;79actions/237champs, images1/2/11/12|

Ces notes provisoires évaluent les phrases effectivement composées au SHA indiqué. Les propositions Observed non raccordées restent séparées et ne sont pas créditées au renderer actuel. La présence de116→2 raisons manquantes n’est pas un critère de passage en blanc. Les décisions par champ, textes exacts et localisateurs de preuves sont dans les fichiers `moto-b458cf9-*`, `valv-chronological-review.*`, `glob-b458cf9-field-review.*`.

- Source F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run48395000648. Comparaison complète commandes/retours publics et chaque préfixe de niveau : réussie pour les trois jeux.
- Artefact b458 :16365575707,11231922octets, SHA256`e15fc0328b42789d61f260159ebe99d2574a67686a4735ec40fab02a74a72754`. Journaux bruts dans l’artefact uniquement ; reçus condensés dans `priority-b458cf9-receipts.json`.
- Empreinte source b458 :`103b98bf378e72ddaa377ae255b04c3ab4502a6e08c925c5060968b8279c913b`.
- Couverture structurelle des moments décisifs : MOTO45/45, VALV23/23, GLOB24/27. Calcul par le sélecteur officiel, reproductible avec `scripts/sic-clarity-lot-5-quality.mjs` ; données dans `priority-b458cf9-decisive-coverage.json`. Cette mesure ne qualifie pas la clarté des textes.

## Corrections de la nouvelle source b60b274e

- **MOTO** : remplace le pronom ambigu «Move it» par la pièce sélectionnée et sa couleur. Pour5poteaux ou plus, Check/Observed disent «the other pieces of the planned layout» ; les coordonnées individuelles restent dans les faits et la préservation exige toujours le retour mesuré. Le véhicule blanc n’appartient pas à ce groupe.
- **VALV** : rétablit la répétition de direction A2, les apparences de référence A3/A4 et le contrôle aligné acquis. Pour les libérations A26/A42/A57, compare le stockage plein à sa vidange dans l’animation, au lieu de comparer avant-action/fin où il est vide deux fois. La preuve visuelle utilise la même paire de frames que la phrase. Sans témoin plein et gain d’un récepteur, aucun transfert stockage→récepteurs n’est affirmé. Exemples/faits/offsets dans `valv-return-fixes.*`.
- **GLOB** : précise que les **formes** des instructions restent identiques lors du placement ; leur surlignage change réellement. Le test contrôle cette distinction. Le résultat ne doit donc plus promettre des instructions inchangées dans tous leurs attributs.

Exemple VALV A2, candidat Observed : «The filled span ... changed from4pixels to7pixels.» devient une mesure suivie de «The change ... repeated the direction of the first change.» Le retour répond ainsi à la question du deuxième essai et permet de comprendre pourquoi l’inversion est le test suivant. Les chaînes exactes avec espaces, positions et preuves sont dans le JSON, pas recomposées depuis ce résumé.

## Séries restantes et propriété des producteurs

L’inventaire initial des18jeux et55actions F a été relu avant tout nouveau rejeu (`remaining-inventory.*`). Aucune note historique de ces jeux n’a encore été relevée.

| Série | État et prochaine vérification |
|---|---|
| CASC,DICO,GMAP |CASC/GMAP producteurs propres et tests prêts localement ; prochain gel natif. DICO : helper/tests et patch de producteur commun, sans raccord actif.|
| GRAV,KATA,LS20 |GRAV/KATA en préparation ; LS20 framed-contact partagé, proposition commune.|
| ONDE,REWI,RSWP |ONDE en préparation ; REWI et RSWP conservés en propositions communes.|
| SS06,SS08,SS09 |Dossiers de cas/tests pour observed-actor-composition partagé avec SS07.|
| TEQU,TR87,TRCP |Reçus/échantillons lus ; producteurs propres à examiner, sans modifier les rationales communes.|
| TRIA,VC33,VOIS |Reçus/échantillons lus ; acteurs, bandes et population propres à examiner.|

`f-family-ownership.json` recense les consommateurs observés dans109reçus F. Il interdit de traiter comme exclusifs : subset-experiment(DICO/LP85), framed-contact(LS20/LS19/WA30/TR87), stable-reference(REWI/UPST/CATR), observed-actor-composition(SS06/07/08/09). Les changements de grammaire, renderer et producteurs partagés sont remis comme patches/cas/tests pour l’intégration commune ; aucun raccord silencieux.

## Limites et corrections de qualification antérieure

- Premier gel de1ed37a : typage échoué, pas de résultat natif.
- Gel aaba4cd8 :18niveaux/193actions natifs exacts, mais19/20tests seulement. Le pipeline tee masquait une assertion d’accord verbal. Le workflow b458 utilise bash/pipefail ; il passe27/27. L’archive aaba reste inchangée et sa revue MOTO est conservée séparément.
- L’ancien report concaténait les alternatives de `resultClauses`. Le viewer en choisit une. Les doublons de cet export ne prouvaient donc pas un défaut UI. Le report b458 exporte les alternatives séparément.
- GLOB74/75 conserve deux Why absents dans un producteur commun. Les pertes communes restantes (sélection, comparaisons, témoins de commandes et condition gagnante exacte) sont ancrées dans `glob-review.md` et la revue79actions.
- Des images de preuves ont été inspectées directement. Aucun contrôle de l’ensemble du viewer livré n’est revendiqué ; la publication est différée.

## Actions exactes à ouvrir dans Playground

Lancer chaque jeu en modeSIC depuis L1 ; les numéros A ci-dessous sont globaux dans cette session. Les trajectoires b458 sont identiques à F. Revalider sur b60 avant livraison finale.

- **MOTO** : L1 A1–6 ; L2 A7 (réemploi) ; L3 A14 (ordre des placements) ; L6 A45 (nouvelle disposition), A55–57 (dernier placement et sortie).
- **VALV** : L1 A1–4 (variation, répétition, inversions), A10 (limite de la victoire) ; L3 A26, L5 A42, L6 A57 (stockage plein puis libération).
- **GLOB** : L1 A1–4 (placement puis essai), L4 A11–12 (redirection), L6 A74–75 (lacunes communes maintenues orange), A79 (victoire et condition encore ouverte).

Après chaque série : sauvegarder la source réellement rejouée, le résultat, les exemples hérités/composés, les verdicts séparés et la prochaine action exacte. Garder les journaux complets dans les artefacts.
