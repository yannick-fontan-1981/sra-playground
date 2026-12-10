# Lot E — raisons du flux de compartiments

## Résultat du lot et limite de validation

Les **103 raisons composées absentes dans SPOR C** ont désormais un certificat produit à la source. Elles se répartissent en six critères, avec seize combinaisons observées de critère et de départage. Le producteur est `sic_follow_observed_compartment_readiness` dans `marked-compartment-flow.ts`.

La reconstruction suit les **121 commandes publiques depuis L1**, sans charger une solution ou une mémoire déduite d’un texte. Le rôle de sortie est appris à partir des retours publics gagnants. Les 103 propositions du producteur retrouvent exactement les commandes, cibles, contrôles, régions, objets de lot, indicateurs et objets de revue C. Les 18 autres commandes transmettent leurs retours à l’observateur de rôle comme dans le moteur natif.

Le parcours public C comporte 14, 14, 17, 17, 29 et 30 commandes aux niveaux 1–6 et se termine officiellement par `WIN`, soit 121 commandes. **Cela ne déclare pas une victoire de la nouvelle candidate** : ce sont les retours C conservés qui sont réintroduits dans le producteur. Le rejeu natif complet sur source propre et la continuité de E combinée restent à exécuter par le coordinateur.

**Aucune nouvelle admission au blanc.** Les raisons et attentes sont des propositions de revue. Ce lot n’ajoute pas de certificat de résultat. Les explications héritées restent donc disponibles en orange lorsque le registre de qualification ne dispose pas encore des trois admissions requises. Réduire le manque de certificat structuré n’équivaut pas à achever la migration des phrases.

## Sources exactes et dépendance de grammaire

- Corpus : candidate C `71ad8b32e1f0f18529e4221438ab02c45392f625`, run `48314867800`.
- Base du lot : `4883850849e62da2f508bb9932d0686e8002018c`, qui contient le lot scope. Ses neuf fichiers restent figés.
- Les sources de SPOR C et de la base `c570fb3a` sont identiques avant ce lot (`git diff` vide pour `marked-compartment-flow.ts`). Les phrases héritées comparées ci-dessous sont recomposées par ce même code, avec le même état reconstruit.
- **Dépendance obligatoire : grammaire E de l’agent qualification.** Le lot emploie `be`, `process`, les articles `this`, le nom `batch`, le modificateur `unused`, le lien `but` et la position `farther along`. Il faut reprendre ce lot après son commit de grammaire, jamais sur la seule base scope.
- Validation dans une copie légère isolée : code SPOR courant et copie de la grammaire E. Le checkout source et les neuf fichiers scope livrés n’ont pas été modifiés pour installer cette grammaire.

Empreintes des trois fichiers effectivement employés pour la reconstruction et les tests :

| Fichier | SHA-256 |
| --- | --- |
| `src/sic/marked-compartment-flow.ts` | `2d45bb624eadb7b3dcd3710cb98826a8e43a7a5c53bd6966c2916ad3c8249302` |
| `src/sic/choice-marked-compartment-rationale.ts` | `1c6e5ca3dde47d77fab7dfab7b045ddccf2a6d359268392fd61521fdfd8657ad` |
| `src/sic/reasoning-english.ts` | `7ada8821fdd42d5189e82e3ec37a734eb9188697d73bb1ea4e4eee508761deea` |

La fixture [`sic-compartment-choice-public.json.gz`](../../../tests/fixtures/sic-compartment-choice-public.json.gz) contient les vues avant/après, les images animées publiques, les commandes, les choix natifs de comparaison et les références du registre avant commande. Elle exclut les anciennes explications. L’extraction vérifie chaque archive et chaque ligne par empreinte.

Le fichier [`candidate-e-compartment-source-review.json.gz`](candidate-e-compartment-source-review.json.gz) contient les 103 certificats, les phrases anglaises exactes, les références antérieures, les positions dans les archives et la comparaison avec l’hérité. Chaque opération y reste explicitement `open` pour raison et attente, et `not_composed_by_this_lot` pour résultat.

## La sélection réelle, avant les phrases

Le producteur additionne les préférences suivantes : sortie déjà confirmée contenant du matériau (**4**), mélange aligné près de cette sortie (**3**), source du lot courant (**2**) et matériau disponible (**1**). Il retire les essais déjà effectués dans la vue et les sources déjà utilisées. Un contrôle de sortie qui n’est pas identifié de façon unique ne bloque pas les autres entrées admissibles.

