# Candidate G — registre d’admission figé et trois projections reproduites

## Résultat vérifié

Le registre est figé sur **`6f7c4cda8648ab2e91ac9b6a4273764de80da0fc`**. Les preuves natives restent liées à **`81e97572a31cb2b1592d21ab0f71e86de0d32066`**. La recompilation reproduit exactement, octet pour octet, les deux fichiers du registre présents dans le commit d’admission. Aucun producteur de phrase, catalogue ou jugement éditorial n’a été modifié pour cette opération.

Les trois projections reproduisent **759 champs blancs, 183 orange, zéro absent**, sur **314 actions et 942 champs**. Les **180 refus explicites** sont conservés, ainsi que les **trois Why SPOR** approuvés mais suspendus par les collisions de gardes avec leurs retests refusés. Les **17 Check ESCT sans composition** gardent leur ancienne phrase en orange.

| Jeu | Actions | Why blanc / orange | Check blanc / orange | Observed blanc / orange | Total blanc / orange | Note G conservée |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| FT09 | 75 | 75 / 0 | 75 / 0 | 75 / 0 | 225 / 0 | 4,5/5 |
| SPOR | 121 | 89 / 32 | 102 / 19 | 113 / 8 | 304 / 59 | 3,9/5 |
| ESCT | 118 | 40 / 78 | 101 / 17 | 89 / 29 | 230 / 124 | 3,4/5 |
| **Total** | **314** | **204 / 110** | **278 / 36** | **277 / 37** | **759 / 183** | — |

Les notes proviennent des lectures intégrales L1–L6 sur le SHA natif G. Elles n’évaluent ni le nombre de champs blancs ni une nouvelle exécution. Les 106 autres notes conservent leur source F et leur périmètre par échantillons.

## Identité du registre

| Fichier | Blob Git au SHA d’admission | SHA256 des octets |
| --- | --- | --- |
| `scripts/sic-choice-rationale-reviewed.json` | `76dcd7e7263ce6792ae33d4d8cbcef9ada2e3577` | `19c7084c8fa5dd62857879059e266aaa30f38bec3e5b631440c62e7b0f05dba7` |
| `src/sic/choice-rationale-reviewed.json` | `1b023242887e278b1df5af2b4eb2f3f607fb2a87` | `beaba2061bcc3586578cad266d25e49c369c8dabe9071534f182099fe51b6305` |

L’empreinte du registre compilé puis lié aux producteurs natifs G est **`4c074e651407f81b8fc8e76257893c18505286897a4c66904cb8fceecedae61b`**. Les trois projections portent cette même empreinte et `admissionSourceSha=6f7c4cda8648ab2e91ac9b6a4273764de80da0fc`. Le compilateur n’exclut aucune variante supplémentaire pour divergence avec les producteurs G. Les deux catalogues globaux `review-root.json` et `review-architecture-b.json` restent absents, comme dans ce commit : le présent gel ne qualifie pas une campagne globale.

Le [manifeste complet](candidate-g-admission-freeze.json) conserve les empreintes des preuves natives, des comparaisons, des outils et des trois sorties. Il vérifie également que toutes les entrées lues sont identiques à celles du commit d’admission.

## Actions prioritaires attendues dans le viewer

Chaque ligne suit l’ordre **Why / Check / Observed**. Ce tableau est une attente dérivée de la projection ; le contrôle navigateur des textes, images et liens reste une preuve distincte.

| Jeu | Niveau | Action globale | Why | Check | Observed |
| --- | ---: | ---: | --- | --- | --- |
| FT09 | 6 | 63 | blanc | blanc | blanc |
| FT09 | 6 | 64 | blanc | blanc | blanc |
| FT09 | 6 | 75 | blanc | blanc | blanc |
| SPOR | 2 | 23 | orange | orange | blanc |
| SPOR | 3 | 31 | blanc | blanc | blanc |
| SPOR | 4 | 48 | blanc | blanc | blanc |
| ESCT | 3 | 40 | orange | blanc | blanc |
| ESCT | 5 | 81 | orange | blanc | blanc |
| ESCT | 5 | 82 | orange | blanc | blanc |
| ESCT | 5 | 83 | orange | blanc | blanc |
| ESCT | 5 | 84 | blanc | blanc | blanc |
| ESCT | 6 | 115 | orange | blanc | blanc |

Les 12 actions représentent **36 champs : 29 blancs et sept orange**. Les Why SPOR 23, 70 et 83 restent suspendus ; seul 23 appartient à ce contrôle prioritaire. Les deux autres suspensions demeurent visibles dans la projection complète.

## Reproduction

Depuis un checkout du SHA d’admission figé, exécuter les trois commandes suivantes. Le script refuse un texte composé différent, une ancienne phrase prise sur une autre action, une preuve utilisée avant sa capture ou l’admission d’un champ refusé. Il ne rejoue aucun jeu.

```bash
node scripts/project-sic-native-editorial-admission.mjs docs/diagnostics/sic-choice-rationale-109/ft09-g-editorial-source-proof.json.gz docs/diagnostics/sic-choice-rationale-109/ft09-g-editorial-comparisons.json docs/diagnostics/sic-choice-rationale-109/ft09-g-live-admission-projection.json
node scripts/project-sic-native-editorial-admission.mjs docs/diagnostics/sic-choice-rationale-109/spor-g-editorial-source-proof.json.gz docs/diagnostics/sic-choice-rationale-109/spor-g-editorial-comparisons.json docs/diagnostics/sic-choice-rationale-109/spor-g-live-admission-projection.json
node scripts/project-sic-native-editorial-admission.mjs docs/diagnostics/sic-choice-rationale-109/esct-g-editorial-source-proof.json.gz docs/diagnostics/sic-choice-rationale-109/esct-g-editorial-comparisons.json docs/diagnostics/sic-choice-rationale-109/esct-g-live-admission-projection.json
```

Sorties : [FT09](ft09-g-live-admission-projection.json), [SPOR](spor-g-live-admission-projection.json), [ESCT](esct-g-live-admission-projection.json). La continuité native et le contrôle du viewer doivent rester consignés dans leurs rapports propres.
