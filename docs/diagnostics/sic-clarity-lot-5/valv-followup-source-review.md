# VALV — dernier correctif propre, avant rejeu

La base relue reste `b60b274e7b1fc3c1fc09e63a52a676ab9ffd6e36` : 57 actions, 171 champs courants et 57 candidats Observed séparés. Les notes de cette base ne sont pas révisées par cette lecture source.

## Gel préparé

| Fichier | Blob final |
| --- | --- |
| `src/sic/field-isolation.ts` | `ab2b13b0e7d65cd7b654e0ce574f8df195d59147` |
| `src/sic/field-isolation-clarity.ts` | `807a145d69b3ef6232bd5342e81e83252a07fb32` |
| `tests/sic-field-isolation-clarity.test.ts` | `c4425c00bc994918ef53228f49da58a17dba7549` |

**17 tests VALV attendus.** Contrelecture indépendante favorable après correction de deux contre-exemples : aucun prochain geste autorisé après un retour rejeté ; référence de calibrage prise avant le changement de niveau. Le test de suivi traverse le vrai `propose`, la capture du certificat, `splitNativeState` / `hydrateNativeState`, `record` depuis la proposition hydratée, puis un second cycle de sauvegarde.

Aucune exécution locale, aucun typecheck ou résultat natif nouveau n'est revendiqué. Le coordinateur fige avec VC33 puis rejoue les deux jeux depuis le niveau1. Les producteurs communs et le registre d'admission restent inchangés.

## Les liens corrigés

| Actions Playground | Ancienne lacune constatée sur b60 | Intention du texte et fait conservé |
| --- | --- | --- |
| L1 A6–10 | Le Why revenait toujours à la rotation A5 ; Check demandait les deux champs actifs. | Le résultat précédent sous la commande a préservé l'isolé. Une variation d'un seul champ actif suffit : A8 réserve13→8, autres champs inchangés. |
| L2 A11 | Le rôle du relais restait implicite. | Taille du relais courant conforme au calibrage ; `calibrationRef` pointe vers le retour acquis avant la frontière, pas vers un essai antérieur fictif du contrôle courant. |
| L2 A13–15, A18 | La promesse de livraison masquait l'amorçage. | Source42→36→30 ; relais49→21→0 vides ; récepteurs81 inchangés. Le relais se remplit d'abord. A18 ne vise que le récepteur(48,7). |
| L3 A25–26 ; L5 A40–42 ; L6 A55–57 | Les comptes vides n'expliquaient pas la condition suivante. |18→9 vides signifie davantage de stockage rempli et atteint la limite9.18→10 reste au-dessus. Une baisse de source seule ne prouve aucune réception. |
| L5 A41–42 ; L6 A56–57 | Le second essai répétait le même Why sans citer l'absence de sortie. | Le précédent retour montre source8→4, stockage9 inchangé, récepteurs81 inchangés. La libération reste non confirmée ; le seuil est encore satisfait. |
| L5 A30 ; L6 A43 | L'outlet avait perdu son caractère visuel utile. | Le motif vient du détecteur `gratedOutlets` déjà utilisé ; son contrôle est situé et distingué des autres branches. |
| L6 A44, A46–48 | La paire était un compte anonyme ; le changement du relais entrant était seulement affirmé. | Les orientations de la paire et les pixels du relais entrant sont relus avant/après. Stockage54 et récepteurs81 conservés restent visibles dans le candidat. |

Les nouveaux cadrages incluent les contenus de toutes les zones nommées, le relais entrant, sa paire et les contrôles des récepteurs. Une protection proposée après saturation cite ainsi un contrôle réellement présent dans la preuve.

## Invariants et négatifs

Le sélecteur, le matcher, les acquisitions et les décisions restent ceux de la base. Les nouveaux faits sont des métadonnées d'explication conservées par la famille. La continuation exige un résultat accepté par `supplyOutcome` ; un cycle inchangé, un résultat inconnu ou un retour rejeté n'autorise ni recharge ni fermeture protectrice.

Les témoins terminaux de b60 restent le contrat à préserver : A26/A42 frames6→7, A57 frames7→8 ; stockage0→9 vides et gain des récepteurs81→63. Aucun transfert n'est déduit d'un compteur officiel, d'une source qui baisse seule, d'un témoin absent ou d'une scène déjà remplacée.

## Prochaine action exacte

Freeze the three source blobs with final VC33; run the 17 VALV plus 11 VC33 family tests, global typecheck, then VC33+VALV native from level1. Compare VALV public commands/frames/palette to b60 and VC33 to db100. Review all changed Why/Check/typed candidates in chronological order, verify proof crops and VALV frames6→7 /6→7 /7→8, then update source-bound ledgers and scores. Actual Observed stays orange until shared integration.

Les avant/après complets de la base, localisateurs d'audit, références et tests associés sont conservés dans `valv-followup-source-review.json`. Le texte nouveau sera cité comme anglais effectivement composé seulement après réception du rejeu.
