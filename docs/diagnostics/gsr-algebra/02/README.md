# Algèbre commune · Lot 02 · Mémoire relationnelle

[Lot 01](../01/README.md) · [Lecture chronologique et index](../../../../src/sic/algebra/episodes.ts) · [Adaptateur des transitions](../../../../src/sic/algebra/transition.ts) · [Tests](../../../../tests/gsr-algebra-episodes.test.ts)

**Verdict du 15 décembre 2026.** Les deux lectures ont donné les mêmes épisodes dans le même ordre, avec les mêmes sources, pour les 2 280 requêtes du [banc PRSM](verify.mjs). Le moteur de jeu reste inchangé. Cette vue s’utilise hors du chemin de décision.

| Mesure | Chronologique | Indexée |
| --- | ---: | ---: |
| Épisodes examinés par les filtres | 6 270 | 3 048 |
| Écarts de réponse | Référence | 0 |

La baisse de 51,4 % concerne les candidats examinés. Le comptage exclut la construction des listes, les recherches par clé et la recherche dichotomique de la dernière révision visible. Aucune conclusion sur la latence ou la mémoire occupée.

## Comment interroger le passé

Le lecteur fournit une série de mesures pour une question. La [projection](../../../../src/sic/algebra/transition.ts) conserve l’identité de la paire d’observations et la commande exécutée. Elle sépare l’adresse exacte du clic de la classe de commande. Les transitions entre niveaux et les fins de partie sont des frontières. Un saut de révision dans une transition ne permet pas de lui attribuer un effet.

```ts
const recall = episodes(trials)
const { trials: evidence } = recall({ scope, asOf: 18, command: 'ACTION6', role: 'cell', before: { x: 2 } })
const conflicts = contrasts(evidence, scope, 18, 28)
```

La portée identifie la session et l’époque. La révision retenue est celle du retour. Le mode `episodes(trials, 'scan')` désactive l’index. Les listes indexent la commande, le rôle, les propriétés mesurées et l’effet. Pour chaque requête, la liste la plus courte est choisie sur son préfixe visible. Les liaisons de variables répétées utilisent Logos. Un résultat faux, zéro, la chaîne « 0 » et un résultat absent restent distincts.

Le lot 01 déduplique déjà les sources. Les deux lots partagent désormais ce contrôle. Le banc construit deux vues séparées pour l’accès et l’acquisition afin de conserver une seule mesure par transition et par question. Une projection ne crée aucun témoin indépendant. Les anciennes sauvegardes gardent leur format. Un test restaure les tables dynamiques de Logos contenant les observations du banc puis reconstruit la vue, sans sérialiser l’index.

## Ce que les traces établissent

Sur les huit traces [RS-10L](../../sic-raisonnement-symbolique/rs10l/README.md), 228 tickets fournissent 180 transitions internes et 48 frontières. À chaque geste, le banc interroge les deux vues avec cinq filtres. Au 17e geste ordinaire, l’accès est confirmé tandis que l’acquisition échoue. Les deux mesures deviennent disponibles à la révision 18. À la révision 17, aucune n’est accessible.

Le banc du lot 00 retrouve aussi les mêmes paires contradictoires sur chaque préfixe. Des cas distincts couvrent doublons, sources incompatibles, mesures manquantes, lacunes temporelles, égalité de révision et changements de session ou de niveau.

## Reproduire sans partie avec Node 24

```sh
node docs/diagnostics/gsr-algebra/02/verify.mjs
node --test tests/gsr-algebra-episodes.test.ts tests/gsr-algebra-relations.test.ts tests/sic-inner-voice-delayed-effect.test.ts
node docs/diagnostics/gsr-algebra/00/verify.mjs
npm run typecheck
```

Le lot 03 pourra demander les contre-exemples sur un préfixe connu puis proposer une condition. L’index ne choisit pas les propriétés à mesurer et n’apprend encore aucune règle.
