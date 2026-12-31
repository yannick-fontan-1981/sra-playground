# Connaissance commune v1

[Mandat, sections 4 et 8](GSA-unification-modelisation-raisonnement-decision.md) · [registre](README.md) · [contrat](../../src/gsa/knowledge/common/knowledge.mjs) · [cycle public](../../src/gsa/knowledge/common/observer.mjs) · [épreuves](../../tests/unified/common-state.test.mjs)

Le contrôle passif HP sépare la capacité à conserver une connaissance de l'autorité d'émettre une action. L'observateur ne demande aucune intention au pilote. Il réutilise `WorldGraph.echo` avec la relation `responseTo` de `world-schema.mjs`. L'attente de transformation et son explication rivale restent hypothétiques. La simple stabilité de l'image ne démontre aucune inutilité.

## Objets et durée

Chaque entrée du registre porte version, épisode, date, échéance incluse, région éventuelle, identifiant local, catégorie, fonction, statut, prémisses, origines, racines de preuve, motifs de retrait et contenu. Les champs propres aux onze objets sont les tableaux exportés par `vocabulary`. Les catégories recoupent les trois fonctions à la demande. Par exemple, une loi est un principe, sa projection un calcul de raisonnement et son utilisation pour chercher une mesure relève de la mobilisation. Aucun nouveau produit de variantes n'est stocké.

| Nature | Contenu |
|---|---|
| Observation | Référence publique avant ou après, menu, solde, événement, origine |
| Entité | Type, traces candidates, parties, coordonnées, rôles et critères de continuité, occultation, séparation |
| Assertion | Sujet, relation, valeur ou domaine |
| Hypothèse | Suppositions, exclusions, discriminants, prévisions, contre-exemples |
| Loi | Opération, nécessités, suffisances, ajouts, retraits, durée, exceptions et coût |
| Finalité | Résultat, indices, achèvement, rivales, signal de réussite |
| Obligation | Condition, modalité, bénéficiaire, délai, moyens, capacité et témoin |
| Besoin | Manque, choix affecté, valeur, mesure, dernière date utile |
| Projet | Étapes, conditions, résultats par branche, engagements, coût, risques, reprise et abandon |
| Décision | Hypothèses et projets considérés, critères, choix, rejets et abstention |
| Retour | Action effective, prévision, mesure, comparaison, révision et solde |

Observé, déduit, supposé, projeté, contredit, inconnu et expiré sont distincts. Une simulation a sa propre table et ne peut écrire une observation. L'expiration d'une prémisse invalide ses dépendants, sans démontrer leur fausseté. Une reprise n'ajoute pas de nouvelle preuve si elle cite les mêmes racines. Chaque producteur doit nommer les racines physiques par mesure, indépendamment de son propre nom. Le validateur refuse les liens pendants et le recyclage d'un même identifiant avec un autre sens. Le contrôle de capacité physique compare les sites occupés simultanément et les rôles incompatibles.

## Exemple vérifiable

Dans le test de retour tiers, la première occurrence d'un clic sur une petite image ne donne aucune prédiction. Le retour laisse l'image inchangée. À la deuxième occasion, la même image et le même menu rendent interrogeable une hypothèse de stabilité pour cette commande. Une nouvelle consultation avant le geste redonne le même instantané et n'engage aucune dépense. Si le tiers réitère le clic et que l'image change, la contradiction retire l'hypothèse de stabilité et fait expirer sa projection. Les deux retours demeurent des témoignages possibles. Un retour à l'image initiale ne suffit plus à prédire un effet unique.

Le début du tour conserve les alternatives avant que le pilote ait choisi. L'engagement du geste réel n'ajoute aucune prévision. Le crédit clôt sans image et sans réfutation visuelle. Undo et reset effacent les liaisons privées non confirmées et débitent un geste. Le solde de calcul n'est renouvelé qu'au crédit. Aucune mémoire entre admissions, aucune promotion durable.

Le témoin HP conserve au maximum 32 contextes d'images et menus exactement identiques, 32 commandes précédemment vues par contexte et 12 288 consultations par niveau. Son registre public ne peut donner d'ordre. Un historique qui ne rencontre jamais deux fois le même contexte est un contre-exemple attendu à cette première lecture. Les contraintes de projet et la construction d'une intention seront éprouvées dans les bras autonomes. Les interfaces publiques seules ne rendent pas une méthode autonome.

## Reproduction

- `node --test tests/unified/common-state.test.mjs tests/unified/coexistence*.test.mjs tests/unified/public-learner.test.mjs`
- Depuis le gel propre, `node scripts/unified/passive-common.mjs ../u-lab/U726-native passive 3`

Le dispositif natif réutilise le pilote entier en processus enfant. Une copie de l'image stable rejoint le modèle avant la livraison au pilote. Deux exécutions séparées doivent produire les mêmes empreintes d'état et de prévision. La première se déroule en direct, la seconde depuis les seuls événements publics de rejeu. Les commandes et les questions sont confrontées aux signatures de U722b après le parcours entier. Aucun état de la partie de référence n'entre dans le modèle.
