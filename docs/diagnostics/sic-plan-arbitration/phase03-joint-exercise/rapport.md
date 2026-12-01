# Exercice commun du maintien et du contact sur une arène gagnée

## Verdict et périmètre

Le rejeu des commandes reçues atteste l'exercice conjoint des contrats de maintien
et de contact sur **une seule carte synthétique**,
`f4-resource-first-public-refusal`. Les deux références gagnent en 69 opérations :

| Référence native | Opérations | Temps actif rapporté | Verdict |
| --- | ---: | ---: | --- |
| `e6308bba902a7e92f17cad33d83f6de86627a3df` | 69 | 14,670829608 s | WIN acquitté |
| `bac9ee9a68ba0f753b0948b81c59af0e5c065a1f` | 69 | 15,297051143 s | WIN acquitté |

Le budget commun est 96 opérations et 85 secondes actives. Les deux épisodes
comptent zéro undo et zéro reset. Les 69 commandes, stratégies et empreintes
publiques avant/après sont identiques. Ce sont deux reçus de version pour une
même carte et une même composition ; cette vérification n'ajoute pas de carte,
de composition ou d'épisode autonome.

`verifyPublicReceipt` valide les enveloppes natives, les budgets, les tickets,
leurs chaînes d'empreintes et la provenance enregistrée. Le noyau autonome
SS10 autorisé rejoue ensuite uniquement les commandes présentes dans les reçus.
Chaque image publique produite est comparée à son empreinte reçue. SIC n'est ni
relancé ni appelé par cette vérification. Aucune définition de niveau officiel
et aucune réserve privée ne sont chargées.

La chaîne physique est identique pour les deux reçus :

`098656f2950b467754f7908b9ed49ab3299d1d4e041b578e5ee722613cde40ab`

## Maintien, utilisation et libération

Les coordonnées ci-dessous décrivent la projection du vérificateur sur la carte
synthétique centrée. Elles sont des résultats d'évaluation et ne sont pas des
instructions du moteur.

| Opérations | Stratégie native / geste | Retour physique vérifié |
| --- | --- | --- |
| 14 | `test_reachable_pressure_composition`, ACTION4 | Le Thief rejoint la plaque d'arrivée (9,10). Les pressions source et arrivée sont actives. |
| 15 | `bring_actor_to_unoccupied_destination`, sélection | Le Warrior est sélectionné ; le Thief reste sur la plaque. |
| 16–22 | `bring_actor_to_unoccupied_destination` | Le Thief maintient l'arrivée. Le Warrior entre dans la porte (12,11) à 21 puis atteint (13,11), au-delà, à 22. |
| 38–40 | Retour du Warrior au-delà, sélection du Thief, ACTION2 | À 38, le Warrior est à (13,11). À 39, le Thief est sélectionné. À 40, il quitte (9,10) pour (9,11) ; la porte d'arrivée ferme avec le Warrior déjà passé. Aucun acteur n'occupe alors la porte. |

Le Thief reste physiquement sur la plaque aux états suivant les opérations 14 à
39 incluses. Le premier changement par rapport au parcours de la base publiée
se trouve à l'opération 15 : sur le même prédécesseur public, le candidat
sélectionne le Warrior au lieu de déplacer le détenteur de la condition.

À l'opération 21, le reçu indique `matched: null` et
`arrival_gate_outcome_unobserved`. Le vérificateur natif ne transforme donc pas
une porte occultée par l'acteur en confirmation visible. Le rejeu physique
atteste séparément la traversée. Cette distinction est conservée dans le JSON.

## La sélection conduit à une commande de contact, puis à une relève matérielle

L'opération 39 assigne au Thief un besoin `test_observed_object_interaction`,
portant sur l'instance observée `object@10,8`, avec le contrat
`execute_contact_with_the_observed_instance_and_measure_its_return`.
Le même besoin subsiste pendant le préfixe 40–46. Les six déplacements de
préparation sont suivis de la véritable commande terminale **ACTION5 à 46**.

