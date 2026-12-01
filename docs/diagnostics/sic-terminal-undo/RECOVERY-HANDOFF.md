# Récupération publique après GAME_OVER

## État livré

Correctif local isolé, basé sur `e6308bba902a7e92f17cad33d83f6de86627a3df`.
SHA moteur testé : `4c74f2e2ca104f0daf261c52f9a452266af609d8`.
Branche : `local/sic-phase03-recovery`.

Les six mêmes contrats de composant passent de **2/6 avant** à **6/6 après**.
Les **19 contrôles antérieurs ciblés** de récupération, pause, fraîcheur et tickets
passent sur le correctif. Ces résultats ne créditent aucune victoire d’arène,
paire stricte, chaîne complète ni preuve indépendante.

Le correctif n’est ni promu, ni intégré à main, ni publié sur le Site. Le
coordinateur reste seul responsable d’un éventuel push de la branche autorisée.
Le contrôle complet `test:sic-continuity` et les rejeux publics à budget égal
restent à exécuter sur les SHA qui seront candidats à l’intégration.

## Échec reproduit et première décision attendue

Le reçu public `F2-02-T0-B.candidate.json` de phase02 est signé par le moteur
`e6308bba…`, avec un plafond de 96 opérations et 85 000 ms actives. Son SHA-256
est `d3d42d56c7bc54a4b7e4ced99ea3083472a448198c0293562ea342076f30cfdd`.

À l’opération 20, `ACTION4` sous `sic_test_prepared_effects/witnessedPreview`
produit GAME_OVER. Le retour public expose `canUndo=true`. Le motif natif est
`sic_observed_game_over`, mais `canUndoAction=false`; Reset reste disponible.
Le temps actif externe est alors 5 201,790764 ms. Il reste 76 opérations.

L’opération 21 choisit Reset. Les opérations 22 à 40 répètent exactement les
19 premières commandes et leurs empreintes publiques avant/après. Le reçu se
termine sans victoire, à 40 opérations : 39 actions, 1 Reset, 0 Undo,
9 763,986353 ms actives, motif `no_admissible_prefix`.

La première divergence attendue du correctif est **Undo à l’opération 21**.
Il doit restaurer l’empreinte publique précédant l’opération 20 :
`7f750e76e3b22715ac8d1c5e8db311acb5b9b97334fbae8a73088120afafe4cd`.
La décision suivante doit exclure le geste fatal observé sur cet état. Une
victoire supplémentaire dépend encore d’une autre commande admissible et de
la poursuite du plan; elle n’est pas déduite des tests de composant.

Le cas `F2-02-T0-A` avait atteint 96 opérations sans Undo ni Reset. Le présent
contrat terminal n’explique pas, à lui seul, cet autre arrêt.

## Contrat générique ajouté

Le moteur conserve un point de restauration lors d’une transition publique
NOT_FINISHED → GAME_OVER exécutée sous l’autorité SIC, sans changement de niveau
ni de score. L’acquisition reste ordonnée : le point est pris après les
primitives antérieures du préfixe et avant l’acquisition de la primitive fatale.
Il contient l’état acquis des familles sélectionnées et observatrices.

Le retour fatal reste acquis dans le graphe. L’exclusion générique existante
des commandes fatales reste hors de l’état restauré : elle est indexée par
niveau, empreinte publique et commande complète. Undo ne permet donc pas de
réémettre immédiatement la même commande au même état public.

Le contrôleur demande Undo seulement si l’admissibilité native et le contrôle
public de l’hôte sont tous deux disponibles. Un hôte sans Undo garde son repli
sur Reset. Undo n’exige plus qu’un contrôle Reset soit également exposé.
Une pause avant Undo conserve la session et permet Run/Step pour reprendre
cette récupération; elle n’autorise pas une nouvelle session sur GAME_OVER.

Le retour d’Undo doit restaurer l’empreinte du plateau, le niveau, le score,
les commandes disponibles et la séquence cumulative, avec un état
NOT_FINISHED. Il doit aussi correspondre au plateau actuellement affiché.
La récupération ne libère aucun ticket d’action : il faut une nouvelle décision
native liée à la nouvelle observation. Un ancien ticket reste consommé.

Les actions natives déjà exécutées et leur temps acquis ne sont pas remboursés.
Le harnais public, inchangé, compte chaque Undo/Reset comme une opération et
conserve son chronomètre externe continu. La vérification porte sur l’état
public restauré; elle ne prétend pas établir une équivalence d’état caché.

Aucun identifiant de jeu, niveau, arène, rôle oracle, solution d’auteur ou carte
officielle n’intervient dans les deux fichiers de production modifiés.
`active-recovery.ts` et le pack restent inchangés : leur configuration ne
résolvait pas les gardes de récupération concernés.

## Mesures et contre-contrôles

| Contrat | e6308bba | 4c74f2e2 |
| --- | --- | --- |
| Restauration du préfixe, réfutation conservée, nouveau ticket | échec | réussite |
| Retour d’Undo vérifié : plateau, portée, commandes, séquence | échec | réussite |
| Refus hors autorité SIC, transition de portée, victoire ou plafond | réussite | réussite |
| Undo public sans Reset, reprise après pause | échec | réussite |
| Repli Reset en absence d’Undo public ou natif | réussite | réussite |
| Arrêt sans contrôle, refus d’un plateau modifié avant Undo | échec | réussite |

Le fichier de test est identique avant/après, SHA-256 :
`15d8d1e8778e23edfd523ced2fd9bd4efce16f9027944f384c9a5535e48dd78b`.
Les fichiers `terminal-undo-before.*`, `terminal-undo-after.*` et
`terminal-undo-existing-controls.*` conservent les commandes, sorties et
empreintes. Le checkout avant comporte les octets moteur exacts de e6308bba et
seul le nouveau fichier de contrat y est ajouté. La garde des niveaux scellés
était chargée pour chaque commande.

Commande des six contrats, à lancer depuis le checkout testé :

```sh
node --import ./scripts/sic-public-replay/sealed-level-guard.mjs --test --test-concurrency=1 tests/sic-terminal-undo.test.ts
```

Commande des 19 contrôles antérieurs ciblés :

```sh
node --import ./scripts/sic-public-replay/sealed-level-guard.mjs --test --test-concurrency=1 --test-name-pattern='undo|Undo|reset|RESET|recover|Recovery|fatal|pause|stale|authorization|native service binds|bad outcome identity' tests/v6-agent.test.ts tests/v6-native-runtime.test.ts
```

## Prochaine étape exécutable

Le coordinateur doit figer le manifeste et établir la provenance de chargement
du SHA `4c74f2e2…`, puis rejouer `F2-02-T0-B` à 96 opérations / 85 000 ms.
Comparer l’opération 21 et le premier choix après restauration. Rejouer les
témoins concernés, puis tester l’union phase03 sur un SHA unique si d’autres
changements du moteur sont réunis. Le contrôle de continuité protégé doit
précéder toute promotion. Aucun gain d’arène ne peut être anticipé par ce lot.

Les compteurs de ce lot restent : **0 arène autonome exécutée, 0 victoire,
0 paire stricte créditée, 0 chaîne complète et 0 preuve indépendante**.
