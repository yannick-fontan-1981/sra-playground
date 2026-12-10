# CRAF — correctif de phase et de repères, en attente du rejeu L1

Branche : `codex/sic-clarity-lot-4`. Source native relue : `57a94cee059e66d9b3ff5651528bef8e57ebbb93`, run `48478834894`. Le module privé de cette source était `2d78c533ff9acbda3e22b667238cd66200f550d9`. Le nouveau module proposé est `038eea621bcfd086c2e16ff57da47ea3091b6437`.

Les blobs sont remis au coordinateur ; l’agent n’a modifié aucun ref, branche, main ou site. Le caller, la mesure des couleurs, le choix du job et les commandes restent inchangés. La correction utilise les faits conservés par le rejeu, sans mesure ou modèle supplémentaires.

## Résultat vérifié

**26 tests passent** : 6 nouveaux tests de phase, les 6 tests de couleur et de multiplicité déjà livrés, et les 14 tests du helper commun. Journal : `CRAF-phase-tests.log`.

Les **63 certificats natifs relus** sont une fixture séparée, issue de `CRAF-native-57a94cee.json`, avec source, action, textes hérités/composés, faits, références, palette et localisateur exact de la ligne d’audit. Les tests valident Why et Check indépendamment, la capture, la frontière JSON native et l’identité des faits/preuves d’entrée. Les contre-épreuves font varier le point, le cadre d’une demande, le rôle du symbole ou le compte de correspondance creuse ; elles ne sont pas déclarées comme des faits du parcours.

## Corrections

**1. Dater le slot vide.** À A15 et dans les 13 autres chargements transférés concernés, Why remplace « The slot … stays empty » par « The slot … is empty ». Check conserve « the magenta symbol appears in the slot … » puis « the selection outline disappears ». La première phrase décrit l’état que le job a trouvé ; les deux suivantes décrivent le retour attendu. La contre-épreuve déplace le point du slot et vérifie les deux canaux, sans transformer l’état avant le geste en une garantie après lui.

**2. Préserver le repère solide déjà mesuré.** A1/A3/A6/A8 utilisent `valueSource='pointed_solid'`. Le nom du symbole garde désormais « solid », par exemple « the yellow solid symbol at pixel (5, 12) ». Le Why de sélection guidée dit « The test requires a selection », sans annoncer une transformation à A6 alors que la suite est une livraison. Retirer le fait pointed_solid retire le qualificatif et la couleur non attestée.

**3. Situer le symbole réellement disponible.** A10 devient : « The pink symbol at pixel (5, 32) is in the stock. The open request at pixel (48, 45) needs this symbol. » Le premier point est `target`, le second est le centre du cadre `demand.box` retenu dans le job. La contre-épreuve varie ces deux points séparément. Si le job vise une recette, elle conserve ce rôle et ne devient pas une demande.

**4. Garder la première livraison comme un essai.** A7 devient : « The selected green symbol at pixel (5, 22) matches the open request with the green outline at pixel (51, 45). Click at pixel (51, 45) tests the delivery of this symbol. » La sélection vient toujours du contour serré de valeur14, distinct du centre de demande de valeur4. Le contour de demande n’est décrit que si le fait réellement consommé `diagram_point_hollow_matches_tight_value_count===1` existe. Mettre ce compte à zéro retire ce repère ; aucune nouvelle couleur de cadre n’est reconstruite depuis le clic. A9 garde la même prudence pour le cyan. La forme « hollow » n’est pas ajoutée à la grammaire commune ; le contour localisé conserve son utilité visuelle avec les termes existants.

**5. Indiquer le stock dans le Check guidé.** A5 garde « Compare the returned symbols at the stock and the products of the visible recipe ». La recette détaillée n’existe pas dans ces faits guidés, donc le producteur ne fabrique ni couleurs ni quantités pour cette première opération. Les opérations transférées A84/A94/A104 gardent leurs valeurs et multiplicité réelles, déjà testées.

## Limites et note

Cette correction n’ajoute pas le consommateur futur manquant dans le chemin retenu. A27/A91/A94/A99 restent à expliquer par un vrai témoin du besoin en aval, pas par une inférence à partir des actions suivantes. Les Observed communs restent inchangés.

La note **3,2/5**, les **15 Why / 62 Check / 0 Observed** éligibles et les 189 verdicts séparés appartiennent exclusivement à la revue native **57a94cee**. Aucun gain éditorial n’est crédité aux projections du nouveau module avant le prochain reçu. Le registre d’admission reste inchangé.

## Prochaine action exacte

Intégrer le manifeste `CRAF-phase-blobs.json`, avec la revue native 57a94cee. Geler le nouveau SHA avec MIND. Exécuter :

```sh
node --test tests/sic-symbol-contribution-phase.test.ts tests/sic-symbol-contribution-clarity.test.ts tests/sic-choice-family-rationales.test.ts
```

Exécuter TypeScript puis rejouer **CRAF depuis L1, un worker**, comparer trace/effets/préfixes/budgets à F, et relire les mêmes **L1–L3 A1–36, L6 A80–106**. Les actions à ouvrir pour le delta sont **A1→A2**, **A5→A6→A7**, **A8→A9**, **A10→A11**, **A14→A15**, **A27→A28→A29**, **A83→A84**, **A91→A94→A99→A104→A106**. La preuve de phase doit rester distincte de la preuve de couleur et de la réussite officielle.
