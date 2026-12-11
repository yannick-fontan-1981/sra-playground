# Vérification des résultats et des temps du lot 1

Le [contrôle de consolidation](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48646382558) porte sur `cdd56f96ae19d5d1e7ae908a4567e6de90803119`. Les [mesures machine](controle-final.json) comprennent les horaires UTC, les résultats de comparaison, les durées en millisecondes et les identifiants des archives. Les [empreintes des catalogues](bilan-21.json) permettent de reprendre la revue sans confondre versions intermédiaires et résultats retenus.

La branche synchronisée inclut la [fusion de la PR #320 dans le lot](https://github.com/yannick-fontan-1981/sra-playground/commit/80644ee0341241730cc8dc10547b9ae8d7b54271). Le typage et les **288 tests** ont réussi. Le contrôle a reproduit les deux fichiers générés du registre à l’identique et confirmé les deux absences historiques déclarées par main (`review-root.json` et `review-architecture-b.json`). Les quatre catalogues historiques sont réversibles à l’octet près. Le contrôle de l’ancienne projection retrouve pour FT09, SPOR et ESCT respectivement 0, 59 et 125 champs orange, ainsi que 11 champs blancs sur les 15 des cinq récupérations de référence.

Les [empreintes Git des entrées partagées](verification.json) distinguent le registre exact et les variantes de main des producteurs modifiés sur cette branche. Le contrôle n’a effectué aucune nouvelle admission dans main.

## Rejeux natifs

Les 8 groupes des deux premières vagues ont rejoué 21 jeux, 136 niveaux et 3 886 commandes. Les deux vagues de correction ont ajouté 5 rejeux, 35 niveaux et 1 663 commandes. Les totaux de qualité comptent une seule fois chaque jeu. Un seul worker par runner, démarrage au niveau 1 et ordre séquentiel dans chaque groupe.

Le pic mesuré est de **4 groupes simultanés**. Le cumul des durées de rejeu atteint **40 min 23 s**, dont 27 min 3 s pour les premières passes et 13 min 20 s pour les corrections. Le temps écoulé entre le début du premier rejeu et la fin du dernier est de 51 min 23 s. Du premier rejeu à la fin du dernier contrôle GitHub, le temps mural est de **1 h 16 min 39 s**. Ce dernier intervalle inclut les files d’attente, les relectures et le navigateur. Le contrat protégé exécuté en parallèle est compté séparément.

| Vague | Groupe | Jeux | Source | Début UTC | Fin UTC | Durée |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | preparation | SP80, SS03, SS04 | 5fc2bedb | 19:47:56 | 19:51:12 | 3 min 15 s |
| 1 | contact | SWCH, THER, TU93 | 5fc2bedb | 19:48:32 | 19:52:16 | 3 min 44 s |
| 2 | masks | KLOT, CD82, HOLE | 195f23c1 | 20:00:42 | 20:02:41 | 1 min 59 s |
| 2 | exposure | EVAS, FITE | 195f23c1 | 20:01:51 | 20:03:13 | 1 min 22 s |
| 2 | support | DC22, REGN | 195f23c1 | 20:02:36 | 20:09:31 | 6 min 55 s |
| 2 | routes | G50T, GORI | 195f23c1 | 20:03:21 | 20:07:21 | 4 min 0 s |
| 2 | surfaces | ETAG, GIGO, SB26 | 195f23c1 | 20:03:42 | 20:06:34 | 2 min 52 s |
| 2 | pursuit | FUIT, KEYD, ISOS | 195f23c1 | 20:03:54 | 20:06:50 | 2 min 55 s |
| 3 | tool | DC22 | a20d0eae | 20:15:27 | 20:23:10 | 7 min 44 s |
| 3 | exchange | SS04 | a20d0eae | 20:16:03 | 20:17:58 | 1 min 55 s |
| 3 | diversion | TU93, CD82 | a20d0eae | 20:17:55 | 20:20:37 | 2 min 42 s |
| 4 | crossing | ETAG | 1ab0eafe | 20:38:20 | 20:39:19 | 59 s |

## Contrat de continuité

L’[exécution native](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634467558) de `npm run test:sic-continuity` sur `195f23c1` a pris 42 min 10,642 s. Les 8 551 commandes de 175 niveaux et 27 témoins représentent 3 606 décisions et 4 945 prolongements. La plus longue série compte 16 commandes. Pour SS01, les séries de poussées de caisse, de miroir et de positionnement avant transfert sont respectivement au nombre de 10, 8 et 15.

Après les corrections ciblées, la branche synchronisée relit les 26 fichiers de tickets scellés avec le même contrat. Après fusion de la PR #320, la confrontation avec les quatre parcours communs du lot vérifie la suite des niveaux et des types de commande, la longueur des séries et les positions des resets. Les coordonnées des clics dépendent des preuves natives détaillées. Ce second contrôle réemploie les tickets de la première exécution.

| Témoin | Commandes | Prolongements | Séries de plusieurs gestes | Reset après |
| --- | --- | --- | --- | --- |
| SS04 | 443 | 374 | 32 | 130 |
| SS03 | 491 | 424 | 44 | Aucun |
| DC22 | 630 | 131 | 49 | Aucun |
| ETAG | 274 | 223 | 37 | Aucun |

## Recomposition et admission

Sur 11 661 champs, 2406 présentent une différence de texte. Les 1 970 blancs historiques se répartissent entre 1 961 reconductions à texte et preuve identiques et neuf réexamens positifs, dont cinq attentes de THER, trois champs du reset de SS04 et la raison de DC22 A570. Les 1 969 admissions supplémentaires sont des décisions de la campagne 2. Aucun ancien blanc n’est retiré.

Le contrôle a reconstruit 2999 choix à partir des producteurs couverts et 1498 mesures physiques dédiées à partir des grilles. Parmi celles-ci, 1295 formulations sont admises et 203 restent orange. Les autres Observed blancs proviennent de mesures antérieures ou d’autres voies de composition, dont la récupération indépendante.

Le contrôle des lecteurs sur les autres commandes ne fournit pas de mesure supplémentaire.

| Comparaison du registre exact | Why | Check | Observed | Total |
| --- | --- | --- | --- | --- |
| Signatures présentes sur main | 268 | 865 | 10 | 1143 |
| Signatures applicables aux nouveaux reçus | 268 | 865 | 10 | 1143 |
| En commun avec la revue du lot | 268 | 865 | 10 | 1143 |

La première comparaison avait retrouvé 926 signatures sur les 1 143 inscrites. Une signature inclut le choix complet. La nouvelle justification d’ETAG change donc l’empreinte de 216 attentes dont la formulation et la preuve propres n’ont pas changé. Le Why de DC22 à A570 a aussi fait l’objet d’une nouvelle décision. Les 217 paires d’empreintes complètes ont été vérifiées sur les deux catalogues. Le retrait de la signature d’origine, un fait altéré, une référence absente ou un autre texte hérité invalident cette seconde correspondance. Aucun des 1 969 nouveaux champs ne bénéficie de cette correspondance.

Le rapprochement examine uniquement les signatures exactes pour les commandes sur les 21 reçus. Les règles communes de variantes et les récupérations restent distinctes. La disponibilité des références citées est vérifiée dans les reçus. Cette comparaison ne mesure pas un déploiement du site.

## Suite à privilégier

DC22, SS03, SS04 et G50T regroupent 4 717 des 7 722 champs orange (61,1 %). DC22 cumule 607 Why, 618 Check et 608 Observed orange. Sa note de 2,4/5 et celle de REGN à 2,2/5 appellent une reprise des essais de commandes et du suivi d’objet. SS03, SS04 et G50T demandent de décrire ensemble les mouvements, les appuis maintenus et leurs conséquences à distance. Huit jeux n’ont encore aucun triplet entièrement blanc, dont REGN et G50T.
