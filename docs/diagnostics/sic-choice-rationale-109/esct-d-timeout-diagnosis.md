# ESCT, candidate D : arrêt chronométrique après le même préfixe public

## Conclusion et périmètre de la preuve

L'essai officiel D du lot 26 s'arrête au plafond temporel inchangé de **18 000 ms au niveau 6**, après l'action globale **117**. Les 117 commandes et chaque état public avant/après sont identiques à C. L'action manquante est **118, ACTION2 (Down)** : C l'exécute au niveau 6 et obtient le retour officiel `WIN`, avec six niveaux terminés.

Une paire de rejeux locaux sériels, chacun depuis le niveau 1 sur un checkout propre et avec les budgets de campagne, termine les six niveaux en **118 actions** sur les deux sources gelées. D gagne localement le niveau 6 à **14 468 ms** contre **15 212 ms** pour C. Les commandes, états publics, six préfixes, budgets, empreinte de trajectoire et empreinte du journal correspondent à C. Le ralentissement de l'essai officiel D n'est donc **pas reproduit comme régression de source**. Aucun changement de moteur ni de plafond n'est justifié par ces résultats.

L'essai D initial reste un échec enregistré. Cette paire locale ne le remplace pas et ne qualifie pas rétroactivement sa campagne. La suite proposée est un nouvel essai du seul job du lot 26, au même SHA et avec les mêmes plafonds, conservé à côté du premier reçu. Le type de CPU ou une contention précise du runner ne sont pas établis par les journaux disponibles.

## Sources et premier écart

| Élément | C | D, essai 1 |
|---|---|---|
| Source gelée | `71ad8b32e1f0f18529e4221438ab02c45392f625` | `65c352d3896eb186731cb1045c5e005e05712480` |
| Run | `48314867800` | `48361543632` |
| Job lot 26 | `148354274939` | `148510434777` |
| Niveaux / commandes ESCT | 6 / 118 | 5 / 117 |
| Dernier retour acquis présent dans le journal | 118 | 116 |
| Dernière commande effectivement exécutée | 118 | 117 |

L'état après l'action 117 de D est exactement celui précédant l'action 118 de C. Son SHA-256, sur le JSON public complet à clés triées et sans espaces, est :

`eb677d75a0573e47b723c0ddfef958e3bb374378eea84254f46821174d814bde`

Le dernier reçu `command-applied` de D porte l'action 117 à **17 878 ms** depuis le début du niveau. Il reste 122 ms avant le watchdog. Le journal contient son événement `executed`, mais aucun événement `acquired` correspondant. Le point constaté est donc entre l'exécution publique de 117 et l'acquisition journalisée de son retour ; il ne faut pas présenter cet arrêt comme un refus du garde natif de 118 ou une impossibilité de résoudre la scène. Aucune commande 118 n'a été envoyée par l'essai D initial.

Le paquet `esct-d-timeout-public.json.gz` conserve les états publics complets et commandes C 117–118, ainsi que la dernière exécution de D. Le fichier `esct-d-timeout-diagnosis.json` conserve les empreintes des archives, les comparaisons, les mesures par niveau, les coûts des opérations et les empreintes des journaux locaux.

## Chronologie, budgets et ralentissement du lot officiel

Les plafonds d'actions et de temps de chaque niveau sont identiques. Le niveau 6 autorise 30 actions et 18 000 ms ; C en utilise 25, D en exécute 24 avant son arrêt. Les niveaux 1 à 5 ont les mêmes nombres d'actions et les mêmes hashes de parcours.

| Niveau | Actions C / D | Budget temps (ms) | Temps actif C (ms) | Temps actif D (ms) | D / C |
|---|---:|---:|---:|---:|---:|
| 1 | 16 / 16 | 14 000 | 4 780 | 6 337 | 1,326 |
| 2 | 17 / 17 | 12 000 | 5 250 | 6 769 | 1,289 |
| 3 | 21 / 21 | 15 000 | 7 922 | 10 460 | 1,320 |
| 4 | 22 / 22 | 16 000 | 12 115 | 14 885 | 1,229 |
| 5 | 17 / 17 | 14 000 | 9 082 | 11 371 | 1,252 |
| 6 | 25 / 24 | 18 000 | 14 811 | non disponible après interruption | — |

