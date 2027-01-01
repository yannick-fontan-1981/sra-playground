# U839b · G3 transforme un déplacement observé en moyen d’action

[Protocole](U839-protocole.md) · [Source 573fd5672](https://github.com/yannick-fontan-1981/sra-playground/commit/573fd5672b3d8a342704c226d60fe62b88ef8079) · [Relevés et rejeux](evidence/U839b-native.json.gz) · [Examen](../../scripts/unified/reuse-results.mjs)

**15 jeux sur 40, 115 niveaux sur 270 en 4 025 gestes.** Le témoin U835 rejoué donne 15, 112, 3 918. Trois premiers crédits supplémentaires, 107 gestes de plus, aucune perte. Les vingt autres départs gardent leurs parcours. Aucun jeu terminé de plus. Les cas ont été étudiés pendant le développement. Le transfert indépendant reste à mesurer dans un protocole distinct. Il n’y a ni accès à D ni changement du pilote habituel.

## Ce qui entraîne les trois crédits

- Sur LS19, le premier déplacement fait apparaître le même ensemble de deux parties huit pixels plus haut. Au deuxième geste, la demande porte déjà sur un nouveau déplacement. L’action 1 remplace l’action 3, avec arrivée prévue et observée en (43,32). Le crédit arrive au geste 5. Retirer les parties adjacentes arrête le projet avant le geste 4.
- Sur LS20, la maille inférée vaut cinq. Une fois la nouvelle position atteinte, la commande 3 au geste 5 remplace 1. Le centre de ce qu’on cherche à rejoindre compte. Aux gestes 15 et 16 deux déplacements prévus échouent. En conservant leurs lieux de refus, le moteur trouve une autre direction. Crédit au geste 17. Sans reprise de la suite vérifiée, il s’arrête après neuf gestes. Sans mémoire locale du refus il insiste au geste 16 et échoue.
- Sur MEMO, le premier démenti au geste 6 remet en cause le maintien du repère. L’origine unique d’un contenu déplacé fait proposer un nouveau porteur. Au geste 7, le clic en (15,35) est suivi d’une nouvelle correspondance en (14,28). La suppression du droit d’utiliser la substitution arrête le parcours après les six mêmes gestes, avec calcul de la prévision conservé. Empreinte de contrôle `4848b57fd47a37181c84c3f783824037b277e06d8fa568acf451e5dbaa3c3e72`. Crédit au geste 10. La règle permissive sans exigence d’antécédents retrouve tous les gestes, donc aucune nécessité de cette exigence établie ici.

Les trois actions terminales reçoivent un crédit sans image de confirmation. Les prévisions correspondantes restent sans mesure. Les dépenses des trois premiers épisodes gagnés sont respectivement 2, 2 et 4 enquêtes, 4, 10 et 10 sondes. Les reprises d’un itinéraire déjà éprouvé coûtent du calcul et un geste. Facturer toute utilisation comme une nouvelle enquête et une nouvelle sonde supprime les trois crédits à plafonds inchangés.

## Les vingt silences historiques

Six départs fournissent neuf ancrages, cinq permettent de commander de nouveau, trois franchissent leur premier niveau sur les 126 possibles. Sur 105 emplois, 85 confirmations, 16 démentis et quatre lectures indéterminées dont les trois crédits. 66 reprises, 48 emplois facturés comme sondes. Un accord de position ne prouve ni la fonction du repère ni l’atteinte du but. AS66 et REWI coûtent sept gestes de plus pour zéro crédit. THER a une relation candidate sans suite admise.

Les numéros sont comptés depuis la première commande du départ. Écart indique le premier geste différent du témoin U835, arrêt compris.

| Départ | Ancrages | Gestes | Emplois | Accords | Démentis | Geste crédité | Écart | Arrêt |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| AS66 | 1 | 8 | 6 | 2 | 4 | — | 3 | no-anchored-operator |
| CATL | 0 | 2 | 0 | 0 | 0 | — | — | no-anchored-operator |
| CATR | 0 | 2 | 0 | 0 | 0 | — | — | no-anchored-operator |
| CONN | 0 | 2 | 0 | 0 | 0 | — | — | no-anchored-operator |
| DAME | 0 | 2 | 0 | 0 | 0 | — | — | no-anchored-operator |
| DICO | 0 | 2 | 0 | 0 | 0 | — | — | no-anchored-operator |
| FITE | 0 | 2 | 0 | 0 | 0 | — | — | no-anchored-operator |
| HOLE | 0 | 2 | 0 | 0 | 0 | — | — | no-anchored-operator |
| LOGI | 0 | 2 | 0 | 0 | 0 | — | — | no-anchored-operator |
| LS19 | 2 | 29 | 26 | 20 | 5 | 5 | 2 | measurement-limit |
| LS20 | 2 | 64 | 62 | 56 | 5 | 17 | 2 | no-reachable-difference |
| MEMO | 2 | 13 | 10 | 7 | 1 | 10 | 2 | no-anchored-operator |
| MIND | 0 | 2 | 0 | 0 | 0 | — | — | no-anchored-operator |
| REWI | 1 | 3 | 1 | 0 | 1 | — | 3 | no-reachable-difference |
| RLAI | 0 | 2 | 0 | 0 | 0 | — | — | no-anchored-operator |
| SC25 | 0 | 2 | 0 | 0 | 0 | — | — | no-anchored-operator |
| SEQN | 0 | 2 | 0 | 0 | 0 | — | — | no-anchored-operator |
| SKBN | 0 | 2 | 0 | 0 | 0 | — | — | no-anchored-operator |
| STCK | 0 | 2 | 0 | 0 | 0 | — | — | no-anchored-operator |
| THER | 1 | 2 | 0 | 0 | 0 | — | — | no-reachable-difference |

## Témoins et prix

Comparaison des crédits à U835. Les deux dernières colonnes d’identité comparent à model. Gestes identiques signifie identité de trajectoire, trace identique inclut les preuves. La permutation et le direct gardent les commandes malgré des traces distinctes. Le premier terme de l’interaction est le gain sous les deux interventions, soit 3 − 2 − 2 + 1 = 0. L’effet du centre sur LS20 et celui de la substitution sur MEMO sont séparables ici.

| Variante | Jeux | Niveaux | Gestes | Niveaux G3 | Gestes G3 | Emplois | Gains | Pertes | Gestes identiques /40 | Traces identiques /40 | Branches max |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 15 | 115 | 4025 | 3 | 147 | 105 | 3 | 0 | 40 | 40 | 30 |
| prior | 15 | 112 | 3918 | 0 | 40 | 0 | 0 | 0 | 35 | 20 | 30 |
| absent | 15 | 112 | 3878 | 0 | 0 | 0 | 0 | 0 | 20 | 20 | 29 |
| bothoff | 15 | 113 | 3969 | 1 | 91 | 52 | 1 | 0 | 38 | 37 | 30 |
| ordinary | 15 | 114 | 4018 | 2 | 140 | 100 | 2 | 0 | 39 | 39 | 30 |
| uniform | 15 | 114 | 3976 | 2 | 98 | 57 | 2 | 0 | 39 | 38 | 30 |
| loose | 15 | 115 | 4025 | 3 | 147 | 105 | 3 | 0 | 40 | 39 | 30 |
| reticle | 15 | 115 | 4025 | 3 | 147 | 105 | 3 | 0 | 39 | 39 | 30 |
| fixed | 15 | 114 | 4014 | 2 | 136 | 96 | 2 | 0 | 39 | 35 | 30 |
| single | 15 | 113 | 3950 | 1 | 72 | 33 | 1 | 0 | 38 | 34 | 30 |
| insistent | 15 | 114 | 3962 | 2 | 84 | 43 | 2 | 0 | 37 | 36 | 30 |
| noresume | 15 | 114 | 3956 | 2 | 78 | 37 | 2 | 0 | 38 | 37 | 30 |
| probes | 15 | 112 | 3926 | 0 | 48 | 11 | 0 | 0 | 36 | 36 | 30 |
| withheld | 15 | 112 | 3915 | 0 | 37 | 0 | 0 | 0 | 35 | 35 | 30 |
| masked | 15 | 114 | 4018 | 2 | 140 | 100 | 2 | 0 | 39 | 39 | 30 |
| direct | 15 | 115 | 4025 | 3 | 147 | 105 | 3 | 0 | 40 | 0 | 30 |
| permuted | 15 | 115 | 4025 | 3 | 147 | 105 | 3 | 0 | 40 | 3 | 30 |

Sur G3, 697 développements, 31 recherches, 615 802 transitions, 68 enquêtes, 90 sondes et 4 242 vérifications. Les 550 formations comptées dans les essais sont cumulées. Le pic de 158 éléments conservés est une mesure de stockage. Le nombre maximum de branches débitées sur A+B vaut 30/32. Pour les 167 décisions G3, temps avant choix en ms, médiane 1,060, p95 6,698, maximum 14,759, cumul 326,67. Rubrique génération avant décision 11,12 ms cumulées, révision 240,33 ms. Le suivi initial du lien fait partie de la révision. Charges simultanées, aucune conclusion de vitesse générale. Sur les 40, zéro undo ou reset, 18 formes actives relevées, 22 premiers crédits contre 19.

## Distillation partielle

| Origine | Spécialité vers parent | Parent vers réalisation | Preuve manquante |
|---|---|---|---|
| LS19 | Relier les parties qui se déplacent ensemble, conserver le sol révélé, privilégier un lieu accessible | Même fonction déployée sur la maille différente de LS20. Le retrait du regroupement y perd aussi un niveau | Vérifier une superposition trompeuse de parties indépendantes |
| LS20 | Une direction refusée dépend du lieu et de la situation. Conserver une suite tant que ses prévisions tiennent | La même conservation change la suite de LS19 après le crédit sans en produire un second | Réouverture quand le changement de contexte lève le refus. Contre-exemple où la reprise coûte un crédit |
| MEMO | Distinguer le porteur visible et la fonction transmise par une correspondance | Le nouveau porteur local devient une cible lors du même épisode. Le retrait interdit son emploi | Le témoin permissif suffit. Tester une fausse substitution et un nouvel épisode sans repère continu |

Ces passages ont été programmés à partir du développement. Le moteur construit les lieux et les suites en jeu. Aucun nouveau descendant durable ni spécialité complète n’est acquis. Les quinze fins restent inscrites au [registre](distillation/registre.md).

## Reproduction

Node 24, 17 variantes × 40 départs, 67 625 commandes. Le [protocole](U839-protocole.md) donne le lancement sur le gel. Pour contrôler l’archive sur cette remise, depuis la racine, exécuter les commandes suivantes. L’examinateur vérifie les prévisions, la comptabilité, les deux retraits après projection, les identités et le rapport. Empreinte du rapport `ddf631e1695dde541d50a40d0b5872210f4989c22f6a721d12417f0858d4ad09`.

```sh
node --test tests/unified/common-effect-reuse.test.mjs tests/unified/reuse-outlook-results.test.mjs
node --max-old-space-size=8200 scripts/unified/reuse-results.mjs
```
