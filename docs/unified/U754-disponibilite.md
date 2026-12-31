# U754b · Quand deux explications ne sont pas deux moyens actuels

Dans le [protocole C](U754-protocole.md) gelé à `5e48b13869823ebae462c315f5e1469da8fe282d`, GSA rencontre deux signes plausibles pour une ouverture. Si atteindre l'un exige déjà le passage que le signe est censé permettre, il le conserve pour plus tard. La disponibilité est calculée sur la géométrie supposée et les refus connus. Attribuer une fonction à la marque reste risqué.

## Résultat

Le modèle K réussit les deux apparences dans **56 cas sur 160**. La simulation avant le premier refus de passage atteint **74**. Les 320 présentations proviennent de 40 géométries, chacune déclinée en quatre lois. Au premier geste d'une même image, la commande et l'empreinte du raisonnement sont identiques sous chacune des lois cachées. Le calcul exhaustif indépendant trouve 110 cas résolubles dans le budget, 17 chemins trop longs et 33 absences de chemin. Ces 50 cas restent inclus. La série est désormais exposée. Aucune mémoire antérieure, aucun résultat de qualification.

Le tableau compare **K à la condition de la ligne**. Les écarts sont appariés sur la réussite des deux apparences. La colonne « divergences » compte les présentations dont la suite des gestes diffère, abstention comprise.

| Condition | Deux apparences /160 | Présentations /320 | Gains et pertes de K | Divergences | Gestes | Abstentions |
|---|---:|---:|---:|---:|---:|---:|
| K | 56 | 128 | 0 / 0 | 0 | 2 397 | 192 |
| Direct équivalent | 56 | 128 | 0 / 0 | 0 | 2 397 | 192 |
| Anticipation dès l'ouverture | 74 | 163 | +2 / −20 | 207 | 2 466 | 157 |
| Réactif | 22 | 53 | +34 / 0 | 160 | 908 | 267 |
| Ancien calcul sans filtre de faisabilité | 23 | 53 | +36 / −3 | 168 | 919 | 267 |
| Contrôle de toutes les parties visibles | 56 | 128 | 0 / 0 | 0 | 2 397 | 192 |
| Calcul d'accès privé d'influence | 24 | 78 | +38 / −6 | 294 | 3 198 | 242 |
| Premier choix | 52 | 124 | +7 / −3 | 123 | 2 275 | 196 |
| Sans filtrage des causes | 23 | 53 | +36 / −3 | 168 | 919 | 267 |
| Sans liaison d'apparence | 23 | 53 | +36 / −3 | 168 | 919 | 267 |
| Sans récupération des parties | 56 | 128 | 0 / 0 | 0 | 2 397 | 192 |
| Réactif avec hypothèse initiale | 18 | 44 | +38 / 0 | 249 | 449 | 276 |

Le direct retrouve les 320 empreintes de décisions, prévisions et réponses. Le gain provient du raisonnement partagé. Le contrôle ciblé réduit les tests de parties de 2 311 à 136 et les transitions de 1 728 945 à 1 442 487. Ici **aucune** récupération visuelle n'est nécessaire, contrairement à [U752](U752-continuite.md). Le retrait complet des parties atteint aussi 56.

| Famille ou loi | Faisables /40 | Réactif | Sans filtrage | Premier | K | Anticipé |
|---|---:|---:|---:|---:|---:|---:|
| Deux séparations | 24 | 1 | 0 | 12 | 12 | 19 |
| Contournement | 32 | 20 | 23 | 22 | 20 | 21 |
| Séparation décalée | 26 | 1 | 0 | 17 | 17 | 23 |
| Leurres | 28 | 0 | 0 | 1 | 7 | 11 |
| Inversion | 31 | 3 | 4 | 14 | 14 | 20 |
| Ouverture seule | 33 | 6 | 6 | 17 | 17 | 24 |
| Inertie | 7 | 6 | 6 | 6 | 6 | 6 |
| Alternance liée au déplacement | 39 | 7 | 7 | 15 | 19 | 24 |

