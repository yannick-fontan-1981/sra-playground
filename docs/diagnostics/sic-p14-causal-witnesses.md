# P14 — témoins natifs EVAS et G50T

Ce contrôle ne sélectionne que **EVAS** et **G50T**, à partir du niveau 1, dans
le mode SIC par défaut, avec un worker. Les deux jeux se déroulent en série
lorsqu'ils sont demandés dans le même lot. Les résultats de leur moteur natif
restent séparés des résultats du banc synthétique P14.

## Source et plafonds

Base inspectée : `a4c62cc70ea41f1046983212e0ae4e61c54a7927`.
Le catalogue fixe six niveaux pour EVAS et sept pour G50T. Le wrapper
`scripts/sic-p14-causal-witnesses.mjs` vérifie ces nombres et la formule du
module `scripts/sic-replay-budgets.mjs` avant de lancer le runner chronologique.

Le wrapper contient uniquement le sous-ensemble EVAS/G50T de
`docs/architecture/sic-replay-reference-levels-20261126.json`, avec les
références d'origine des actions et des durées. Il écrit ce sous-ensemble dans
`authorized-references.json` pour le runner. Les données d'un autre jeu ne
servent pas à déterminer ces plafonds.

| Témoin | Niveau | Actions au plus | Temps du niveau, ms |
| --- | ---: | ---: | ---: |
| EVAS | 1–6, chacun | 80 | 90 000 |
| G50T | 1 | 33 | 28 000 |
| G50T | 2 | 38 | 36 000 |
| G50T | 3 | 77 | 83 000 |
| G50T | 4 | 38 | 41 000 |
| G50T | 5 | 60 | 73 000 |
| G50T | 6 | 59 | 47 000 |
| G50T | 7 | 52 | 46 000 |

EVAS ne possède pas de victoire historique dans la table employée par ce
runner : le plafond de repli d'origine s'applique. Pour G50T, les références
sont respectivement 27, 31, 64, 31, 50, 49 et 43 actions. Le module ajoute la
marge documentée à ces références. Il ne s'agit pas d'un nouveau budget
adapté au candidat.

Le watchdog du runner impose une borne murale indépendante, même si une
recherche synchrone bloque le processus de jeu. Une clôture après score a sa
propre borne, limitée à cinq secondes. Le rapport conserve séparément le
temps du score (`scoredMs`), le temps actif, le temps mural et la clôture.
Une victoire native reste visible si elle dépasse un plafond ; elle ne
compte alors pas comme victoire vérifiée dans les plafonds d'origine.

## Reproduction sur chaque SHA figé

Les assets Python doivent être préparés dans chaque checkout de rejeu :

```sh
npm ci
node scripts/prepare-python.mjs
```

Le même wrapper peut piloter un checkout de base et un checkout candidat.
`--expect-sha` attend le SHA complet. Un rejeu réel exige que les fichiers
suivis du checkout ne soient pas modifiés ; `--plan` permet d'inspecter la
configuration sans lancer de jeu ni écrire de résultat.

```sh
node scripts/sic-p14-causal-witnesses.mjs --repo /path/to/base --game EVAS --label base --expect-sha a4c62cc70ea41f1046983212e0ae4e61c54a7927 --out /path/to/results/base-evas
node scripts/sic-p14-causal-witnesses.mjs --repo /path/to/candidate --game EVAS --label candidate --expect-sha FULL_CANDIDATE_SHA --out /path/to/results/candidate-evas
```

Remplacer `EVAS` par `G50T` pour la seconde paire. Sans `--game`, les deux
témoins sont exécutés en série. Les jobs GitHub Actions peuvent répartir
les paires sur des runners indépendants en conservant un worker par jeu.

L'environnement `SIC_*` hérité est retiré. Les deux bras reçoivent la même
instrumentation : `SIC_SOURCE_COMPOSER_EVIDENCE=1` et, par défaut,
`SIC_STUDY_TEMPORAL_ABLATION=1`. Aucun bras expérimental du source composer
n'est activé. Le manifeste consigne le SHA testé, le hash du wrapper, la
version Node, les commandes, les références, les budgets et les empreintes
des fichiers de résultat et de log.

`--temporal-ablation off` désactive le contre-factuel. `drop` exécute le
retrait de la preuve de phase à la première offre temporelle observée ; ce
rejeu doit avoir un répertoire distinct. La contre-épreuve porte sur les
familles `sic_lit_route` et `sic_learn_route_from_exposure`. Elle ne teste pas
les pulses d'enregistrement de G50T. Une absence d'offre temporelle produit
une liste vide et ne constitue pas une preuve positive.

## Ce que les témoins contrôlent

EVAS peut solliciter `collectLightTiming` et `composeObservedLightAccess`
dans `src/sic/lit-route-timing.ts`. L'accès dépend des références du contrôle
d'attente, de la phase et de l'observation courante. Le trajet vérifie les
empreintes intermédiaires, pas seulement la destination finale.

G50T peut solliciter `beginRecording`, `chooseRecording` et
`observeRecording` dans `src/sic/recorded-replay-access.ts`. Ces fonctions
vérifient des contributions enregistrées au bon instant, leur support et
les retours publics ; un pulse observé ne devient pas une liaison permanente.
Le rapport indique les résultats réellement obtenus : cette description
du code ne garantit pas qu'une famille sera sélectionnée à chaque niveau.

`nativeScoreboard` provient des retours de score du moteur. La liste des
gestes et les empreintes de préfixe restent dans les résultats natifs. Les
séries de commandes du runner sont des diagnostics ; elles ne suffisent pas
à établir à elles seules la continuité des tickets et de leurs clôtures.

## Contrôle ciblé de continuité

```sh
node --test tests/sic-lit-route-timing.test.ts tests/sic-recorded-pulse.test.ts tests/sic-phase-cycle-child.test.ts tests/sic-observed-timed-access.test.ts tests/sic-p05-typed-child.test.ts tests/sic-replay-budgets.test.ts tests/sic-replay-watchdog.test.ts
```

Ces fichiers couvrent des scénarios synthétiques et une fixture publique
explicitement G50T L1. Ils contrôlent notamment les références périmées,
les retours natifs réels du sous-but P05, les pulses datés, les pas exposés,
la phase retirée et l'arrêt au plafond. La base inspectée a passé **27/27**
tests sous Node `v24.22.3`, en 1,727 seconde.

Le contrôle global `npm run test:sic-continuity` est exclu de ce lot : son
script importe statiquement un moteur réservé, même si un filtre ne devait
ensuite retenir que les deux témoins. Ce contrôle ciblé ne se présente pas
comme la validation complète du contrat global.

Les scripts et cette documentation ne rapportent encore aucune nouvelle
victoire native. Les résultats des jobs sur SHA figé doivent être ajoutés
au bilan de campagne, avec leurs limites et leurs références d'artefacts.
