# Préserver les possibilités en testant les éléments visibles

Le candidat `6cf4e876` ajoute une batterie de tests au raisonnement sur les acteurs et les objets. Chaque essai identifie sa configuration de départ par l’image publique et les commandes disponibles. Un seul geste peut renseigner plusieurs éléments, y compris une pièce éloignée de l’acteur. Le registre conserve les éléments observés, les effets visibles et la référence du retour. Un résultat illisible reste indéterminé. Un retour contradictoire conserve la preuve antérieure et son contre-exemple.

Avant un contact facultatif, SIC peut insérer une comparaison dont il connaît le trajet de retour. Il réserve les gestes nécessaires pour revenir et reprendre l’essai prévu. Une manœuvre inverse déduite de la géométrie reste une prédiction jusqu’au retour réel. En l’absence de chemin établi, le plan signale le recours possible à un undo, puis à un reset suivi d’un trajet de reprise, selon les capacités de l’hôte. Après une récupération, l’image et les commandes publiques permettent de vérifier si le point de départ a effectivement été retrouvé.

## SS08 depuis N1 dans le moteur natif

Le témoin et le candidat disposent chacun de 160 gestes et de 180 secondes actives par niveau, avec N8 pour cible.

| Mesure | Témoin `fbca4c09` | Candidat `6cf4e876` |
|---|---:|---:|
| Niveaux gagnés depuis N1 | 6 | 6 |
| Gestes de N1 à N6 | 32, 51, 59, 66, 33, 46 | 34, 51, 59, 66, 33, 46 |
| Gestes au N7 avant le plafond | 160 | 160 |
| Gestes sur le parcours | 447 | 449 |
| Resets du niveau sur le parcours | 5 | 2 |
| Undos sur le parcours | 2 | 3 |

Au N1, un essai supplémentaire modifie trois entrées du registre visible. Le geste suivant restaure la configuration de référence avec six commandes encore à comparer.

Au N7, un observateur du rappel natif `record` compte 32 essais aboutissant à une mesure, sur six configurations de départ distinctes. Cinq essais avaient un trajet de retour déjà observé, quinze proposaient une manœuvre inverse à vérifier et douze signalaient un retour incertain. Sur les 42 gestes consacrés au retour, 14 atteignent la référence, 26 valident une étape intermédiaire et deux contredisent la prédiction. Le rejeu instrumenté produit la même empreinte de parcours que le rejeu sans instrumentation du candidat précédent `b232b57e`. Les 449 commandes ont été autorisées par SIC.

Le contraste « même commande après le changement d’une seule condition » est exercé par les tests du planificateur. Aucun essai du N7 n’a établi ce contraste pendant ce parcours. Le N7 reste ouvert et le N8 n’a pas été atteint. SS09 reste réservé. La diminution des resets décrit ce parcours et demande une mesure de transfert avant généralisation.

## Reproduction

Avec Node 24, depuis chaque révision, utiliser un chemin de résultat neuf.

```powershell
$env:SIC_COMPARISON_ACTION_CAP = '160'
$env:SIC_COMPARISON_TIME_CAP_MS = '180000'
node scripts/check-sic-chronological.mjs SS08 8 ss08-batterie.jsonl 1 sic
```

Le reçu du lanceur fournit le score, les coûts, les récupérations et les stratégies. Pour vérifier le détail des essais, lire `offer.battery` au geste exécuté et `state().battery` après son acquisition. Un retour atteint la référence lorsque l’image et l’interface observées correspondent à `anchor`. L’empreinte de parcours du candidat est `912506b6f471629d1659078e264a2312d3ba75c24190621c4a9e472e44ff21ac`.

Les tests ciblés couvrent le coût de retour, les comparaisons contrôlées, les résultats contradictoires ou illisibles, la reprise après reset ou undo et deux présentations de l’interface avec des commandes, couleurs et géométries différentes. [Contrôle de continuité sur le SHA du moteur](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46278863423).
