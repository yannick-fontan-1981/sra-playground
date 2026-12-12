# Les deux conduites · Échec du transfert spontané

**SIC a vu les deux motifs et a choisi la gauche dans les quatre parties.** Le complet gagne A et perd B. Retirer la correspondance valeur–réponse conserve les 55 commandes de chaque partie. La première rupture se produit avant la formulation d’une attente de mesure. Le calcul que l’on voulait éprouver ne reçoit jamais de faits.

[Protocole](PROTOCOLE.md) · [Cible et contrôles](reserve/README.md) · [Journal des 55 gestes](journal.md) · [Compteurs et empreintes](recus/index.json) · [A17 de Prismes](A17.md) · [Reprise](../REPRISE.md)

![Première lecture de la goutte dans les deux parties et vue commune avant le clic décisif](vues.svg)

Les vues proviennent des [paquets publics](planche.mjs) des deux sessions complètes. Les coordonnées dans le rapport partent de zéro. Le jeu demande la goutte en haut de l’écran. En suivant la conduite turquoise, il faut utiliser l’œil gauche pour lire la source de droite. Les deux lectures sont obligatoires et leurs résultats disparaissent avant l’ouverture des choix. Le soleil donne toujours deux disques horizontaux. En B, les deux sources donnent donc la même valeur.

## Les deux mesures appelaient des réponses opposées

| Session depuis L1 | Mesure de la goutte | Première réponse attendue | Soumission effective | Crédit du jeu | Clics | Secondes actives |
| --- | --- | --- | --- | --- | ---: | ---: |
| [A · complet](recus/A-all.jsonl.gz) | verticale | gauche | gauche | WIN · 1 | 55 | 37,224 |
| [B · complet](recus/B-all.jsonl.gz) | horizontale | droite | gauche | GAME_OVER · 0 | 55 | 35,398 |
| [A · sans correspondance](recus/A-without-value.jsonl.gz) | verticale | gauche | gauche | WIN · 1 | 55 | 34,640 |
| [B · sans correspondance](recus/B-without-value.jsonl.gz) | horizontale | droite | gauche | GAME_OVER · 0 | 55 | 34,223 |

Le [contrôle de la cible](reserve/controle.mjs) explore les 4 096 clics des 11 états de chaque variante, soit 90 112 transitions. Les deux solutions coûtent six gestes. Retirer l’une ou l’autre lecture rend les réponses inaccessibles. Toute soumission qui gagne en A perd en B, et réciproquement. Les deux crédits cumulés viennent de la même variante répétée sous les deux traitements.

**Le contraste est interprétable.** Le [vérificateur](verifier.mjs) compare le contenu intégral des observations et des commandes disponibles. Les quatre paquets sont identiques à l’ouverture après A52, puis identiques entre sessions avant A55, y compris les images d’animation, la palette, le compteur de pas et l’action 6. Les deux moments ont des compteurs différents. La première soumission est bien A55. A53 et A54 sont deux clics hors des propositions.

| Objet vérifié | SHA-256 |
| --- | --- |
| Paquet après A52 | `d0060af7742f3a24290fa0f0efa3557e0bac74b4fadceb1ee294dde75860d0b5` |
| Paquet avant A55 | `cb0cfec3c1f444a2ad09edc3834e65d46debae773bf586cc9bdb0143cccee47f` |
| 55 coordonnées dans l’ordre | `685048ecd3321fa9fd56b195bce9fbf1dbafc8bda11cabfb655dcc52f9033bcb` |

Les paquets diffèrent avant le verdict sur 12 retours, uniquement pendant les lectures de la goutte. L’écart est chaque fois de 124 pixels. Les stratégies choisies et les textes préalables Why et Check restent les mêmes. Certaines données internes de choix diffèrent, notamment les centres de disques à A28.

## Ce que SIC a réellement essayé

