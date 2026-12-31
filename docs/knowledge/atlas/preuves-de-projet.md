# Prévisions et portée avant l’action · version 1

L’option `createLearner({...policy,exportEvidence:true})` du [lecteur](../../../src/gsa/knowledge/atlas/learner.mjs) ajoute `proof.evidence` à une proposition et `evidence` à la réponse de `commit` quand la commande est modélisée. La [suite des opérations](trajectoire.md) reste une option indépendante. Ces deux sorties sont désactivées par défaut. Elles reprennent exclusivement les positions déjà calculées et les prémisses déjà retenues. Aucune consultation, simulation, réévaluation du plan ou projection supplémentaire. La copie et la sérialisation ont un coût.

**Toujours employer la seconde prévision pour juger le geste réellement choisi.** Si sa traduction en opération diffère, le lecteur projette la commande effective dans son modèle. Dans ce cas `scope` est nul. Une commande hors représentation peut ne produire aucune prévision. Une réponse ne confère aucun droit d’exécution ni aucune permission de poursuivre une séquence sans observation.

| Champ commun | Interprétation |
|---|---|
| `version`, `at`, `op` | Version de sortie 1, tour local depuis zéro, opération envisagée. Les valeurs négatives représentent une sélection locale. |
| `frame.dimensions`, `frame.centers` | Largeur et hauteur en cellules, centre de chaque cellule en pixels `[x,y]`. Les indices restent locaux. |
| `prior` | État supposé avant l’action. `agents[i]` est l’indice de cellule du participant local `i`. `turn` est l’indice du participant présumé actif. |
| `alternatives[]` | `positions` contient un état prévu pour le prochain retour. `live` précise si la lecture est retenue. `credit`, quand présent, juge la fin selon cette hypothèse de but. |
| `premises` | Rôles et prédictions dont dépend la lecture actuelle. Une colonne partagée entre modèles peut être démentie. Une colonne absente ne vaut jamais zéro. |
| `scope` | `intent`, `goal`, `horizon` en gestes, hypothèses choisies et obligations particulières. `states[k]`, quand présent, est l’état du trajet **après** l’opération d’indice `k`. Ne pas confondre cette trajectoire conditionnelle avec toutes les alternatives à un pas. |

### Participants et mécanismes possibles

Pour `surface = participants`, `law` est l’indice dans la liste des mécanismes de l’acteur. Elle vaut `null` pour une commande sans choix de mécanisme. Les pronostics de lois déjà écartées ont `live=false`. `premises.shared` porte sur les colonnes de toutes les projections. `discriminants` et `liveColumns` décrivent les lectures encore retenues. Les colonnes de groupes peuvent être sérialisées ou divisées en appartenances. Les positions structurées de référence restent dans `alternatives[].positions`.

`premises.probes` décrit les conditions à éprouver. `conditions[].expected` suit l’ordre des lois vivantes. `scope.conditions` vise les conditions du projet d’enquête. Les plans de trajet complet et d’étape possèdent déjà une suite d’états. Une question, une approche expérimentale ou une sonde peut n’avoir que la première prévision. La sortie n’invente pas de prolongement. Lors d’une nouvelle vérification du suffixe, les états ainsi calculés remplacent la suite antérieure si le projet est conservé.

### Supports superposés

Pour `surface = overlaid-supports`, les objets sont regroupés par porteur dans `boxes[i]`. Un même lieu peut apparaître dans deux groupes. `premises.live[i]` et `proof.trajectory.lawDomains[i]` utilisent ici le sens de contact, +1 pour pousser et −1 pour tirer. `premises.laws` indique le sens choisi. `reading.kind` distingue la lecture retenue, un autre sens de contact et l’emprunt d’un appui. `owners` propose un porteur de la surface de base par case, −1 pour un lieu écarté. `supports` propose des dérogations. `ties` relie un déclencheur à des passages. `scope.task` précise une préparation, une finition ou une action coordonnée. Les conditions intermédiaires avancent avec le trajet.

Une observation partiellement masquée peut laisser une position supposée. Le retour signale `latent` et exclut la rangée concernée de la vérification discriminante. Lors d’un crédit, aucune position d’arrivée n’est communiquée au lecteur. Le protocole constate le crédit sans valider les positions finales invisibles.

Le [contrôle comparatif](../../../scripts/knowledge/atlas/partnership.mjs) retire exactement ces deux sorties, puis compare chaque proposition de départ, engagement, retour et décision avec la version silencieuse sur les dix parcours autorisés.
