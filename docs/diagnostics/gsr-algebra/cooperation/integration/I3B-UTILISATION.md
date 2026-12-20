# I3B · Choisir une opération à partir de faits

Le [module du catalogue](../../../../../src/sic/gsa-catalog.mjs) est optionnel. Le joueur synchrone conserve un sous-ensemble léger. Les deux utilisent le même [planificateur](../../../../../src/sic/gsa-routing.ts) fondé sur `algebra.regression.backwardPlan`.

## Essai autonome sous Node 24

Enregistrer ce fichier à côté de `gsa.mjs`, sous le nom `essai.mjs`.

```js
import { routing, observationStream } from './gsa.mjs'

const relations = {
  domain: ['a', 'b', 'c'],
  T1: [['a','b']], Garde: [['b']], T2: [['b','c']]
}
console.log(routing.solve(relations))
// La seule méthode compatible compose les deux transitions via b. Résultat a → c.

const s = observationStream()
for (const [image, retour] of [['A','change'], ['B','still'], ['A','change'], ['B','still'], ['A','change']]) {
  const avant = s.predict(image, 'action')
  console.log(image, avant.guess, avant.frontier)
  s.observe(retour)
}
console.log(s.counts())
```

Les trois hypothèses de la seconde expérience utilisent le dernier résultat du geste, du geste sur la même image ou de la même paire de gestes. Lors du premier désaccord sur A, elles sont à égalité et la prédiction reste indéterminée. Lors du dernier passage sur A, l'hypothèse locale a mieux prédit les retours précédents. L'exemple utilise des étiquettes d'image, sans accès à un simulateur.

## Lire les décisions

- `routing.queries` expose les 443 questions, leurs entrées, les champs déstructurés, les paramètres facultatifs et les arités relationnelles.
- `routing.candidates(faits)` cherche toutes les questions qui consommeraient les faits sans perte. La présence d'un paramètre ne garantit ni son type ni les hypothèses mathématiques du contrat. Les constructions vérifient leurs propres contraintes et peuvent lever une erreur.
- `routing.solve(faits)` n'exécute qu'une question non ambiguë. Avec une liste d'objectifs admissibles, le moteur écarte ceux dont les prérequis manquent. Un objectif nommé autorise des faits supplémentaires. Les noms sont ceux de la [matrice](I3B-routes.csv).
- `routing.dispatch(faits)` accepte plusieurs interprétations uniquement si elles utilisent la même méthode. La réponse conserve la liste des interprétations. Elle ne tranche pas entre elles.
- Les résultats `missing`, `ambiguous`, `budget` et `abstain` restent distincts. Seul `answer` permet de consommer `value`. La limite du planificateur borne ses expansions. Chaque méthode garde ses propres coûts et limites. Les faits doivent être fiables et les procédures avec entrées-sorties requièrent un canal fourni par l'appelant.
- Exemple de chaîne dirigée par un but, `routing.solve({archive, id, palette, budget}, 'Décomposer la scène en composantes')` recherche la vue visible D01, en extrait la scène B02 puis demande les partitions B01. Une image future est rejetée. Les seuls raccords automatiques entre méthodes du catalogue sont les trois projections déclarées dans [le routeur](../../../../../src/sic/gsa-catalog-router.ts). Les autres compositions explicites de I3 restent disponibles.

## Comment vérifier

Depuis la racine du dépôt, sous PowerShell avec Node 24 et les dépendances installées, choisir un dossier de sortie neuf.

```powershell
$lab = 'docs/diagnostics/gsr-algebra/cooperation/integration'
node "$lab/i3b-ports.mjs"
$env:I3B = '1'
$env:I3_LIMIT = '120000'
node "$lab/i3-qualify.mjs" nouveau-dossier
node "$lab/i3-check.mjs" --routing
```

La qualification reconstruit le module autonome, exécute les juges et reconstitue la matrice. Les paramètres des fonctions proviennent de l'arbre syntaxique TypeScript. Les entrées facultatives transmises aux résolveurs de GA01 et la synthèse d'invariant ont des exceptions documentées dans le générateur. Les tests n'assignent aucun point pour un essai de fonction qui s'interrompt sans réponse.

La colonne `automatic` signifie qu'une réponse a été obtenue sans but nommé sur des valeurs du banc. Le banc fournit les noms de rôles des paramètres, sans donner d'identifiant au sélecteur. Les arguments déstructurés employés pour ce décompte doivent pouvoir être dépliés sans perte ou posséder un rôle sémantique. La colonne `byMethod` indique une méthode effectivement choisie, toutes ses interprétations partageant le même constat. Les `peers` décrivent seulement une compatibilité structurelle à partir des rôles obligatoires. Les trois mesures ne s'additionnent pas.

Le dernier contrôle recalcule les tableaux des parties, le rejeu prédictif et la continuité depuis les archives. Le rejeu lit la commande déjà choisie, prédit avant d'ouvrir le retour, puis met à jour la mémoire. Il ne délivre aucune action. Il oublie l'historique aux frontières de niveau et d'époque. Le joueur peut en plus oublier des indices lors d'une récupération interne. Le compteur `noNativePrior` isole les cas où la prévision du geste seul reste disponible dans le rejeu alors que SIC n'en annonce aucune.
