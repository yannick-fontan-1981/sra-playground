# Reprendre GSA après B208

[Branche feat/gsa-world-models](https://github.com/yannick-fontan-1981/sra-playground/tree/feat/gsa-world-models) · [Reçu](ga01-probabilites-resultats.json) · [Estimation](ETA.md) · [Transmission précédente](https://github.com/yannick-fontan-1981/sra-playground/blob/dc76b203a3ea45b01049d6dd83a804c8a9fbde7f/docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/REPRISE-GSA.md)

| Étape | SHA |
|---|---|
| [B206 · Obligations](B206.md) | `3ca3ed9c331d24fe974bcdb98a9c16dfc807f4cd` |
| [B207 · Constructions et juges](B207.md) | `b713724519fc6fecead8a9f69e0c425e10ff5d9f` |
| [B208 · Preuves et suivi](B208.md) | `274794cb61e5cf37d51c53f3a567b01f64e4477e` |

Le commit documentaire suit ces trois SHA. Le reçu identifie les 106 commandes de régression à B207 et les deux contrôles finaux à B208. Aucun changement du joueur, aucune publication du site ou intégration à main.

## Bilan strict

Dix contrats probabilistes sur dix, GA01 à 17 sur 60. Depuis B130, 163 contrats internes et 109 avec apports sont fermés. Le minimum {E07, S, C} parmi les sous-ensembles de B103 reste lié au codage. La nouvelle borne E5-07 concerne les lois conjointes explicitement restituées.

Vingt-six demandes suivies. Projection de 13 prompts pour les 124 contrats ouverts. Le réexamen des 47 traductions et la preuve globale de minimalité restent à dater.

## Prompt autonome

```text
Reprends yannick-fontan-1981/sra-playground sur feat/gsa-world-models.
Vérifie la tête distante et les AGENTS.md. Préserve les travaux étrangers.
Dernier commit de recherche avant le bilan 274794cb61e5cf37d51c53f3a567b01f64e4477e.
Dans docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/
lis REPRISE-GSA.md, ETA.md, B103.md, B208.md et GA01 dans INDEX-B104.md.
443 capacités, 47 traductions historiques et 272 fermetures ultérieures.
124 ouvertes, dont GA01 (43), GA02 (42), GA03 (39). 22 profils actifs sur 69.
GA04 à GA15 et GI01 à GI16 sont fermés dans le cadre annoncé.
Lance B209 à B211 si libres sur onze fiches de GA01
H04 H06 H10 I03 I06 E11-05 E11-08 E11-13 E14-02 E19-03 E26-07.
Réutilise les rationnels exacts, les transformations, les congruences et les graphes.
Sépare changements de repère, invariants, ambiguïtés de phase et conditions de visibilité.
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
