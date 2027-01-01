# U768 · Quels éléments sont réellement partagés entre sept réussites ?

[Registre de toutes les réussites ouvertes](distillation/registre.md) · [Journal des 777 gestes](distillation/gestes.md) · [Preuves](evidence/U768b-native.json.gz) · [Contrôleur](../../scripts/unified/distillation-verdict.mjs) · [Protocole permanent](GSA-distillation-bidirectionnelle.md)

**Sept jeux et 46 niveaux pour K sur 40 jeux de développement et 270 niveaux. Aucun nouveau jeu gagné.** Le pilote historique H conserve ses 40 réussites. Ces sept jeux ont une fiche de distillation dans les deux sens avec expérience de retrait. Il reste des conclusions négatives et des tests ouverts. Ne pas déduire de cette couverture la validation HID indépendante de chaque frame, une acquisition autonome, une généralisation à un jeu réservé ou l'explication de chaque victoire de H.

## Les deux décisions que le retrait localise

**D'où vient la valeur proposée ?** Le retrait de `reasoning.induction.mode` ramène K à quatre jeux et 33 niveaux. Deux utilisateurs appellent directement la même opération. Le [lecteur de correspondances](../../src/gsa/knowledge/atlas/coherent-field.mjs) la mobilise sur des classes de positions. Le [lecteur de mobilité](../../src/gsa/knowledge/common/mobile.mjs) l'utilise sur les surfaces voisines pour construire une alternative avant une réfutation. Le premier s'arrête à l'ouverture de DNOI et de SYME, le second au geste 260 de DIM6. Treize crédits dépendent ici de la disponibilité de cette opération dans ces procédures. Le calcul direct à hypothèses égales retrouve les mêmes résultats. Le modèle ne détermine pas encore librement quelle relation définit un bon groupe de témoins.

**Quels risques le premier geste doit-il préserver ?** Le retrait du droit de classer modifie cinq parcours et perd onze niveaux. Sur ZIPP, la trace au départ n'est mesurable qu'après avoir pris le risque d'abandonner la possibilité de tout couvrir. Sur CAVA, l'arrivée peut être soumise à d'autres interventions. Les retraits séparés reproduisent respectivement six et cinq niveaux de perte. Ensemble, le score est de 35 au lieu de 46. Interaction en niveaux, 46 − 40 − 41 + 35 = 0. AMZE garde sa trajectoire. Le départ ne laisse aucune marque durable. Les projets concurrents de DNOI, SYME et SB26 changent l'ordre ou le coût sans gain de niveau.

## Repères par jeu

| Jeu | Niveaux K | Gestes K | Gestes H | Niveaux R | Gestes R | Choix multiples K | Accords visibles | Démentis | Crédits |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| [AMZE](distillation/AMZE.md) | 6 | 34 | 34 | 6 | 34 | 33 | 28 | 0 | 6 |
| [CAVA](distillation/CAVA.md) | 6 | 86 | 84 | 2 | 19 | 32 | 78 | 2 | 6 |
| [DIM6](distillation/DIM6.md) | 8 | 294 | 279 | 8 | 277 | 0 | 284 | 2 | 8 |
| [DNOI](distillation/DNOI.md) | 6 | 59 | 59 | 6 | 59 | 53 | 53 | 0 | 6 |
| [SB26](distillation/SB26.md) | 8 | 125 | 124 | 8 | 124 | 31 | 116 | 1 | 8 |
| [SYME](distillation/SYME.md) | 6 | 78 | 78 | 6 | 78 | 72 | 72 | 0 | 6 |
| [ZIPP](distillation/ZIPP.md) | 6 | 101 | 101 | 6 | 101 | 101 | 95 | 0 | 6 |
| Total K | 46 | 777 | — | — | — | 322 | 726 | 5 | 46 |

Une commande reçoit un verdict principal lié à son projet. Les cinq démentis concernent les arrivées de CAVA aux gestes 40 et 77, les surfaces sous les destinations de DIM6 aux gestes 259 et 289 et l'indication d'ordre de SB26 au geste 108. Les 46 crédits terminaux n'ont pas d'image de contrôle intermédiaire. DIM6 apporte en plus une prévision d'arrivée démentie au geste 47 et deux lectures parallèles sans mesure aux gestes 48 et 212. Une prédiction auxiliaire ne remplace jamais le verdict du projet. La comparaison ne prouve pas que tous les crédits étaient prédits.

Chaque [ligne du journal](distillation/gestes.md) renvoie à l'événement de même rang dans la liste `events` de la ligne `model` du jeu, rangs de présentation à partir de un. Le journal montre les besoins compatibles, les autres premiers gestes, l'horizon, l'effet prévu, le retour et la révision. Les archives comprennent les prémisses, branches, projets retenus et refusés et coûts. Les propositions sont celles du pilote autonome. Ni conseil d'oracle ni suggestion de Codex en jeu. Les jeux exposés restent des supports de développement.

## Comparaison des 22 conditions

