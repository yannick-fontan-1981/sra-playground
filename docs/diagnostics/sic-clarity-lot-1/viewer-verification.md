# Viewer du lot 1 — vérification conservée

## Première tentative : diagnostic exact

Source du rendu `bdb0710f3edf409b1414bfb6a23c8705dc6b1b7b`, run [48471125787](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48471125787). Les trois contre-épreuves d’admission réussissent ; le contrôle navigateur s’arrête avant sa première action sur la comparaison du lien de preuve KLOT. Aucune des 12 actions, 36 phrases ou 24 images n’est alors déclarée vérifiée.

Le SHA-256 du fichier gzip stocké est `e85e8318e6c676c6fd5056835374bcfe6a4876d90c319ae0e6cb8a58abc1e711`. Celui de son contenu décompressé est `40c22655a2324dfbaf7ce0bd0fbdd79e440c7bdecd0be992dda098e6ad587bf1`, exactement le contenu reçu par Playwright. Son API décode le Content-Encoding HTTP avant de fournir le corps. Le contrôle était donc erroné, sans divergence des preuves. L’artefact de cette tentative est `16366506290`, empreinte de l’archive `2f5c0922fa4060cb795698aadbaeebec506ad49f89fe3f1f2957588cb802c663`.

## Correction et prochaine action

Le test exige un Content-Encoding reconnu, compare exactement la représentation reçue à celle du fichier sous cet encodage et conserve les deux empreintes dans le rapport. Il ne se contente pas d’une égalité de JSON. Le chargement du viewer prend déjà en charge les octets gzip ou décodés selon leur signature ; aucune modification de son texte, de ses admissions ou de ses images n’est nécessaire pour cette correction.

Demande `priority-viewer-02-http-content-encoding`, prochain SHA de rendu = commit qui contient la demande. **Lire le nouveau run, télécharger les 12 captures et le rapport, vérifier visuellement leur lisibilité avant d’annoncer la réussite.** Aucun rejeu moteur n’est déclenché.
