# Cycle 29 — Un million de politiques vérifiées sur retours publics

Le filtre a été appliqué à chaque chaîne du million du cycle 28. Une chaîne entre dans le corpus si une seule politique gagne dans quatre mondes qui montrent les mêmes pixels au départ. Ce groupe comprend le monde nominal et trois mondes dans lesquels une seule des trois dépendances est inversée. Le plafond est de 112 opérations par monde, toutes les commandes et le reset compris. Les inversions simultanées constituent un autre domaine de test. SS10–SS25 sont restés sous scellés. [Corpus antérieur](cycle-28-composer-les-raisonnements.md) · [Reçu du filtre](cycle-29-recu-filtre-public.json)

## Certification de chaque chaîne

Le banc calcule les premiers écarts de pixels d’un programme local quand la permission de sortie est inversée. Avant le premier lien modifié, le jeu a les mêmes transitions dans les deux mondes. En entrant dans la salle suivante, seule la permission cachée diffère. L’écart local peut donc être replacé au bon geste dans une chaîne sans rejouer toutes les salles pour chaque hypothèse.

La politique suit le témoin nominal tant que les images concordent. Au premier écart, son indice identifie une seule inversion parmi les trois, puisque les écarts apparaissent dans trois intervalles disjoints. La politique joue reset, puis exécute le parcours adapté. Le certificat compte le préfixe essayé, une opération de reset et le parcours corrigé. Les témoins sont construits par l’évaluateur et l’exécution de la politique reçoit seulement les retours publics.

| Mesure | Résultat |
| --- | ---: |
| Chaînes du million initial passant les quatre hypothèses | 230 958 |
| Chaînes du million initial au-dessus du quota pour cette politique | 769 042 |
| Paires nominal–inversion passant le quota dans le million initial | 2 056 098 / 3 000 000 |
| Chaînes examinées pour conserver un nouveau million | 4 328 415 |
| Chaînes conservées avec un certificat de politique publique | 1 000 000 |
| Signatures d’opérateurs et de liens dans ce million | 720 |
| Coût maximal par chaîne retenue, selon l’hypothèse la plus coûteuse | 96 à 112 opérations |

Le contrôle physique indépendant a pris 16 chaînes dans les strates de sortie terminale et de liens. Les 64 mondes passent avec la même politique par chaîne et les coûts correspondent aux certificats. Quatre chaînes supplémentaires au seuil échouent au filtre de 112 et la vérification physique confirme un pire cas de 113 opérations pour cette politique. La certification exhaustive porte sur les opérations des politiques composées. Les simulations physiques complètes portent sur les échantillons et le seuil.

## Rejeu par SIC

La chaîne d’indice 53 901 était désignée par le plus petit ordinal de l’échantillon physique avant tout résultat natif. La politique appariée gagne ses quatre versions en 59, 77, 92 et 111 opérations. SIC `443108f7` dispose du même flux d’observations publiques et d’un plafond de 112 opérations et 45 secondes actives par version. Il atteint l’arrêt de temps après 88, 85, 86 et 87 opérations, avec **0/4 victoire**. Un pont s’ouvre dans chaque rejeu. SIC reste dans la première salle et ne choisit ni undo ni reset. La prochaine contre-épreuve doit vérifier que le plan en cours consomme à temps un passage révélé par un effet retardé. [Reçu SIC](cycle-29-recu-sic-filtre-public.json)

## Registre SS10–SS25

Les 59 types de marqueurs des 128 niveaux publiés ont maintenant tous un statut explicite et un contrat de contre-épreuve. Une preuve locale est rattachée à 9 types et 518 présences. Le registre liste les 50 types et 2 387 présences encore à attester dans ce périmètre. La couverture des effets rapprochés reste de **15,25 % des types** et **17,83 % des présences**. Les nouveaux certificats de politique du banc ne donnent pas de crédit au moteur natif.

La définition exhaustive demande pour chaque niveau les faits qui doivent être établis, leur ordre, l’identité des sujets auxquels ils s’appliquent, les alternatives légales et le moment où un retour les invalide. Le registre marque cette information comme non établie sur les 128 niveaux. Un marqueur relevé sur un parcours auteur établit une occurrence. Il reste à confronter sa nécessité et les parcours de remplacement pour établir le dénominateur complet. Les reçus rapprochés ne contiennent aucun certificat de chaîne complète par niveau officiel. [Registre des statuts et contre-épreuves](cycle-29-registre-couverture-ss10-ss25.json)

## Commandes

```sh
node scripts/measure-sic-public-feedback-scale.mjs population.json
node scripts/audit-sic-requirement-ledger.mjs registre.json
node scripts/replay-sic-public-feedback-sample.mjs population.json sic-nominal.json 0
```

Relancer la dernière commande avec les indices 1, 2 et 3 pour les trois inversions. Les quatre parties sont lancées depuis le départ avec le même SIC, sans lui donner les témoins.