Lecture par géométrie puis par loi sur les mêmes données. K devance la règle du premier choix sur six géométries et recule sur deux. Avec anticipation, onze géométries progressent face à K et deux reculent. En combinant hypothèse précoce et simulation du changement, les quatre scores sont 22, 18, 56 et 74. L'interaction vaut **+22**. Le dernier bras est seul à réussir 20 couples issus de 11 géométries. Il gagne 26 et perd 4 couples face au premier choix. Il faut tenir compte des arrêts et de la durée du projet avant d'attribuer l'effet à une meilleure compréhension physique. K observe 57 confirmations pour 106 contradictions des 163 changements qu'il avait associés à une intervention. L'anticipation en observe 98 pour 120. Une arrivée réussie n'établit donc pas la loi supposée.

## Vérifications sur les premiers écarts

Indices de la série à partir de zéro. Les rangs des gestes commencent à un.

- Présentation 16, inversion. Au geste 2, K maintient deux causes, n'en trouve qu'une accessible et clique en (40, 7). Il termine en 12 gestes. Au même instant, le retrait du filtrage laisse 14 gestes inutilisés et aucun moyen retenu.
- Présentation 113, inversion avec contournement. Au geste 10, K a consommé ses huit recherches et s'abstient. Sans ce filtrage, le clic (40, 24) engage une fin en 15 gestes. Les quatre pertes individuelles face à cette condition ont toutes consommé leurs huit recherches.
- Présentation 8. Anticiper remplace le premier clic (38, 46) par (54, 46) et finit en 11 gestes, le budget exact. K s'arrête après deux gestes.
- Présentation 135. Au geste 6, les deux causes restent accessibles. Le calcul anticipé n'a plus de recherche disponible. K poursuit par (41, 33) et termine en 13 gestes. Sur les six pertes individuelles de l'anticipation face à K, les cinq autres sont des absences de moyen retenu.

## Coûts et reproduction

Le [vérificateur](../../scripts/unified/access-arcade-verdict.mjs) reconstruit les mouvements depuis les deux représentations physiques et contrôle les deux passages indépendants, soit **7 680 départs et 43 282 gestes**. Le premier passage de K représente 2 589 décisions ou abstentions, 946 avec plusieurs gestes candidats, 78 328 développements, 1 410 recherches, 18 branches au maximum et aucune coupure de largeur. Le premier passage prend 25,624 s CPU, une médiane de 5,31 ms, un p95 de 11,37 ms et un maximum de 100,37 ms par occasion. Pic de processus 237 184 Kio. Le rejeu prend 19,077 s CPU. Trois processus concurrents, coûts variables, aucun classement de vitesse fiable. Les [essais détaillés](evidence/U754b-trials.json.gz) et le [bilan](evidence/U754b-verdict.json.gz) incluent chaque base, chaque écart apparié, les deux mesures et les contrôles de solde.

```
node scripts/unified/access-arcade-study.mjs draw ../u-lab/U754-trials.json.gz
node scripts/unified/access-arcade-verdict.mjs docs/unified/evidence/U754b-verdict.json.gz
node --test --test-concurrency=2 tests/unified/common-arcade-verdict.test.mjs tests/unified/common-cause-access.test.mjs tests/unified/common-availability.test.mjs tests/unified/common-projected-parts.test.mjs
```

Première commande sur la révision gelée dans une copie propre, deux suivantes sur cette remise avec l'enregistrement exact. 18 tests réussis sous Node 24.22.1. Les horodatages d'une répétition diffèrent. Le programme hors ligne contrôle l'empreinte du tirage original, sans en accepter une substitution silencieuse.

Suite à vérifier en développement. Réutiliser une preuve de connexité pendant sa durée de validité et la retirer au premier changement pertinent. Vérifier la conservation des bénéfices natifs, le coût et les régressions du relais séparément. Le pilote usuel et les exclusions restent inchangés.
