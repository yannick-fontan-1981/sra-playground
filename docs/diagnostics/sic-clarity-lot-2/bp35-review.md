# BP35 — série 2 du lot d'explicabilité

## État et reprise

Base : `966661d1a2537918c5bb9be20f980efafdabd2ef`. Branche : `codex/sic-clarity-lot-2`.

Le périmètre de cette revue est **cinq actions F sur 397**, dans neuf niveaux : **A1, A5, A65, A288, A397**. La lecture est une reprise des échantillons et notes existants, pas une revue complète des neuf niveaux. Aucun score nouveau ni admission en blanc n'est créé.

Correction préparée : producteur propre aux familles gravité dans `choice-gravity-clarity.ts`, raccordé dans `protect-gravity-route.ts` et `excavate-descent.ts`. Les fichiers partagés `choice-route-rationales.ts`, `choice-progress-rationales.ts`, le rendu, la grammaire et les registres d'admission ne sont pas modifiés.

Prochaine action exacte : figer le SHA, exécuter `tests/sic-gravity-clarity.test.ts`, rejouer BP35 depuis L1 avec un worker et les plafonds d'origine, vérifier les neuf niveaux et le parcours de 397 actions, puis relire les 397 actions dans l'ordre. Vérifier d'abord les cinq ancres ci-dessous. Le fichier de reprise du lot doit consigner le SHA réellement exécuté et son reçu.

## Preuves déjà lues

- Source F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`.
- [Reçu BP35](../sic-choice-rationale-109/candidate-f-native-receipts/BP35.json).
- [Revue F, section BP35](../sic-choice-rationale-109/candidate-f-sampled-quality-review.md).
- Empreinte des cinq échantillons : `2e91dccf40c86038a17f2317ff8a08ecdbb31c5195d0f6499027197e196d27b4`.
- Pourquoi présent sur 5/5 exemples ; Check composé absent sur 5/5 ; Observed perd des effets utiles dans quatre cas. La note historique demeure liée à ce seul périmètre.

## Défaut de fidélité à A65

**Why hérité :**

> The tile at row 7, column 6 blocks the rise along the projected route. Opening it gives the piece room to move upward.

**Why composé F :**

> The selected tile blocks the upward fall so the modeled route preserves the safe landing after the removal and the modeled route reaches the next stop over 5 commands and the modeled route reduces the distance of the exit over 6 rows.

Les faits F ont `exit=null` et `routeBasis.kind=higher_outlet`. Le code commun ajoute une réduction de distance à la sortie pour tout `basis.rows>0`. C'est une affirmation non étayée dans ce cas.

Le producteur dédié distingue l'ouverture plus haute de la sortie connue. Le BFS conserve maintenant, dans sa métadonnée de choix, **l'indice du nœud qu'il avait déjà retenu**. Aucun nœud n'est recherché de nouveau, et aucune priorité ou commande n'est changée. La phrase peut donc nommer l'ouverture réellement visée, le nombre de commandes de ce trajet et le fait que la position de la sortie reste inconnue. Le Check nomme indépendamment la tuile ouverte et l'arrêt immédiat projeté.

Le texte exact du nouveau replay à A65 sera ajouté après exécution ; une phrase synthétique de test n'est pas attribuée à cette action native.

## Autres lacunes du même petit périmètre

| Action | Détail utile hérité | Correction de candidat préparée | Observed |
| --- | --- | --- | --- |
| L1 A1 | Corridor vers l'ouverture en position native (45,39), prochain mouvement en (27,39) | Comparaison des cellules libres et des commandes ; position attendue dans Check ; plus de «12 scores» dans le texte | Le déplacement générique reste à rapprocher de l'arrivée physique. |
| L1 A5 | Retirer l'obstacle en (45,33) pour traverser son ouverture | Tuile nommée ; ouverture à vérifier ; arrêt laissé à l'observation lorsque la caméra change | Conserver l'ancien retour sur la position et le terrain, plutôt que seulement «1343 pixels changed». |
| L9 A288 | Vider ligne 3 colonne 7 tout en créant des arrêts voisins ; arrêt ligne 7 colonne 4 | Centre, voisins projetés et support de l'arrêt exposés dans Why et Check | Les quatre supports réellement apparus doivent rester visibles ; le compteur de 194 pixels ne suffit pas. |
| L9 A397 | Déplacement latéral et mouvement vertical vers la sortie visible ; arrêt ligne 5 colonne 3 | Sortie et arrêt localisés, lien grammatical «aligns with» ; Check d'arrivée | La victoire seule ne remplace pas l'animation d'arrivée et l'alignement du terrain. |

Les coordonnées pixel des phrases composées sont en base 1. Les «board position» héritées de l'excavation sont en base 0 ; les preuves doivent montrer cette correspondance pour éviter de prendre le décalage de convention pour un parcours différent.

## Trois canaux, trois décisions de revue

- **Why** : candidats nouveaux à comparer au même clic après rejeu. Toute raison mentionnant une sortie doit avoir un fait de sortie visible ou mémorisée. Une ouverture plus haute ne suffit pas.
- **Check** : candidats nouveaux pour ouverture/solidification/inversion/voisins de propagation et arrêt projeté. Quand le parcours quitte le terrain connu, le contrôle demande où la pièce s'arrête, sans inventer une coordonnée terminale.
- **Observed** : aucun producteur de résultat commun n'est changé ici. Les textes hérités restent nécessaires pour les supports apparus, l'ouverture effective, le mouvement vertical et l'animation d'arrivée.

## Contrôles fournis

`tests/sic-gravity-clarity.test.ts` :

1. Le véritable sélecteur de protection choisit une ouverture plus haute sans sortie ; le certificat conserve son nœud et n'annonce aucune distance vers une sortie. Transformer le bloc retirable en mur supprime ce choix.
2. Le même terrain avec une sortie effectivement visible produit une raison différente.
3. Une propagation expose séparément le centre vidé, quatre voisins, le support immédiat et l'arrêt attendu.
4. Un corridor est expliqué par ses cellules libres et sa position, sans points abstraits.
5. Une suppression accompagnée d'un changement de vue ne reçoit pas un arrêt exact inventé.

Les tests et le replay doivent être exécutés sur le SHA publié. Cette note ne les déclare pas réussis avant réception du résultat.

## Intégration commune proposée

- Ajouter un test au producteur partagé interdisant «distance of exit» pour `higher_outlet` avec sortie inconnue.
- Pour les résultats de gravité, composer les mesures déjà disponibles : tuile ouverte, nombre et positions des supports apparus, position avant/après, alignement du terrain et animation de fin. Contre-épreuves : caméra impossible à aligner, support attendu absent, sortie connue seulement dans la mémoire.
- Garder la qualification Why/Check indépendante d'Observed. Les cinq échantillons ne permettent aucune admission générale.

Main et publication du site restent réservés au rapprochement des cinq lots.