Après égalité de priorité, il utilise l’ordre géométrique vers la sortie quand ce rôle a été confirmé au moins deux fois et que l’arrangement détermine un axe suffisamment net. Il compare les centres projetés sur cet axe. À défaut, il compare la colonne, puis la ligne, puis conserve l’ordre stable. **Ce n’est pas une distance euclidienne.** Par exemple, à C94, la source choisie est plus avancée sur l’axe horizontal vers la sortie tout en étant plus éloignée en distance directe qu’une autre source. La phrase explique donc l’axe effectivement utilisé.

Les poids sont une politique de choix du moteur, pas une preuve que cette préférence réussira. Les différences de poids sont dites explicitement lorsqu’elles départagent deux mécanismes, notamment mélange contre source à C93. La comparaison ne prétend pas qu’un mélange a déjà produit un effet simplement parce qu’il reçoit trois points.

| Critère composé | Actions C | Premier cas | Faits déterminants et preuve |
| --- | ---: | ---: | --- |
| `compartment.available_input` | 62 | 16 | Matériau visible, contrôle marqué admissible, destination reliée au retour gagnant. Vue courante et reçu de sortie. |
| `compartment.marked_process` | 10 | 23 | Un compartiment est marqué sans matériau disponible à utiliser. Le clic mesure un changement local ou une disponibilité voisine ; aucun mécanisme de transfert n’est déclaré acquis. |
| `compartment.confirmed_outlet` | 11 | 28 | Matériau présent dans la sortie reconnue et contrôle réidentifié. Couple avant/après de livraison antérieure, motif de contrôle conservé et comparaison courante. |
| `compartment.concurrent_input` | 11 | 37 | Une entrée disponible est utilisée pendant que le même retour peut montrer le changement d’un compartiment plus loin sur l’axe. Les deux régions sont conservées séparément. |
| `compartment.aligned_mixture` | 3 | 93 | Plusieurs couleurs, alignement et écart admissible avec la sortie. Le rôle reste une expérience de mélange ; les poids réellement comparés sont conservés. |
| `compartment.unused_source` | 6 | 94 | La source appartient au lot courant et n’a pas encore été utilisée. État du lot, choix précédent et reçus des transitions qui l’ont établi. |

Les 13 attentes qui observent simultanément une autre région comprennent les 11 cas du critère `concurrent_input` et deux cas `unused_source`. Les 29 décisions avec un état de lot, trois débuts de lot et sept débuts de processus sont conservées. Le cas d’attente `pending_process` avec Space n’apparaît pas dans C ; il n’est pas qualifié par extrapolation.

## Du fait à la clause et à la preuve

| Élément de phrase | Donnée du certificat | Preuve à ouvrir | Limite |
| --- | --- | --- | --- |
| Compartiment, contrôle et matériau visés | `selected.box`, `point`, `controlBox`, `selected.contents`, `mark` | Première référence : observation publique courante. | Le point du contrôle distant est distinct de l’emplacement de son effet. |
| Sortie vidée puis niveau avancé | `outletRefs`, `recalledControl`, `outlet` | Retour gagnant antérieur et images d’animation correspondantes. Première acquisition publique : action 14 de C. | La formulation d’une vidange ancienne n’est employée que pour le rôle distant acquis par une vidange visible ; un clic direct ne suffit pas à inventer cette vidange. |
| Priorité et alternative | `priorityRules`, `ordered`, `alternative`, `examined` | Vue courante, valeurs effectivement calculées et empreinte du producteur. | Les poids décrivent la préférence source. Ils ne prouvent pas un résultat physique. |
| Axe vers la sortie | `direction`, `chambers`, `wins`, `deliveryHistory` | Au moins deux couples de victoire acquis avant le choix. Les premières acquisitions sont C14 et C28. | Aucun axe n’est composé comme acquis si ses reçus ont disparu de la mémoire diagnostique. |
| Source encore inutilisée | `batch.sources`, `batch.used`, `batch.pending`, `flowEvidence` | Transitions observées qui ont créé ou mis à jour ce lot. Pour C94, le changement antérieur est celui de C93. | Un état de lot restauré sans provenance laisse une lacune ; la commande native ne change pas. |
| Attente sur la sortie | Clause `expected` et sortie courante | État avant commande ; le prochain retour doit montrer la sortie vide puis le compteur officiel est vérifié séparément. | Un déplacement de pixels à l’intérieur de la sortie ne prouve pas une vidange. |
| Attente sur une entrée et une autre région | `concurrent` ou `outletToCompare`, clause `expected` | Comparaisons avant/après des régions nommées pendant le même tour. | Le résultat n’est pas déduit du fait que l’attente avait été formulée. |

