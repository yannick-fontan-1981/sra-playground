# P09 — composer des offres natives depuis la situation

Le lot part de `a4c62cc70ea41f1046983212e0ae4e61c54a7927`, sur la branche isolée
`feat/sic-p09-native-compositions-20261128`. [Protocole](PROTOCOL.md).

**Résultat livré :** [bilan des deux cycles](BILAN.md), [résultats par famille](results.json),
[prochain échec reproductible](next-failure.json). Le candidat exécuté est gelé au SHA
`6aca6b24da3799845cd74c407d73e5127938f898` : 60/60 contre 40/60 dans chaque cycle,
puis 60 rejeux identiques. Les outils d'audit et les documents ajoutés ensuite ne
modifient pas le sujet évalué.

## Reproduire

Node 24 et Git sont nécessaires. Pour retrouver exactement le SHA mesuré,
créer d'abord un worktree d'exécution depuis la branche de livraison :

```bash
git worktree add --detach ../sic-p09-measured 6aca6b24da3799845cd74c407d73e5127938f898
cd ../sic-p09-measured
```

Les commandes suivantes ne lancent aucun jeu
SS09–SS25. Le checkout figé reste au commit d'origine ; les deux bras reçoivent
les mêmes fournisseurs publics, situations et plafonds.

```bash
npm ci
git worktree add --detach ../sic-p09-base a4c62cc70ea41f1046983212e0ae4e61c54a7927
export SIC_P09_FROZEN_ROOT="$(cd ../sic-p09-base && pwd)"

node node_modules/typescript/bin/tsc --project tsconfig.p09.json --pretty false
node --test tests/sic-native-effect-composer-audit.test.ts \
  tests/sic-native-effect-composer-runtime.test.ts \
  tests/sic-p09-worlds.test.mjs tests/sic-p09-audit.test.mjs \
  tests/sic-p09-providers.test.mjs tests/sic-p09-ablation.test.mjs

node experiments/sic-p09-compositions/campaign.mjs --cycle 1 --out /tmp/p09-cycle1
node experiments/sic-p09-compositions/campaign.mjs --cycle 2 --out /tmp/p09-cycle2
node experiments/sic-p09-compositions/campaign.mjs --cycle 1 --no-ablation --out /tmp/p09-replay
node experiments/sic-p09-compositions/campaign.mjs --next-failure --seed 26113009 --per-family 1 --out /tmp/p09-next
```

`--case p09-c1-f2-v01` reproduit le premier écart d'ordre sans lancer le corpus.
`--family NOM` sélectionne une famille ; `--per-family 1` lance un pilote de six
situations. Les valeurs par défaut sont **10 situations par famille**, six
familles par cycle, graines `26112809` et `26112909`. Les mêmes plafonds s'appliquent
aux deux bras : **96 commandes, 12 000 états de recherche et 160 ticks du jeu**.
Le temps mural et le temps actif natif ont leurs propres champs.

### Requalifier les résultats archivés sans rejouer SIC

Depuis la branche de livraison, les 18 fragments d'origine sont conservés avec
leurs reçus, indépendamment de la durée de rétention des artefacts Actions :

```bash
mkdir -p /tmp/p09-fragments
tar -xzf docs/diagnostics/sic-p09-compositions/ci-fragments.tar.gz -C /tmp/p09-fragments
node experiments/sic-p09-compositions/aggregate.mjs /tmp/p09-fragments \
  --execution-sha 6aca6b24da3799845cd74c407d73e5127938f898 --out /tmp/p09-qualified
node --test tests/sic-p09-qualification.test.mjs tests/sic-p09-transfer-audit.test.mjs
node experiments/sic-p09-compositions/audit-transfer.mjs \
  --source 6aca6b24da3799845cd74c407d73e5127938f898 --out /tmp/p09-transfer.json
```

L'audit de transfert exécute uniquement l'oracle d'évaluation. Il vérifie les
60 politiques publiques C2 et les signatures structurelles, sans nouvel épisode
du candidat. Le rapport complet de qualification et l'agrégat CI initial sont
conservés dans `report.json.gz` et `ci-report.json.gz` ; `results.json` en présente
les mesures sans les graphes détaillés, qui restent dans le rapport complet.

Les reçus de continuité peuvent être relus indépendamment, sans nouvelle partie :

```bash
mkdir -p /tmp/p09-continuity
tar -xzf docs/diagnostics/sic-p09-compositions/continuity-receipts.tar.gz -C /tmp/p09-continuity
npm run test:sic-continuity -- /tmp/p09-continuity/*/*.jsonl
```

Les 35 jobs du run évalué passent. La continuité couvre 27 parcours jusqu'à leurs
points de sortie déclarés et 175 niveaux ; elle reste distincte des 120 situations
du banc de composition. Voir [continuity.json](continuity.json),
[github-run.json](github-run.json) et [MANIFEST.json](MANIFEST.json).

