# Prismes et G03 — point de reprise du 11 décembre 2026

Branche de suivi `docs/prismes-g03-livraison-20261211`. Publication visée sur le site privé existant, sans changement d’accès. Aucun changement du moteur, du protocole ou des budgets.

## Avant fusion

- [PR #326](https://github.com/yannick-fontan-1981/sra-playground/pull/326) ouverte et fusionnable depuis `experiment/prismes-sra-playground-20261211`, tête `c40905de9c99e4f48f1adf3064c3f7adc55366a6`, base `a892ea9f7bde40ee8f3b8d13615660591a5d0441`. Version observée 383, source Sites `2479a83d248be1dd76cfdb5ea41ec118a3efef4d`.
- [Qualification Prismes](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48864740993) réussie. Archives ZIP vérifiées par SHA-256, natif 16564823407 (`6f03e104e692dd8432823be58175b380ecfeea09440f11e94f8bf85eb5bb0abd`) et navigateur 16565507708 (`128266469936b6d03dbdaf013ff3acebb0b647b85138074a42b32c7d987eb44e`). Un niveau crédité, arrêt au temps actif de L2 en 563 actions en natif et 596 dans Chromium. Ces deux chiffres ne sont pas des mesures du site.
- [Rejeux stricts](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48864934392) réussis. [Continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48864934318) en cours au premier relevé. Revoir la tête et tous les contrôles avant fusion.
- Après intégration, publier le code exact de main sur le site existant. Tester le catalogue, les six voyants et une résolution de L1 en manuel. Sur un chargement distinct depuis L1 et les compteurs à zéro, utiliser SIC puis Solve All. Conserver le diagnostic de la session hébergée à part des reçus CI et du [parcours historique](trace.json). Vérifier A22, A25, A56, A59, A70 et la première ouverture des réponses de L2. [Protocole G03](../../../experiments/sic-g03-r04/README.md).
