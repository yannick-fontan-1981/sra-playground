# Candidate B — bilan complet des 26 lots

Candidate figée : `97d663a4b4cf4d57d5f3b48d1db9785eeda5af57`.
Run : [48309172103](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48309172103), tentative 1.
Périmètre : **109 jeux, 708 niveaux**. SS10 L1–L5 reste un témoin distinct.

**B reste ouverte : 108 parcours sont identiques à la référence ; FT09 s'arrête après sa première action. Les raisons présentes ne sont pas toutes qualifiées.**

## Preuves et reconstruction

Les 26 lots B et les 26 lots de référence ont été acquis avec leurs reçus. Les 55 archives retenues, inventaires compris, représentent 2 054 496 573 octets. Toutes les empreintes SHA-256 correspondent aux métadonnées GitHub ; tous les membres contrôlés correspondent aux reçus. La réagrégation locale rapporte **zéro erreur d'intégrité** et **109 jeux comparables**. Les journaux bruts restent dans les artefacts des runs.

La référence moteur est `0fd59fb43e7c613a619e1eee74c2c8197c44210c` :

- lots 04, 06, 12 et 21 : instrumentation `47ce366164c7403af5b11d258c1974cd810c4d8f`, run [48222169718](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48222169718) ;
- les 22 autres lots : instrumentation `22bab7af50e113e74ad49e4402d999a7665ef226`, run [48218391927](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48218391927).

La réagrégation utilise des contrôles renforcés après le gel de B. Les empreintes de cette instrumentation sont conservées dans `candidate-b-report.json.gz`, séparément du SHA de la candidate. Aucun jeu B n'a été rejoué pour reconstruire ce bilan.

## Parcours, niveaux et récupérations

| Mesure | Référence | Candidate B |
|---|---:|---:|
| Jeux vérifiés | 109 | 109 |
| Niveaux terminés | 708 | 702 |
| Niveaux atteints | 708 | 703 |
| Actions publiques | 19 768 | 19 694 |
| Resets | 5 | 5 |
| Parcours strictement identiques | — | 108 |
| Parcours divergents | — | FT09 seulement |

Pour les 108 autres jeux, les commandes, les retours publics, les positions des actions, les résultats et préfixes par niveau sont identiques. Les cinq resets conservent leur position ainsi que les états publics avant et après récupération : SS01 L6 après action 279, SS04 L4 après 130, SS08 L7 après 379, SS09 L6 après 398 et SS09 L8 après 648.

### FT09 : divergence exacte

La première commande B, `CLICK` en `(39,39)`, et son retour correspondent à la référence. La deuxième commande de référence, `CLICK` en `(39,47)`, n'est jamais exécutée. B rapporte :

> Native state requires explicit JSON values Start a new reasoning session to continue.

Le producteur conservait explicitement `proposal.cell.successorPath: undefined`. Le sérialiseur `splitNativeState` refuse cette valeur après l'action 1. La correction omet le champ lorsqu'il n'existe pas. Le rejeu local corrigé retrouve les six niveaux et 75 actions, réparties 4 / 7 / 14 / 16 / 21 / 13 ; cette vérification locale ne remplace pas le résultat B. La candidate C doit confirmer la correction dans la campagne figée.

Empreinte du parcours de référence : `40f02e926de47cbfa120ca39d0e78c4c0a51de0ae9dfa039389564be36d8dbb9`.
Empreinte B partielle : `6c4c115bd4f4b8b56a5a3f132dee2721e3742097f7df1e8716823ffe228abc9b`.

## Présence et qualification sont distinctes

L'audit figé de B contient **18 723 raisons structurées d'action affichées**, plus **5 raisons de reset**, soit **18 728**. Il manque 971 raisons structurées d'action : 970 choix source absents et le cas FT09 interrompu avant la projection de sa raison. La chronologie ne signale aucun choix invalide, aucune preuve future/étrangère/non traçable ni erreur de projection.

Le registre embarqué dans B admettait **2 632 raisons d'action**, et **aucune raison de reset**. Ce nombre décrit le verdict historique du registre B ; il ne vaut pas certification selon la revue exacte renforcée depuis. Un contre-exemple BP35 ci-dessous montre pourquoi une admission historique doit pouvoir être retirée. Les 17 062 autres actions et les cinq resets restent des lacunes de qualification dans ce bilan figé.

### Projection stricte des trois canaux sur les données B

Le dénominateur comprend **19 699 opérations** : 19 694 actions et cinq resets. Cette ventilation applique le contrat d'affichage strict aux textes réellement retenus dans B. Elle ne prétend pas décrire l'ancienne interface B : celle-ci pouvait encore afficher une clause structurée non qualifiée.

| Canal | Composée et admise par l'audit B figé | Héritée, orange | Absente | Structurée en attente de revue, diagnostic séparé |
|---|---:|---:|---:|---:|
| Raison | 2 632 | 17 066 | 1 | 16 096 |
| Attente | 0 | 19 693 | 6 | 210 |
| Résultat | 0 | 19 694 | 5 | 19 693 |

Une raison structurée non qualifiée utilise un véritable texte hérité si celui-ci existe ; sinon la catégorie est `absent` et le texte est exactement `Structured choice rationale unavailable`. La colonne d'attente structurée recoupe les autres catégories et ne s'additionne pas au dénominateur. La qualification d'une raison ne qualifie ni l'attente ni le résultat.

