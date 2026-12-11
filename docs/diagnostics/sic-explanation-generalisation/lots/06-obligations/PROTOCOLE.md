# Lot 06 · Protocole arrêté avant le code moteur

11 décembre 2026. Têtes vérifiées au départ, documentation 994c7e14, expérience 86df9c15, main 1e48ce6c. [GABA](GABA.md) clôt la seule comparaison envisagée. On ne rejoue que G50T. Les contrôles du lot 05 et les contrastes 04, 04b et G50T–AS66 restent acquis.

## Une décision et une hypothèse

Quand la première route à enregistrer doit encore préparer un déplacement d'obstacle, **la priorité des préparations non mesurées sur les contacts à maintenir** peut être induite de la liste des cibles considérées par le spécialiste. Une fois le déplacement mesuré, on peut passer à la préparation suivante ou au contact. L'enregistrement reste soumis au contrôle ultérieur de persistance. Il s'agit d'une condition du plan observé, sans affirmation de nécessité physique.

Unité remplacée dans `chooseRecording` à route vide, sans contribution déjà enregistrée, avec capacité libre et préparations reconnues, en dehors d'un couloir mobile, d'un plan de transfert composé et d'une impulsion déjà prioritaire. Produire l'ensemble des cibles avant les appels à `pathTo`. Laisser au moteur la recherche de trajet, les égalités de coût, l'arbitrage, la commande, le contrôle de position et les gardes de restauration. Les impulsions différées restent possibles. Hors domaine ou en cas d'ambiguïté, conserver le spécialiste, le signaler et ne pas compter de substitution. Aucun nouveau retrait de famille.

## Induction et limites

- L'analyste fournit le domaine, la distinction entre une préparation à éprouver et un contact à maintenir, l'exclusion des préparations déjà mesurées, la règle de conservation des cibles non dominées et trois ordres possibles (deux sens stricts ou aucune priorité). Les rôles sont relatifs. Le spécialiste fournit les objets, les obstructions apparentées, l'interface et les ressources. Un événement nul explicite désigne une mesure à faire. Une observation lacunaire ne vaut ni réussite ni réfutation.
- Développement sur les seuls choix concernés de L3 du candidat SIC du lot 05 (artefact 16487189501). A60 et A68 ont été inspectées, de même que les points d'application de L5. Aucun échantillon indépendant revendiqué. Prédire avant de lire l'étiquette. Les seuls faits réutilisables proviennent du préfixe de `summary.choice.facts.history` (scène, préparations et événements antérieurs, occupation des ressources). Aucun nœud choisi, trajet calculé, critère, texte, résultat ou image ultérieure dans l'entrée. Vérifier la date des preuves et le rattachement au choix brut. La sélection du domaine des exemples hors ligne n'est pas un apprentissage du moment où décider.
- Après prédiction, reconstruire l'ensemble enseigné à partir de la destination et des autres cibles considérées, y compris celles sans trajet. Exiger une liste complète et des rôles non ambigus. Éliminer les ordres incompatibles avec l'ensemble, consigner les erreurs avant révision, refuser d'émettre en cas d'ambiguïté persistante. Figer l'ordre après L3. Tester sans mise à jour la composition à deux préparations de L5 (A155, A156, A162). Le programme émis ne contient ni niveau, ni position, ni commande concrète. À l'exécution aucune trace de développement.
- Avant toute commande, tracer dans la décision les rôles du préfixe, les cibles et les preuves disponibles. Relier ensuite chaque effet à ses contrôles physiques. Une prédiction de contribution n'est pas une utilisation, et une utilisation ne démontre pas l'absence d'autre solution.

## Comparaison native sur une nouvelle source unique

Six cellules G50T depuis L1, un worker chacune, budget en gestes et secondes actives par niveau 33/28, 38/36, 77/83, 38/41, 60/73, 59/47, 52/46. SIC et SIC Fallback, intervention couplée historique. Dans toutes les cellules conserver le **candidat 05**, donc aussi sa priorité et sa compilation, son premier besoin A29 et son ouverture A60. Le gain de cinq gestes sur la référence historique ne revient pas à ce lot.

1. Référence 06 avec sélection spécialisée d'origine.
2. Candidat 06 avec construction de l'ensemble par le programme compilé.
3. Privé 06 avec le même programme et les mêmes rôles, sans la seule arête de priorité apprise. Les deux types d'essai sont alors disponibles simultanément, le même planificateur les départage. Ne pas cacher une éventuelle compensation du spécialiste ou des gardes.

Prédictions. Première substitution à A60. Même ensemble que la référence sur les cinq décisions et même trajectoire de 296 gestes pour le candidat. L'ablation doit changer l'ensemble dès A60 si les deux rôles sont présents. Aucune dégradation du score imposée comme condition. Si le trajet reste identique, la priorité aura structuré l'ensemble sans nécessité comportementale établie. Si le choix ou le retour diverge, isoler le premier écart et sa suite avant toute attribution.

Échec du remplacement si ensemble différent, appel dissimulé au sélecteur, contrôle manquant, retour mal interprété ou divergence inexpliquée. Tester aussi l'inconnu, la contradiction, les positions permutées, plusieurs préparations, l'absence de route et la disponibilité des essais hors domaine. Comparer par niveau actions, budgets, temps, séries et empreintes. Vérifier les contrôles du déplacement, de sa persistance au départ, de la restauration à l'enregistrement puis de sa reproduction et du premier passage. Rapporter séparément les modes, le retrait Fallback et la famille effective.

Le contrat complet de continuité inclut une réserve et reste exclu. Conserver les anciens reçus des 26 témoins et 170 niveaux par variante comme résultat historique uniquement. Aucun SS10–SS25, aucune campagne générale, aucune autre paire, aucune qualification générique entre jeux, aucune intégration à main ni publication.
