# Cargo : provenance native acquise par opération

## Résultat vérifié

Le correctif conserve désormais le reçu public propre à chaque opération au moment où le producteur acquiert effectivement son résultat. Un rejeu SIC complet de GABA depuis le niveau 1 termine **6 niveaux en 447 actions**. Les 447 commandes et états publics complets avant/après, les six hashes de préfixe, les budgets et le hash de trajectoire sont identiques à C.

Sur les 445 attentes cargo, **441 opérations mesurées disposent maintenant d'un reçu natif lié** et **quatre premières hypothèses restent sans preuve future**. Aucun reçu n'est ajouté depuis le seul drapeau `known`, ni pendant `restore()`. Le correctif ne modifie aucune clause anglaise ni le registre des variantes admises. La provenance manquante de ce lot est fermée pour ce rejeu ; la revue indépendante de Why, Expectation et Observed reste nécessaire avant admission en blanc.

| Opération | Action qui acquiert la première preuve | Contrat effectivement confirmé |
|---|---:|---|
| Attacher | 1 | Les tuiles prévues changent de couleur en restant à leur place |
| Déplacer | 2 | Le contrôleur et le groupe atteignent les positions prévues |
| Tourner | 9 | L'empreinte prévue après la rotation est observée |
| Déposer | 14 | Les tuiles gardent leurs positions de réception et retrouvent leur couleur libre |

La commande de calibration ne cite pas son propre retour avant de l'avoir obtenu. Son reçu devient disponible uniquement après l'acquisition et reste le même dans les réemplois ultérieurs, jusqu'au niveau 6. Les références avant/après originales sont conservées dans le certificat et ajoutées aux preuves consultables de l'explication qui les réutilise.

## Enregistrement au bon moment

`cargo-operation-evidence.ts` définit un reçu typé avec l'opération, la commande, les références publiques avant/après, la signature de réemploi et le contrat géométrique testé. Le producteur le crée dans l'un des chemins suivants :

- **Pose native confirmée :** `record()` vient de vérifier le retour avec `witnessed()`. Les positions, couleurs et empreintes sont celles de ce contrat, pas celles d'un état final choisi après coup.
- **Attache partielle observée :** `observeAttachmentSplit()` a vérifié le sous-groupe qui change de couleur, les tuiles restées libres et l'absence d'autre changement. Le reçu distingue explicitement cet effet mesuré de la prédiction globale réfutée.
- **Dépose gagnante :** le reçu porte le progrès officiel réellement reçu. Lorsqu'une image de l'animation vérifie aussi la pose prévue, son index est conservé et le type de confirmation est `completion_animation`. Sinon, le type reste `official_progress` ; il ne prétend pas avoir observé la géométrie dans une image absente.
- **Mouvement immédiatement acquis d'un autre producteur :** le callback natif déjà existant expose la scène précédente et ses références. Le producteur doit encore constater le mouvement attendu sur le retour actuel, avec correspondance exacte de `afterRef` et de l'époque. Un callback périmé ne crée aucun reçu.

Le premier reçu effectivement retenu d'une opération est conservé. Une ancienne mémoire contenant des booléens connus mais aucun reçu demeure sans provenance typée. Elle peut acquérir un nouveau reçu après une nouvelle vérification réelle ; ce reçu porte alors les nouvelles références et n'est jamais présenté comme une première mesure historique reconstruite.

## Conditions de réutilisation et transfert

Le transfert conserve les mêmes conditions que le moteur : **pas de grille, couleur du contrôleur et marque centrale identiques**. Le reçu contient cette signature ; `linkedCargoOperation()` refuse une signature différente, une session étrangère ou une référence future. Il ne généralise pas l'identité d'un groupe ni sa géométrie depuis une calibration antérieure.

Le contrat propre à la nouvelle commande reste distinct : case du contrôleur, empreinte des tuiles, état d'attache, réception compatible et garde requise. `requiredGuard` vaut `cargo_step_bound` pour le début du préfixe ou `cargo_landing_still_available` pour sa continuation. Une mécanique connue ne dispense donc ni du garde de la nouvelle commande ni de la vérification du retour suivant.

Le témoin de passage de niveau transporte les reçus acquis avec les lois déjà retenues. Aucune table de jeu ou de niveau n'est introduite. Les anciennes mémoires restent chargeables ; un reçu absent reste une lacune et n'interdit pas à SIC d'exécuter un parcours autrement valide.

## La réfutation 356 reste visible

Au niveau 6, l'action 356 prévoit toujours l'attache du groupe apparent de quatre tuiles. Le retour distingue une partie attachée et une partie restée libre. Le producteur conserve le verdict `refuted`, scelle le préfixe et réorganise les groupes comme auparavant. La prévision enregistrée avant la commande n'est pas réécrite.

Le reçu antérieur d'attache, acquis à l'action 1, reste disponible : il démontre la mécanique observée alors, sans prouver que toutes les tuiles qui se touchent à l'action 356 forment un même objet. Si une mémoire ancienne ne possède aucun reçu d'attache, cette nouvelle observation peut produire un reçu `attachment_subset`, marqué `wholeGroupPrediction: refuted`, sans inventer une confirmation complète.

## Validation

**29 tests ciblés passent**, dont les 21 contrôles du lot d'attentes et huit contrôles de provenance. Ils couvrent l'acquisition chronologique des quatre premières mesures, la conservation de leurs références, le transfert, la signature de réemploi, le refus de source future ou étrangère, l'absence de remplissage rétrospectif, une contradiction, la dépose gagnante, une attache partielle et la réfutation 356. Le test du callback directionnel emploie explicitement un retour synthétique sur la disposition publique retenue ; il n'est pas présenté comme une action exécutée par C. TypeScript passe.

Le rejeu complet utilise le wrapper de campagne avec ses budgets inchangés :

```sh
SIC_REPLAY_REFERENCES=docs/architecture/sic-replay-reference-levels-20261126.json \
  node scripts/check-sic-choice-rationale.mjs GABA 6 RESULT.jsonl 1 sic
```

| Niveau | Actions | Temps actif local (ms) | Plafond (ms) |
|---|---:|---:|---:|
| 1 | 47 | 7 953 | 20 000 |
| 2 | 37 | 5 605 | 16 000 |
| 3 | 67 | 10 784 | 23 000 |
| 4 | 88 | 15 431 | 36 000 |
| 5 | 106 | 22 121 | 50 000 |
| 6 | 102 | 26 501 | 37 000 |

Ce rejeu local utilise la base D `65c352d3896eb186731cb1045c5e005e05712480` avec uniquement les modifications cargo. Le checkout est explicitement modifié ; son empreinte de source est :

`5d23360e5ca9a2cbc824fb2c1cca5cf8a236b0433aa8f5de1d76e7183f30a2d0`

Le hash de trajectoire commun avec C est :

`6e150708fd23daf07480d4e310a4fe9855659861132d179b26a9a9822cc412cc`

`cargo-operation-provenance-acceptance.json` contient le comparatif, les mesures, les empreintes de source et les validations. `cargo-operation-links.json.gz` conserve les 445 liens par action, les reçus typés et les références consultables. Ce résultat ciblé ne remplace pas la continuité protégée et la campagne sur le prochain SHA gelé E.