Les cinq textes hérités de récupération sont présents dans le `summary.recovery` de la phase portant les `summary.recoveryEvents` correspondants. Ils ont été retrouvés par jeu, niveau, séquence, méthode et motif, puis rattachés au reset avec l'offset et l'empreinte de la phase. Aucun texte de remplacement n'a été inventé. Les six absences d'attente sont FT09 et les cinq resets ; les cinq absences de résultat concernent les resets.

## Cinq cas courts avec leurs preuves

Les enregistrements complets, clauses, faits, preuves, captures avant commande, offsets et empreintes sont conservés dans `candidate-b-five-examples.json`. Les positions ci-dessous désignent des octets UTF-8 non comprimés dans le membre `candidate.jsonl.audit.jsonl` de l'archive de lot. Ce sont des cas diagnostiques avec leur statut explicite, pas cinq admissions nouvelles.

| Cas | Phrase B ou absence | Fait disponible au choix et statut | Preuve conservée |
|---|---|---|---|
| DC22 L1 action 1 | “The visible floor supports 2 candidate landings so the selected direction can distinguish the controlled piece.” | Deux atterrissages candidats ; acteur encore inconnu ; opération de mesure. Admission historique B, à confronter à la revue exacte actuelle. | lot 01, offset 0 ; observation `epoch:1:revision:1:frame:3882264d7cb6462e` |
| WA30 L2 action 71 | “The control of the piece remains unclear so Up ranks first among the untested commands to measure the translation.” | `purpose=control`, `trials=[]`, `tested=[]`, rotation/forme/couleur inconnues. Admission historique B. | lot 02, offset 16 795 352 ; observation `epoch:2:revision:71:frame:465b9b1ff56e0e7b` |
| BP35 L3 action 64 | “… the modeled route reduces the distance of the exit over 6 rows.” | `scene.exit=null` et `routeBasis.kind=higher_outlet` : l'existence d'une sortie n'est pas établie. Lacune sémantique malgré l'ancienne admission B ; producteur corrigé pour C. | lot 03, offset 23 231 101 ; observation `epoch:3:revision:64:frame:6898d33d2da10542` |
| SS09 L6 reset après 398 | “The current arrangement cannot reach the required destinations with the measured model. The initial arrangement can allow the route of 70 steps. 78 commands fit 102 remaining commands.” | `currentSearchExhausted=true` indique une limite de recherche, pas une impossibilité établie. Coût projeté 78, budget 102, route de 70 pas depuis l'entrée. Raison B non qualifiée ; formulation à conserver conditionnelle. | lot 06, offset 261 359 324 ; observations révisions 399, 357 et 360, toutes antérieures au reset |
| FT09 L1 action 1 | `Structured choice rationale unavailable` | Choix source retenu ; sérialisation interrompue après l'action par un champ `undefined`. Aucune phrase de raison reconstruite après coup. | lot 23, offset 143 871 877 ; ligne SHA-256 `e833f3edf3050a560bce823a0aa666c29b4bf69610b4206687313ca3abe41d29` |

## Vérifications et point de reprise

Les 26 lots sont intégralement extraits : **19 699 enregistrements d'opération**, **109 index par jeu**, **1 570 groupes critère + forme exacte de clause**, plus **un groupe de 970 opérations sans choix source**. Une forme commune facilite l'inventaire ; elle ne constitue pas une qualification. Chaque choix d'action retenu a été comparé au choix enregistré avant l'exécution. Les preuves citées connues à cette date, les clauses complètes, les faits et les offsets de retour sont conservés.

Au contrôle de 13:44 UTC le 9 décembre 2026, la continuité obligatoire B était encore en cours. Le job a commencé à 13:11:36 UTC ; le contrat s'exécute depuis 13:14:31 UTC. Son budget workflow est de 60 minutes. Les logs du job actif ne sont pas encore téléchargeables. L'état `in_progress` ne compte pas comme continuité validée. C est en attente de ce run ; aucun contrôle n'a été annulé.

Les portes encore fermées dans la réagrégation sont : résultats FT09, qualification des actions, qualification des récupérations, divergence FT09 et continuité non encore vérifiée. Le contrôle final renforcé ajoute `channel_qualification_not_verified` : aucune revue indépendante des trois canaux n'est soumise pour B. Cette réévaluation des portes est sauvegardée séparément dans `candidate-b-qualification-check.json`, avec les empreintes du rapport lu et du code de contrôle. **La candidate B n'atteint pas le critère de fin.**

Fichiers durables :

- `candidate-b-per-game.csv` : 109 lignes, SHA/run, niveaux, parcours, raisons affichées, verdict B figé, trois canaux et empreintes ;
- `candidate-b-report.json.gz` : réagrégation complète et localisation des différences ;
- `candidate-b-qualification-check.json` : réévaluation conservatrice avec la porte indépendante des trois canaux ;
- `candidate-b-field-counts.json` : compteurs par jeu et empreintes des index d'opérations ;
- `candidate-b-variants-index.json.gz` : tous les groupes observés, sans échantillonnage limité à trois ;
- `candidate-b-five-examples.json` : cinq cas avec preuves complètes ;
- `candidate-b-archive-acquisition.json` : 55 archives, IDs, runs, tailles et empreintes ;
- `candidate-c-progress.md` : gel, acquisition et point de reprise C.

Les archives et extractions de travail sont dans `/workspace/scratch/579d2e6ba060/rationale-runs/candidate-b/`. Les journaux bruts durables sont les artefacts GitHub des runs cités. Les résumés ne remplacent pas les journaux.
