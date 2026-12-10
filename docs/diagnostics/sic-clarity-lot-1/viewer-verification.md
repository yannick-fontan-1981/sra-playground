# Viewer du lot 1 — vérification conservée

## Première tentative : diagnostic exact

Source du rendu `bdb0710f3edf409b1414bfb6a23c8705dc6b1b7b`, run [48471125787](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48471125787). Les trois contre-épreuves d’admission réussissent ; le contrôle navigateur s’arrête avant sa première action sur la comparaison du lien de preuve KLOT. Aucune des 12 actions, 36 phrases ou 24 images n’est alors déclarée vérifiée.

Le SHA-256 du fichier gzip stocké est `e85e8318e6c676c6fd5056835374bcfe6a4876d90c319ae0e6cb8a58abc1e711`. Celui de son contenu décompressé est `40c22655a2324dfbaf7ce0bd0fbdd79e440c7bdecd0be992dda098e6ad587bf1`, exactement le contenu reçu par Playwright. Son API décode le Content-Encoding HTTP avant de fournir le corps. Le contrôle était donc erroné, sans divergence des preuves. L’artefact de cette tentative est `16366506290`, empreinte de l’archive `2f5c0922fa4060cb795698aadbaeebec506ad49f89fe3f1f2957588cb802c663`.

## Correction et prochaine action

Le test exige un Content-Encoding reconnu, compare exactement la représentation reçue à celle du fichier sous cet encodage et conserve les deux empreintes dans le rapport. Il ne se contente pas d’une égalité de JSON. Le chargement du viewer prend déjà en charge les octets gzip ou décodés selon leur signature ; aucune modification de son texte, de ses admissions ou de ses images n’est nécessaire pour cette correction.

Demande `priority-viewer-02-http-content-encoding`, prochain SHA de rendu = commit qui contient la demande. **Lire le nouveau run, télécharger les 12 captures et le rapport, vérifier visuellement leur lisibilité avant d’annoncer la réussite.** Aucun rejeu moteur n’est déclenché.

## Deuxième tentative vérifiée

Source du rendu **`4a2f94be9b65e2c9fbddadb59c9a57bbbc9ca85c`**, [run 48472069950](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48472069950). **12 actions, 36 champs, 24 images, 12 liens vérifiés**, aucune erreur de page. Chaque canal restitue son ancien et son nouveau texte exact, avec sa couleur indépendante. Chaque pixel des deux images correspond aux matrices et à la palette du reçu. Les liens ont le contenu attendu sous leur encodage HTTP déclaré. La navigation suivante et l’accès au Resolution Summary normal passent sur les 12 actions.

Les 12 captures intégrales ont ensuite été inspectées visuellement : texte lisible, aucune phrase tronquée, deux plateaux dans l’ordre avant/après, séparation des canaux et des verdicts. Les notes de revue sont distinctes des candidats. Le contrôle ne modifie aucune admission. Les sources natives restent `0ebd49b4` pour KLOT/GORI et `475de557` pour REGN.

Rapport, captures et empreintes : `viewer-4a2f94be/`. Archive `16366643415`, SHA-256 `c4951c71d8a621d4c45f641c72935bad38f05a1dfd9928fd87959c997cc59d98`. Le défaut de comparaison HTTP de la première tentative est résolu ; aucun moteur n’a été rejoué par ce contrôle.
