# PR 318 — contrôles GitHub terminés

**Les deux runs sont terminés avec succès et le contrôle requis est vert.** Cette preuve concerne le commit de fusion testé **`1443a640d1105031801af8e7a97e82c4f35f4b97`**, construit depuis la tête **`3c923cd8b34b422afebbe77fa3ba85a837be32d7`** et la base **`9bcb5a00072e1fe407edc2c4d91312adea82086c`**. Les métadonnées du run nomment la tête de PR ; les journaux de checkout et les manifestes nomment le commit de fusion.

## Verdicts

| Contrôle | Run | Verdict | Jobs réussis | Fin UTC |
| --- | --- | --- | ---: | --- |
| Continuité SIC | [48456024849](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48456024849) | success | 30/30 | 2026-12-10T02:39:18Z |
| Rejeux stricts protégés | [48456024889](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48456024889) | success | 11/11 | 2026-12-10T02:32:07Z |

Le job obligatoire **[Executed series and final reconciliation](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48456024849/job/148851082238)**, identifiant `148851082238`, a terminé avec `success` à **2026-12-10T02:39:17Z**, soit **23 h 39 min 17 à Recife le 9 décembre**. Aucun workflow ni seuil n’a été modifié pendant cette surveillance ; aucun job n’a été relancé.

## Reçus réellement récupérés et contrôlés

- **26 archives de cohortes de continuité** : 27 jeux, 175 niveaux gagnés, 8 551 commandes et trois resets. Les ZIP sont intègres ; chaque manifeste est lié à `1443a640d1105031801af8e7a97e82c4f35f4b97` et au run `48456024849` ; son SHA-256 correspond au fichier JSONL téléchargé. Les sessions commencent au niveau 1 avec un worker.
- **Deux campagnes d’acteurs supplémentaires** : SS09 : 8 niveaux, 739 commandes ; SS08 : 8 niveaux, 463 commandes. Elles restent distinctes des 175 niveaux du contrat de cohortes.
- **Archive stricte agrégée** : 10 jeux, 69 niveaux, 3 308 commandes, zéro reset et zéro undo. Le manifeste, le fichier `source.sha`, les dix codes et l’empreinte du journal sont cohérents. Le run strict qualifie les budgets d’origine sur ce sous-ensemble, pas les 109 jeux.

La preuve locale antérieure de G, sur `81e97572`, reste séparée. Le fait que ses comptes de continuité soient identiques n’autorise pas à attribuer les reçus CI au SHA natif G. F reste la dernière campagne complète vérifiée sur 109 jeux et 708 niveaux.

## Intégration vérifiée

La coordination a intégré PR318 dans **`966661d1a2537918c5bb9be20f980efafdabd2ef`**. Les trois commits — tête `3c923cd8`, fusion testée `1443a640` et intégration `966661d1` — possèdent exactement le même arbre Git **`aca21b630dfefb09a62a188d98d4a1322242b16e`**, vérifié par les objets GitHub. Les nouvelles exécutions déclenchées par le push de main ne changent pas ce résultat sur l’arbre déjà testé.

## Archive durable

`g-pr318-ci-evidence.tar.gz` — **930,864 octets**, **49 membres**. SHA-256 :

`482007d01490496b01282824cf97bebbd257975e5b63e41e74214e4d03f3538e`

L’archive conserve les 26 ZIP de cohortes, les deux ZIP d’acteurs, l’archive stricte agrégée, leurs audits, le journal du job requis, la preuve du checkout, les snapshots des workflows, les relevés d’état et l’identité des arbres d’intégration. Elle a été relue après compression et comparée aux fichiers d’origine. Elle ne contient pas les URL signées de téléchargement.

## Suite

La publication du Site et le lien entre sa version, son commit source et l’arbre intégré restent à consigner par la coordination. Aucun commit, push, merge ou déploiement n’a été effectué par cet agent.