Le watchdog utilise le temps mural écoulé depuis `level-started`, afin de rester actif même pendant une recherche synchrone. Le temps actif est un autre compteur, produit par le moteur. C gagne officiellement le niveau 6 à 14 910 ms, termine l'acquisition à 15 526 ms et annonce 14 811 ms actifs. D s'arrête au temps mural de 18 000 ms : il serait incorrect de remplacer cette mesure par un temps actif final non recueilli.

Le ralentissement n'est pas propre à la scène ESCT. Tous les autres jeux du même lot gardent leurs parcours et leurs nombres d'actions, avec ces intervalles de rapport des temps actifs D/C :

| Jeu | Intervalle des rapports D/C sur les niveaux terminés |
|---|---:|
| SIGN | 1,252–1,466 |
| SWCH | 1,424–1,560 |
| SC25 | 1,349–1,460 |
| CONN | 1,213–1,380 |
| ESCT | 1,229–1,326 |

Les coûts `init`, `advance` et `resume` sont eux aussi plus élevés dans D. Les ralentissements ne sont donc pas expliqués par le seul temps de rédaction du rapport final. Entre C et D, les sources du runtime, du service, de l'agent, des budgets et du watchdog n'ont pas changé. Les changements de capture des preuves de récupération et de présentation des explications ont été considérés ; ESCT n'exécute aucune récupération, et la paire locale ci-dessous ne reproduit pas leur responsabilité dans un ralentissement de cette ampleur.

Les journaux GitHub déclarent dans les deux cas Ubuntu 24.04, l'image `20261129.29.1`, le runner `2.338.2` et Node `24.22.3 x64`. Les instances sont différentes (`1000027820` pour C, `1000027849` pour D). La préparation du job D est plus courte ; l'allongement se situe pendant le rejeu. Aucune caractéristique CPU ni mesure de contention n'est fournie. Le constat est un ralentissement global du lot ; son origine matérielle reste une hypothèse, pas un fait démontré.

## Paire locale à sources propres et plafonds inchangés

Les deux rejeux ont été exécutés en série, C puis D, dans le même environnement Node `24.22.3`, pendant une pause coordonnée des tâches locales lourdes. Chaque checkout déclare `sourceDirty: false`. Son `sourceTreeFingerprint` est exactement celui de son artefact officiel, y compris les scripts d'audit.

```sh
SIC_REPLAY_REFERENCES=docs/architecture/sic-replay-reference-levels-20261126.json \
  node scripts/check-sic-choice-rationale.mjs ESCT 6 RESULT.jsonl 1 sic
```

| Niveau | Temps actif C local (ms) | Temps actif D local (ms) | D / C |
|---|---:|---:|---:|
| 1 | 5 354 | 5 295 | 0,989 |
| 2 | 5 022 | 5 170 | 1,029 |
| 3 | 8 252 | 8 272 | 1,002 |
| 4 | 11 704 | 12 169 | 1,040 |
| 5 | 8 899 | 9 125 | 1,025 |
| 6 | 15 151 | 14 611 | 0,964 |

Temps mural total : 57 882 ms pour C, 58 314 ms pour D, soit +0,75 %. Audit enregistré : 1 072 ms pour C, 1 057 ms pour D. Cette paire ne constitue pas un benchmark statistique ; elle suffit à montrer que la source D termine le parcours original sous les plafonds fixés, sans reproduire le ralentissement de 21–56 % de l'essai officiel du lot.

Les trois parcours complets, C officiel, C local et D local, ont l'empreinte de trajectoire :

`59f699cae3803de03a511ccd66d05bc71ae5df61e2dcdcfb7e869ab0b8f06ef8`

Leur `eventTrace` est `15fdbbe3e37df9c2dc77e238bb2854c404162e0a1f5db38e415bbe11bbe4788e`. Le contrôle indépendant des 118 tuples `{sequence, level, command, before, after}`, chacun en JSON canonique suivi d'un saut de ligne, donne :

`0e6111e9f99272995410d3ee4094ba7838452d26b89cc3716e44ee8832b12185`

## Décision

Aucun code de production n'a été modifié pour ESCT. Aucun budget, parallélisme, règle de sélection, retour public ou condition de victoire n'a été changé. Conserver ce diagnostic et l'échec D initial, puis exécuter le seul nouveau job autorisé sur la même source gelée. Les qualifications de phrases restent des contrôles séparés ; cette preuve concerne le parcours et la cause immédiate de l'arrêt.
