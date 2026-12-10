# Candidate G — admission après la relecture chronologique d’ESCT 85

## Nouveau résultat vérifié

Le registre correctif est figé sur **`0c827bf5528733f7d86d3bb5b19717768cae1de3`**. La source native demeure **`81e97572a31cb2b1592d21ab0f71e86de0d32066`**. La projection mesure désormais **758 champs blancs, 184 orange et zéro absent** sur **314 actions et 942 champs**.

Le gel antérieur **`6f7c4cda8648ab2e91ac9b6a4273764de80da0fc`**, ses **759 blancs / 183 orange**, son manifeste et ses trois projections sont conservés intacts. Les fichiers nouveaux portent le suffixe `post-chronology` pour distinguer les deux états d’admission.

| Jeu | Why blanc / orange | Check blanc / orange | Observed blanc / orange | Total blanc / orange |
| --- | ---: | ---: | ---: | ---: |
| FT09 | 75 / 0 | 75 / 0 | 75 / 0 | 225 / 0 |
| SPOR | 89 / 32 | 102 / 19 | 113 / 8 | 304 / 59 |
| ESCT | 39 / 79 | 101 / 17 | 89 / 29 | 229 / 125 |
| **Total** | **203 / 111** | **278 / 36** | **277 / 37** | **758 / 184** |

La recompilation produit les deux registres exactement, octet pour octet, tels qu’ils figurent dans le SHA correctif. L’empreinte du registre compilé et lié aux producteurs G est **`f3eb86a8dbee5bfea0c753de04663712450798fdc6578a8e075d5d18883c8991`**. Les trois nouvelles projections portent cette même empreinte et le même SHA d’admission.

## Un seul champ d’affichage modifié

La comparaison porte sur les **942 identifiants de champ**. **941 lignes de projection sont strictement identiques** ; une seule ligne change : **ESCT · niveau 5 · action globale 85 · Why**, identifiant `ESCT:5:85:reason`. Son statut passe de blanc à orange et son affichage revient au texte hérité de la même action. Son jugement indépendant passe d’accepté à refusé et l’identifiant de variante admise disparaît.

**Affichage blanc du gel précédent :**

> The small mark of the green marked piece at row 4, column 5 points through the new passage at row 4, column 5. The last mark allows the release of the green marked piece at row 3, column 5.

**Affichage orange après réouverture :**

> The next-position mark now points through the new opening. This is the cue SIC was waiting for before releasing the marked piece.

La nouvelle projection n’invente aucune phrase G. Les **942 paires de champs candidat/hérité**, y compris les compositions absentes, sont identiques dans les comparaisons avant et après correction. Les trois archives de preuve native sont également identiques octet pour octet. Seuls le jugement Why 85 et son admission changent ; Check 85 et Observed 85 restent inchangés.

Le registre conserve désormais **181 refus explicites**, plus les **trois suspensions de Why SPOR 23, 70 et 83**. Les **17 Check ESCT sans composition** conservent leurs anciennes phrases orange.

## Les 12 actions prioritaires ne changent pas

Les 36 lignes de projection correspondant à FT09 63/64/75, SPOR 23/31/48 et ESCT 40/81/82/83/84/115 sont strictement identiques au gel précédent : **29 blancs, sept orange, zéro absent**. Le nouveau refus concerne l’action 85, repérée pendant la lecture du niveau dans l’ordre.

Les notes restent **FT09 4,5/5, SPOR 3,9/5 et ESCT 3,4/5**, liées au SHA natif G et aux lectures intégrales L1–L6 de 75, 121 et 118 actions. La couleur et la note ne sont pas confondues.

## Preuves et reproduction

Le [manifeste complet](candidate-g-post-chronology-admission-freeze.json) conserve les empreintes des deux registres, des outils, des preuves et des comparaisons, les compteurs par canal et les deux lignes intégrales du seul changement. Il vérifie également l’intégrité des cinq fichiers historiques.

Depuis un checkout du nouveau SHA d’admission :

```bash
node scripts/project-sic-native-editorial-admission.mjs docs/diagnostics/sic-choice-rationale-109/ft09-g-editorial-source-proof.json.gz docs/diagnostics/sic-choice-rationale-109/ft09-g-editorial-comparisons.json docs/diagnostics/sic-choice-rationale-109/ft09-g-post-chronology-admission-projection.json
node scripts/project-sic-native-editorial-admission.mjs docs/diagnostics/sic-choice-rationale-109/spor-g-editorial-source-proof.json.gz docs/diagnostics/sic-choice-rationale-109/spor-g-editorial-comparisons.json docs/diagnostics/sic-choice-rationale-109/spor-g-post-chronology-admission-projection.json
node scripts/project-sic-native-editorial-admission.mjs docs/diagnostics/sic-choice-rationale-109/esct-g-editorial-source-proof.json.gz docs/diagnostics/sic-choice-rationale-109/esct-g-editorial-comparisons.json docs/diagnostics/sic-choice-rationale-109/esct-g-post-chronology-admission-projection.json
```

Sorties nouvelles : [FT09](ft09-g-post-chronology-admission-projection.json), [SPOR](spor-g-post-chronology-admission-projection.json), [ESCT](esct-g-post-chronology-admission-projection.json). Le [gel historique](candidate-g-admission-freeze.md) conserve le résultat précédent. Aucun rejeu natif, build ou typecheck n’est effectué dans cette étape.
