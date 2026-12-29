# PicoKosmos · PICO

Les vingt dessins originaux d’Aymeric du Peloux sont conservés dans leur ordre et avec leur notice dans levels.ts. Voir la [spécification commune](../../../docs/creation-jeux-arc-agi-3.md).

Les actions 1 à 4 déplacent le pion bleu vers le haut, le bas, la gauche ou la droite. Une caisse peut être poussée seule vers une case libre. Mur, bord ou deuxième caisse laissent le plateau et l’historique intacts. Le sol des cibles reste visible sous le pion. Une caisse placée devient verte. Aucun budget de jeu ni échec automatique. Une impasse peut être annulée ou réinitialisée.

Annuler restaure le dernier déplacement du niveau. Recommencer le niveau conserve le crédit des niveaux précédents. Recommencer la série repart de 1. La dernière poussée crédite le niveau et affiche le plateau terminé avant le passage automatique au suivant. En entraînement par sélection directe ou en fin de série, le plateau terminé reste affiché avec WIN.

## Recherche et transfert

En mode manuel, Solve calcule depuis la position visible et Stop interrompt la recherche ou la lecture. Le worker lit les pixels et la géométrie. Chaque commande passe par le lecteur habituel. Une observation inattendue interrompt le plan. Aucun parcours du fichier YASC n’est chargé. Ce bouton ne mesure pas une réussite autonome de SIC.

La recherche TypeScript est une adaptation indépendante de techniques présentées par [Andrew Healey](https://healeycodes.com/introducing-the-worlds-strongest-sokoban-solver) pour [soksolv](https://github.com/healeycodes/soksolv/tree/8664be2fd3c16f2334b25fd86a42aaf3fe57b850). Les priorités alternent dans un worker. Elle ne reproduit pas le portefeuille parallèle complet, les tables spécialisées ou les performances du programme Go.

### Déclarer un autre modèle

Dans [portfolio.ts](../../gsa/portfolio.ts), un modèle expose une clé, un prédicat terminal, les transitions réalisables et plusieurs estimations. Deux états ne peuvent partager une clé que si les mêmes suites de décisions restent possibles et produisent les mêmes résultats. Inclure notamment les ressources consommables. Une estimation élevée retarde une piste. Seule une impossibilité démontrée justifie une valeur nulle. Une limite atteinte laisse la question ouverte. Le premier plan trouvé ne garantit pas le coût minimal.

Pour explorer depuis le but, fournir des états terminaux et des prédécesseurs associés à la décision **directe**. Les deux recherches se rejoignent sur une clé commune. Sans inverse fiable, omettre cette partie.

- [Poussées](../../gsa/push-portfolio.ts). La position exacte du pion peut être remplacée par sa composante accessible entre deux poussées libres de budget. Les marches sont recalculées après la jonction. Le calcul d’affectation de SIC réserve une destination distincte par charge. Les groupes immobiles hors cible sont éliminés dans le sens direct.
- [Transport statique GSA](../../gsa/static-transport.mjs). Passer `{ portfolio: true }` en huitième argument. Le trajet reconstruit doit respecter le budget de marche. Un plan trop long ne prouve pas l’absence de plan plus court.
- [Transferts entre supports](../../gsa/transport.mjs). Passer `{ portfolio: true }` dans les options. Ici les actions alignent des supports, les liens déclenchent des échanges et le budget restant fait partie de la clé. Aucune poussée ou marche n’est supposée. Les appels existants conservent leur comportement par défaut.

Vérification ciblée avec Node 22.18 ou supérieur via `node --test tests/pico-portfolio.mjs`.

## Utilisation par SRA Agent

Depuis le niveau 1, choisir **SRA Agent**, puis **Run to next level**. La famille de planification [transport-portfolio](../../sic/transport-portfolio.ts) travaille dans le worker de raisonnement avec les images publiques et les quatre commandes de déplacement. Le bouton manuel Solve est indépendant.

Le [lecteur visuel](../../gsa/observed-transport.ts) recherche une grille régulière, un pion distinct, des emplacements et des charges. Il reconnaît le bord encore visible sous une charge placée. Les numéros de couleurs, les coordonnées absolues, le code du jeu, le numéro du niveau et les grilles du catalogue ne lui sont pas fournis comme critères de sélection. Les motifs de bord et de remplissage sont une hypothèse visuelle spécialisée. Une grille incompatible ou ambiguë laisse la main aux autres familles. Les actions directionnelles utilisent la convention publique haut, bas, gauche, droite.

Le plan entier est simulé dans le modèle TypeScript avant la première offre. Les séries sont limitées à 16 commandes, avec contrôle de la position du pion et des charges avant et après chaque action. Un retour contradictoire ferme la série et invalide le modèle pour cette disposition. Seul le crédit du jeu confirme la réussite.

Une impasse démontrée par épuisement des possibilités dans ce modèle demande au moteur de réinitialiser le niveau. Si la même position de reprise reste impossible, la famille refuse de boucler. L’expiration du délai Go et la limite de recherche TypeScript ne démontrent aucune impasse.

### Portefeuille Go local

Le serveur de développement accepte un exécutable [soksolv](https://github.com/healeycodes/soksolv/tree/8664be2fd3c16f2334b25fd86a42aaf3fe57b850) construit séparément avec Go 1.27.3. Dans ce dépôt amont, compiler avec `go build -o /chemin/absolu/soksolv .`. Dans le fichier local ignoré `.env.local` du Playground, définir `SRA_SOKSOLV=/chemin/absolu/soksolv` et relancer Vite. Sous Windows, employer le chemin complet du fichier .exe avec des barres obliques.

Le [service local](../../../scripts/transport-server.mjs) reçoit uniquement la grille reconstruite. Il lance le programme sans sélection forcée, ce qui correspond à `-strategy all` dans la révision indiquée. Les stratégies actives, les conditions d’entrée et le partage du travail sont ceux du programme Go. Le moteur peut terminer dès la première solution. Cela ne signifie pas que chaque stratégie a produit une solution. Limites locales de 6 secondes, 1 024 Mio et 4 threads. Les fichiers temporaires sont supprimés à la fin de chaque appel.

Le programme Go ne fait pas partie du paquet web. En l’absence de service local, si la réponse est invalide ou si le plan excède le budget, la recherche TypeScript prend le relais. Elle implémente un sous-ensemble des techniques du programme Go.

Tests ciblés avec `node --test tests/pico-agent.mjs tests/pico-portfolio.mjs`.
