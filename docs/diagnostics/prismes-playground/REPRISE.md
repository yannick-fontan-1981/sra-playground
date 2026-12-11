# Prismes et G03 — point de reprise du 11 décembre 2026

Branche de suivi `docs/prismes-g03-livraison-20261211`. Publication visée sur le site privé existant, sans changement d’accès. Aucun changement du moteur, du protocole ou des budgets.

## Avant fusion

- [PR #326](https://github.com/yannick-fontan-1981/sra-playground/pull/326) ouverte et fusionnable depuis `experiment/prismes-sra-playground-20261211`, tête `c40905de9c99e4f48f1adf3064c3f7adc55366a6`, base `a892ea9f7bde40ee8f3b8d13615660591a5d0441`. Version observée 383, source Sites `2479a83d248be1dd76cfdb5ea41ec118a3efef4d`.
- [Qualification Prismes](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48864740993) réussie. Archives ZIP vérifiées par SHA-256, natif 16564823407 (`6f03e104e692dd8432823be58175b380ecfeea09440f11e94f8bf85eb5bb0abd`) et navigateur 16565507708 (`128266469936b6d03dbdaf013ff3acebb0b647b85138074a42b32c7d987eb44e`). Un niveau crédité, arrêt au temps actif de L2 en 563 actions en natif et 596 dans Chromium. Ces deux chiffres ne sont pas des mesures du site.
- [Rejeux stricts](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48864934392) réussis. [Continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48864934318) en cours au premier relevé. Revoir la tête et tous les contrôles avant fusion.
- Après intégration, publier le code exact de main sur le site existant. Tester le catalogue, les six voyants et une résolution de L1 en manuel. Sur un chargement distinct depuis L1 et les compteurs à zéro, utiliser SIC puis Solve All. Conserver le diagnostic de la session hébergée à part des reçus CI et du [parcours historique](trace.json). Vérifier A22, A25, A56, A59, A70 et la première ouverture des réponses de L2. [Protocole G03](../../../experiments/sic-g03-r04/README.md).

## Synchronisation consécutive à la PR #321

Les 30 jobs de continuité sur l’ancienne combinaison ont réussi. GitHub a demandé la réconciliation sur la base intégrant #321, `a1be176212b7fc47d7d425cd2539c24f53f5b798`. Seul fichier commun, `src/main.ts`. La fusion calculée par GitHub conserve les deux apports. Nouvelle tête de #326 `e482ed32cf2f697ee77f3921f04724985174ec9b`, arbre `bc7f7d2728da6f8c3f3979205729a84f5cc976b7`. Les budgets et le moteur de décision sont conservés. Vérifier les runs de cette tête avant de fusionner. Éviter de publier l’arbre antérieur `6f87115b5e31141ec2eca7081206877bca458b99` qui exclut #321.

[Analyse préliminaire](BILAN.md) et reçus versionnés. Le typecheck du premier run Chromium a réussi. Le build local reproduit ses 77 fichiers, plus les 12 ressources Pyodide vérifiées. La compilation TypeScript locale a été interrompue par manque de mémoire. Qualifier l’arbre combiné sur GitHub. Réconcilier la version du site avec la dernière source intégrée avant publication.

## Qualification de l’arbre combiné

- [Prismes](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48870332852), [continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48870342223), [rejeux stricts](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48870342228) déclenchés automatiquement sur `e482ed32cf2f697ee77f3921f04724985174ec9b`. Aucun contournement du contrôle obligatoire.
- La version 384 est désormais déployée. Sa source `d0620526b675c305a87b4e9e7aef1ea3b2529738` a exactement l’arbre de #321, `8692a0714823da805a7aac17c886c6ed7242fb37`. Archive source #321 du run 48869616553, artefact 16566649511. Les 23 changements de la PR #326 réappliqués à cette base reproduisent exactement l’arbre GitHub `bc7f7d2728da6f8c3f3979205729a84f5cc976b7`. Contrôles locaux des 2 058 points et de l’ancien clic A70 réussis. Après le feu vert, vérifier à nouveau main, la tête et la version Site. Vérifier le build avec les ressources Python du site et la trace publiée séparément.
