# AC9 · À quoi ressemble un archétype ?

**Un archétype général porte les conditions de validité d’une idée. Une scène lui donne des objets, des valeurs, des preuves et une durée.** Les parents peuvent se cumuler. La présence d’une grille ne dit pas à elle seule comment change le monde.

## La hiérarchie en pratique

Un lieu a une identité. Un réseau de lieux ajoute les voisinages. Un plan géométrique ajoute des coordonnées. Une grille régulière combine des lieux et un plan, avec un pas. Une grille axiale précise quels voisins sont admissibles. La géométrie libre partage le plan, avec des positions possibles entre les centres des cases. Elle a donc besoin d’un indice supplémentaire.

Une seconde branche concerne les transitions. Une machine à états finis suppose qu’un état et un événement sont identifiables et que le domaine des états est borné. Une transition conditionnelle précise ce qui la déclenche. Un passage commandé associe ces deux branches et exige de savoir quel accès peut répondre au déclencheur. Le modèle peut perdre le lien vers cet accès sans perdre les coordonnées.

```text
Monde
├─ Espace
│  ├─ Lieux → Réseau de lieux ────────────────┐
│  └─ Plan ┬→ Grille régulière (+ lieux) ─────┴→ Grille axiale ──┐
│          └→ Géométrie libre                                    │
└─ Transformation                                                │
   └─ Système à états → Machine finie → Transition conditionnelle ┴→ Passage commandé

Raisonnement                                 Mobilisation
├─ Inférence → preuve ───────┐              ├─ Enquête → choix de mesure
├─ Examen d’une méthode ─────┴→ Révision    ├─ Arbitrage → préservation
├─ Construction → recherche                 └─ Suivi + enquête → réexamen
└─ Projection
```

Le schéma montre un extrait du [graphe exécutable](../../../src/gsa/knowledge/atlas/parents.mjs). Les 49 types généraux et 45 thèmes organisent les 900 feuilles. Chacune appartient à une seule des trois familles. Une classe abstraite peut aussi servir à composer une scène sans avoir de feuille dédiée. Aucun parent et aucune combinaison d’épisode ne grossit l’effectif.

Les parents transmettent des obligations, quand elles sont précisées. Certains servent encore uniquement au regroupement. Les statuts distinguent ce qui est étayé par l’observation, ce qui repose sur une hypothèse, ce qui manque, ce qui est contredit et ce qui a été retiré pour un contrôle. La grille est une hypothèse de la scène, même si les pixels sont disposés en lignes.

## Les trois familles au travail

| Forme réelle | Modèle lié pendant l’épisode | Principe | Expérience qui peut départager | Métacognition |
|---|---|---|---|---|
| Monde · [connexion de deux lieux](../../../src/gsa/knowledge/atlas/world/goal.mjs) | Départ, arrivée, matériaux par case, matériaux franchissables | Une suite de voisins axiaux autorisés peut relier les deux lieux. | Calculer la connexion initiale, puis rendre franchissable seulement le passage supposé fermé. | Si le passage change sans effet, réexaminer le support, les autres obstacles et l’attribution du but. |
| Raisonnement · [réfutation d’une prévision](../../../src/gsa/knowledge/atlas/reasoning/revision.mjs) | Plusieurs effets prédits avant le geste, une lecture effectivement obtenue, des champs jugeables | Écarter une hypothèse au premier désaccord mesurable dans la bonne référence. | Masquer le premier désaccord et conserver la seconde lecture. | Si le contrôle de référence est perdu, suspendre le jugement local. Conserver les autres appuis. |
| Mobilisation · [financement d’un essai](../../../src/gsa/knowledge/atlas/mobilization/protection.mjs) | Coût prévu, frais de reprise, actions disponibles et réserve | Un projet peut être offert si le budget couvre le coût et la réserve. | Ajouter une obligation de retour sans changer l’itinéraire proposé. | Vérifier si la réserve a encore un motif. Épuiser la recherche ne prouve aucune impossibilité physique. |

Ces trois formes ne décrivent pas une chaîne obligatoire. Le contraste spatial peut modifier l’ordre de recherche, la révision s’applique aussi à un geste différent de celui proposé et la mobilisation arbitre en tenant compte du projet du moment.

## Une vérification concrète

Sur une scène artificielle, le modèle prévoit qu’aller à droite rapproche le participant du site creux. Un tiers monte vers un objet bloqué. Cinq lois de mouvement restent plausibles avant la commande. L’image de retour inchangée contredit les deux permutations qui prévoyaient un déplacement mesurable. Les trois lois restantes prédisent alors le même résultat pour une nouvelle commande vers le haut. Si l’on retire uniquement la réfutation, les cinq lois subsistent et le désaccord reste ouvert.

En retirant le parent « grille », on perd la possibilité de raisonner par voisinage axial, même quand tous les tableaux numériques restent disponibles. On peut toujours reconnaître l’occupation d’un lieu par identité de position. [Tests de hiérarchie](../../../tests/knowledge/atlas/hierarchy.test.mjs) et [tests du modèle](../../../tests/knowledge/atlas/learner.test.mjs).

## Interroger le patrimoine

```js
import {compileAtlas} from './src/gsa/knowledge/atlas/catalogue.mjs'
const b = compileAtlas()
b.find('parent','free').map(f => f.question)
b.parents.describe('gatedGrid').requires
b.explain('world.goal.links')
b.parents.assess('orthogonal', {
  reference: {status:'observed', because:'mêmes coordonnées'},
  coordinates: {status:'observed', because:'paires de positions'}
})
```

La dernière interrogation laisse la grille ouverte. Elle indique quelles propriétés manquent encore. Le [plan AC9](AC9-plan.md) distingue cette capacité générale de la couverture des capteurs. L’essai natif actuel donne priorité aux scènes de déplacement structurées en cases. La branche de géométrie libre comporte des calculs sur points et segments mais ne dispose pas encore d’une perception autonome complète de ce type de monde.