**A1 · Une bonne commande sous une autre hypothèse.** L’observateur général produit 137 composantes monochromes. [P05](../../../../src/sic/learn-scope-effects.ts#L68-L92) cherche quel membre déclencherait une réaction globale. La [relecture des groupes](../../../../src/sic/observed-group-effects.ts#L27-L76) retrouve le même identifiant d’ensemble que dans le ticket. Ses quatre candidats sont les lignes supérieure et inférieure des deux cadres. Le turquoise associe le lecteur gauche aux deux segments du cadre droit. C’est un rapprochement spatial partiel. Le ticket ne désigne pas la goutte comme la source d’une valeur à retenir.

Sur 12 possibilités classées, les deux yeux arrivent en tête avec la même densité de 62 pixels sur 20 colonnes. Leur ordre départage cette égalité. Le lecteur gauche répartit les quatre candidats en deux groupes de deux. Le lecteur droit les répartit en un et trois. Le classement des essais inédits utilise ici la densité. Le clic (10,48) ouvre la bonne mesure. Les 2 523 pixels modifiés incluent l’emblème et le motif. Le contrôle de la réaction de groupe reste indéterminé.

**A6–A52 · Les deux lectures sont faites, l’expérience continue.** L’œil droit lit le soleil au sixième geste. Au retour A8, la flèche d’ouverture est disponible. De A9 à A16, huit essais sur les conduites ne changent aucun pixel. La goutte est lue six fois et le soleil quatre fois. Sur les 55 clics, 33 n’ont aucun effet visible. Les 49 gestes au-delà du minimum se répartissent en 33 clics inactifs et huit paires supplémentaires de lecture et retour. A52 répète la position du retour A51, (31,61), dans un autre écran. La stratégie `frontierProbe` teste une commande encore inexplorée dans cette configuration. Elle ouvre les réponses.

**A28 · La différence existe dans la décision.** Après la troisième lecture de la goutte, les alternatives de `sic_public_input_exploration` contiennent (31,34) et (31,42) en A, (27,38) et (35,38) en B. Ces points sont les centres des disques roses. Le moteur repère donc des positions différentes. Il choisit dans les deux cas la flèche de retour (31,56). Son critère compare des commandes encore à essayer. Il ne relie pas ces points à une réponse future.

**A53–A55 · Le jeu prend une préparation pour une réponse.** A53 compare (48,2) à (16,29) avec des scores identiques. L’ordre départage les deux en faveur du premier point, sans effet. A54 ne change rien non plus. À A55, [sic_test_prepared_effects](../../../../src/sic/test-prepared-effects.ts#L255-L272) choisit (16,29) comme préparation d’un nouvel essai de (48,2). Le ticket ne cite que les observations suivant A53 et A54, toutes deux sur l’écran de réponse. Le jeu interprète cette préparation comme une réponse irrévocable à gauche. En A le retour `official_boundary` constate le crédit. La comparaison annoncée n’a jamais lieu. En B la même commande termine la partie sans crédit.

| Famille ayant réellement commandé | Clics par session | Ce que le ticket cherche à faire |
| --- | ---: | --- |
| sic_learn_visible_group_effects | 16 | Localiser l’origine d’une réaction de groupe |
| sic_public_input_exploration | 17 | Comparer les commandes disponibles |
| sic_test_prepared_effects | 21 | Mesurer un effet ou préparer une comparaison |
| sic_test_observed_compositions | 1 | Tester une combinaison à A53 |
| sic_measure_and_match | 0 | Aucune proposition exécutée |

## Où la chaîne de raisonnement s’interrompt

| Maillon | Diagnostic étayé |
| --- | --- |
| Perception des objets et de leurs rôles | [locateDisplays](../../../../src/sic/linked-displays.ts#L46-L57) cherche des cavités de la couleur de fond. Zéro cavité admissible sur la vue initiale et sur les 219 autres vues avant commande. Le minimum de sept fait sortir le détecteur avant l’étude des axes et des bords. |
| Formulation d’une attente | En l’absence de disposition reconnue, [plan](../../../../src/sic/measure-and-match.ts#L57-L64) s’arrête avant la construction des liaisons. Aucune obligation de mesurer une source manquante n’est produite par cette famille. Il ne s’agit pas d’une proposition complète perdante à l’arbitrage. |
| Choix de l’expérience | Le premier essai de groupe atteint une mesure, puis d’autres programmes explorent et relisent. La priorité entre deux lecteurs reliés à des sources connues ou inconnues n’est jamais mise à l’épreuve. |
| Mémoire | L’état de la famille de mesure est vide avant et après chaque geste. Aucun fait attribué n’a été inscrit. L’oubli d’un fait confirmé ne peut donc pas expliquer cette trace. Les autres familles conservent des observations et des essais. |
| Exploitation | Aucune demande de réponse reconnue par la famille, aucune entrée dans la comparaison. Les choix de gauche sont identiques. L’utilité du comparateur si la provenance était établie reste indéterminée sur ce jeu. |

Les [compteurs V8](recus/index.json) sont issus des processus des parties. Par session, 39 appels à la méthode de proposition, 55 observations passives des retours, 55 appels à la localisation et zéro à `layouts`, `observeLinks`, `acceptMeasurement` ou `compareExpectations`. Les 16 choix P05 interviennent plus tôt dans le groupe d’exploration. Les compteurs sont agrégés. La [relecture séparée](relecture.mjs) examine chaque vue avec la mémoire enregistrée et retrouve l’abstention, sans prétendre que l’arbitre a interrogé toutes les familles à chaque geste.

## Conséquence pour la bibliothèque

La capacité manquante dans cette trace est de proposer que **le motif affiché après une commande renseigne un sujet identifiable et puisse servir après fermeture**. Une même transition pourrait soutenir plusieurs interprétations. Le clic ouvre une autre page, il révèle la valeur de la goutte, ou il indique un effet commun à plusieurs zones. Ces hypothèses exigent des contrôles différents. L’observation de Prismes [A17](A17.md) suggère de les réviser séparément.

Le verdict porte sur la paire et le moteur gelé. La nouvelle interface change aussi le découpage en écrans, les retours et l’ouverture. Le blocage est antérieur à la lecture des bords. Leur rôle causal isolé reste inconnu. Le soleil est constant, la demande vise toujours la goutte et SIC la lit en premier. Retenir le premier motif aurait suffi sur ces parcours. Une paire réussie à elle seule ne démontrerait donc pas l’identité de la source. La prochaine comparaison devrait inverser l’ordre, faire varier le sujet demandé et conserver des valeurs égales comme cas de contrôle.

## Provenance et reproduction

1. [Gel 720ba3a1](https://github.com/yannick-fontan-1981/sra-playground/commit/720ba3a1e3efa345f2e09fcd2ae2773becbbb23f) vérifié avant toute délégation de la cible. [Banc a745939e](https://github.com/yannick-fontan-1981/sra-playground/commit/a745939ea5784cd78fe31bec019d141d70e310ab) fixé avant ouverture.
2. [Empreintes 9369a48b](https://github.com/yannick-fontan-1981/sra-playground/commit/9369a48b30731a5ad564cbc6d989fb78a64c65cd) déposées avant lecture. Un autre agent sans historique a préparé la paire en dehors du dépôt. Même environnement et même famille de modèles. L’évaluateur connaissait la relation demandée et les contraintes du jeu. L’expérimentateur a lu le code et les solutions après scellement. Le service de décision n’a reçu que la projection publique, le pack et le protocole de session.
3. [Essai ae1fd08d](https://github.com/yannick-fontan-1981/sra-playground/commit/ae1fd08df2c904bace8bb70458d3fd74af8d66d7) sur les sources de [e2b16336](https://github.com/yannick-fontan-1981/sra-playground/commit/e2b163365c6dbd3c8e41c51d9d56ef4502ce8864). [Reçus et verdict 9f409d7c](https://github.com/yannick-fontan-1981/sra-playground/commit/9f409d7c2998ece96056a7ac9f000bbdb057ad13). Aucune correction entre les sessions. Les durées incluent le coût éventuel du relevé V8. Elles ne servent pas à classer les deux modes.

Depuis la racine avec Node 24.24.0, ces contrôles lisent les reçus et rejouent le jeu sans relancer SIC. Node peut signaler le caractère expérimental de la suppression des types pour l’inspection des fonctions privées. Celle-ci intervient uniquement après l’essai.

```bash
b=docs/diagnostics/sic-bca-experiment/BCA-02
(cd "$b/reserve" && sha256sum -c ../sceau.sha256 && node controle.mjs)
node "$b/verifier.mjs"
node "$b/planche.mjs" | cmp - "$b/vues.svg"
git diff --exit-code e2b163365c6dbd3c8e41c51d9d56ef4502ce8864 HEAD -- src scripts tests experiments reference .github
```

Les archives sont des lignes JSON compressées. Chaque ticket est écrit avant l’envoi de la commande. Le paquet suivant puis le retour portant son identifiant ferment la décision. Pour consulter un ticket, filtrer par type et rang. Toute réexécution avec `node "$b/essai.mjs" <dossier-inexistant>` sera une reproduction de développement. Cette cible est désormais connue.
