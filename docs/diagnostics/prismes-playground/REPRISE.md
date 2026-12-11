# Prismes · G03 · Bilan de livraison

**Livraison et vérifications terminées.** [Bilan et essai proposé](BILAN.md) · [Manuel en ligne](site-manuel.json) · [SIC en ligne](site-sic.json).

## Livraison vérifiée le 11 décembre 2026

- [PR #326](https://github.com/yannick-fontan-1981/sra-playground/pull/326) depuis `experiment/prismes-sra-playground-20261211`, tête poussée `e482ed32cf2f697ee77f3921f04724985174ec9b`. 2 jobs Prismes, 11 de rejeu strict et 30 de continuité réussis. Fusion confirmée sur [main](https://github.com/yannick-fontan-1981/sra-playground/commit/7a2ff5950a1dcd0eb5a18fb483719ae0952e9fb6) à `7a2ff5950a1dcd0eb5a18fb483719ae0952e9fb6`.
- [Prismes sur le site existant](https://sra-playground.yannick-fontan.chatgpt.site/?game=PRSM#playground), version **385**, déploiement `appgdep_6b1c64179c74819187d413a19ebd9ad3` réussi, politique d’accès privée inchangée. SHA local et distant Sites `a1f943ad21608134999014bb5728e04099567b76`. Une publication concomitante a avancé la source Sites pendant l’envoi. Le premier envoi local a été rejeté sans écrasement. Après réouverture, les sources Git de la version 385, du build local, de la tête qualifiée et de main ont toutes l’arbre `bc7f7d2728da6f8c3f3979205729a84f5cc976b7`. Aucune seconde version déclenchée. Le hash d’archive déclaré par l’hébergeur pour les 513 fichiers est `sha256:85d9e6fe3d6d5667c9c9521bdb67c6c2428b91a62ea476fcc1eb864439951c24`.

L1 résolu manuellement en quatre gestes, puis zéro changement sur chacun des six voyants depuis L2. En session SIC vierge, 1/6, 494 actions dont 34 en L1 et 460 en L2, arrêt au budget de temps actif du niveau. Un premier essai Chrome interrompu est exclu. Voir le bilan pour les limites du résumé et la distinction entre l’essai en ligne et les contrôles natifs.

Cette branche de suivi `docs/prismes-g03-livraison-20261211` conserve les preuves hors production. Son code initial vient de la tête de développement de Prismes. Pour retrouver la production, prendre le commit d’intégration ci-dessus. Pour contrôler les reçus, sur la branche de suivi avec Node 24, lancer les deux commandes suivantes.

```sh
node docs/diagnostics/prismes-playground/verifier-site.mjs
node docs/diagnostics/prismes-playground/replay-passif.mjs
```

Le premier vérifie les compteurs, l’intégrité de la projection des 494 plans et les coordonnées communes disponibles. Les empreintes des textes portent sur la lecture intégrale du navigateur. Seuls les extraits utiles et la projection sont conservés pour cette lecture en ligne. Le second contrôle les deux traces natives et les essais à clic opposé. [Empreintes du build local correspondant à l’arbre publié](dist-verifie.sha256). Le moteur de décision et ses plafonds restent inchangés.

## Reprise du chantier

R04 reste au degré 0. Tester uniquement la paire proposée à la fin du [bilan](BILAN.md) lors d’une future expérience. Aucun changement de politique SIC ni de réserve de transfert.

---

## Journal des vérifications avant publication

Les notes ci-dessous retracent les étapes dans leur ordre de réalisation. Les indications d’attente sont historiques.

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

Prismes et les 11 contrôles stricts ont réussi sur `e482ed32cf2f697ee77f3921f04724985174ec9b`. La compilation de production Vite à ressources limitées reproduit les **500 fichiers** de l’artefact 16567249300 octet pour octet. Les 12 autres fichiers de dist sont les dépendances Python autohébergées vérifiées par le manifeste. TypeScript validé dans [le job navigateur](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48870332852/job/150284772690). Le worker du jeu garde la même empreinte, le bundle global de l’agent change avec #321. L’empreinte du moteur renvoyée par la sonde, ses budgets et les 555 premiers événements sont identiques. Le test natif s’arrête à 34 + 521 gestes. Le navigateur de CI s’arrête à 34 + 555, au temps actif de L2 dans les deux cas. La qualification native corrigée précédente sur c40905de restait à 34 + 529 et le navigateur à 34 + 562. Aucune de ces mesures n’est un résultat du site en ligne.

- [Natif de la combinaison](sic-integration.json), archive 16567489277, SHA-256 ZIP `bcc212345682307d5b06acb80d06b57d0311da372045e9947f5abed69fb495f8`.
- [Chromium Solve All](ui-agent-integration.json) et [manuel](ui-manual-integration.json), archive 16567969244, SHA-256 ZIP `cbfa56e75e265a37729189a76f02609f7943b7f0f0d412ca5c6ea30ba26400a3`.
- Archive de comparaison 16567249300, SHA-256 ZIP `be51e6dfe707eb49a70c1f6b9d1c2569e56e057fea8ad41dd08556342eadd7f4`.
