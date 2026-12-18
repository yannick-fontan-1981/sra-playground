# Reprendre GSA après B250

[Branche feat/gsa-world-models](https://github.com/yannick-fontan-1981/sra-playground/tree/feat/gsa-world-models) · [Reçu](gt01-relations-resultats.json) · [Estimation](ETA.md) · [Transmission précédente](https://github.com/yannick-fontan-1981/sra-playground/blob/4f1c95bb77643386240c7d53cdbd0e97a5da3a88/docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/REPRISE-GSA.md)

| Étape | SHA |
|---|---|
| [B248 · Obligations](B248.md) | `69ce2b9636664f52e3f1dd79a6c45908487e4141` |
| [B249 · Règles et juge](relations-gt01.mjs) | `5fbbb53480f7f5b5f3745e3d6184b0a90313754c` |
| [B250 · Preuves et registre](B250.md) | `undefined` |

Le commit documentaire suit ces trois SHA. Le [reçu](gt01-relations-resultats.json) sépare les 160 régressions sur B248 des six contrôles finaux sur B250, dont les deux bancs GT01. Aucun changement du joueur, aucune publication du site ou intégration à main.

## Bilan strict

Le [registre GT01](suivi-gt01.json) compte 17 validations, 30 fiches à examiner et aucune réouverture. Le [fichier B244](historique-b244.json) reste un instantané initial. Les 396 contrats B104 sont inchangés. Les quatre obligations globales de minimalité restent ouvertes.

Pour E04, choisir [la variante typée](relations-gt01.mjs) quand les quantificateurs portent sur des sortes distinctes. La version historique conserve le domaine commun. Les [preuves](B249.md) séparent règles positives, polarités fournies et couverture du domaine. Le [juge](juge-gt01.mjs) accepte un jeu d’arbres alternatif à colonnes libres identiques.

## Prompt autonome

```text
Reprends yannick-fontan-1981/sra-playground sur feat/gsa-world-models.
Vérifie la tête distante et les AGENTS.md. Préserve les travaux étrangers.
Dernier commit de recherche avant le bilan undefined.
Dans docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/
lis REPRISE-GSA.md, ETA.md, B103.md, B249.md, B250.md et historique-b244.json.
443 capacités = 396 clôtures B104 + 47 traductions historiques.
GT01 a 17 validations, 0 réouverture et 30 fiches à réexaminer.
Lance B251 à B253 si libres sur H05 H07 I01 I04 I07 J03 K03 M02 M04 P03 Q01.
Compare ../../../INVENTAIRE.md, ../voies.txt, ../FORMULES.md, B11.md et requetes.mjs.
Vérifie les sortes, les relations spatiales, les ordres et les intervalles,
les quantificateurs sur les candidats, les préconditions et les témoins liés.
Réutilise juge-gt01.mjs, compilateur-b23.mjs, les gardes de relations-gt01.mjs
et les témoins existants. Compare les sorties à un juge indépendant.
Prouve la fidélité et les coûts. Isole ce qui nécessite jointure, clôture ou
parcours du domaine. Répare les écarts ou justifie chaque réouverture.
Ajoute une demande à suivi-gt01.json même sans progrès. Ne modifie pas le débit B104.
Exécute node eta-gt01.mjs, node historique-b244.mjs, node controle-relations-gt01.mjs,
node controle-definitions-gt01.mjs, node traduction.mjs, node consolidation.mjs
et node eta.mjs. Actualise l’ETA et les quatre obligations de preuve globale.
Aucune modification du joueur, campagne de jeux, fusion sur main ou publication.
Commits ciblés, poussée et vérification des SHA distants. Si bloqué prépare un patch.
Bilan et prompt autonome. Économise les tokens.
```
