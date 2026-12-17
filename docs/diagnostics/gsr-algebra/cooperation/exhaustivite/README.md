# E0–E9 · Étendre la carte du raisonnement symbolique

**[Base génératrice candidate](base/README.md)** · [Décompositions des 443 questions](base/CARTE.md) · [Dépendances](base/DEPENDANCES.md)

**[Troisième passe · 443 questions proposées](passe-3/README.md)** · [Catalogue consolidé](passe-3/CATALOGUE.md) · [Expérience d’invention](passe-3/INVENTION.md)

**[Seconde passe · cinq domaines approfondis, 376 questions au total](passe-2/README.md)** · [Catalogue consolidé](passe-2/CATALOGUE.md)

**55 questions nouvelles proposées et 36 précisions** au terme de cette passe. Les 267 questions historiques gardent leurs identifiants. Si toutes les propositions N sont retenues, le catalogue de travail compte **322 questions**, dont certaines demandent plusieurs opérations. Les précisions P restent rattachées à leurs voisines. Aucune modification des scores du [registre expérimental](../universal/REGISTRE-267.md).

[Parcourir les 267 questions et leurs renvois](INDEX.md) · [Examiner les 24 pistes initiales et les reclassements](ARBITRAGES.md) · [Retrouver les épreuves historiques](../INVENTAIRE.md)

## Déroulement et ajustements

| Lot | Résultat de la passe | N | P |
|---|---|---:|---:|
| [E0](PERIMETRE.md) | Frontière, six facettes et règle d’admission | — | — |
| [E1](SOURCES.md) | 22 points de comparaison initiaux, six autres ajoutés en E8 | — | — |
| [E2](E2.md) | Objets, portées, mondes accessibles et informations partagées | 8 | 6 |
| [E3](E3.md) | Transformations et propriétés préservées | 8 | 5 |
| [E4](E4.md) | Déduction, désaccord, preuve et limites des conclusions | 9 | 4 |
| [E5](E5.md) | Monde observé, simulation et choix | 10 | 6 |
| [E6](E6.md) | Analogie, adaptation et transport de lois | 7 | 6 |
| [E7](E7.md) | Réflexivité, synthèse de règles et limites du calcul | 7 | 5 |
| [E8](E8.md) | Contre-épreuves, réemploi et [arbitrages](ARBITRAGES.md) | 6 | 4 |
| [E9](INDEX.md) | Index inverse et parcours de composition ci-dessous | — | — |

Les chiffres par lot tiennent compte des reclassements de E8. Chaque fiche indique une question, les anciens repères voisins et un cas destiné à distinguer deux réponses. Les cas sont des spécifications théoriques. Les résultats attendus n’ont pas été mesurés sur un joueur.

## Deux chemins prioritaires

### Construire un modèle du monde observé

Supposons qu’un journal conserve uniquement les instantanés où un dispositif signale une anomalie. Deux événements peuvent alors paraître dépendants même quand leurs causes sont indépendantes. Simuler fidèlement ce journal risque de reproduire le biais de l’observateur.

1. Séparer état, capteur et condition d’archivage (B07, E5-01, E5-03). Énoncer quelles données absentes la règle de collecte permet de reconstituer (E5-02).
2. Conserver les lois qui expliquent les observations (K01, L04). Construire deux lois qui s’accordent sur le passé et divergent sous intervention (E5-05).
3. Chercher la mesure qui les départage avant de choisir (T01, T05, T09). Si elle est interdite, produire une borne ou une action commune (K03, K07).
4. Définir le calendrier des mises à jour (E5-09). Vérifier que chaque branche du plan dépend d’une observation accessible (E5-10). Revenir à la granularité détaillée si l’état abstrait perd un effet pertinent (E6-05).

### Transférer entre univers

Une cause peut avoir le même effet dans deux sous-populations alors que leurs proportions changent. Sous les hypothèses de E6-06, les effets par strate 0,2 et 0,8 donnent une moyenne source de 0,5 et une moyenne cible de 0,35. Copier la moyenne source est faux même quand les deux lois locales restent vraies.

1. Exclure le domaine cible des souvenirs (AA02, AA03). Identifier les rôles et relations préservés (O06, E6-01) et les alignements concurrents (E6-11).
2. Examiner les correspondances de plusieurs objets et de plusieurs gestes (E6-02, E6-03). Tester leur composition (E6-04).
3. Dire quels mécanismes sont supposés stables, puis recomposer l’effet ou produire deux modèles incompatibles sur la cible (E6-06, E6-07).
4. Vérifier séparément les observations, les commandes et l’objectif (E6-08 à E6-10). Une loi peut être transférable même si la politique doit être abandonnée.
5. Confirmer localement, garder les contre-exemples et distinguer la mémoire de méthode de la mémoire de solution (AA08, AA10, AB04, E6-13).

## Autres compositions à examiner

Chaque flèche transmet une sortie exploitable. Ces parcours donnent des dépendances possibles. Ils ne prescrivent aucun ordre d’exécution universel.

| Question finale | Chemin proposé | Motif d’arrêt |
|---|---|---|
| Simplifier sans perdre une conclusion | D02 → E3-03 → E3-01 → E4-13 | Une conséquence ancienne change sous le nouveau vocabulaire |
| Choisir malgré un désaccord | F01 → E4-01 → E4-02 → K03 | Aucune action commune aux extensions retenues |
| Certifier une stratégie générale | U06 → E7-06 → E5-11 → E4-12 | La décroissance ou le raccord d’un contrat manque |
| Inventer une méthode fiable | AB01 → E7-01 → E7-02 → E7-03 → AB04 | Une prémisse ajoutée n’a jamais été justifiée |
| Expliquer une impossibilité | W03 → K08 ou E4-08 ou E7-07 → X05 | Un dépassement de budget ne prouve aucune de ces limites |

## Contrôle et limites

Depuis ce dossier, lancer `node verifier.mjs`. L’option `--index` régénère l’index après modification. Le contrôle vérifie les repères, les renvois des fiches, les références documentaires identifiées, les doublons de titres et la reproductibilité de l’index. L’examen sémantique est manuel. Les liens externes ne sont pas téléchargés par le contrôle.

**Bilan E9.** La couverture demeure ouverte. La seconde recherche a trouvé six questions supplémentaires. L’index ne vaut pas revue contradictoire indépendante de chacune des 267 épreuves. Les parcours ne couvrent pas toutes les compositions. Aucune mesure d’exhaustivité absolue ne se déduit de la taille du catalogue.

Pour la prochaine passe, partir de cas nouveaux avant de montrer les intitulés existants. Chercher notamment des contre-exemples en géométrie et calcul continu certifié, en interprétation du langage et en coordination distribuée sous délais. Pour chaque proposition, essayer d’abord de l’éliminer par composition de repères existants, puis publier les cas sans réponse et les refus motivés. Conserver les identifiants historiques pendant cette revue.
