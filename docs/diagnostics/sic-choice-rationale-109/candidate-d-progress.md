# Candidate D — reprise après le rapport final de C

Branche : `codex/sic-choice-rationale-109`.
Tête distante vérifiée à la reprise : `b28ccdecf7faee3082ceaaa727a9eaae7f4742f3`.
Date : 9 décembre 2026. Périmètre figé : **109 jeux / 708 niveaux** ; SS10 L1–L5 reste un témoin supplémentaire.

## Résultat C faisant autorité

Source C : `71ad8b32e1f0f18529e4221438ab02c45392f625`.
Run : [48314867800](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48314867800).
Artefact final : `choice-rationale-report-71ad8b32e1f0f18529e4221438ab02c45392f625-attempt-1` (ID 16296323562).
Le rapport final est postérieur à `candidate-c-progress.md`. Il remplace son état pending.

- 109 reçus candidats vérifiés ; 26 lots ; intégrité sans lacune.
- Continuité SIC réussie sur C.
- 108 jeux avec parcours strictement inchangé ; KA59 seul divergent.
- 706 niveaux terminés / 708 ; 707 atteints.
- 19 610 actions ; 18 638 raisons composées affichées dans le compteur historique ; 972 raisons absentes ; 1 404 raisons qualifiées.
- Cinq récupérations affichées, aucune qualifiée.
- Qualification finale **ouverte**, sans extrapolation aux canaux attente/résultat.
- FT09 : six niveaux, 75 actions, parcours identique. Points de revue prioritaires : actions globales **63 et 64**, niveau 6.
- KA59 : cinq niveaux terminés, 153 actions. Premier écart avant la commande 154, début du niveau 6. Journal : `Native state requires explicit JSON values`.
- Temps C : 7 427,770 secondes cumulées de rejeux ; pic de 19 lots ; 2 967,381 secondes du manifeste au contrôle final. Le run complet a duré environ 69 minutes avec préparation.

## Travaux en cours

1. Reproduire KA59 depuis L1 ; comparer l'état avant154 à la référence `0fd59fb43e7c613a619e1eee74c2c8197c44210c`, localiser le champ optionnel fautif, corriger au producteur puis vérifier les sept niveaux et les critères de transfert applicables.
2. Revoir les variantes FT09 contre les retours C réels, séparément pour raison, attente et résultat. Conserver les liens vers source, contre-épreuve et observations publiques.
3. Durcir l'admission indépendante des canaux : `reviewed: false` ne doit jamais devenir une admission par héritage de Why.
4. Garder les anciennes formulations disponibles en orange avec `Prewritten explanation` tant que le canal composé n'est pas qualifié. Compter les trois états exclusifs et les clauses en attente.
5. Publier une note dynamique sur5 par jeu : clarté, fidélité, enchaînements, preuves, moments décisifs ; note provisoire si revue partielle, distincte de la migration.
6. Figer D seulement après corrections ciblées ; lancer une campagne complète unique via Actions, avec continuité, catalogue/budgets inchangés et référence archivée réutilisée.
7. Vérifier la livraison port4562 et le site existant, avec accès conservés.

## ETA initial, à réviser sur preuves

- Diagnostic/correction KA59 + rejeu ciblé : 30–60 minutes.
- Nouvelle campagne après gel : 50–75 minutes hors attente des runners.
- Qualification complète : première estimation 4–8 heures de travail effectif ; incertaine tant que variantes et lacunes source ne sont pas recensées. Ce n'est pas une promesse de qualification totale dans ce délai.

## Environnement de reprise

Checkout courant : `/workspace/scratch/d9a11c514810/sra-playground`.
Rapport C : `/workspace/scratch/d9a11c514810/rationale-runs/candidate-c/report/`.
26 archives C : `/workspace/scratch/d9a11c514810/rationale-runs/candidate-c/archives/`.
Extractions compactes prévues : `/workspace/scratch/d9a11c514810/rationale-runs/candidate-c/extracted/`.
Référence lot19 : `/workspace/scratch/d9a11c514810/rationale-runs/baseline/parts/lot-19/`.
Ces chemins sont temporaires ; les artefacts Actions et les commits GitHub restent les sources durables.

Site identifié : [SRA Playground](https://sra-playground.yannick-fontan.chatgpt.site).
Projet : `appgprj_6adbc388d79081918581b93b919d7258`.
À la reprise : version379, accès custom propriétaire seul. Aucun accès modifié. Aucune nouvelle publication encore effectuée.
