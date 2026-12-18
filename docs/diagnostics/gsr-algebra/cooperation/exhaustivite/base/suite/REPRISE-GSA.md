# Reprendre GSA après B238

[Branche feat/gsa-world-models](https://github.com/yannick-fontan-1981/sra-playground/tree/feat/gsa-world-models) · [Reçu](ga03-coordination-resultats.json) · [Estimation](ETA.md) · [Transmission précédente](https://github.com/yannick-fontan-1981/sra-playground/blob/fbfe8997aa2945a4606245aff894bdeac14d2d64/docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/REPRISE-GSA.md)

| Étape | SHA |
|---|---|
| [B236 · Obligations](B236.md) | `6c546da5afdeecffb33275ed2c2082a9edd15416` |
| [B237 · Constructions et juges](B237.md) | `b059619bd5091f27b2df7939385f44aa07efede8` |
| [B238 · Preuves et suivi](B238.md) | `b2113cfbc5e915759c3ea7e6bcd510006192e5f4` |

Le commit documentaire suit ces trois SHA. Le reçu identifie les 148 commandes de régression à B237 et les trois contrôles finaux à B238. Aucun changement du joueur, aucune publication du site ou intégration à main.

## Bilan strict

Dix contrats sur dix dans les domaines déclarés, GA03 à 30 sur 49. Depuis B130, 163 contrats internes et 214 avec apports sont fermés. Les théorèmes de consensus et de diffusion byzantine sont explicitement importés. Le minimum {E07, S, C} parmi les sous-ensembles de B103 reste relatif au codage.

Trente-six demandes suivies. Projection de 2 prompts pour les 19 contrats ouverts. Le réexamen des 47 traductions et la preuve globale de minimalité restent à dater.

## Prompt autonome

```text
Reprends yannick-fontan-1981/sra-playground sur feat/gsa-world-models.
Vérifie la tête distante et les AGENTS.md. Préserve les travaux étrangers.
Dernier commit de recherche avant le bilan b2113cfbc5e915759c3ea7e6bcd510006192e5f4.
Dans docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/
lis REPRISE-GSA.md, ETA.md, B103.md, B238.md et GA03 dans INDEX-B104.md.
443 capacités, 47 traductions historiques et 377 fermetures ultérieures.
19 ouvertes dans GA03, 3 profils actifs sur 69 et 30 groupes fermés sur 31.
Lance B239 à B241 si libres sur dix fiches GA03 de géométrie, dynamique
et structures mathématiques
E4-07 E11-14 E12-09 E19-05 E19-09 E21-02 E21-03 E21-04 E21-05 E21-12.
Réutilise notamment B216, B225, B228 et B231 pour les calculs exacts.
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
