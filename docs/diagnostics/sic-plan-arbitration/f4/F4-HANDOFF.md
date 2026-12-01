# F4 — remise interrompue à F1

## Statut à reprendre

Travail arrêté à la demande de Yannick. Cette remise est un **banc en cours de qualification**, pas une nouvelle preuve de transfert complet. Aucun rejeu autonome SIC n'a été lancé. Aucun niveau officiel SS10–SS25 n'a été lu ou exécuté : seul le registre statique et le noyau autonome `experiments/sinking-star-ss10/src/core.ts` ont été utilisés sur des cartes inédites.

- Référence : `657157bb5349f34ae63247e64c3a6e03c6d838be`.
- Branche : `experiment/sic-f4-full-course-20261130`.
- Base inchangée : **22 paires strictes sur 831 ; 0 parcours complet attesté sur 128**.
- Budget proposé : **96 opérations et 85 secondes actives**, sélections, refus, undo et reset compris. Le cycle 51 confirme ces valeurs. Aucune nouvelle fiche F1 n'a été retrouvée.
- Le fichier `f4-wip-manifest.json` est un inventaire de remise avec empreintes, **pas le manifeste gelé d'une campagne**.
- Aucun changement du moteur de production, aucune intégration à main et aucune publication Site.

## Candidat et limite de correspondance

Le registre statique désigne **SS10 L7**, avec exactement un voleur et un guerrier, cinq obligations et quatre paires. Les paires 2 et 3 sont historiquement attestées par `e130b48d/combined-shared-door-distinct` (états 0/25/28) et `e130b48d/combined-shared-door-same` (13/29/36). Ce sont des crédits cumulatifs, pas une réattestation du candidat actif.

Les deux premières obligations archivées déplacent une pierre sans déplacer les héros ; la suite active puis libère des pressions et déplace les deux acteurs. Les cartes F4 reprennent des dépendances de ressource et d'accès, mais **ne sont pas une reconstruction isomorphe**. La comparaison complète des cinq signatures reste à exécuter. L'inventaire conserve `exhaustiveLevelRequirements: open` et `matchedSicLevelCertificate: absent`.

## Matériel implémenté

| Fichier | Contenu |
| --- | --- |
| `scripts/sic-f4/generator.mjs` | Six scénarios de chaîne et deux contrôles de compatibilité, cartes et plans auteur séparés des entrées SIC. |
| `scripts/sic-f4/physical.mjs` | Rejeu natif auteur, suivi de la pierre, obligations, récupérations et recherche physique exhaustive des petits contrôles. |
| `scripts/sic-f4/evidence.mjs` | Rejeu indépendant Session/noyau, chaînes de reçus, identité matérielle, rétraction après undo/reset, contrôle des tickets et comparaison avec le registre statique. |
| `scripts/sic-f4/runner.mjs` | Hôte du monde, compteur externe, budget actif cumulatif et watchdog. |
| `scripts/sic-f4/worker.mjs` | SIC natif isolé des cartes et métadonnées auteur ; observations publiques, commandes et objectif terminal. |
| `scripts/sic-f4/cli.mjs` | Commandes de manifeste, preuve physique, rejeu par bras, campagne et synthèse. Ce parcours CLI complet n'a pas encore été qualifié. |
| `tests/sic-f4-evidence.test.mjs` | Sept contrôles ciblés des preuves et refus de faux transferts. |

Le graphe proposé est : préparation de l'accès → passage du partenaire → transmission de la pierre → conservation sur l'appui final → arrivée des deux acteurs. Une branche transforme la pierre unique en pont et prive ensuite la porte finale de lest. Les reprises auteur explorent undo, reset, réouverture de l'accès et remplacement de la pierre.

## Contrôles réellement effectués

**Sept tests ciblés passent** : victoire native reproduite, identité pierre→support, restauration par undo, rétraction par reset, pile native pour sélection/refus, rejet de traces mélangées entre mondes, rejet de l'union de paires locales et rejet d'une victoire auteur maquillée en victoire autonome.

Le chargement du worker atteint `ready` et vérifie les permissions : expériences, manifeste et générateur illisibles ; écriture, sous-processus et workers interdits. Ce probe n'a lancé **aucune décision SIC et aucune action**. Le blocage des API réseau ordinaires ne constitue pas un confinement réseau système.

