# KATA — régression de sérialisation au premier contrôle, 599f4c67

## Reçu immuable

Source `599f4c6785c1e1cefb8dbe58b7fac452e008109e`, run `48478941113`. KATA s’arrête après deux actions au niveau 1 : 0/6 niveaux, statut `error`, message exact `Native state requires explicit JSON values Start a new reasoning session to continue.` Les réussites GRAV et ONDE de ce même reçu restent distinctes. Aucune nouvelle note KATA n’est attribuée à cette exécution interrompue.

## Cause et correction

Mon ajout éditorial de `skippedProbe` construisait explicitement `{ skippedProbe: undefined }` au premier essai, où aucun contrôle antérieur n’existe. Ce champ se propageait de `clarityFacts` à la preuve du retour. La capture JSON des artefacts omet cette valeur, mais le vrai graphe natif refuse les valeurs `undefined` : `splitNativeState`, `src/logos-engine/v6-native-state-graph.ts`. Le moteur était déjà arrivé à l’essai Up A2 lorsque l’acquisition a échoué.

La correction calcule le contrôle antérieur et n’émet la propriété que lorsqu’il existe. Aucun ordre d’essai, contrôle appris, commande, sélection ou garde n’est changé.

## Test de frontière réel

Le nouveau fixture reprend les lignes natives A2 et A3 du reçu complet `efef857a2c3e5262a097c8e59e67a1f1099460f9`, avec leurs images, état local, références et empreintes. Le test appelle le véritable `propose` puis `record`, sérialise et réhydrate les faits, les retours et l’état de famille avec `splitNativeState` / `hydrateNativeState`, puis reprend A3. Il exige l’absence de la propriété à A2 et sa valeur `ACTION1` à A3.

Le test a d’abord échoué avec la même exception native, avant la correction. Après correction : 14/14 tests KATA réussis. Journaux locaux : `probe-boundary-red.log`, `probe-boundary-green.log` dans le montage de travail. Le nouveau rejeu natif depuis le niveau 1 reste obligatoire avant d’affirmer le parcours corrigé.

## Ancre de l’échec A2

```json
{
  "beforeRef": "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:2:frame:b7f31470f8fb9aab",
  "cited": [
    "sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:2:frame:b7f31470f8fb9aab"
  ],
  "file": "lot5-artifacts/series-34-final.jsonl.audit.jsonl",
  "offset": 29850598,
  "bytes": 61366,
  "sha256": "ce1cdfa3dfb4bf310fd0e8efbd1c38719f492a96011dfba93ff755fad66c6769"
}
```

## Prochaine action exacte

Geler les trois fichiers source/test/fixture du correctif sur la branche du lot ; rejouer KATA seul depuis le niveau 1 ; exiger les six niveaux et les 144 commandes de F, puis relire seulement les champs et preuves modifiés par rapport à efef.