Gel `0de679d1da690eebbf58130b36c5c2269a14a9bc`, 140 modules dans la liaison isolée. 880 départs contrôlés depuis le niveau 1 et 15 320 gestes vérifiés par rejeu. La vérification passive enregistre les opérations ayant formé les classes seulement lors de leur lecture. Elle ne fournit aucun rang de geste ni priorité, ne traverse pas le point de composition et ne figure pas dans la commande. En retirant ce constat, les dossiers de décision retrouvent leurs empreintes U764b pour les 40 entrées. La permutation et le calcul direct ne modifient aucune des trajectoires, les décisions du direct coïncident après exclusion des appels de catalogue. Les autres bras vérifient les conditions séparément, à droits et limites de calcul identiques. Modifier les possibilités change parfois aussi le travail de vérification.

A et B donnent les crédits sur les deux lots de développement. Le nombre de parcours différents est mesuré par rapport à U764b. Les sept dernières colonnes donnent les crédits des jeux que K termine ici. Tous les autres restent inclus dans le total.

| Condition | Jeux | Niveaux | Gestes | A | B | Parcours différents | AMZE | CAVA | DIM6 | DNOI | SB26 | SYME | ZIPP |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| K | 7 | 46 | 777 | 8 | 38 | 0 | 6 | 6 | 8 | 6 | 8 | 6 | 6 |
| Sans constat de formation | 7 | 46 | 777 | 8 | 38 | 0 | 6 | 6 | 8 | 6 | 8 | 6 | 6 |
| Direct | 7 | 46 | 777 | 8 | 38 | 0 | 6 | 6 | 8 | 6 | 8 | 6 | 6 |
| Inversion et répétition | 7 | 46 | 777 | 8 | 38 | 0 | 6 | 6 | 8 | 6 | 8 | 6 | 6 |
| Premier projet vérifié | 5 | 35 | 607 | 8 | 27 | 5 | 6 | 1 | 8 | 6 | 8 | 6 | 0 |
| Sans autorité de classement | 5 | 35 | 607 | 8 | 27 | 5 | 6 | 1 | 8 | 6 | 8 | 6 | 0 |
| Information prioritaire | 7 | 46 | 777 | 8 | 38 | 1 | 6 | 6 | 8 | 6 | 8 | 6 | 6 |
| Sans but d’arrivée | 4 | 28 | 563 | 8 | 20 | 3 | 0 | 0 | 8 | 6 | 8 | 6 | 0 |
| Sans couverture | 6 | 40 | 685 | 8 | 32 | 1 | 6 | 6 | 8 | 6 | 8 | 6 | 0 |
| Sans libération | 6 | 41 | 702 | 8 | 33 | 1 | 6 | 1 | 8 | 6 | 8 | 6 | 6 |
| Arrivée seule | 5 | 35 | 610 | 8 | 27 | 2 | 6 | 1 | 8 | 6 | 8 | 6 | 0 |
| Sans affectation | 6 | 38 | 652 | 8 | 30 | 1 | 6 | 6 | 8 | 6 | 0 | 6 | 6 |
| Sans validation finale | 6 | 38 | 660 | 8 | 30 | 1 | 6 | 6 | 8 | 6 | 0 | 6 | 6 |
| Sans indice de sens au classement | 7 | 46 | 777 | 8 | 38 | 0 | 6 | 6 | 8 | 6 | 8 | 6 | 6 |
| Sans suivi des obligations | 7 | 46 | 777 | 8 | 38 | 0 | 6 | 6 | 8 | 6 | 8 | 6 | 6 |
| Sans but de conformité | 5 | 34 | 640 | 8 | 26 | 2 | 6 | 6 | 8 | 0 | 8 | 0 | 6 |
| Sans symétries | 6 | 40 | 699 | 8 | 32 | 2 | 6 | 6 | 8 | 6 | 8 | 0 | 6 |
| Sans périodes | 6 | 40 | 718 | 8 | 32 | 2 | 6 | 6 | 8 | 0 | 8 | 6 | 6 |
| Sans composition de symétries | 6 | 43 | 735 | 8 | 35 | 2 | 6 | 6 | 8 | 6 | 8 | 3 | 6 |
| Sans masquage | 6 | 40 | 699 | 8 | 32 | 1 | 6 | 6 | 8 | 6 | 8 | 0 | 6 |
| Sans composition ni masque | 6 | 40 | 699 | 8 | 32 | 2 | 6 | 6 | 8 | 6 | 8 | 0 | 6 |
| Sans induction du mode | 4 | 33 | 605 | 7 | 26 | 3 | 6 | 6 | 7 | 0 | 8 | 0 | 6 |

Aucun retrait ne produit une victoire au-delà de ces sept jeux. Douze formes apparaissent dans les justifications de K. Le retrait d'une opération transversale est une intervention sur plusieurs consommateurs, les écarts de niveaux ne s'additionnent pas entre lignes. En particulier, quand le premier niveau échoue, les suivants ne sont plus indépendamment observés.

## Coûts

