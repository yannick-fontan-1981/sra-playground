# Lot 03 · Franchissement et réflexion

[Prolongement sur SS10 L7 et SS11 L5 et contrôle des quatre bras PRSM](frontieres.md)

Témoin d5c5554bd et moteur 8a51c7d43, SIC natif, un départ au L1 par essai, historique continu. [Journal par niveau](../../sic-raisonnement-symbolique/essais.csv) · [Campagne indépendante des 109 jeux](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49038951275). SS10 et SS11 sont hors de cette campagne.

| Jeu | Témoin | Essais de développement | Nouveau crédit | Premier choix différent |
| --- | --- | --- | --- | --- |
| SS10 | 5 crédits en 307 puis 150 gestes sans crédit | L6 arrêté à 25, puis crédit en 84 avec deux désaccords | L6 en 73, cumul 380 | A309 |
| SS11 | 3 crédits en 109 puis 240 gestes sans crédit | L4 en 31 puis L5 sans crédit à 240 | L4 en 31, cumul 140 | A111 |

Le navigateur local en mode SIC retrouve les 380 et 140 commandes avec leurs paramètres, une session par jeu, crédits à 73, 187, 249, 289, 307, 380 et à 63, 92, 109, 140. Arrêts en pause à l'entrée du L7 et du L5. La réinitialisation de SS10 au L4 reste unique. SS11 conserve le plafond de 82 au L1 et son premier apprentissage. Aucun changement des plafonds précédents.

## Quelles preuves ont servi ?

- **SS10.** Les références de la première décision du L6 remontent à la traction (L1, révision 16), au matériau de l’appui (L1, 44), à la poussée (L3, 221) et à la commande de reflet (L5, 303). La séparation des rives impose de chercher un passage réalisable puis une fin qui dessert les deux cibles. Le rejeu produit les appuis aux gestes 10, 25 et 46 du L6. La traction du miroir au 60 précède les reflets aux gestes 65 et 71. Il y a 50 commandes de continuation, 73 retours concordants. L’apparition d’un contour sur l’eau avait interrompu le premier essai. Le suivant perdait la trace d’un appui sous la prévisualisation. Désormais son empreinte mémorisée et les pixels restés visibles doivent concorder.
- **SS11.** La permutation apprise au L1 (révision 37) identifie le partenaire. Le déplacement du miroir aux gestes 12 à 15 du L4 permet un reflet commun au 21. Il y a 23 commandes de continuation, 31 retours concordants. La proximité de l’image et l’unicité de la commande disponible sont des hypothèses de projection. Le crédit confirme ce trajet, sans établir une loi universelle du reflet.

## Portée

Le choix des relations et leur formulation sont humains. Les deux recherches utilisent les observations, les effets appris et la géométrie fournie. Les tableaux des 138 critères ne sont jamais consultés par le moteur. Le gain mesure l’ajout des compositions à SIC. L’effet causal propre à chaque annotation, une induction autonome et la génération des phrases restent à isoler. Aucun nouveau texte du Resolution Summary n’est compté ici.

Le test de projection transpose et translate les deux scènes publiques, change la forme d’une rive, les pigments et les commandes. Il vérifie une arrivée conjointe projetée, le refus en cas de rôle manquant ou ambigu, un budget insuffisant et la détection d’une position contradictoire. Ces transformations sont testées sur les vues décodées. Seuls les parcours originaux sont exécutés en jeu. La recherche reste bornée à deux acteurs, deux cibles, un miroir et aucune plaque visible. La construction explore un seul intervalle rectiligne prioritaire. Il reste à tester d’autres ordres et d’autres configurations.

## Reproduire depuis la racine avec Node 24 et Playwright

```sh
node docs/diagnostics/sic-bca-experiment/extraction-109/transferts.mjs
export SIC_STUDY_SOLVER=sic SIC_STUDY_WORKERS=1 SIC_STUDY_CONTINUITY=1
node scripts/compare-source100.mjs . . ss10.jsonl SS10 1 6 150
node scripts/compare-source100.mjs . . ss11.jsonl SS11 1 4 240
python -B docs/diagnostics/sic-bca-experiment/extraction-109/verifier-ui.py 'http://127.0.0.1:4173/?game=SS10&runThrough=6#playground' ss10.jsonl
python -B docs/diagnostics/sic-bca-experiment/extraction-109/verifier-ui.py 'http://127.0.0.1:4173/?game=SS11&runThrough=4#playground' ss11.jsonl
```

Le test de continuité rejoue les tickets dans le jeu et contrôle les effets physiques. Pour le prochain lot, conserver le même départ et comparer les premiers désaccords de SS11 L5 et le premier essai de SS10 L7. Les [44 autres occurrences](comparaisons.csv) et les [71 désaccords](desaccords-138.csv) précisent les conditions à tester.