L'exploration auteur a trouvé des trajectoires gagnantes de 21, 27, 29, 38, 27 et 30 opérations, ainsi qu'un contrôle compatible en 9 opérations. Elle a rapporté une exhaustion de 472 états pour le contrôle incompatible et de 764 états pour une branche ayant consommé la pierre unique. **Ces résultats exploratoires n'ont pas été gelés en reçus de campagne et ne qualifient pas la révision en cours.** Le certificat à 764 états concerne les actions avant ; undo/reset peuvent restaurer un état antérieur.

## Blocage confirmé avant l'arrêt

La revue indépendante a trouvé une **victoire native en 16 opérations qui contourne l'accès** dans `f4-resource-first-public-refusal`. La pierre peut passer par le couloir gauche, atteindre l'appui final, puis permettre l'arrivée des deux acteurs. L'accès préparé et son franchissement ne sont donc pas nécessaires dans cette géométrie.

Le contre-exemple est fourni dans `f4-bypass-counterexample.json`. Il invalide une qualification de cette carte comme chaîne d'obligations nécessaires. Un refus du certificat par le vérificateur ne suffit pas à réparer la carte.

Autres limites ouvertes à l'arrêt :

- Plusieurs variantes ont les mêmes pixels initiaux et diffèrent seulement par le scénario auteur. Ne pas les compter comme autant d'arènes autonomes distinctes.
- Les vérifications d'ordre des dépendances et de provenance de la ressource étaient en cours de renforcement. Leur dernière révision n'a pas été requalifiée.
- La reprise après réfutation doit être attestée séparément dans les retours réels. Une victoire physique seule ne prouve pas une révision autonome du plan.
- Le contraste de paires locales est un **contrôle natif séparé**. Il ne représente pas l'ensemble des obligations de SS10 L7.
- Un `completeWitness === null` ne prouve pas l'impossibilité : son exploration est plafonnée. Seule une exhaustion physique ou un invariant établi peut soutenir cette conclusion.

## Résultats autonomes demandés

| Mesure | Statut |
| --- | --- |
| SIC à budget égal | **non exécuté** |
| Première divergence entre moteurs | **non exécuté** |
| Obligations dans une trajectoire autonome gagnante | **non exécuté** |
| Gain de transfert complet | **non établi** |

Le runner prépare une comparaison entre l'ancien moteur publié `df8a2916b4ddf2667bd13c10600a7a3cb2831d4b` et la référence demandée `657157bb5349f34ae63247e64c3a6e03c6d838be`. Il ne contient pas de correctif moteur F4. Le seul remplacement de source prévu pour l'ancien bras est `src/sic/observed-actor-composition.ts`, identifié par comparaison Git.

## Reprise proposée à F1

1. Reproduire le contournement, puis corriger la géométrie ou rejeter la carte ; vérifier la nécessité de chaque dépendance.
2. Séparer les véritables variantes physiques des variantes de trace auteur, puis qualifier l'ordre et la provenance dans le vérificateur.
3. Confirmer le contrat de budget F1 et figer un manifeste distinct du présent inventaire WIP.
4. Produire les reçus physiques, puis seulement lancer les deux bras autonomes et analyser les premières divergences.

Commandes prévues, **à utiliser après ces corrections et la qualification du CLI** :

```bash
npm ci --ignore-scripts
node --test tests/sic-f4-evidence.test.mjs
node scripts/sic-f4/cli.mjs seal docs/diagnostics/sic-plan-arbitration/f4/f4-manifest.json
node scripts/sic-f4/cli.mjs physical docs/diagnostics/sic-plan-arbitration/f4/f4-manifest.json docs/diagnostics/sic-plan-arbitration/f4/f4-physical.json
node scripts/sic-f4/cli.mjs campaign docs/diagnostics/sic-plan-arbitration/f4/f4-manifest.json docs/diagnostics/sic-plan-arbitration/f4/receipts
node scripts/sic-f4/cli.mjs summarize docs/diagnostics/sic-plan-arbitration/f4/f4-manifest.json docs/diagnostics/sic-plan-arbitration/f4/receipts docs/diagnostics/sic-plan-arbitration/f4/f4-physical.json docs/diagnostics/sic-plan-arbitration/f4/f4-summary.json
```

Ne pas fusionner les chiffres exploratoires, les tests du vérificateur, les victoires auteur et les futurs résultats autonomes dans un même score. Les niveaux officiels restent sous scellés.
