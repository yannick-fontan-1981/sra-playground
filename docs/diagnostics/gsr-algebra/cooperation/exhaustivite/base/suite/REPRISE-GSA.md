# Reprendre GSA après B226

[Branche feat/gsa-world-models](https://github.com/yannick-fontan-1981/sra-playground/tree/feat/gsa-world-models) · [Reçu](ga02-analyse-resultats.json) · [Estimation](ETA.md) · [Transmission précédente](https://github.com/yannick-fontan-1981/sra-playground/blob/c9dffd9c57e05502c5bfeb49aeebb827d768717c/docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/REPRISE-GSA.md)

| Étape | SHA |
|---|---|
| [B224 · Obligations](B224.md) | `b14d0ba6eb525a9eb1d6de7148e91fb915aabf09` |
| [B225 · Constructions et juges](B225.md) | `7e26637c9eb5d09f28b1d6e1b49a76381cd8fa09` |
| [B226 · Preuves et suivi](B226.md) | `fe3beae38ec0665920dc2f27ad75f876497530f9` |

Le commit documentaire suit ces trois SHA. Le reçu identifie les 131 commandes de régression à B225 et les deux contrôles finaux à B226. Aucun changement du joueur, aucune publication du site ou intégration à main.

## Bilan strict

Dix contrats sur dix dans les domaines déclarés, GA02 à 28 sur 50. Depuis B130, 163 contrats internes et 172 avec apports sont fermés. Le minimum {E07, S, C} parmi les sous-ensembles de B103 reste lié au codage. B225 fournit notamment le comptage des racines réelles distinctes, les modules de précision et des certificats d’erreur. Les preuves générales justifiant les critères restent externes au programme.

Trente-deux demandes suivies. Projection de 7 prompts pour les 61 contrats ouverts. Le réexamen des 47 traductions et la preuve globale de minimalité restent à dater.

## Prompt autonome

```text
Reprends yannick-fontan-1981/sra-playground sur feat/gsa-world-models.
Vérifie la tête distante et les AGENTS.md. Préserve les travaux étrangers.
Dernier commit de recherche avant le bilan fe3beae38ec0665920dc2f27ad75f876497530f9.
Dans docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/
lis REPRISE-GSA.md, ETA.md, B103.md, B226.md et GA02 dans INDEX-B104.md.
443 capacités, 47 traductions historiques et 335 fermetures ultérieures.
61 ouvertes, dont GA02 (22) et GA03 (39). 10 profils actifs sur 69.
GA01, GA04 à GA15 et GI01 à GI16 sont fermés dans le cadre annoncé.
Lance B227 à B229 si libres sur dix fiches de GA02
E11-02 E11-03 E11-09 E11-10 E11-11 E19-01 E19-02 E19-07 E19-08 E19-10.
Réutilise la géométrie de B210, les systèmes linéaires de B216,
les racines et bornes de B225. Sépare réalisabilité, rigidité, ambiguïtés,
propriétés locales et propriétés globales. Contrôle les cas dégénérés.
Fige les contrats depuis l’inventaire, les voies B3 et les sources.
Prouve les deux sens, la terminaison, les coûts et la nécessité à codage constant.
Juges indépendants et contre-exemples. Aucun calcul décisif dans l’hôte.
Garde ouverts les fragments et budgets coupés.
Ajoute une ligne GA dans suivi-prompts.json même sans fermeture. Exécute
node consolidation.mjs et node eta.mjs. Révise le débit GI et GA, sans additionner
les scénarios alternatifs ni annoncer le minimum universel sur des preuves locales.
Aucun changement du joueur, campagne de jeux, fusion sur main ou déploiement.
Commits ciblés, poussée sur la branche et vérification distante des SHA.
Si bloqué, fournis un patch. Termine par le bilan, l’ETA et le prompt autonome.
Économise les tokens.
```
