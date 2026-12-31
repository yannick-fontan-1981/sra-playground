# U748 · Une question sur les rôles avant le trajet

F6 du [mandat de filiation](GSA-filiation-specialisation-apprentissage-continu.md), P1 et P6 de [l’unification](GSA-unification-modelisation-raisonnement-decision.md). Périmètre de développement A+B. Aucun épisode de C, du jury ou d'un autre univers ne sert de mémoire. U447z reste inchangé.

## Expérience passive HP

Sur la révision `7cf2292f65c80db1b02213e38a8455b18abc522f`, H garde chaque commande. Le nouvel observateur exécute une instance séparée de K. Il scelle ses prévisions avant de voir le choix de H. Pour une commande tierce, il s'engage sur la prévision du geste effectif avant d'obtenir son retour. La comparaison avec H se fait chez l'examinateur. Aucun nom de jeu ni historique de commande n'entre dans une requête de rôle.

| Ouvertures | Niveaux de H | Commandes de H | Propositions internes | Identiques à H | Ambiguïtés | Réponses étayées |
|---|---:|---:|---:|---:|---:|---:|
| A · 10 | 80 | 4 165 | 0 | 0 | 1 | 0 |
| B · 30 | 190 | 2 913 | 445 | 374 | 3 | 1 |
| Ensemble · 40 | 270 | 7 078 | 445 | 374 | 4 | 1 |

Les 40 départs retrouvent H U722b pour les décisions, les questions, les trajectoires, la mémoire contrôlée de H et les états physiques. Trois commandes sont des annulations. Aucune proposition de l'observateur n'est transmise pour arbitrage. Les 71 désaccords internes ne prouvent donc aucune modification du jeu. L'absence de proposition sur A confirme la limite actuelle de la conversion des déplacements à plusieurs participants.

## D'où vient le besoin

Deux explications d'une géométrie peuvent désigner des mobiles ou des destinations différents. Une ambiguïté sur l'un de ces rôles ouvre une requête. Deux relations sont fournies, chacune exige des indices distincts. Un déplacement prévu puis constaté associe une marque et une géométrie de mouvement. Une arrivée prévue suivie du crédit associe la marque d'arrivée à une finalité possible. Le crédit sans image ne prouve aucun déplacement. Le seuil de réutilisation est fixé à deux épisodes distincts du même univers et la réponse doit désigner une position unique dans l'image actuelle. L'unicité reste une hypothèse de correspondance.

- Sur 184 retours avec pronostic préalable, 57 renseignent le mobile, 12 la finalité et 115 aucun des deux. Ce sont des observations, plusieurs portent sur la même association.
- CAVA, commande 20 du parcours de H. Deux attributions de rôle restent possibles. Deux épisodes ont déjà associé une marque à un crédit, des déplacements ont aussi été confirmés. Les deux relations répondent. Les deux droits restent fermés et K s'abstient. H clique en (41, 28). La commande 26 de [U732](U732-transmission.md) appartient à un autre préfixe.
- DIM6, commande 49, et SERI, commandes 1 et 9. Une ambiguïté de destination ne trouve aucun témoignage réutilisable. Ce manque ne constitue ni un veto ni un jugement d'impossibilité.

## Coût et contrôles

Les budgets de H et de l'observateur sont indépendants. L'observateur dépense 4 156 développements, 779 521 transitions, 57 parcours, 209 investigations, 43 sondes et 82 170 tests. Maximum 30 branches sur 32, aucune coupure signalée. Les appels de l'observateur cumulent 21,24 s sur les 7 078 occasions, médiane 2,575 ms, p95 5,243 ms, maximum 78,018 ms. Le retour absorbe 15,49 s. La considération seule atteint 2,272 ms au p95. Les mesures incluent la perception et les recherches, excluent le calcul de l'examinateur entre les appels. Les coûts CPU du processus de jeu et des travailleurs sont séparés dans [l'archive](evidence/U748b-passive.json.gz). Ces mesures ne démontrent aucune accélération.

Reproduction avec Node 24 sur le gel U748a puis vérification avec U748b. Utiliser des chemins neufs.

```
node scripts/unified/role-shadow.mjs ../u-lab/U748-shadow watch 4
node scripts/unified/role-shadow-verdict.mjs ../u-lab/U748-passive.json.gz ../u-lab/U748-shadow
node scripts/unified/role-shadow-verdict.mjs
node --test tests/unified/common-role-shadow.test.mjs tests/unified/common-role-history.test.mjs
```

Huit tests sur les associations, leurs droits, le débit, l'historique et les altérations de justificatifs. Les mesures de temps varient. La prochaine expérience autorise séparément chaque relation dans K isolé, maintient les consultations quand seul le droit est retiré et réexécute depuis l'ouverture. Le comportement des deux lecteurs ensemble devra ensuite être mesuré par un relais réel.