La provenance nouvelle est **diagnostique** : `deliveryHistory` suit les victoires réellement acquises et `flowEvidence` suit les transitions réellement enregistrées. Ces champs ne participent ni au classement, ni aux gardes, ni aux effets physiques. Leur absence peut refuser un certificat, jamais remplacer la commande choisie.

## Comparaison de clarté avec l’hérité

Les premiers essais de composition ont été relus puis corrigés : répétitions des coordonnées à chaque proposition, « test the transfer » peu parlant, comparaison vague de priorité et proximité géométrique ambiguë. Les phrases ci-dessous utilisent le contrôle concret, les régions à observer et des verbes directs. Elles distinguent une expérience d’un effet déjà acquis. La première ligne d’un cas de lot nomme aussi la mixture enregistrée dont ce lot est l’expérience ; le lecteur n’a pas à deviner ce que « current batch » désigne.

L’hérité sert uniquement à comparer la compréhension. Il n’est jamais une preuve de mécanisme ou une donnée du compositeur.

### compartment.available_input — action globale 16, niveau 2

**Raison héritée**

> In the earlier winning animation, the outlet at row 21, column 60 emptied after a click on the separate control at row 24, column 51. SIC tests whether the control for the chamber at row 18, column 6 can send its 32 orange pixels toward the outlet at row 21, column 60. SIC also considered the chamber at row 33, column 6. Both controls have the same priority. SIC uses the control higher in the same column to break the tie.

**Raison composée**

> The outlet at pixel (60, 21) became empty after the earlier click at pixel (54, 31) and the level advanced. The selected compartment at pixel (6, 18) contains orange material. SIC uses the control at pixel (8, 23) to check whether this material moves toward this outlet. The selected compartment and the other compartment at pixel (6, 33) have the same priority. SIC uses the uppermost compartment first.

**Attente composée**

> Check whether the material of the selected compartment changes or the mark of the selected compartment changes. Check whether the material of the outlet at pixel (60, 21) changes during the same turn.

Le rôle de la destination est expliqué dans la phrase elle-même : une vidange publique et un progrès officiel ont déjà été observés. Le contrôle actuel reste une expérience de transfert. Le départage supérieur dans une même colonne est annoncé comme un départage, sans lui attribuer une supériorité physique non apprise.

### compartment.marked_process — action globale 23, niveau 2

**Raison héritée**

> SIC tries the marked control in the chamber at row 49, column 39 to see whether it changes the chamber or makes material available farther along.

**Raison composée**

> The selected compartment at pixel (39, 49) has a white mark but the selected compartment contains no material pixels. SIC uses the control at pixel (40, 53) to check whether it changes the selected compartment or material appears in a neighboring compartment.

**Attente composée**

> Check whether the material of the selected compartment changes or the mark of the selected compartment changes. Check whether the neighboring compartments respond.

Le lecteur voit le fait qui motive cette mesure : le marquage est présent alors que le compartiment est vide. La phrase ne baptise pas un mécanisme de production déjà établi. Le prochain retour doit préciser si le compartiment ou son voisin change.

### compartment.confirmed_outlet — action globale 28, niveau 2

**Raison héritée**

> This marked chamber contains 30 green pixels. In the earlier winning animation, the outlet at row 21, column 60 emptied after a click on the separate control at row 24, column 51. SIC tests whether the chosen control releases its contents.

**Raison composée**

> The selected compartment at pixel (60, 21) contains green material. The outlet at pixel (60, 21) became empty after the earlier click at pixel (54, 31) and the level advanced. The control at pixel (54, 31) has the recorded outline. SIC uses this control to check whether this outlet releases this material.

**Attente composée**

> Check whether the outlet at pixel (60, 21) is empty after the click. Check whether the level advances.