Ce premier essai est réfuté : les pixels, les positions des acteurs et des
matériaux, ainsi que les pressions, restent inchangés. Le noyau marque le geste
`failed=true`, sans déclarer GAME_OVER ; le reçu natif indique
`actor_outcome_contradicted`. Ni la sélection ni le trajet ne sont comptés comme
un déplacement matériel réussi.

Après la sélection de contrôle à 48, un nouveau préfixe de huit actions est
exécuté aux opérations 49–56 sous un même plan de contact, avec l'instance
`object@9,8`. Son dernier geste, **ACTION2 à 56**, a cette fois un effet
matériel prouvé :

1. La phase `pull` déplace le Thief de (9,9) à (9,10), et la pierre `stone-0`
   de (9,8) à (9,9).
2. La phase `piston` déplace cette même pierre de (9,9) à (9,10), et le Thief
   de (9,10) à (9,11).
3. La pression source est libérée et sa porte ferme. La pierre maintient
   désormais la pression d'arrivée, dont la porte est ouverte.

Le retour public de 56 passe de
`549a6ae8a57d36703b72ab9df9f4afd70f21cd9d994af859f8ad9f52d4147152`
à
`9630c4f1fc5e932bf8c752dd4a07aa903f54ab96a26e3b6344d88b250ddbfc65`.
La lignée `stone-0` est conservée ; il ne s'agit ni d'une sélection seule ni
d'un changement d'orientation confondu avec un déplacement de ressource.

## Utilisation de la nouvelle condition jusqu'à la victoire

La pierre reste sur (9,10) et conserve la pression d'arrivée pendant les états
56–69. Le Thief traverse la porte à 61. Le Warrior avance sur la seconde
destination à 65. À 69, le Thief quitte la porte pour la première destination ;
le retour public annonce WIN et la réconciliation native l'acquitte.

L'opération 56 relie donc concrètement les deux travaux dans une même exécution :
un contact réellement achevé transporte une ressource, puis l'arrangement final
consomme l'accès que cette ressource maintient.

## Ce que la preuve ne démontre pas

Les enveloppes sont des reçus du worker de confiance, vérifiés par rejeu. Leurs
empreintes assurent l'intégrité ; elles ne constituent pas une attestation
externe indépendante. La réserve aveugle n'intervient pas.

Aucun bras natif « maintien seul » ou « contact seul » n'est comparé dans cette
preuve. La nécessité causale isolée de chacun des correctifs n'est donc pas
revendiquée. La preuve établit leur exercice commun et leur coexistence sur les
deux versions testées.

Aucune nouvelle paire stricte, aucune chaîne officielle supplémentaire et aucun
transfert indépendant d'un parcours entier ne sont crédités ici. Les victoires
natives concernées sont les deux reçus déjà enregistrés, sans double comptage.

## Reproduction

Le JSON `resource-joint-replay-proof.json` conserve les sources, leurs empreintes,
les verdicts d'enveloppe, les checkpoints natifs et physiques, les 69 événements
physiques, ainsi que les limites de crédit.

Depuis le checkout maintenance utilisé pour ce jalon :

```bash
node scripts/prove-sic-joint-resource-replay.mjs \
  ../../phase03/integration \
  ../integration/local-evidence/phase02-manifest.json \
  ../integration/local-evidence/phase02-receipts/f4-resource-first-public-refusal.candidate.json \
  ../../phase03/integration/local-evidence/json-manifest.json \
  ../../phase03/integration/local-evidence/json-receipts/f4-resource-first-public-refusal.candidate.json \
  local-evidence/maintenance/resource-joint-replay-proof.json
```

Le script ne lance aucun épisode SIC. Il utilise le vérificateur existant et
le noyau autorisé pour rejouer les commandes reçues, puis vérifie explicitement
les maintiens, la libération après passage, la réfutation à 46, le transport de
la pierre à 56 et la victoire finale.
