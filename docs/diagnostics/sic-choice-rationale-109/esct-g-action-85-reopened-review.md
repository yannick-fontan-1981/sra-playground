# ESCT G — Why 85 rouvert et conservé en orange

**Seul le Why de l’action 85 est suspendu.** Son ancienne phrase, plus directe sur le signal attendu et le moment de libérer la pièce, reprend la place du candidat G. Check et Observed restent blancs. La correction ne réécrit aucun producteur ni aucune preuve native.

- Source native G inchangée : `81e97572a31cb2b1592d21ab0f71e86de0d32066`.
- Admission précédente : `6f7c4cda8648ab2e91ac9b6a4273764de80da0fc`.
- Admission corrective : à figer par la coordination après cette vérification du checkout. Les compteurs ci-dessous ne sont pas attribués au SHA précédent.
- À ouvrir : **ESCT, niveau 5, action globale 85, geste 9 du niveau**.

## Ancienne et nouvelle décision éditoriale

Le jugement précédent était `accept`, avec `understandableWithoutProofPanel=true` et `improvesExplanation=true`. Il est conservé intégralement dans `finalReviewPreviousJudgment` du paquet de notes, puis recopié dans les comparaisons produites par le compilateur. La nouvelle décision est `hold` pour ce Why uniquement. L’anglais est grammaticalement possible et l’AST est fidèle aux faits ; la clarté relative pour un débutant n’est plus établie.

**Phrase héritée désormais conservée en orange :**

> The next-position mark now points through the new opening. This is the cue SIC was waiting for before releasing the marked piece.

**Candidat G refusé, conservé pour comparaison :**

> The small mark of the green marked piece at row 4, column 5 points through the new passage at row 4, column 5. The last mark allows the release of the green marked piece at row 3, column 5.

L’ancien texte dit que le repère de prochaine position pointe **maintenant** dans l’ouverture et que SIC attendait **ce signal** avant de libérer la pièce. Le candidat ajoute la couleur et les coordonnées, mais «at row 4, column 5» peut se rattacher spontanément à «piece». Le lecteur peut alors croire que la pièce est en (4,5), puis rencontrer (3,5) dans la phrase suivante. «The last mark allows» exprime aussi moins directement le changement qui vient de lever l’attente. Ce coût de compréhension ne constitue pas une amélioration relative suffisante pour conserver le blanc.

## Les faits et l’AST restent cohérents

Le préétat après 84, capturé avant 85, contient une grille de largeur 12, `before.carrier=28` et `before.cue=40`. La pièce verte est donc en **ligne 3, colonne 5** ; son petit repère est en **ligne 4, colonne 5**. Dans la première phrase, `subject.head=mark` porte la localisation (4,5), tandis que son sous-nœud `of.head=piece` n’a pas de localisation. La seconde phrase situe explicitement cette pièce en (3,5).

Le problème est ainsi une ambiguïté de rattachement dans l’anglais rendu. La correction ne prétend pas que le reçu déplace la pièce avant l’action. Le retour 84 donne le nouveau repère ; Space 85 teste la libération ; seul le retour 85 établit l’arrivée de la pièce dans le passage. Les trois plages de journaux de 85 correspondent aux SHA-256 indexés dans la preuve native.

## Delta vérifié sur les 942 champs

| Jeu | Champs blancs avant | Champs blancs après | Orange avant | Orange après |
| --- | ---: | ---: | ---: | ---: |
| FT09 | 225 | 225 | 0 | 0 |
| SPOR | 304 | 304 | 59 | 59 |
| ESCT | 230 | 229 | 124 | 125 |
| **Total** | **759** | **758** | **183** | **184** |

Les **941 autres champs conservent exactement leur statut et leur texte**. Aucun champ affiché n’est absent. Pour ESCT, la répartition est désormais :

| Canal | Blanc | Orange |
| --- | ---: | ---: |
| Why | 39 | 79 |
| Check | 101 | 17 |
| Observed | 89 | 29 |

Les 12 actions prioritaires initiales ne comprennent pas 85 : leurs 36 champs restent à 29 blancs et 7 orange. Le correctif a été évalué sans maintenir artificiellement le total initial de blancs.

## Vérifications

Les compilateurs existants ont produit le catalogue ESCT, sa copie active et les deux registres communs. Aucun compilateur n’a été modifié. Le contrôle compare les 942 lignes projetées et trouve un seul changement : `ESCT:5:85:reason`, de `composed_qualified` vers `prewritten`, avec la phrase héritée exacte. Les empreintes contrôlées de 25 fichiers producteurs restent identiques à la source native G. La preuve ESCT compressée est inchangée octet pour octet.

Les **deux tests ciblés passent** : provenance immuable de F et obligation de jugements natifs séparés pour G ; admission ESCT, maintien des 20 escortes, repli exact de Why 85 et conservation indépendante de ses Check/Observed blancs. Le test existant est mis à jour de 40/78 à 39/79 pour les Why ; les autres compteurs restent identiques. Les journaux et empreintes du contrôle sont conservés dans le [rapport JSON](esct-g-action-85-reopened-review.json).

Les notes restent **FT09 4,5/5 ; SPOR 3,9/5 ; ESCT 3,4/5**, sur les lectures locales complètes L1–L6 rattachées à `81e97572`. Les fichiers de notes de qualité sont identiques à ceux du gel précédent. Cette correction d’admission ne produit pas une nouvelle note ni un nouveau parcours.

## Fichiers du correctif

- `docs/diagnostics/sic-choice-rationale-109/esct-g-editorial-review-notes.json`
- `docs/diagnostics/sic-choice-rationale-109/esct-g-editorial-comparisons.json`
- `docs/diagnostics/sic-choice-rationale-109/review-esct-candidate-g.json`
- `docs/diagnostics/sic-choice-rationale-109/review-esct.json`
- `scripts/sic-choice-rationale-reviewed.json`
- `src/sic/choice-rationale-reviewed.json`
- `tests/sic-esct-g-escort-admission.test.mjs`

Les deux rapports `esct-g-action-85-reopened-review.md` et `.json` complètent ces sept fichiers modifiés. Les rapports précédents de gel restent l’historique du registre `6f7c4cda` ; ce document explique le changement ultérieur.

## Prochaine action

Figer le SHA d’admission correctif, régénérer les trois projections en lui attribuant ce SHA et contrôler dans le viewer **Why 85 orange, Check 85 blanc, Observed 85 blanc**, ainsi que l’affichage du candidat refusé en mode comparaison. Une amélioration future devra rendre l’emplacement du repère non ambigu et conserver le lien explicite entre le signal nouveau et le moment de libération, puis obtenir sa propre preuve de source.