| Condition | Développements | Arêtes et contrôles | Tests | Branches max. | Coupures | p95 ms | Pic ms | CPU exécution s | CPU avec contrôles s | Pic Mio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| K | 25788 | 1729401 | 63180 | 29 | 0 | 8,821 | 160,652 | 13,71 | 41,87 | 816 |
| Sans constat de formation | 25788 | 1729401 | 63180 | 29 | 0 | 9,953 | 125,332 | 13,95 | 42,84 | 816 |
| Direct | 25788 | 1729401 | 63180 | 29 | 0 | 8,755 | 133,258 | 13,22 | 41,27 | 816 |
| Inversion et répétition | 25788 | 1729401 | 63180 | 29 | 0 | 9,387 | 119,803 | 13,85 | 42,00 | 816 |
| Premier projet vérifié | 24629 | 1496420 | 60472 | 29 | 0 | 8,834 | 118,979 | 10,88 | 29,39 | 816 |
| Sans autorité de classement | 24629 | 1508804 | 60472 | 29 | 0 | 9,776 | 129,351 | 11,22 | 30,56 | 816 |
| Information prioritaire | 25788 | 1744687 | 63188 | 29 | 0 | 8,679 | 117,009 | 12,97 | 35,64 | 816 |
| Sans but d’arrivée | 22332 | 1443811 | 58660 | 29 | 0 | 8,557 | 119,594 | 9,61 | 26,79 | 816 |
| Sans couverture | 25549 | 1614842 | 62062 | 29 | 0 | 8,211 | 165,066 | 12,37 | 34,42 | 816 |
| Sans libération | 22800 | 1606514 | 61591 | 29 | 0 | 8,515 | 129,454 | 12,20 | 32,38 | 816 |
| Arrivée seule | 22561 | 1491955 | 60473 | 29 | 0 | 8,861 | 135,274 | 11,08 | 30,62 | 816 |
| Sans affectation | 24363 | 1445653 | 57019 | 29 | 0 | 9,071 | 137,127 | 7,97 | 21,13 | 816 |
| Sans validation finale | 24363 | 1449148 | 57311 | 29 | 0 | 8,171 | 139,921 | 7,31 | 19,27 | 816 |
| Sans indice de sens au classement | 25788 | 1729401 | 63180 | 29 | 0 | 8,244 | 137,562 | 13,20 | 36,14 | 816 |
| Sans suivi des obligations | 25788 | 1729385 | 63180 | 29 | 0 | 7,991 | 132,579 | 12,94 | 36,16 | 816 |
| Sans but de conformité | 25788 | 1445690 | 20129 | 27 | 0 | 8,512 | 126,381 | 11,65 | 32,49 | 816 |
| Sans symétries | 25788 | 1566373 | 32413 | 29 | 0 | 8,115 | 122,075 | 12,27 | 33,83 | 816 |
| Sans périodes | 25788 | 1611513 | 24461 | 29 | 0 | 8,756 | 154,312 | 12,64 | 34,67 | 816 |
| Sans composition de symétries | 25788 | 1641676 | 50145 | 29 | 0 | 8,629 | 155,068 | 12,34 | 33,30 | 816 |
| Sans masquage | 25788 | 1565431 | 40713 | 29 | 0 | 8,097 | 131,09 | 12,17 | 33,59 | 816 |
| Sans composition ni masque | 25788 | 1565839 | 38001 | 29 | 0 | 7,798 | 131,674 | 12,42 | 33,46 | 816 |
| Sans induction du mode | 25751 | 1373863 | 20056 | 27 | 0 | 7,747 | 129,901 | 11,20 | 31,58 | 816 |

Le budget de 32 branches vaut pour une occasion. Les CPU sont cumulés par condition. Le pic mémoire est celui des processus de travail, partagé entre plusieurs passages. Les latences additionnent examen, engagement et retour instrumentés. Les coûts de chargement et de rejeu sont inclus dans la seconde colonne CPU. Série unique, quatre processus concurrents. Les bras qui s'arrêtent plus tôt omettent une partie du travail. La comparaison n'établit pas une meilleure vitesse générale.

## Reproduction et suites

Node 24.22.1. La première commande suppose une copie propre du gel avec un répertoire de sortie neuf. La seconde enregistre une nouvelle vérification dans un fichier inexistant. Les trois dernières relisent les preuves livrées.

```sh
node scripts/unified/distillation-trials.mjs ../u-lab/U768-native model,original,direct,permuted,first,unlinked,information,arrival,trail,release,arrivalonly,binding,completion,cue,pending,pattern,reflection,translation,composition,mask,rigid,induction 4
node scripts/unified/distillation-verdict.mjs ../u-lab/U768-native.json.gz ../u-lab/U768-native
node scripts/unified/distillation-verdict.mjs
node scripts/unified/distillation-actions.mjs
node --test --test-concurrency=2 tests/unified/common-distillation-trials.test.mjs tests/unified/common-distillation-verdict.test.mjs
```

Les diagnostics sont distincts pour le spécialiste et chaque relais. L'égalité de parcours n'attribue pas à H l'explication produite par K. Une continuité du même parent sur des cas connus témoigne d'une factorisation du calcul, pas de sa découverte ni de sa persistance. Reprendre les autres succès à partir des capacités qu'ils emploient et éprouver la construction du groupe de témoins quand les indices sont incomplets. Aucun élargissement de droits, aucune promotion, ni mesure du jury.
