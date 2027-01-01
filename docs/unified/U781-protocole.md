# U781a · Préserver une réalisation pendant qu'un autre participant agit

[État précédent](U780-resultats.md) · [Fiche SS07](distillation/SS07.md) · [Filiation](GSA-filiation-specialisation-apprentissage-continu.md)

## Question issue de la modélisation

La projection conjointe rencontre une difficulté après la découverte d'un nouveau passage. Deux acteurs ont des ressources locales différentes. Le premier détenteur d'un moyen peut être incapable d'aider le plus démuni. Dans ce cas, laisser le premier occuper le seul but encore atteignable par le second est risqué. À l'inverse, traiter successivement les régions ne garantit pas leur indépendance. Une action éloignée peut défaire le résultat de la première étape.

K connaît les opérateurs de déplacement, la continuité d'un rôle après crédit et les contacts visibles. Il reçoit une image, les commandes possibles et le nombre de gestes restants. Il déduit quels engagements simultanés ne sont pas servis, qui pourrait les occuper, les régions accessibles et leurs réserves. Une seule hypothèse de travail par porteur est exigée pour cette décomposition. Les autres situations gardent la recherche conjointe. Les révisions locales du capteur restent possibles.

## Intervention proposée

S'il existe des obligations dans des régions séparées, commencer par le porteur dont la réserve locale est la plus faible. Faire agir ce porteur jusqu'à une marque encore possible. Garder les états intermédiaires de tous les acteurs et de toutes les ressources. À la dernière exigence, calculer la distance du bénéficiaire restant et l'accès à un éventuel moyen. Les bénéficiaires antérieurs doivent être satisfaits à l'issue de l'étape. La réalisation peut être temporairement interrompue. Cet essai ne convient pas à une fonction qui exige une continuité sans interruption.

Le découpage peut échouer. Un nombre de charges identique ne garantit ni leur accès physique ni leur disponibilité après un effet indirect. Chaque tentative reçoit une fraction du budget de recherche encore disponible. La recherche conjointe dispose du reliquat. Aucune recomposition ne devient un choix sans vérification intégrale du trajet ni après un retour qui contredit l'état projeté.

## Mise au point ouverte et comparaison

Sur SS07 exposé, la séparation a permis six niveaux sur huit au lieu de quatre. Au geste 217, la région sans charge est traitée en premier. Le modèle envisage 15 gestes pour un porteur puis 48 pour le second. Les quatre perturbations de l'ordre, des moyens, de l'estimation ou des obligations antérieures ont chacune arrêté ce premier essai au cinquième niveau. Ce résultat oriente la comparaison sur les 40 seuls départs A+B autorisés.

- Carré entre affectation distincte et composition régionale, avec mémoire constante. `recall` sans ces deux calculs, `prior` avec l'affectation seule, `memory` avec la composition seule et `model` avec les deux. `expense` retire la mémoire du modèle complet.
- `inverted` renverse l'ordre des porteurs. `unfunded` omet la distance à la provision. `shared` conserve le calcul de proximité de tous les acteurs pour le dernier but. `forget` permet à une étape de perdre les réalisations précédentes. Le contrôle final reste entier.
- `paid` débite les calculs et refuse leur résultat. Calcul direct, ordre des fournisseurs permuté et premier projet admissible complètent les comparaisons.

Valider les propositions en retraçant leur coût et les résultats anticipés, puis les gestes réels, y compris les désaccords. Distinguer détermination d'un sous-but, ordre utile, gain de score, coût et transfert. Pas d'autre admission, d'accès au jury, de mémoire entre jeux ou de changement du pilote historique.

```sh
node --test tests/unified/common-regional-access.test.mjs
node scripts/unified/regional-projects.mjs ../u-lab/U781-matrix model,prior,recall,memory,expense,direct,permuted,first,inverted,unfunded,shared,forget,paid 4
```