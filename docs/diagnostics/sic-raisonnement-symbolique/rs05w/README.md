# RS-05W · Brancher une interprétation et expliquer le refus

Le [contrôleur commun](../rs05o/controller.mjs) accepte une fonction d’interprétation au moment de son installation. [O](../rs05o/native.mjs) peut toujours s’en passer. [V](../rs05v/native.mjs) lui fournit la [lecture des relations](../rs05v/extension.mjs), le contrôle du retour et le choix des gestes à isoler. Le contrôleur assure le découpage des séries et la transmission des preuves. Il n’a pas de condition sur le jeu, le niveau ou le code de cohérence.

Le pilote V ne modifie plus le texte du lecteur, du contrôleur ou de la fonction de reconnaissance des diagonales au chargement. Le [raccord du banc à SIC](../rs05o/install.mjs) et la [sonde de diagnostic](../rs05v/replay.mjs) instrumentent toujours le module TypeScript. La version du site reste inchangée.

## Ce qui a été comparé

Les [références](baseline.json) sont capturées sur la version b10ee5c11 avant le changement. Pour chaque essai, le [comparateur](compare.mjs) contrôle le rapport et l’empreinte SHA-256 du journal complet du contrôleur, y compris les hypothèses, les sources d’observation, les projections et les retours. Les préfixes enregistrés depuis L1 alimentent la mémoire. Les décisions suivantes sont recalculées. Chaque condition possède son processus et son contrôleur.

| Condition | SS13 L4 | SS15 L3 |
|---|---|---|
| Interprétation complète | Crédit en 31 | Crédit en 49 |
| Interprétation retirée | Aucune proposition | Aucune proposition |
| Image manquante à l’essai | Arrêt au geste 2 | Arrêt au geste 2 |
| Inversion et permutations | Crédit en 31 | Crédit en 49 |
| Propagation rectiligne | Crédit en 31 | Retour contradictoire au geste 1 |
| Transfert à la charge retiré | Sans objet | Aucune proposition |

Les onze journaux sont identiques à ceux de V. La [sonde physique](../rs05v/probe.json) conserve aussi le même contenu. Les 30 crédits restent ceux du [tableau de V](../rs05v/niveaux.csv). Aucun crédit supplémentaire n’est enregistré pour le raccordement.

## Là où la recherche ne commence pas

Le [relevé des deux trames](next.json) est produit en rejouant les commandes créditées, avec vérification des empreintes. Le [lecteur](../rs05o/observe.mjs) signale sa première prémisse manquante.

- SS13 L5 après 275 gestes, trame `37fcaa5083ddd7c9`. Les deux acteurs et la charge sont situés. Aucune porte du type exigé n’est reconnue. Le lecteur renonce avant d’examiner si les passages dépendent réellement d’une porte.
- SS15 L4 après 130 gestes, trame `799ddc15c3bddb5d`. Trois cases ont la forme d’une destination pour deux acteurs. Deux ont le même contour, la troisième un autre. Deux contrôles par porte correspondent à l’accent recherché. La préférence pour une paire et la logique de combinaison des contrôles restent à éprouver.

Ces observations localisent des conditions trop strictes. Elles ne déterminent ni la fonction de chaque motif, ni la solution du niveau.

```powershell
$d = 'docs/diagnostics/sic-raisonnement-symbolique/rs05w'
node "$d/compare.mjs"
node "$d/inspect.mjs"
```

Pour reconstituer les références, utiliser le comparateur de W avec `--capture` suivi du chemin du dossier rs05v de b10ee5c11. Sa sortie va sur la console. La vérification par défaut ne réécrit aucune référence.
