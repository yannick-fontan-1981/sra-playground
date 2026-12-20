# I3 — De la bibliothèque aux parties natives

**Les 137 jeux ont exécuté la composition. Le moteur n'a pas encore mobilisé toute la bibliothèque. I4 reste suspendu.**

[API et utilisation](I3-BIBLIOTHEQUE.md) · [443 fiches](I3-library.csv) · [137 jeux](I3-native.csv) · [923 niveaux](I3-native-levels.csv) · [Décisions et témoins](I3-native.json) · [Durées](I3-actions.json)

## Ce qui est vérifié

| Mesure | Résultat | Portée |
|---|---:|---|
| Fiches reliées à une construction appelable | 443/443 | 396 liaisons vers 293 fonctions partagées et 47 formules distinctes |
| Modules TypeScript exercés sur bancs | 57/57 | Appels constatés par V8 pendant les tests |
| Modules avec appels dans la boucle instrumentée | 11/57 | Compteurs entre libération et retour, ainsi qu’en préparation de la commande |
| Jeux avec la chaîne complète | 137/137 | Même SHA et mêmes plafonds pour les quatre variantes |
| Gestes actifs avec prévision, effet et révision | 23 472/23 472 | 123 familles de décisions, aucun retour perdu |
| Niveaux atteints depuis L1 | 792/923 | 768 crédits, 24 arrêts et 131 niveaux sans observation |
| Jeux terminés | 113/137 | Même score par jeu qu’en I2 actif |
| Commandes différentes et crédits supplémentaires par rapport à I2 | 0 et 0 | Comparaison à durée observable commune |

La [campagne](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50585158512) repose sur le [moteur c976851d6](https://github.com/yannick-fontan-1981/sra-playground/commit/c976851d6a8d67ac48874fb899bdb434ac90baef). L’entrée étendue optionnelle et ses contrôles ont été finalisés séparément. La bibliothèque complète n’a pas été chargée et exécutée sur chaque geste. Les appels natifs attestent des opérations spécialisées dans leur contexte local. Ils ne démontrent pas une maîtrise intégrale des 443 contrats.

## Quelle différence dans la décision ?

La prévision L01 tourne avant chaque commande, avec 22 simulations supplémentaires pour les alternatives. Les étapes V02, D02, G02, F02 et V07 rapprochent les prédictions du retour, conservent les origines, sélectionnent et projettent les réfutations, puis vérifient si une explication subsiste. Les cinq étapes sont attestées sur chacun des 23 472 gestes. E03 a vérifié des témoins sur sept jeux, 22 fois. E04 a comparé les réponses répétées sur 15 jeux, 144 fois.

La modification du classement est limitée à des commandes dans le même contexte. Deux changements observés valent 3, un changement sans précédent vaut 2, une réponse mêlée ou une commande inédite vaut 1. Une attente déjà validée et les séries protégées conservent les protections d’I2. Ces scores décrivent une réponse visible, sans mesure directe de la distance au but.

- **129 scores de gestes** diffèrent sur les préfixes comparables. Parmi les propositions examinées, douze changent de score. Les deux comptes concernent des objets différents.
- **Quatre préférences** changent. Dans DIM2 L3 aux gestes globaux 151, 155 et 157, ACTION3 passe devant ACTION1. SIC jouait déjà ACTION3. Dans HDL3 L4 au geste 196, ACTION3 passe devant ACTION2. SIC conserve ACTION2.
- Face à l’observation seule, les commandes divergent sur REGN, DIM6, DIM3, DIM2, HDL3 et HDLE. La boucle I2 produisait déjà ces trajectoires. Les attribuer à I3 compterait deux fois le même effet.
- Les trois modules appelés sur les 137 jeux sont alternatives, relations et terms. Les huit autres sont inference, binary, causal-contribution, coherence-operations, goal-continuations, grid-permanence, grid-tracking et hidden-states. L’audit exclut les deux initialisations de constantes exactes et ne crédite aucun module pour un simple import.

## Témoins et limites

| Variante | Gestes | Crédits | Arrêts chronométrés |
|---|---:|---:|---:|
| I3 actif | 23 472 | 768 | 2 |
| Boucle I2 sans composition | 23 470 | 768 | 2 |
| I3 en observation | 23 466 | 767 | 3 |
| Boucle désactivée | 23 469 | 767 | 3 |

Le témoin I2 utilise le même code moteur avec les compositions désactivées, la même graine et les mêmes limites. Les parcours concordent entièrement sur 135 jeux. Sur DIM3 L4 et DIM4 L1, les chronomètres arrêtent les parcours à des longueurs différentes. Les gestes et effets sont identiques sur les préfixes comparables. WA30 explique le seul écart de crédit entre les bras. Les deux témoins inactifs s’arrêtent au temps après 610 et 608 gestes, contre 613 pour chacun des deux bras actifs. Aucune proposition de GSA sur ce jeu. Aucun crédit supplémentaire attribué.

Le [contrôle de continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50585159430) échoue sur le contrôle d’acteur distinct SS09, à 3/8 et 358 gestes comme en I1 et I2. L’empreinte concorde avec les quatre bras. Les 35 cohortes, soit 36 jeux protégés, passent leur contrôle sur GitHub et localement avec `npm run test:sic-continuity` sur les mêmes reçus. Les contrôles I1, I2, I3 et le typage passent. Le contrôle global reste rouge.

Les 96 lots natifs ont duré 40 min 25 s au mur, avec un pic de 20 lots simultanés. Les temps des niveaux des quatre variantes totalisent 8 h 46 min 33 s. Chaque partie est chronologique depuis L1 avec un seul worker. Les temps des jobs GitHub incluent aussi leurs installations et sont consignés à part.

## Reproduire et poursuivre I3

Sous Node 24 depuis la racine, avec les dépendances installées et les archives de continuité disponibles, exécuter les contrôles suivants.

```sh
lab=docs/diagnostics/gsr-algebra/cooperation/integration
node "$lab/i3-check.mjs"
node "$lab/i3-qualify.mjs" nouveau-dossier
```

Le premier reconstruit les deux tableaux et les métriques depuis les [548 reçus](I3-native.br). Il vérifie les [manifestes](I3-continuity.json) et [reçus protégés](I3-continuity.json.gz). Le second reconstruit et teste le module autonome. Les juges exercent les méthodes communes. Les variantes propres à chaque jeu restent à qualifier.

**Suite dans I3.** Vérifier les conditions d’emploi et les entrées qu’on peut déduire des observations pour les méthodes encore silencieuses. Prioriser les situations où deux procédures ont des prédictions différentes et où les deux gestes sont admissibles. Mesurer à nouveau proposition, admission, effet et crédit avec retrait. Un appel forcé d’une fonction hors domaine n’apporte aucune preuve. Aucun lancement d’I4.
