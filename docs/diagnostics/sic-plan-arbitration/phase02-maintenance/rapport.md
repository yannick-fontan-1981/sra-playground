# Phase 02 — conditions d’arrivée et maintien du passage

## Portée

Candidat local issu du laboratoire `c7f003fbd8c63a9b34459590a922ae4c8661368b`, dont le moteur initial est celui de `657157bb5349f34ae63247e64c3a6e03c6d838be`. Aucun niveau officiel SS10–SS25 et aucune réserve F5 ne sont lus. Les cartes F4 publiques et les cartes F2 déjà remises servent exclusivement aux essais de développement. Aucun épisode SIC natif chronométré n’est lancé ici. Le parent doit encore mesurer le candidat figé à 96 opérations et 85 secondes actives.

## Défaut reproduit

Sur F4 `f4-resource-first-public-refusal`, le composant reproduit les commandes du reçu : arrivée sur l’appui terminal14, départ15, trois mouvements confirmés malgré la fermeture distante, refus18. `arrangeActors` gardait l’ouverture initiale constante pendant sa recherche ; le chemin direct vers une destination reproduisait ensuite la même erreur. Le test ciblé échoue avec les octets du composant publiés et passe avec ce candidat.

## Contrat appris et réemploi

Le module `observed-gate-contract.ts` lie un appui visible à une porte portant le même marquage après un contraste isolé : une seule pression change, les deux états de porte sont visibles et distincts, aucun autre appui ne porte ce même marquage. Le registre retient les deux références publiques. La relation fonctionne dans les deux polarités. Une nouvelle observation contradictoire la réfute sans effacer les capacités des acteurs ni les autres relations.

La recherche des arrivées recalcule la pression pour chaque placement simulé, y compris le poids statique d’une charge. Une porte non mesurée ne conserve son état initial que tant que ses entrées observées restent identiques. Chaque préfixe d’arrivée porte les états de porte attendus avant et après son mouvement. Une contradiction distante ferme le préfixe même si le déplacement local réussit ; un retour occulté ferme le préfixe sans confirmer la porte. La libération d’un passage vide après la sortie du consommateur reste possible.

Les offres ordinaires évitent une fermeture prédite sur un occupant. Pour une relation simple encore non mesurée, avec un seul appui et un seul passage visible, l’essai de libération est différé lorsque le passage est occupé. Ce cas est explicitement qualifié de non mesuré. Les transitions composées déjà décrites par un contrat de relais, transport ou mouvement conjoint gardent leur propre vérification ; ce patch n’impose aucun ordre universel ni conservation globale des pressions.

## Résultats de développement

| Cas | Première décision affectée | Résultat du composant | Limite |
| --- | --- | --- | --- |
| F4 ressource avant accès |15 sélectionne le Guerrier ; le gardien terminal reste sur l’appui | Pas de victoire à32 | La transmission de charge et la suite du parcours restent à prouver |
| F4 contrôle compatible |10 sélectionne le passant au lieu de quitter l’appui | `WIN`18 ; reproduit avec une permutation de palette | Test du composant, aucun crédit de victoire autonome |
| F2-02-T0-B |10 diffère l’essai de libération non mesuré | `NOT_FINISHED`13, puis aucune offre du composant ; `GAME_OVER`10 évité | Il manque encore une offre qui fasse sortir le consommateur après sa sélection |
| F2-02-T0-A |10 diffère également l’essai inconnu | `NOT_FINISHED`13, puis aucune offre | Aucune nouvelle preuve de relève ; la coexistence avec la continuité des contacts doit être mesurée |
| F2-03-T0-B |Aucune divergence de commande sur les20 premières opérations comparées au reçu | `NOT_FINISHED`20 | Le circuit composé et sa libération motrice ne sont pas résolus par ce patch |

Le `WIN`18 utilise une seule carte et une composition ; la permutation de palette est un contrôle de présentation, pas une nouvelle composition. Compteurs crédités par cette remise : **0 victoire SIC native, 0 paire stricte, 0 chaîne complète attestée, 0 preuve indépendante de transfert**.

## Vérifications et reprise

`node --test tests/sic-arrival-maintenance.test.ts tests/sic-observed-gate-contract.test.ts` : **11/11**. Le test de défaut ciblé échoue sur la référence publiée. Vérification TypeScript ciblée des deux fichiers moteur : réussie. `git diff --check` : réussi.

La suite historique `tests/sic-observed-actor-composition.test.ts` et `npm run test:sic-continuity` ne sont pas lancées : les sources de niveaux antérieurs nécessaires ne sont pas matérialisées, notamment `experiments/sinking-star-ss08/src/levels.ts`. Aucun objet manquant n’a été téléchargé. Ces portes de validation restent à traiter avant promotion.

Les rapports de développement sont dans `local-evidence/maintenance/` : `reference-failure.log`, `candidate-tests.log`, `candidate-typecheck.log`, `f4-compatible-after.json`, `f4-resource-after.json`, `f2-02-a-after.json`, `f2-02-b-after.json`, `f2-03-b-after.json`. Leurs empreintes et commandes exactes figurent dans `checkpoint.json` voisin.

Prochaine action : intégrer ce patch et le patch de continuité des contacts sur une seule référence locale ; vérifier les octets chargés ; rejouer F4 compatible, F4 ressource et les contrastes F2 au budget96/85, sans réutiliser les reçus de la base. Le recouvrement de code concerne `observed-actor-composition.ts` (imports, types, recherche des arrivées, sélection des offres, `before`, `after`, `record`) ; aucune modification de `selectedObjectTrial` n’est effectuée ici. Une perte d’un contrôle obligatoire interdit la promotion.
