# GARE — reprise lot 4

Branche : `codex/sic-clarity-lot-4`.
Base main : `966661d1a2537918c5bb9be20f980efafdabd2ef` (PR318).

## Dernier résultat natif relu

**822f7bb72ed008baf0704e9d6761283b1546147c**, run **48469574987** :
GARE 6/6 niveaux, 56 actions depuis L1, un worker. Traces, six préfixes,
budgets et effets physiques identiques à F ; les différences d'index 9
concernent les longueurs de listes de preuves. Les 56 actions ont été
relues dans l'ordre, trois champs séparés. Note **3,5/5 uniquement sur
ce périmètre**, aucun champ admis par règle commune. Historique 6148 :
2,8/5 sur 56 actions ; historique F : 0,9/5 sur A1/A56, tous deux conservés.

La revue `review-822f7bb7.json/.md` et la preuve d'identité
`identity-6148-to-822f7.json` expliquent la reprise des images déjà inspectées.
Les 56 commandes et tous les boards/frames sont identiques ; 40 Why et
40 Check ont changé ; 56 Observed et tous les textes hérités sont identiques.

Résolutions vérifiées : A22 décharge T avant le retour vide A23 ; A25–27
nomment la réception intermédiaire avant le remplissage ; A35 garde
l'égalité de progrès avant le classement 5/4 transferts ; A51 conserve
remplissage et découverte du logement. Les preuves viennent des traces
retenues `project()`, des vrais retours `record()` et des frames publiques.
`continuationEvidence` est un ledger de preuve alimenté seulement par le
retour concordant, puis effacé après une autre famille ; jamais un repli
sur la référence courante. Le test avec observation ultérieure le vérifie.

## Correction suivante sauvegardée, pas encore notée

**ed3accf70678e8e32a7cafe601a9e7b56dbef820** contient la correction
des préparations longues, identifiée dans la revue 822 :

| Action | Première réception que prépare le train actuel | Horizon après ce geste |
| --- | --- | --- |
| L5 A39 | (35,24) → (35,34), par (35,29) | 2 gestes ; terminal à 4 |
| L5 A44 | (20,14) → (20,24), par (20,19) | 3 gestes ; terminal à 6 |
| L5 A46 | (35,24) → (35,34), par (35,29) | 3 gestes ; terminal à 4 |
| L5 A48 | logement assorti (40,44), par (40,39) | 2 gestes |
| L6 A52 | logement assorti (40,44), par (40,39) | 2 gestes |

Avant A39, le texte nommait le prochain ramassage à (55,24), puis le
logement terminal à (40,44), sans dire à quoi servait le train déplacé
maintenant. Le candidat ajoute :

> The current shift aligns the receiving position at pixel (35, 34) with the projected transfer at pixel (35, 29).

Puis il annonce cette réception au terme de **2** gestes, séparément du
remplissage au terme de **4**. Le fait vient des projections successives de
la route retenue avant exécution. `firstRetainedReception` est limité à une
charge encore présente à la fin de la projection et à la position actuelle
du même train. Le fait n'est plus attribué à cette position dès que ce train
est déplacé à nouveau. Aucun retour exécuté n'entre dans sa composition.

Les tests négatifs utilisent A40 (le même train bouge de nouveau) et A32
(réception transitoire dans une cascade, charge absente à la fin du geste).
Les trois fichiers de tests GARE comptent **17 tests locaux réussis**.
Le fixture contient 14 frames publiques et routes retenues, source822 ;
les sept frames précédentes sont identiques à celles de6148.

Blobs source/test :

- `src/sic/choice-rail-transfer-rationale.ts` : `f144d079012a163b056288b5b1c51a71e550b63c`
- `src/sic/observed-rail-transfers.ts` : `75a1ee6144b6602131cf9e70755890ce1ba7fc8d`
- `tests/sic-rail-transfer-clarity.test.ts` : `6b6b65b392ecc0f9ff267f9edc1c0ca68d779aa2`
- `tests/fixtures/sic-rail-transfer-clarity.json` : `695cc8a4b5b6612a2ead9b7cd6b8de507be63580`

## Prochaine action exacte

Le parent a lancé **GARE seul depuis L1** sur ed3accf7, avec typecheck
et les trois fichiers de tests. À réception du ZIP, comparer commandes,
traces, préfixes et effets ; prouver l'identité des frames avant de reprendre
les images déjà vues ; relire les champs effectivement modifiés, en ordre,
notamment **L5 A39–50 et L6 A51–56**. Relire Why, Check et Observed séparément.
La note3,5 demeure attachée à822 jusqu'à cette revue.

Pour l'intégration commune, conserver les cas `train/rail cell/arm`, le
repérage du point du train, les cascades lisibles, les 16 Why/Check absents
de `sic_framed_reception`, et l'adaptateur Observed basé sur les seuls faits
réellement observés de `sic.rail-transfer-return.v1`.

Actions exactes à ouvrir dans Playground : **GARE L4 A21–27 ; L5 A39–50 ;
L6 A51–56**. Compléments : **L3 A17–18 ; L4 A19–20 et A28–34 ; L5 A35–36**.
Les séquences A sont globales. Aucune publication ni intégration sur main.