Chaque répertoire de sortie contient `report.json` et `receipts.jsonl.gz`, avec
empreintes du code, signatures des cas, certificats de politique observable,
plans, gardes, commandes, tickets, retours intermédiaires, premiers écarts et
ablations. Les solutions de l'oracle figurent uniquement dans les reçus
d'évaluation ; les fournisseurs n'importent pas l'oracle ni l'environnement.

## Fichiers et responsabilités

| Fichier | Rôle |
| --- | --- |
| `src/sic/native-effect-composer.ts` | Contrats, composition, garde par geste et réouverture ciblée |
| `src/logos-engine/v6-native-types.ts` | Port facultatif `NativeFamily.effectOffers` |
| `src/logos-engine/v6-native-runtime.ts` | Enregistrement, autorité et acquisition des propriétaires |
| `experiments/sic-p09-compositions/generator.mjs` | Deux cycles et signatures causales |
| `experiments/sic-p09-compositions/environment.mjs` | Transition physique privée du banc |
| `experiments/sic-p09-compositions/codec.mjs` | Panneau public 64 × 64, palette 0–15 |
| `experiments/sic-p09-compositions/providers.mjs` | Quatre fournisseurs natifs lisant uniquement ce panneau |
| `experiments/sic-p09-compositions/oracle.mjs` | Transition indépendante, politique publique et audit des gestes |
| `experiments/sic-p09-compositions/ablation.mjs` | Retrait d'une preuve consommée et restauration du même plan |
| `experiments/sic-p09-compositions/novelty.mjs` | Comparaison explicite aux 98 exemples et contrôle des imports |
| `experiments/sic-p09-compositions/campaign.mjs` | Exécution figé/candidat et rapports |
| `experiments/sic-p09-compositions/aggregate.mjs` | Couverture des six lots et égalité du rejeu commande par commande |
| `experiments/sic-p09-compositions/next-failure.mjs` | Interrogation stationnaire concurrente du contact utile |
| `experiments/sic-p09-compositions/audit-transfer.mjs` | Vérification indépendante de la solvabilité C2 et des structures, côté évaluation |

## Contrat à l'exécution

Le raccord s'active avec `NativeV6RuntimeConfiguration.effectComposition` et des
fournisseurs implémentant `effectOffers`. Sans ce raccord, l'arbitrage historique
reste celui du runtime figé. Une offre contient une seule commande native et sa
proposition d'origine, ses préconditions, invariants, écritures complètes,
confirmation, portée, preuves, durée, éventuelle fenêtre et sous-buts à rouvrir.

P09 cherche dans l'état courant et peut préparer une interrogation dont le
retour reste inconnu. Il termine le préfixe à cette interrogation. Une projection
ne remplace jamais le garde `before` du propriétaire ; `after` conserve son
verdict et `record` acquiert chaque commande réellement exécutée une seule fois.
Le préfixe contient au plus 16 commandes. L'activation du propriétaire dans le
graphe natif est vérifiée pendant la proposition et juste avant l'action.

Le niveau 1 mesure une commande opaque et une contre-attente réellement jouées.
Le `P05AcquisitionLedger` existant conserve ces témoins et leurs conditions de
réemploi au niveau 2. Les autres lois locales sont **inscrites dans le panneau
public**. Leurs écritures sont complètes dans cette interface : un fait non
écrit conserve sa valeur finale. `maintains` exige en plus la conservation dans
toutes les trames intermédiaires. [Sémantique du banc](../../../experiments/sic-p09-compositions/CONTRACT.md).

## Qualification

Les victoires du banc sont des **exécutions natives construites** avec
`V6AgentService`, tickets, WHY/ACT, gardes, scellement et retour officiel du
terrain. Elles ne constituent pas des victoires supplémentaires sur les jeux ARC
du pack strict. Les fenêtres P14 sont publiquement inscrites ; l'apprentissage
de périodes cachées appartient à une autre épreuve.

L'inventaire des 98 démarches décrit des exemples extensibles, sans 98 graphes
causaux exécutables. L'audit compare les ordres effectivement construits aux
ordres écrits et vérifie que la politique n'importe pas cet inventaire. Il ne
présente pas cette comparaison comme une preuve universelle de nouveauté face
à toutes les extensions imaginables des exemples.

Le workflow `.github/workflows/sic-p09-compositions.yml` exécute les six lots
sur un SHA unique, puis réconcilie les trois passages. Il rejoue aussi les
cohortes protégées de continuité depuis le L1 et lance
`npm run test:sic-continuity` sur leurs reçus. La réserve SS09–SS25 reste exclue.
