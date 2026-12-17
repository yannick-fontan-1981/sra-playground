# Troisième passe · Quelles formes de raisonnement nous manquaient encore ?

**[Base génératrice candidate](../base/README.md)** · [Décompositions des 443 questions](../base/CARTE.md) · [Dépendances](../base/DEPENDANCES.md)

**443 questions proposées** après classement de 154 cas. La [passe précédente](../passe-2/README.md) en comptait 376. Les 67 nouvelles obligations sont des candidates à intégrer à la carte théorique. Les 61 précisions et 26 réemplois ne changent pas ce nombre. Le [registre expérimental du joueur](../../universal/REGISTRE-267.md) reste inchangé.

[Catalogue consolidé](CATALOGUE.md) · [Expérience d’invention](INVENTION.md) · [Les 35 croisements](E26.md) · [Décisions contestables](ARBITRAGES.md) · [Lectures](LECTURES.md)

## Bilan par domaine

| Lot | Domaine | Nouvelles | Précisions | Réemplois |
|---|---|---:|---:|---:|
| [E19](E19.md) | Géométries non euclidiennes et déformations | 8 | 5 | 2 |
| [E20](E20.md) | Processus stochastiques et dynamique complexe | 12 | 5 | 2 |
| [E21](E21.md) | Raisonnement mathématique supérieur | 13 | 4 | 2 |
| [E22](E22.md) | Pragmatique et compréhension multilingue | 8 | 7 | 2 |
| [E23](E23.md) | Réseaux dynamiques et intelligence collective | 8 | 6 | 2 |
| [E24](E24.md) | Compositions d’au moins trois raisonnements | 5 | 8 | 3 |
| [E25](E25.md) | Invention de méthodes et de règles | 9 | 6 | 2 |
| [E26](E26.md) | Contre-épreuve des 35 sélections de trois champs | 4 | 20 | 11 |
| Ensemble | 154 cas | 67 | 61 | 26 |

Le [protocole E18](PROTOCOLE.md) demande une différence de résultat vérifiable. E27 a retiré 21 propositions du premier décompte. Le [catalogue](CATALOGUE.md) sépare les 267 repères historiques, les 55, 54 et 67 ajouts proposés et l’annexe des 133 précisions et 38 réemplois des trois passes.

## Ce qui importe pour la construction d’un monde

Les observations sur les paires AB, BC et CA peuvent être individuellement exactes et leurs distributions sur les objets partagés parfaitement compatibles. Si chacun des trois couples de bits doit être différent, aucun monde commun ne peut les réaliser. Avant de simuler, chercher un témoin global ou expliquer l’incompatibilité (E24-01).

Même si un monde commun existe, deux états identiques à l’écran peuvent donner des probabilités différentes de passer dans la même classe future. Tester la validité de l’agrégation (E20-02), y compris après les actions intermédiaires (E24-08). Préciser ensuite la question posée au simulateur. Atteindre le but un jour, l’atteindre avant dix pas et avoir un temps moyen fini ont des réponses distinctes (E20-04 et E20-05).

## Ce qui importe pour l’analogie inter-univers

Une même table de trois symboles peut décrire un ordre ou une rotation sur un cycle. Le [cas calculé](INVENTION.md) extrait des règles de composition à partir de triplets étiquetés. Sur 405 triplets de tailles réservées du même type, 207 conclusions sont uniques et correctes et 198 restent ambiguës. Sur un cycle à trois objets, la table de l’ordre exclut six fois la bonne réponse. Le calcul compare les deux tables et trouve deux conditions qui départagent leurs prédictions.

Pour une analogie, transmettre avec la règle une description des structures qui la justifient. La couverture de tous les ordres totaux est démontrée ici par un argument de rang, fourni par l’auteur. Un autre ordre de taille différente préserve cet argument. Changer la structure du monde le détruit. Le choix autonome de la structure à proposer reste ouvert.

## Quand peut-on parler d’invention ?

1. **Exprimer une insuffisance.** Montrer ce que les opérateurs actuels ne peuvent produire, même en les composant davantage (E25-01).
2. **Définir l’objectif de la recherche.** Une table peut satisfaire une propriété locale sans permettre de construire les autres fonctions (E25-02 et E25-10).
3. **Construire des candidats.** Chercher les opérateurs, les distinctions et les règles de composition nécessaires (E25-03 et E25-04).
4. **Éprouver leur validité.** Exhiber les contre-exemples, les hypothèses indispensables et le domaine de transfert (E25-07 et E25-08).
5. **Réviser la bibliothèque.** Vérifier la compilation des preuves, la terminaison et l’absence de conflit entre deux extensions (E25-09, E25-12 et E26-31).

Les deux constructions de cette passe sont bornées. Les espaces de recherche et les objectifs sont donnés. Le calcul n’a donc pas démontré qu’un agent découvre seul quel type de raisonnement inventer.

## Plus de trois raisonnements dans une même situation

Un groupe envoie « nous allons toujours tout droit » sur un monde courbe. Une décision dépend de la présence du destinataire dans le groupe et de la trajectoire réelle. La résolution requiert au moins six contrôles.

- Maintenir les lectures inclusive et exclusive tant que l’appartenance du destinataire est inconnue (E22-01).
- Distinguer une direction tracée sur la carte d’une géodésique (E19-02).
- Vérifier que le message pouvait atteindre chaque acteur avant son départ (E23-01).
- Dédupliquer les relais avant d’estimer la fiabilité des témoignages (E23-09).
- Vérifier que les relations observées sont compatibles avec un modèle global (E24-01).
- Conserver une action sûre pour toutes les lectures encore admises ou demander la seule précision qui change la décision (E5-10, E22-15).

Cette scène est un réemploi. La faire compter encore une fois gonflerait le catalogue.

## Reproduction et limites

Depuis ce dossier, lancer `node ../verifier.mjs`, `node ../passe-2/verifier.mjs` et `node verifier.mjs`. La dernière commande inclut [24 contrôles d’exemples](exemples.mjs) et les [deux constructions finies](invention.mjs). Pour afficher les résultats détaillés, lancer `node invention.mjs --rapport`. Employer `node verifier.mjs --index` pour régénérer l’index après une modification.

Le contrôle documentaire valide les repères et les renvois, les comptes par lot, les 62 repères bibliographiques et l’ensemble des 35 triplets. Les cas calculés vérifient des instances. Les jugements de nouveauté et les arguments généraux relèvent de la relecture théorique. Le contrôle ne télécharge pas les publications et n’attribue aucune capacité au moteur.

**Limite de la passe.** Un cas par triplet ne couvre ni les ordres possibles des opérations, ni toutes les interactions d’ordre supérieur. Certains domaines restent peu représentés, notamment l’analyse fonctionnelle et les équations aux dérivées partielles, les processus partiellement observés continus, la diversité des langues signées et orales, et les systèmes collectifs ouverts où les agents entrent ou sortent. Une revue contradictoire de la carte consolidée devrait aussi demander quelles entrées peuvent être dérivées des autres et où l’inventaire confond encore méthode et garantie.
