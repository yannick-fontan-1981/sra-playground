# U789b · Sur SS02, conserver l'apprentissage d'une suite commune

[Gel](https://github.com/yannick-fontan-1981/sra-playground/tree/04804bd0e41e2bc473815a25a79fcaaff5ad44ba) · [Protocole](U789-protocole.md) · [Huit parties et observations admises](evidence/U789b-matched.json.gz) · [Contrôle hors ligne](../../scripts/unified/matched-relay-verdict.mjs)

**Conserver l'expérience du spécialiste change la commande 96 et fait passer SS02 de 3 à 8 niveaux.** Les deux premiers crédits appartiennent à K. Les six autres sont obtenus par H, contre un à froid. H seul accomplissait déjà le même trajet. Ce diagnostic ne constitue ni un nouveau jeu résolu ni une hausse à créditer au score de K.

| Départ | Gestes de K | Décisions communes | Premier désaccord avant cession | Niveaux après oubli | Niveaux avec mémoire | Gestes avec mémoire |
|---|---:|---:|---:|---:|---:|---:|
| SS02 | 51 | 51 | aucun | 3 | 8 | 444 |
| SS04 | 259 | 0 | 1 | 6 | 6 | 358 |
| SS05 | 281 | 1 | 2 | 6 | 6 | 352 |
| SS09 | 58 | 0 | 1 | 8 | 8 | 428 |

Dans les deux conditions, H reconstruit à la cession la suite effectivement jouée, à partir des observations publiques et de ses propres décisions. L'archive de comparaison est inaccessible au choix. L'hôte compare la totalité des commandes, y compris les coordonnées. Dans les trois parties avec désaccord, l'hôte détruit l'état avant le retour divergent. Les deux conditions y reproduisent les gestes, décisions et questions de la reprise froide. Chaque bras compte 55 tentatives de rapprochement et 52 retours concordants. Seule une suite complète atteint le stade de réutilisation.

## Les deux sens de la distillation

**Du spécialiste au parent.** Une observation jointe à une commande et à une conséquence peut être traitée par plusieurs compétences, si la commande et l'état où elle a été choisie leur conviennent. L'activation et la révision de ce que le spécialiste retient sont encore procédurales. L'essai isole l'importance de conserver son état sous une condition stricte de concordance. Une loi de poussée seule avait changé la question au geste 52 sans rien débloquer dans [U786](U786-resultats.md).

**Du parent au spécialiste.** Au départ du troisième niveau, l'offre de K est absente. Après la réexécution mentale des 51 gestes du préfixe public, conserver ou retirer l'état local modifie la première question de H. Le même solde de gestes et les mêmes compteurs réinitialisés donnent ensuite 44 commandes identiques. Au geste 96, la commande 1 remplace la 2. Le parcours entier reproduit alors H, à la commande et à l'observation près. Aucune contribution nécessaire de K à cette victoire n'est démontrée. Il reste à retirer les connaissances de H séparément et à vérifier si l'on peut construire leur équivalent à partir de l'observation de K sans refaire tout le raisonnement.

## Mesure

| Traitement | Jeux | Niveaux | Gestes | Préparation de H s | CPU travailleurs s | CPU des spécialistes s |
|---|---:|---:|---:|---:|---:|---:|
| Conservation | 2/4 | 28/32 | 1 582 | 9,228 | 72,671 | 225,354 |
| Oubli après le même calcul | 1/4 | 23/32 | 1 328 | 9,434 | 62,579 | 148,933 |

Les 2 910 gestes ont été rejoués. La durée d'ensemble a été de 106,6 s sous charge avec quatre travailleurs. La préparation de SS02 seule demande 5,51 s avec conservation et 5,46 s avec oubli. Le CPU des enfants inclut la suite de la partie, plus longue avec conservation. Maximum de 28 branches pour K. Les deux comparaisons avec et sans autorité ne donnent aucun total nouveau sur les quarante départs.

```sh
node scripts/unified/matched-relay-verdict.mjs
node --test tests/unified/common-matched-relay.test.mjs tests/unified/common-matched-verdict.test.mjs
node scripts/unified/distillation-register.mjs
```