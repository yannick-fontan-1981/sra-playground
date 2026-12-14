# RS-06Q · Deux histoires aboutissent à la même image

[Protocole](PROTOCOLE.md) · [Opérateur](../../../../src/sic/selective-dependence.ts) · [Banc natif](native.mjs) · [Mesures](resultats.json) · [Vérification](verify.mjs) · [Contrôles du transfert](../../../../tests/sic-projected-intervention.test.ts)

**Quatre crédits de laboratoire en deux gestes, contre deux avec P.** Le moteur égale le calcul direct informé. L’avantage sur la règle visuelle vient de la prise en compte de la transition précédente. Aucun crédit du catalogue n’est ajouté.

Le [lecteur de rangées](../../../../src/sic/visible-peer-change.ts) exige un seul changement isolé dans une suite régulière. Il mesure l’écart entre la commande et son effet. Il applique cet écart à la dernière case à remplir si les rôles initiaux des deux cases sont compatibles. Le clic sur place devient le cas où l’écart est nul. Aucun bouclage au bord. Une projection constitue un essai, dont le retour doit être vérifié. Le ticket conserve la commande source, l’effet, la projection et la valeur à protéger.

## Choix à image identique

Les indices commencent à zéro. Le premier clic vise toujours la case 0. Dans chaque paire, les pixels de départ diffèrent et l’empreinte de la grille complète, des commandes disponibles et du statut concorde ensuite. Le moteur ignore la loi du dispositif.

| Rangée | Effet du premier clic | Dernière case à remplir | Deuxième clic de P | Deuxième clic de Q | Sans reçu | Règle visuelle | Direct informé |
|---|---:|---:|---:|---:|---:|---:|---:|
| 4 horizontale | 0 | 3 | 3 | 3 | 1 | 3 | 3 |
| 4 horizontale | 1 | 3 | 1 | 2 | 1 | 3 | 2 |
| 6 verticale | 0 | 5 | 5 | 5 | 1 | 5 | 5 |
| 6 verticale | 2 | 5 | 1 | 3 | 1 | 5 | 3 |
| Crédits sur 4 | | | **2** | **4** | **0** | **2** | **4** |

P, Q et le retrait du reçu sont exécutés dans le moteur natif. Les deux règles directes calculent le dernier choix sur la même transition enregistrée. Le témoin informé mesure aussi l’écart entre la commande et son effet. La seconde disposition modifie les couleurs, les dimensions, l’orientation, la position et la distance à reporter.

## Quand l’histoire elle-même ne suffit pas

Sur quatre cases, deux lois produisent le même effet initial. Après le premier clic, les deux modèles restent compatibles. L’un vise la case 3 par la commande 2, l’autre par la commande 1. Les deux historiques publics et la première décision après observation concordent.

- Avec un seul geste disponible, aucune stratégie fondée sur ces observations ne garantit les deux crédits. Le moteur réussit une fois sur deux.
- Avec deux gestes disponibles, le moteur réussit les deux parcours. L’essai sans effet est suspendu. La commande restante donne le crédit. Le même résultat est possible par une séquence fixe avec arrêt au crédit.

Le [calcul des politiques observables](../../../../src/sic/inner-voice-policy.ts) et [P32](../../../../src/sic/inner-voice-information.ts) interviennent dans l’audit. Le témoin fixe égale le nombre de crédits et le coût cumulé dans les deux budgets. Il n’y a aucune raison démontrée de payer une expérience de plus. Le geste de secours ne prouve pas une identification de la deuxième loi.

## Portée sur les jeux du catalogue

Le [filtre](screen.mjs) examine les 19 568 commandes de M sans appel au solveur. Un nouvel effet décalé suppose un clic hors du rectangle modifié, une modification uniforme de la totalité de ce rectangle et un alignement horizontal ou vertical compatible avec quatre cases. [22 candidats sur quatre jeux](filtre.json). Les images sont reconstruites sur les seuls parcours concernés, par exécution des commandes archivées depuis L1. Les empreintes de chaque niveau concordent.

| Jeu | Candidats | Transferts admis |
|---|---:|---:|
| DC22 | 3 | 0 |
| MIND | 13 | 0 |
| S5I5 | 2 | 0 |
| CLRS | 4 | 0 |

Le filtre mesure les occasions sur les anciennes trajectoires. Il ne constitue pas une campagne du nouveau moteur. Les premières entrées de MIND L4 montrent pourquoi un alignement seul risque d’induire en erreur. La commande du geste 37 et son effet ne restent plus dans la même colonne.

## Reproduction

Node 24, depuis la racine. Utiliser un dossier vide pour les journaux. Le dernier contrôle prend le dossier des 27 lots décompressés de M.

```powershell
$d = 'docs/diagnostics/sic-raisonnement-symbolique/rs06q'
node --test tests/sic-projected-intervention.test.ts
foreach ($arm in 'legacy','current','withdrawn','unresolved') {
  node "$d/native.mjs" $arm "<journaux>/$arm.json"
}
node "$d/verify.mjs" "<journaux>" "$d/resultats.json"
node "$d/screen.mjs" "<archive>" "$d/filtre.json"
```