La phrase distingue la sortie contenant le matériau du contrôle situé ailleurs. Elle rappelle le retour qui autorise cette réutilisation et demande une vidange complète après le clic. La présence d’un progrès officiel reste une vérification distincte.

### compartment.concurrent_input — action globale 37, niveau 3

**Raison héritée**

> SIC uses the 32 orange pixels available in the chamber at row 18, column 6 this turn. The same return can show whether the chamber at row 49, column 39, farther along toward the outlet at row 21, column 60, reacts while this input is used. SIC also considered the chamber at row 33, column 6. Both controls have the same priority. SIC uses the control higher in the same column to break the tie.

**Raison composée**

> The outlet at pixel (60, 21) became empty after the earlier click at pixel (54, 31) and the level advanced. The selected compartment at pixel (6, 18) contains orange material. SIC uses the control at pixel (8, 23) to check whether this material moves toward this outlet. The same turn may reveal a change in the other compartment at pixel (39, 49). The selected compartment and the other compartment at pixel (6, 33) have the same priority. SIC uses the uppermost compartment first.

**Attente composée**

> Check whether the material of the selected compartment changes or the mark of the selected compartment changes. Check whether the material of the other compartment at pixel (39, 49) changes during the same turn.

La région observée en parallèle est nommée avec sa position. Ce second effet est possible, non promis. L’explication permet de comprendre pourquoi un tour utile sur une entrée peut aussi renseigner sur un processus plus loin. Les deux régions ne sont pas fusionnées dans un résultat générique.

### compartment.aligned_mixture — action globale 93, niveau 6

**Raison héritée**

> This chamber contains 3 colors and is aligned with the outlet at row 21, column 60. Its mixture and position make it a candidate for testing batch processing. SIC also considered the chamber at row 49, column 8. The selected chamber leads by 1 point. It gains points for a mixture aligned with the outlet (3). The other chamber gains points for an unused source for the current batch (2).

**Raison composée**

> The selected compartment at pixel (51, 24) contains 3 distinct colors and the selected compartment aligns with the outlet at pixel (60, 21). SIC uses the control at pixel (54, 31) to check whether it processes this mixture. SIC compares the selected compartment with the other compartment at pixel (8, 49). The current rule gives 3 points to an aligned mixture. The current rule gives 2 points to an unused source.

**Attente composée**

> Check whether the material of the selected compartment changes or the mark of the selected compartment changes. Check whether the neighboring compartments respond.

Les trois couleurs et l’alignement expliquent quelle hypothèse est testée. La préférence de trois points contre deux est la vraie règle de sélection. Elle est exposée comme une politique ; elle ne remplace pas la preuve du futur effet du mélange.

### compartment.unused_source — action globale 94, niveau 6

**Raison héritée**

> This marked chamber contains 32 brown pixels and is one of the sources selected for the current batch. Its input is still unused. SIC also considered the chamber at row 18, column 6. Both controls have the same priority. SIC uses the one farther along the axis toward the outlet at row 21, column 60 first.

**Raison composée**

> The current batch is a test of the recorded mixture at pixel (51, 24). The selected compartment at pixel (8, 49) is an unused source for the current batch. SIC uses the control at pixel (10, 53) to supply this batch with brown material. The selected compartment and the other compartment at pixel (6, 18) have the same priority. SIC uses the selected compartment first because it is farther along the horizontal axis toward the outlet at pixel (60, 21).

**Attente composée**

> Check whether the material of the selected compartment changes or the mark of the selected compartment changes. Check whether the material of the other compartment at pixel (55, 22) changes during the same turn.

La phrase présente d’abord le lot comme une expérience sur la mixture enregistrée, puis indique quelle source reste inutilisée et où la commande agit. Le choix sur l’axe horizontal est fidèle au calcul des centres ; « nearest » aurait déformé ce calcul.

### Départages présents dans le corpus

Ce tableau compte des combinaisons observées, pas seize qualifications sémantiques achevées. Les textes de toutes les opérations se trouvent dans le fichier de revue.

