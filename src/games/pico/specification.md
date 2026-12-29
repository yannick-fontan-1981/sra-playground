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
