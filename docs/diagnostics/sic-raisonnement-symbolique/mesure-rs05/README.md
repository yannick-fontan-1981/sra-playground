# RS-05 figé · SS12 à SS25 en continu

13 décembre 2026 · [Parcours et empreintes](parcours.json) · [Contrôle du L2 de SS13](SS13.json) · [Grilles de départ](départs.json) · [Compatibilité des observations archivées](archives.json)

**Un crédit de plus que les trois gains déjà connus, sur SS13 L2. Aucun nouveau jeu débloqué au-delà de SS13, SS15 et SS18.** Sur les quatorze jeux, on passe de 1 à 5 crédits par rapport à RS-04F. Aucune perte. Le gain supplémentaire est un effet d’accès.

| Jeu | Crédits RS-04F | Crédits RS-05 | Détail du parcours RS-05 |
|---|---:|---:|---|
| SS13 | 0 | 2 | L1 en 68, L2 en 82, arrêt au L3 |
| SS15 | 0 | 1 | L1 en 47, arrêt au L2 |
| SS18 | 0 | 1 | L1 en 39, arrêt au L2 |
| SS14 | 1 | 1 | L1 en 188, arrêt au L2, trajectoire conservée |
| SS23 | 0 | 0 | 12 gestes du pilote, arrêt au L1 |
| SS12, SS16, SS17, SS19 à SS22, SS24 et SS25 | 0 | 0 | Trajectoires conservées, arrêt au L1 |

La campagne RS-05 a pris 10 min 42 s avec au plus six parties simultanées. Elle atteint 19 niveaux sur 112, contre 15 pour RS-04F. Les 93 niveaux suivants n’ont pas été joués par RS-05. Les deux bras cumulent 7 332 gestes rejoués, soit 3 548 avant et 3 784 après, avec 15 puis 16 reprises. Le pilote intervient sur 166 gestes. Sur les dix jeux où le pilote n’intervient pas, dont SS14, les trajectoires sont identiques.

### Ce qui a changé

Le [lot de développement](../rs05/README.md) avait déjà mesuré les L1 de SS13, SS14, SS15, SS18 et SS23. Les cinq trajectoires L1 sont reproduites à l’identique. Sur les neuf autres jeux, aucun nouveau geste du pilote et aucun changement de trajectoire. SS13, SS15 et SS18 avaient servi aux réglages. Les gains sur leurs L1 restent des résultats de développement.

**SS13 L2 fournit un contre-test.** En continu, le pilote décide les 68 gestes du L1 puis aucun des 82 du L2. Il a cessé d’intervenir à la frontière du niveau. Un essai indépendant du moteur commun sans pilote, directement au L2 et sans acquis du L1, donne le même crédit, les mêmes 82 commandes et les mêmes 81 premières images de retour. Après le dernier geste, le jeu présente le L3 en continu, le L1 encore inachevé dans l’essai isolé. Les deux crédits ont été vérifiés dans leur mode respectif. Seul le premier figure dans le score. Cette expérience établit que le moteur savait déjà résoudre le L2 quand il pouvait y entrer.

### Les 100 jeux source

La comparaison porte sur le supplément RS-05. Le socle SIC possède déjà d’autres mécanismes de cohérence et d’Inner Voice. Le code de ce lot expérimental est chargé par [un banc dédié](../rs05/banc.mjs) limité à SS12–SS25. Il n’a modifié ni le moteur de production ni le site. La [cohorte des 109](../../sic-choice-rationale-109/scope-and-reference.md) ajoute SS01 à SS09 aux 100 jeux source. SS10 à SS25 en sont exclus.

Nous avons sondé la possibilité de reconnaître une scène avec le [pilote inchangé](../rs05/terrain.mjs), indépendamment de son branchement, sans émettre de geste. Chaque image est considérée comme une nouvelle entrée, sans historique. Les conditions s’appliquent successivement.

| Étape | 100 départs L1 actuels | 15 295 observations avant geste archivées |
|---|---:|---:|
| Commandes 1 à 4 et sélection 6 absentes en tout ou partie | 68 | 9 766 |
| Commandes disponibles, groupe d’acteurs sélectionnables non reconnu | 32 | 5 529 |
| Entrée admissible pour le pilote | 0 | 0 |

Ce filtre précède l’arbitrage entre hypothèses. Les 15 295 observations proviennent des 636 niveaux source de la [campagne historique](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48395000648), commit `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`. Les empreintes des 109 départs correspondent aux images actuelles. Les 26 lots ont été contrôlés contre leurs reçus. Ces données renseignent sur les trajectoires observées. Un score avant/après du pilote intégré aux 100 jeux reste à mesurer.

Sur les 4 473 observations des neuf SS complémentaires, 113 franchissent les filtres. Elles se répartissent entre SS07 L4 et L5 (18), SS08 L1 et L2 (56), SS09 L2 et L6 (39). Une admission ne prouve ni qu’un plan serait proposé en partie ni qu’il gagnerait. **SS08 L1** est le premier test indiqué pour ce sous-ensemble. Sur les jeux source, une prochaine expérience pourrait construire des hypothèses à partir des effets des commandes disponibles sans exiger d’emblée des déplacements et une sélection d’acteur.

### Protocole et reproduction

Le candidat est [`547991400`](https://github.com/yannick-fontan-1981/sra-playground/commit/54799140039b2036292cba94839f8081b1d8f0b5). Les fichiers du moteur, des jeux, des scripts existants et du pilote sont restés inchangés. Les quatorze parcours RS-05 ont été recalculés à partir du L1. Le [témoin RS-04F](../rs04/transferts-ss12-25/README.md) utilise les quatorze traces archivées et vérifiées contre leurs empreintes publiées. Chaque partie conserve sa mémoire, avec un seul travailleur SIC et 240 gestes par niveau, jusqu’au L8 ou au premier échec. Les deux bras ont été rejoués à partir de leurs commandes, en contrôlant toutes les images, les reprises, les clôtures des séries et les crédits. Les niveaux qui suivent un blocage restent hors mesure.

Depuis la racine du dépôt sous Node 24, avec les dossiers de traces de l’archive. La première commande montre comment recalculer un parcours dans un fichier neuf. Les trois suivantes vérifient les données et les grilles initiales.

```powershell
$d = 'docs/diagnostics/sic-raisonnement-symbolique'
$m = "$d/mesure-rs05"
node "$d/rs05/banc.mjs" complet SS13 nouveau.jsonl 8 240
node "$m/mesurer-continu.mjs" RS05 RS04F parcours.json
node "$m/témoin.mjs" RS05/SS13.jsonl SS13-commun-L2.jsonl SS13.json
node "$m/sonder.mjs" départs.json
```

Pour le témoin isolé et la sonde des archives, placer les 26 ZIP de la campagne historique dans `lots`. Les observations temporaires sont volumineuses.

```powershell
$env:SIC_STUDY_SOLVER='sic'
$env:SIC_STUDY_WORKERS='1'
$env:SIC_STUDY_CONTINUITY='1'
node scripts/compare-source100.mjs . . autre-témoin.jsonl SS13 2 2 240
python "$m/extraire.py" lots observations.jsonl
node "$m/sonder.mjs" archives.json observations.jsonl
```
