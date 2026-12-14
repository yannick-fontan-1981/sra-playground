# RS-05V · Deux nouveaux crédits depuis L1

Sur le pilote `7c4173f1b`, SS13 L4 est atteint au geste **275** et SS15 L3 au geste **130**. Ces nouveaux niveaux coûtent respectivement 31 et 49 gestes. Le [tableau de suivi](niveaux.csv) rassemble 30 crédits en 1 511 gestes sur sept parcours. Cinq parcours gardent les références M. Le [catalogue de P](../rs05p/catalogue.json) est une mesure antérieure distincte.

## Pourquoi le modèle change

Le premier [lecteur](../rs05o/observe.mjs) refusait toute la scène devant un motif inconnu. Le [contrôle](probe.json) sépare la lecture des formes, les relations présumées et l’observation du résultat. Les croyances restent locales à une scène. Une absence de trajet dans la limite de recherche ne prouve pas qu’une résolution est impossible.

- **SS13 L4** · Un cadre reprend les couleurs d’un contrôle occupé par l’autre acteur. Le pilote envisage un passage et vérifie à chaque retour que le contrôle reste occupé. Il teste l’entrée au deuxième geste. Sans passage envisagé, le modèle atteint sa limite de 40 000 états examinés. Avec le passage, il trouve la suite après 578 états. Enlever l’effet de réflexion conserve les 31 gestes. La corrélation entre cadre et contrôle ne prouve pas ce qui arriverait si ce dernier était libéré.
- **SS15 L3** · Au premier geste, l’échange est dévié par une diagonale. Au deuxième, le moteur éprouve une nouvelle cible. Une charge et un partenaire ont déjà été déplacés par le même acteur. La BCA C20 propose que l’opération d’échange puisse également concerner les deux catégories. Le pilote isole cet essai et relie le plan suivant aux deux observations. Supprimer cette extension en conservant le reste du modèle ne donne aucun trajet après 7 028 états. Un modèle qui ignore la déviation prévoit 103 gestes puis se trompe dès le premier.
- **Révision du contrôle visuel** · La première session SS15 s’interrompt dans la nouvelle stratégie au geste 25 du L3. La reprise par les stratégies existantes atteint le plafond sans crédit. Les gestes 25 à 29 recouvrent chacun un seul pixel du fond du motif, sur la bordure de portée mesurée, avec la couleur de l’acteur actif. Le [lecteur corrigé](layers.mjs) tolère cette superposition et vérifie tous les traits. La nouvelle session conserve les vues avant et après le premier écart.

Les deux hypothèses de nouveauté sont contrôlées par retrait. Une [simulation](simulate.mjs) avec image du retour masquée suspend les deux parcours au geste 2. Après inversion horizontale et permutation des commandes et des couleurs, le modèle conserve 31 et 49 gestes. Ce sont des variantes simulées des deux situations connues. Une règle directe enrichie des mêmes possibilités trouve aussi les deux trajets. Les preuves attribuent les gains à l’élargissement du modèle et à sa validation. Elles ne démontrent pas une supériorité d’Inner Voice sur toute autre façon de proposer ces relations.

## Limites et continuité

SS13 diverge au geste 245 (commande 5 remplacée par 2). Les 31 gestes se répartissent en 11 séries dont 20 commandes de continuation. SS15 diverge au geste 82 (1 remplacée par 4). Les 49 gestes forment 14 séries dont 35 commandes de continuation. Les identifiants des commandes et les empreintes des retours sur les niveaux antérieurs restent identiques à O. SS13 L5 atteint 240 gestes avec une réinitialisation et SS15 L4 atteint 240 gestes sans réinitialisation. Aucun de ces deux niveaux supplémentaires n’est crédité.

La [lecture hors interface](reading.json) compose 80 vérifications (Check), 80 observations (Observed) et cinq justifications (Why) aux gestes 2, 3 et 21 sur SS13 et 2 et 7 sur SS15. Les deux justifications du geste 2 portent sur une hypothèse en cours d’essai. Le reste des décisions n’a pas encore de justification composée dans ce relevé.

## Reproduction

Le [vérificateur](verify.mjs) rejoue les commandes avec le moteur physique, contrôle les empreintes des trames et des niveaux, les séries, les preuves du deuxième geste et les commandes autorisées rapprochées à la collecte. Les contrôles des gestes postérieurs au dernier crédit sont limités aux compteurs et à la cause d’arrêt de chaque session. La [lecture du résumé](reading.mjs) est reconstruite hors interface, depuis les projections de l’agent et leurs retours. Une prévision n’atteste jamais l’effet.

```powershell
$d = 'docs/diagnostics/sic-raisonnement-symbolique/rs05v'
node "$d/verify.mjs"
node "$d/levels.mjs"
node "$d/reading.mjs"
node "$d/probe.mjs"
$env:RS_REUSE = 'complete'
node "$d/simulate.mjs" SS15 NoCargoTransfer
node "$d/simulate.mjs" SS13 flip
```

Les [reçus](receipts.json) complètent les commandes des deux parcours de O. Le pilote reste un module de recherche chargé explicitement. Ses raccordements au planificateur passent encore par des modifications du code au chargement. Cette fragilité motive un raccordement explicite et contrôlable.