| Critère | Départage | Nombre | Premier exemple |
| --- | --- | ---: | ---: |
| `compartment.available_input` | `row` | 10 | 16 |
| `compartment.available_input` | `column` | 1 | 17 |
| `compartment.available_input` | `priority` | 1 | 19 |
| `compartment.available_input` | `only` | 19 | 21 |
| `compartment.marked_process` | `only` | 10 | 23 |
| `compartment.confirmed_outlet` | `only` | 4 | 28 |
| `compartment.available_input` | `downstream` | 31 | 30 |
| `compartment.confirmed_outlet` | `priority` | 7 | 32 |
| `compartment.concurrent_input` | `row` | 3 | 37 |
| `compartment.concurrent_input` | `priority` | 5 | 38 |
| `compartment.concurrent_input` | `downstream` | 3 | 74 |
| `compartment.aligned_mixture` | `priority` | 1 | 93 |
| `compartment.unused_source` | `downstream` | 2 | 94 |
| `compartment.unused_source` | `row` | 2 | 96 |
| `compartment.unused_source` | `priority` | 2 | 97 |
| `compartment.aligned_mixture` | `only` | 2 | 106 |

## Vérifications et contre-épreuves

Les trois fichiers de tests ciblés passent **20/20 cas** dans la copie de validation avec la grammaire E ci-dessus. Les huit cas du nouveau fichier vérifient :

1. Reconstruction depuis L1 de 121 retours, identité des 103 décisions du producteur, raison et attente structurées, et présence effective de chaque preuve dans le registre avant commande.
2. Retrait du matériau d’une entrée : le choix natif et la phrase changent ; la sortie apprise indépendamment n’est pas effacée.
3. Remplacement du mélange par une seule couleur : la prémisse de mélange disparaît et le critère composé change.
4. Retrait du support de livraisons répétées : le départage géométrique change effectivement. Retirer seulement l’historique diagnostique laisse la commande intacte et refuse le certificat.
5. Source déjà utilisée dans le lot : elle n’est plus choisie. Retirer la provenance du lot laisse la commande intacte et refuse le certificat.
6. Reçu futur injecté : la commande native reste la même, la capture temporelle du certificat est refusée.
7. Premier transfert public : acquisition de la sortie par son animation gagnante, géométrie et clic distincts ; contrôle contredit puis autre entrée encore accessible ; acquisition ambiguë refusée.
8. Second transfert public : même rôle avec autres formes, palette, positions et point du clic. Les mêmes exigences de preuve restent valables.

Les anciens tests natifs de sortie distante vérifient aussi le ticket émis, les clôtures natives, les images manquantes ou ambiguës, le mauvais pigment et l’absence de vidange lorsque le matériau ne fait que se déplacer à l’intérieur de la sortie. `npm run typecheck` passe sur cette combinaison de sources.

L’exécution des tests sur la seule base scope, sans la grammaire E, échoue : cette dépendance est réelle et explicitement requise pour l’intégration. La branche ou le patch de SPOR ne doit pas être livré isolément.

## Reproduction et reprise

```bash
python scripts/sic-compartment-fixture.py BY_GAME_SPOR_GZ ARCHIVES FIXTURE_GZ
node --test tests/sic-compartment-choice-rationale.test.ts tests/sic-marked-outlet-transfer.test.ts tests/sic-marked-compartment-flow.test.ts
node scripts/sic-compartment-source-review.mjs FIXTURE_GZ REVIEW_GZ
npm run typecheck
```

Le prochain résultat attendu est le rejeu natif SPOR depuis L1 sur E combinée, puis la continuité officielle. Le coordinateur doit reprendre d’abord la grammaire E, puis ce lot, figer un SHA et vérifier que les 121 commandes de la référence sont conservées ou diagnostiquer le premier écart. La qualification des six critères doit ensuite vérifier raison, attente et résultat indépendamment, avec lecture des images et des transitions. Les variantes sans exemple C (notamment attente Space et certaines reprises directes de sortie) restent ouvertes.

Ce lot représente 103/972, soit **10,6 %** des absences composées historiques. Avec les 141 décisions scope, le potentiel ciblé atteint 244/972 (**25,1 %**) ; 728 cas historiques restent hors de ces deux lots. Ce calcul est un périmètre de travail, pas un compteur d’explications qualifiées ni un résultat de campagne E. Il ne change aucune note historique des 109 jeux.

Aucun Site n’est publié par ce lot. Le commit est remis au coordinateur pour combinaison, sauvegarde distante, rejeu et publication selon la chaîne du dépôt.
