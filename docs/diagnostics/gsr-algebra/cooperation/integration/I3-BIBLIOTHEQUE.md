# I3 — Bibliothèque de raisonnement composable

[Les 443 entrées et leurs arguments](I3-library.csv) · [Méthodes, juges et fonctions exécutées](I3-library.json) · [Contrats d’origine](../exhaustivite/base/suite/INDEX-B261.md) · [API SIC](../../../../../src/sic/gsa-catalog.mjs)

## Ce que le catalogue garantit

Les 443 identifiants de B261 résolvent une construction appelable. Les 233 fiches GA et les 163 fiches GI partagent 293 fonctions de 143 fichiers existants. Les 47 autres fiches utilisent chacune sa formule B11 compilée par B23 sur ses propres relations. Le catalogue donne les noms, groupes, arguments et références du contrat, de la construction et du verdict. Une ligne indique une porte d’entrée pour cette construction. Elle ne certifie pas que SIC sait construire tout seul les arguments requis.

163 entrées partagent leur fonction avec au moins une autre fiche. La distinction peut porter sur les prémisses, les options, le résultat à lire ou les garanties. Par exemple, F02 et F03 exploitent la même révision, et C02 et C03 interrogent le même calcul de trajectoires. L’identifiant ne remplit pas les données manquantes. Pour ces variantes, lire la colonne `contract` avant de composer. Une méthode contrôlée sur un cas ne prouve pas toutes les interprétations d’une fiche.

Le noyau appelé à chaque geste reste léger en calcul. Il utilise les [étapes natives](../../../../../src/sic/gsa-native-library.ts), les [57 modules TypeScript](../../../../../src/sic/gsa-modules.ts) et le même [opérateur de composition](../../../../../src/sic/gsa-composition.ts) que la bibliothèque étendue. Celle-ci se charge à la demande depuis son point d’entrée. Elle ne lance aucun juge historique. Le chemin natif utilise des fragments sur transitions publiques. En particulier une projection de lignes G02 ne couvre pas tous les regroupements ni tous les appels possibles à la fiche.

## Utilisation

Sous Node 24 depuis la racine, importer le module SIC directement. Avec le fichier autonome généré par la commande plus bas, remplacer le chemin d’import par `./library.mjs`. Le module autonome n’a aucun import externe.

```js
import { gsa, requiredRelations } from './src/sic/gsa-catalog.mjs';

const domain = ['a', 'b'];
const paths = gsa.adapt('E03',
  ({R, S}) => [domain, {R, S}],
  results => results[0].rows
);
const opensAll = gsa.adapt('E04',
  rows => [domain, {Ouvre: rows}],
  results => results[1].rows.length > 0
);
const decide = paths.then(opensAll);
console.log(requiredRelations('E04'));
console.log(decide.run({R: [['a','b']], S: [['b','a'], ['b','b']]})); // true
console.log(decide.run({R: [['a','b']], S: [['b','a']]}));             // false
```

E03 relie deux relations par leur intermédiaire commun. E04 cherche un même témoin pour toutes les cibles. Le [test sur grille](i3-library.test.mjs) réunit D01, B02, B01 et E04. L’archive filtre d’abord les observations reçues à la date de la question. À partir des pixels visibles, la segmentation produit plusieurs partitions. Deux pixels voisins peuvent appartenir au même objet sans que ce soit obligé. Quand l’image est encore future, la composition s’abstient.

- `gsa.describe(id)` donne la signature, `gsa.call(id,...args)` restitue la réponse ou l’abstention. Les identifiants inconnus et les violations de type sont des erreurs.
- `gsa.adapt(id,encode,decode)` laisse l’appelant vérifier la représentation et choisir la projection justifiée. Le décodeur reçoit un résultat de type inconnu. Il doit traiter les statuts spécifiques au domaine et conserver les origines utiles. Les fonctions, itérateurs et preuves restent locaux. Il n’y a pas de sérialisation implicite.
- `then` relie deux étapes typées. Une sortie absente arrête la chaîne. `false` et une table vide sont des résultats légitimes. Les interruptions et les statuts indéterminés reconnus bloquent la suite.
- Les budgets locaux restent ceux du contrat. Les calculs combinatoires et reconnaisseurs potentiellement non terminants n’ont aucune autorisation implicite sur le temps d’un geste. L’import de la bibliothèque ne programme pas leur exécution.

## Vérification indépendante des parties

```sh
lab=docs/diagnostics/gsr-algebra/cooperation/integration
node "$lab/i3-qualify.mjs" dossier-neuf
```

La commande utilise les dépendances du dépôt, produit le module autonome et les deux relevés de qualification. Pour reconstruire uniquement le module, lancer `node "$lab/i3-build.mjs" library.mjs`. Le constructeur isole les fonctions utiles des énumérations de B6 et adapte les assertions de Node dans le paquet portable.

La qualification vérifie les noms et liens des 443 lignes, les 47 familles de formules sur 1 175 instances et 157 850 réponses face à l’interpréteur indépendant, et la composition sur exemples et contre-exemples. Les 122 juges exécutent les fonctions via le paquet portable en conservant leurs assertions. Les compteurs de ces juges portent sur les fonctions partagées. Deux fonctions appelées indirectement, la perspective et l’alignement des rôles, sont testées directement en complément. Les tests d’algèbre et sondes ciblées ont exercé des fonctions des 57 modules sous la couverture V8. Les 235 tests de cette série, les 17 tests du registre et de la boucle, et les six tests de bibliothèque passent. Ces compteurs sont distincts des invocations dans les parties.
