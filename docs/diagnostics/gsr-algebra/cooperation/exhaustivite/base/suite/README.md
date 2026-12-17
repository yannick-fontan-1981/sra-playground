# Base génératrice · Recherches après B5

[Carte des 443 questions](../CARTE.md) · [Base et limites](../README.md)

La recherche distingue trois questions. Quelles opérations peut-on composer ? Quelles informations faut-il avoir ? Comment savoir qu’une méthode apprise conserve son sens ailleurs ? Les nombres ci-dessous concernent des expériences sur les constructions théoriques, sans modification du joueur.

| Lot | Résultat vérifiable | Ce qui reste ouvert |
|---|---|---|
| [B6 · Cinq extensions](B6.md) | Une clôture positive sur des faits codés réalise plusieurs services des cinq extensions. Quatre calculs concordent sur les 8 000 transformateurs monotones d’un support à trois éléments. | Coût des codes, mémoire croissante, génération de noms, supports infinis. |
| [B7 · Sept apports](B7.md) | [233 voies, 15 profils](APPORTS.md). Un critère de séparation établit quand les observations suffisent sur une famille donnée. | Une autre voie peut exiger des apports différents. |
| [B8 · Modèle du monde](MODELES.md) | Une prédiction erronée révèle un état caché. Après révision, accord pour toutes les histoires accessibles des 28 cibles. | Le contrôle complet utilise le générateur, indisponible à l’apprenant. |
| [B9 · Synthèse](MODELES.md) | Par composition des actions, 23 inverses minimaux et 5 rejets exacts dans la borne de sept gestes. | La grammaire et l’objectif sont fournis. |
| [B10 · Analogie](RESULTATS.md) | Le rappel donne un bon ordre d’essai sur 20 cibles apparentées. Une règle ajustée au banc l’égale. | Le bénéfice chute quand la famille est retirée. Le coût initial dépasse le gain. |
| [B11 · Retrait de prédicats](B11.md) | Les 47 requêtes sont exécutées dans le noyau. [129 dépendances ont un témoin](TEMOINS.md), 123 sous une hypothèse de réécriture. | L’acquisition des tables et leur minimalité sous d’autres représentations. |

### Passage de la mémorisation à la génération

- [B12–B13 · Apprendre et composer des règles](B12-B13.md). Quatre souvenirs sur cinq reconstruits après retrait. [Sur 30 univers synthétiques](TRANSFERT.md), la recherche avec vérification finale trouve 22 inverses minimaux et établit 8 absences dans la borne.
- [B14 · Preuve de minimalité relative](B14.md). Deux constructeurs nécessaires et suffisants dans la classe relationnelle étudiée. Sur 32 768 lieurs binaires, 8 192 suffisent avec l’égalité. [Portée sur les 443 questions](PORTEE.md), par combinaison de ressources.

### Reproduire dans ce dossier

~~~sh
node reductions.mjs --bilan
node information.mjs --bilan
node rapport.mjs
node retraits.mjs
node mesures.mjs
node minimalite.mjs
node portee.mjs
~~~

Les commandes information, rapport, retraits, mesures et portee contrôlent aussi les tableaux publiés. Ajouter `--index` pour régénérer le fichier correspondant. Le [protocole](MODELES.md) sépare le coût d’une hypothèse locale du coût de sa vérification sur toutes les situations du modèle.
